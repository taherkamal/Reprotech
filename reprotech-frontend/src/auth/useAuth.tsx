import { useContext } from 'react';
import { AuthContext } from './AuthProvider';
import { AuthContextType, UserRole } from './types';

/**
 * Custom hook to access authentication context
 * @returns AuthContextType with user state and auth methods
 * @throws Error if used outside of AuthProvider
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

/**
 * Hook to check if user has specific role
 * @param requiredRole - Role to check against
 * @returns boolean indicating if user has the required role
 */
export const useRole = (requiredRole: string): boolean => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return false;
  }
  
  return user.role === requiredRole;
};

/**
 * Hook to check if user has any of the specified roles
 * @param roles - Array of roles to check against
 * @returns boolean indicating if user has any of the required roles
 */
export const useRoles = (roles: string[]): boolean => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return false;
  }
  
  return roles.includes(user.role);
};

/**
 * Enhanced hook to get comprehensive user permissions based on role
 * @returns object with detailed permission flags for all modules and operations
 */
export const usePermissions = () => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return {
      // Basic permissions
      canViewAll: false,
      canEdit: false,
      canDelete: false,
      canExport: false,
      canImport: false,
      
      // Administrative permissions
      canManageUsers: false,
      canAccessAdmin: false,
      canManageSystem: false,
      canViewFinancials: false,
      canManageFinancials: false,
      
      // Module-specific permissions
      canAccessAnimals: false,
      canEditAnimals: false,
      canDeleteAnimals: false,
      canManageBreeding: false,
      canAccessGenomics: false,
      canManageGenomics: false,
      canAccessLab: false,
      canManageLab: false,
      canAccessVet: false,
      canManageVet: false,
      canAccessBiobank: false,
      canManageBiobank: false,
      canAccessInventory: false,
      canManageInventory: false,
      canAccessHR: false,
      canManageHR: false,
      canAccessTenders: false,
      canManageTenders: false,
      canAccessResearch: false,
      canManageResearch: false,
      
      // Clinical permissions
      canPerformProcedures: false,
      canAccessPatientData: false,
      canModifyTreatments: false,
      canViewMedicalRecords: false,
      canAccessEmergencyData: false,
      
      // Laboratory permissions
      canOrderTests: false,
      canViewTestResults: false,
      canModifyTestResults: false,
      canManageQualityControl: false,
      canAccessLabEquipment: false,
      
      // Customer permissions
      canViewOwnData: false,
      canRequestServices: false,
      canViewReports: false,
      canManageProfile: false,
      
      // Special operations
      canBulkOperations: false,
      canAdvancedSearch: false,
      canGenerateReports: false,
      canManageBackups: false,
      canAccessAuditLogs: false,
      
      // Development tools
      canAccessDevTools: false,
      canManageIntegrations: false,
      canModifySchema: false
    };
  }
  
  const role = user.role;
  
  // Define comprehensive permissions based on role
  const permissions = {
    // Basic permissions
    canViewAll: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canEdit: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canDelete: ['ADMIN', 'VETERINARIAN'].includes(role),
    canExport: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN', 'CUSTOMER'].includes(role),
    canImport: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    
    // Administrative permissions
    canManageUsers: role === 'ADMIN',
    canAccessAdmin: role === 'ADMIN',
    canManageSystem: role === 'ADMIN',
    canViewFinancials: ['ADMIN', 'VETERINARIAN'].includes(role),
    canManageFinancials: role === 'ADMIN',
    
    // Module-specific permissions
    canAccessAnimals: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN', 'CUSTOMER'].includes(role),
    canEditAnimals: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canDeleteAnimals: ['ADMIN', 'VETERINARIAN'].includes(role),
    canManageBreeding: ['ADMIN', 'VETERINARIAN'].includes(role),
    canAccessGenomics: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canManageGenomics: ['ADMIN', 'VETERINARIAN'].includes(role),
    canAccessLab: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canManageLab: ['ADMIN', 'LAB_TECHNICIAN'].includes(role),
    canAccessVet: ['ADMIN', 'VETERINARIAN'].includes(role),
    canManageVet: ['ADMIN', 'VETERINARIAN'].includes(role),
    canAccessBiobank: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canManageBiobank: ['ADMIN', 'LAB_TECHNICIAN'].includes(role),
    canAccessInventory: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canManageInventory: ['ADMIN', 'LAB_TECHNICIAN'].includes(role),
    canAccessHR: role === 'ADMIN',
    canManageHR: role === 'ADMIN',
    canAccessTenders: role === 'ADMIN',
    canManageTenders: role === 'ADMIN',
    canAccessResearch: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canManageResearch: ['ADMIN', 'VETERINARIAN'].includes(role),
    
    // Clinical permissions
    canPerformProcedures: ['ADMIN', 'VETERINARIAN'].includes(role),
    canAccessPatientData: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canModifyTreatments: ['ADMIN', 'VETERINARIAN'].includes(role),
    canViewMedicalRecords: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canAccessEmergencyData: ['ADMIN', 'VETERINARIAN'].includes(role),
    
    // Laboratory permissions
    canOrderTests: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canViewTestResults: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN', 'CUSTOMER'].includes(role),
    canModifyTestResults: ['ADMIN', 'LAB_TECHNICIAN'].includes(role),
    canManageQualityControl: ['ADMIN', 'LAB_TECHNICIAN'].includes(role),
    canAccessLabEquipment: ['ADMIN', 'LAB_TECHNICIAN'].includes(role),
    
    // Customer permissions
    canViewOwnData: true, // All authenticated users can view their own data
    canRequestServices: ['CUSTOMER', 'ADMIN', 'VETERINARIAN'].includes(role),
    canViewReports: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN', 'CUSTOMER'].includes(role),
    canManageProfile: true, // All authenticated users can manage their profile
    
    // Special operations
    canBulkOperations: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canAdvancedSearch: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canGenerateReports: ['ADMIN', 'VETERINARIAN', 'LAB_TECHNICIAN'].includes(role),
    canManageBackups: role === 'ADMIN',
    canAccessAuditLogs: role === 'ADMIN',
    
    // Development tools
    canAccessDevTools: role === 'ADMIN',
    canManageIntegrations: role === 'ADMIN',
    canModifySchema: role === 'ADMIN'
  };

  return permissions;
};

/**
 * Hook to check specific module access permissions
 * @param moduleName - Name of the module to check access for
 * @returns object with module-specific permissions
 */
export const useModulePermissions = (moduleName: string) => {
  const permissions = usePermissions();
  const { user } = useAuth();
  
  if (!user) {
    return {
      canView: false,
      canEdit: false,
      canDelete: false,
      canManage: false,
      canExport: false,
      canImport: false
    };
  }
  
  // Module-specific permission mapping
  const modulePermissions: Record<string, any> = {
    'animals': {
      canView: permissions.canAccessAnimals,
      canEdit: permissions.canEditAnimals,
      canDelete: permissions.canDeleteAnimals,
      canManage: permissions.canEditAnimals,
      canExport: permissions.canExport,
      canImport: permissions.canImport
    },
    'laboratory': {
      canView: permissions.canAccessLab,
      canEdit: permissions.canManageLab,
      canDelete: permissions.canManageLab,
      canManage: permissions.canManageLab,
      canExport: permissions.canExport,
      canImport: permissions.canImport
    },
    'genomics': {
      canView: permissions.canAccessGenomics,
      canEdit: permissions.canManageGenomics,
      canDelete: permissions.canManageGenomics,
      canManage: permissions.canManageGenomics,
      canExport: permissions.canExport,
      canImport: permissions.canImport
    },
    'finance': {
      canView: permissions.canViewFinancials,
      canEdit: permissions.canManageFinancials,
      canDelete: permissions.canManageFinancials,
      canManage: permissions.canManageFinancials,
      canExport: permissions.canManageFinancials,
      canImport: permissions.canManageFinancials
    },
    'hr': {
      canView: permissions.canAccessHR,
      canEdit: permissions.canManageHR,
      canDelete: permissions.canManageHR,
      canManage: permissions.canManageHR,
      canExport: permissions.canManageHR,
      canImport: permissions.canManageHR
    }
  };
  
  return modulePermissions[moduleName] || {
    canView: permissions.canViewAll,
    canEdit: permissions.canEdit,
    canDelete: permissions.canDelete,
    canManage: permissions.canEdit,
    canExport: permissions.canExport,
    canImport: permissions.canImport
  };
}; 