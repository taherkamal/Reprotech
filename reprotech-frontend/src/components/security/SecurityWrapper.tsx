// Security Wrapper Component for Genomic Module Access Control
import React, { ReactNode } from 'react';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Shield, 
  AlertTriangle, 
  Info, 
  Download, 
  Upload, 
  Edit, 
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { 
  UserRole, 
  GenomicModule, 
  Permission 
} from '../../shared/types/rbac';
import { 
  useUserPermission, 
  useAuditLogger, 
  useFieldMasking, 
  useAccessRestrictions 
} from '../../hooks/useUserPermission';

interface SecurityWrapperProps {
  module: GenomicModule;
  requiredPermission?: Permission;
  children: ReactNode;
  className?: string;
  showPermissionIndicators?: boolean;
  onUnauthorizedAccess?: () => void;
}

interface PermissionIndicatorProps {
  permission: Permission;
  allowed: boolean;
  className?: string;
}

interface RestrictedFieldProps {
  field: string;
  value: any;
  module: GenomicModule;
}

const PermissionIndicator: React.FC<PermissionIndicatorProps> = ({ 
  permission, 
  allowed, 
  className = '' 
}) => {
  const getPermissionIcon = (perm: Permission) => {
    switch (perm) {
      case 'view': return <Eye className="w-4 h-4" />;
      case 'edit': return <Edit className="w-4 h-4" />;
      case 'delete': return <Trash2 className="w-4 h-4" />;
      case 'export': return <Download className="w-4 h-4" />;
      case 'upload': return <Upload className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const getPermissionColor = (perm: Permission, isAllowed: boolean) => {
    if (!isAllowed) return 'text-red-500';
    
    switch (perm) {
      case 'view': return 'text-blue-500';
      case 'edit': return 'text-green-500';
      case 'delete': return 'text-red-500';
      case 'export': return 'text-purple-500';
      case 'upload': return 'text-orange-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div 
      className={`inline-flex items-center space-x-1 ${className}`}
      title={`${permission} permission: ${allowed ? 'Allowed' : 'Denied'}`}
    >
      <div className={getPermissionColor(permission, allowed)}>
        {getPermissionIcon(permission)}
      </div>
      {!allowed && <Lock className="w-3 h-3 text-red-500" />}
    </div>
  );
};

const RestrictedField: React.FC<RestrictedFieldProps> = ({ field, value, module }) => {
  const { maskValue } = useFieldMasking(module);
  const maskedValue = maskValue(field, value);
  
  if (maskedValue === undefined) {
    return null; // Field is hidden
  }
  
  const isOriginalValue = maskedValue === value;
  
  return (
    <div className="relative">
      <span className={!isOriginalValue ? 'text-gray-400' : ''}>
        {String(maskedValue)}
      </span>
      {!isOriginalValue && (
        <div className="absolute -top-1 -right-1">
          <EyeOff className="w-3 h-3 text-amber-500" title="Value is masked for your role" />
        </div>
      )}
    </div>
  );
};

const SecurityWrapper: React.FC<SecurityWrapperProps> = ({
  module,
  requiredPermission = 'view',
  children,
  className = '',
  showPermissionIndicators = true,
  onUnauthorizedAccess
}) => {
  const { 
    checkPermission, 
    role, 
    loading, 
    error,
    isAdmin,
    isResearcher,
    isTechnician,
    isViewer,
    isCollaborator
  } = useUserPermission(module);
  const { logAction } = useAuditLogger();
  const { checkAccess } = useAccessRestrictions(module);

  React.useEffect(() => {
    // Log access attempt
    logAction(`ACCESS_${module.toUpperCase()}`, module, undefined, 'module_access');
  }, [module]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading permissions...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Permission Error</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const permissionResult = checkPermission(requiredPermission);
  
  if (!permissionResult.allowed) {
    if (onUnauthorizedAccess) {
      onUnauthorizedAccess();
    }

    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
          <p className="text-gray-600 mb-4">
            {permissionResult.reason || 'You don\'t have permission to access this module.'}
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <Info className="w-5 h-5 text-yellow-600 mr-2" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800">Your current role: {role}</p>
                <p className="text-yellow-700">
                  Contact your administrator to request access to this module.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getRoleStyles = () => {
    switch (role) {
      case 'admin': return 'border-l-4 border-red-500';
      case 'researcher': return 'border-l-4 border-blue-500';
      case 'technician': return 'border-l-4 border-green-500';
      case 'viewer': return 'border-l-4 border-gray-500';
      case 'collaborator': return 'border-l-4 border-purple-500';
      default: return 'border-l-4 border-gray-300';
    }
  };

  return (
    <div className={`${className} ${getRoleStyles()}`}>
      {/* Permission Indicators Header */}
      {showPermissionIndicators && (
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  {module.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                  role === 'admin' ? 'bg-red-100 text-red-800' :
                  role === 'researcher' ? 'bg-blue-100 text-blue-800' :
                  role === 'technician' ? 'bg-green-100 text-green-800' :
                  role === 'viewer' ? 'bg-gray-100 text-gray-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <PermissionIndicator permission="view" allowed={checkPermission('view').allowed} />
                <PermissionIndicator permission="edit" allowed={checkPermission('edit').allowed} />
                <PermissionIndicator permission="export" allowed={checkPermission('export').allowed} />
                <PermissionIndicator permission="delete" allowed={checkPermission('delete').allowed} />
                <PermissionIndicator permission="upload" allowed={checkPermission('upload').allowed} />
              </div>
            </div>
            
            {/* Restrictions Indicator */}
            {permissionResult.restrictions && permissionResult.restrictions.length > 0 && (
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-amber-600">
                  {permissionResult.restrictions.length} restriction(s) active
                </span>
              </div>
            )}
          </div>
          
          {/* Field Masking Indicator */}
          {permissionResult.maskedFields && permissionResult.maskedFields.length > 0 && (
            <div className="mt-2 flex items-center space-x-2">
              <EyeOff className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">
                {permissionResult.maskedFields.length} field(s) masked: {permissionResult.maskedFields.join(', ')}
              </span>
            </div>
          )}
        </div>
      )}
      
      {/* Main Content */}
      <div className="relative">
        {children}
        
        {/* Overlay for restricted access */}
        {(!isAdmin && !isResearcher && (isTechnician || isViewer || isCollaborator)) && (
          <div className="absolute top-0 right-0 p-2">
            <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-2">
              <div className="flex items-center space-x-1">
                <Shield className="w-4 h-4 text-yellow-600" />
                <span className="text-xs text-yellow-700 font-medium">
                  Limited Access
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Higher-order component for securing entire pages
export const withSecurity = (
  WrappedComponent: React.ComponentType<any>,
  module: GenomicModule,
  requiredPermission: Permission = 'view'
) => {
  return function SecurityEnabledComponent(props: any) {
    return (
      <SecurityWrapper 
        module={module} 
        requiredPermission={requiredPermission}
        showPermissionIndicators={true}
      >
        <WrappedComponent {...props} />
      </SecurityWrapper>
    );
  };
};

// Export components
export { SecurityWrapper, PermissionIndicator, RestrictedField };
export default SecurityWrapper; 