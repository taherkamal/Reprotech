// Permission Management Hooks for Genomic RBAC System
import { useState, useEffect, useContext } from 'react';
import { 
  UserRole, 
  GenomicModule, 
  Permission, 
  PermissionCheckResult, 
  UserPermissions, 
  AuditLogEntry,
  FieldMaskingRule,
  AccessRestriction
} from '../shared/types/rbac';
import { 
  GENOMIC_ACCESS_MATRIX, 
  hasPermission, 
  getPermissionsForRole, 
  getFieldMaskingRules,
  getAccessRestrictions,
  SECURITY_CONFIG
} from '../shared/security/GenomicAccessMatrix';
import { AuthContext } from '../auth/AuthProvider';

// Mock current user - in production, this would come from auth context
const getCurrentUser = (): UserPermissions => {
  // This would be replaced with actual auth context
  return {
    role: 'researcher' as UserRole,
    scopes: ['genomic:analysis:view', 'genomic:analysis:edit', 'genomic:data:export'],
    moduleAccess: GENOMIC_ACCESS_MATRIX['researcher'],
    projectAccess: ['project_1', 'project_2'],
    animalAccess: ['animal_1', 'animal_2'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  };
};

// Hook to check user permissions for a specific module
export const useUserPermission = (module: GenomicModule) => {
  const [userPermissions, setUserPermissions] = useState<UserPermissions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUserPermissions = async () => {
      try {
        setLoading(true);
        // In production, this would fetch from API
        const permissions = getCurrentUser();
        setUserPermissions(permissions);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load permissions');
      } finally {
        setLoading(false);
      }
    };

    loadUserPermissions();
  }, []);

  const checkPermission = (permission: Permission): PermissionCheckResult => {
    if (!userPermissions) {
      return { allowed: false, reason: 'User permissions not loaded' };
    }

    // Check if user has the permission for the module
    const hasModulePermission = hasPermission(userPermissions.role, module, permission);
    
    if (!hasModulePermission) {
      return { 
        allowed: false, 
        reason: `Role '${userPermissions.role}' does not have '${permission}' permission for '${module}'` 
      };
    }

    // Get field masking rules
    const maskedFields = getFieldMaskingRules(userPermissions.role, module)
      .map(rule => rule.field);

    // Get access restrictions
    const restrictions = getAccessRestrictions(userPermissions.role, module);

    return {
      allowed: true,
      maskedFields,
      restrictions
    };
  };

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(permission => checkPermission(permission).allowed);
  };

  const getVisibleFields = (allFields: string[]): string[] => {
    const maskingRules = getFieldMaskingRules(userPermissions?.role || 'viewer', module);
    const hiddenFields = maskingRules
      .filter(rule => rule.maskType === 'hide')
      .map(rule => rule.field);
    
    return allFields.filter(field => !hiddenFields.includes(field));
  };

  const shouldMaskField = (field: string): { masked: boolean; type?: 'hide' | 'anonymize' | 'aggregate' } => {
    const maskingRules = getFieldMaskingRules(userPermissions?.role || 'viewer', module);
    const rule = maskingRules.find(r => r.field === field);
    
    if (!rule) {
      return { masked: false };
    }

    const shouldApply = !rule.condition || 
      rule.condition.split(',').includes(userPermissions?.role || 'viewer');

    return {
      masked: shouldApply,
      type: rule.maskType
    };
  };

  return {
    userPermissions,
    loading,
    error,
    checkPermission,
    hasAnyPermission,
    getVisibleFields,
    shouldMaskField,
    role: userPermissions?.role || 'viewer',
    isAdmin: userPermissions?.role === 'admin',
    isResearcher: userPermissions?.role === 'researcher',
    isTechnician: userPermissions?.role === 'technician',
    isViewer: userPermissions?.role === 'viewer',
    isCollaborator: userPermissions?.role === 'collaborator'
  };
};

// Hook for audit logging
export const useAuditLogger = () => {
  const logAction = async (
    action: string,
    module: GenomicModule,
    resourceId?: string,
    resourceType?: string,
    details?: Record<string, any>
  ) => {
    try {
      const currentUser = getCurrentUser();
      const auditEntry: AuditLogEntry = {
        id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: 'current_user_id', // Would come from auth context
        userName: 'Current User Name', // Would come from auth context
        action,
        module,
        resourceId,
        resourceType,
        timestamp: new Date(),
        ipAddress: '127.0.0.1', // Would be captured from request
        userAgent: navigator.userAgent,
        details
      };

      // In production, this would send to API
      console.log('Audit Log Entry:', auditEntry);
      
      // Store in localStorage for demo (would be database in production)
      const existingLogs = JSON.parse(localStorage.getItem('genomic_audit_logs') || '[]');
      existingLogs.push(auditEntry);
      localStorage.setItem('genomic_audit_logs', JSON.stringify(existingLogs));
      
      return auditEntry;
    } catch (error) {
      console.error('Failed to log audit entry:', error);
      throw error;
    }
  };

  const getAuditLogs = (
    module?: GenomicModule,
    userId?: string,
    limit: number = 100
  ): AuditLogEntry[] => {
    try {
      const logs = JSON.parse(localStorage.getItem('genomic_audit_logs') || '[]');
      let filteredLogs = logs;

      if (module) {
        filteredLogs = filteredLogs.filter((log: AuditLogEntry) => log.module === module);
      }

      if (userId) {
        filteredLogs = filteredLogs.filter((log: AuditLogEntry) => log.userId === userId);
      }

      return filteredLogs
        .sort((a: AuditLogEntry, b: AuditLogEntry) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        .slice(0, limit);
    } catch (error) {
      console.error('Failed to get audit logs:', error);
      return [];
    }
  };

  return {
    logAction,
    getAuditLogs
  };
};

// Hook for field masking
export const useFieldMasking = (module: GenomicModule) => {
  const { userPermissions } = useUserPermission(module);

  const maskValue = (field: string, value: any): any => {
    if (!userPermissions) return value;

    const maskingRules = getFieldMaskingRules(userPermissions.role, module);
    const rule = maskingRules.find(r => r.field === field);

    if (!rule) return value;

    const shouldApply = !rule.condition || 
      rule.condition.split(',').includes(userPermissions.role);

    if (!shouldApply) return value;

    switch (rule.maskType) {
      case 'hide':
        return undefined;
      case 'anonymize':
        if (typeof value === 'number') {
          return Math.round(value * 100) / 100; // Round to 2 decimal places
        }
        if (typeof value === 'string') {
          return value.replace(/./g, '*');
        }
        return '***';
      case 'aggregate':
        if (typeof value === 'number') {
          return Math.round(value / 10) * 10; // Round to nearest 10
        }
        if (Array.isArray(value)) {
          return `Array[${value.length}]`;
        }
        return '[Aggregated]';
      default:
        return value;
    }
  };

  const maskObject = (obj: Record<string, any>): Record<string, any> => {
    if (!userPermissions) return obj;

    const maskedObj: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(obj)) {
      const maskedValue = maskValue(key, value);
      if (maskedValue !== undefined) {
        maskedObj[key] = maskedValue;
      }
    }

    return maskedObj;
  };

  return {
    maskValue,
    maskObject
  };
};

// Hook for access restrictions
export const useAccessRestrictions = (module: GenomicModule) => {
  const { userPermissions } = useUserPermission(module);

  const checkAccess = (resourceType: string, resourceId: string): boolean => {
    if (!userPermissions) return false;

    const restrictions = getAccessRestrictions(userPermissions.role, module);
    
    for (const restriction of restrictions) {
      switch (restriction.type) {
        case 'project':
          if (resourceType === 'project' && Array.isArray(restriction.value)) {
            if (restriction.value.includes('assigned_projects_only')) {
              return userPermissions.projectAccess?.includes(resourceId) || false;
            }
          }
          break;
        case 'animal':
          if (resourceType === 'animal' && Array.isArray(restriction.value)) {
            if (restriction.value.includes('assigned_animals_only')) {
              return userPermissions.animalAccess?.includes(resourceId) || false;
            }
          }
          break;
        case 'trait':
          if (resourceType === 'trait' && Array.isArray(restriction.value)) {
            if (restriction.value.includes('non_sensitive_traits_only')) {
              return !SECURITY_CONFIG.RESTRICTED_FIELDS.includes(resourceId);
            }
            if (restriction.value.includes('phenotypic_traits_only')) {
              return !resourceId.includes('genomic') && !resourceId.includes('snp');
            }
          }
          break;
        case 'timeframe':
          if (resourceType === 'timeframe' && Array.isArray(restriction.value)) {
            if (restriction.value.includes('last_6_months')) {
              const sixMonthsAgo = new Date();
              sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
              return new Date(resourceId) >= sixMonthsAgo;
            }
          }
          break;
      }
    }

    return true;
  };

  const getRestrictedResources = (resourceType: string): string[] => {
    if (!userPermissions) return [];

    const restrictions = getAccessRestrictions(userPermissions.role, module);
    const restrictedIds: string[] = [];

    for (const restriction of restrictions) {
      if (restriction.type === resourceType) {
        if (Array.isArray(restriction.value)) {
          restrictedIds.push(...restriction.value);
        } else {
          restrictedIds.push(restriction.value);
        }
      }
    }

    return restrictedIds;
  };

  return {
    checkAccess,
    getRestrictedResources
  };
};

// Hook for security context
export const useSecurityContext = () => {
  const [securitySettings, setSecuritySettings] = useState({
    encryptionEnabled: true,
    auditingEnabled: true,
    sessionTimeout: SECURITY_CONFIG.SESSION_TIMEOUT,
    maxExportSize: SECURITY_CONFIG.MAX_EXPORT_SIZE,
    restrictedFields: SECURITY_CONFIG.RESTRICTED_FIELDS
  });

  const updateSecuritySettings = (newSettings: Partial<typeof securitySettings>) => {
    setSecuritySettings(prev => ({ ...prev, ...newSettings }));
  };

  return {
    securitySettings,
    updateSecuritySettings
  };
}; 