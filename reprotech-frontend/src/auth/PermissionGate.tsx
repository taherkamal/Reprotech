import React, { ReactNode } from 'react';
import { usePermissions, useModulePermissions, useAuth } from './useAuth';
import { UserRole } from './types';

interface PermissionGateProps {
  children: ReactNode;
  permission?: keyof ReturnType<typeof usePermissions>;
  module?: string;
  modulePermission?: 'canView' | 'canEdit' | 'canDelete' | 'canManage' | 'canExport' | 'canImport';
  requiredRole?: UserRole | UserRole[];
  fallback?: ReactNode;
  showFallback?: boolean;
}

/**
 * PermissionGate component for conditional rendering based on user permissions
 * 
 * @example
 * // Basic permission check
 * <PermissionGate permission="canDelete">
 *   <DeleteButton />
 * </PermissionGate>
 * 
 * @example
 * // Module-specific permission check
 * <PermissionGate module="animals" modulePermission="canEdit">
 *   <EditAnimalForm />
 * </PermissionGate>
 * 
 * @example
 * // Role-based check with fallback
 * <PermissionGate requiredRole={UserRole.ADMIN} fallback={<div>Admin only</div>}>
 *   <AdminPanel />
 * </PermissionGate>
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  permission,
  module,
  modulePermission,
  requiredRole,
  fallback = null,
  showFallback = false
}) => {
  const { user, isAuthenticated } = useAuth();
  const permissions = usePermissions();
  const modulePermissions = useModulePermissions(module || '');

  // If not authenticated, don't show anything
  if (!isAuthenticated || !user) {
    return showFallback ? <>{fallback}</> : null;
  }

  let hasPermission = false;

  // Check specific permission
  if (permission) {
    hasPermission = permissions[permission] === true;
  }
  
  // Check module-specific permission
  else if (module && modulePermission) {
    hasPermission = modulePermissions[modulePermission] === true;
  }
  
  // Check role-based permission
  else if (requiredRole) {
    if (Array.isArray(requiredRole)) {
      const userRoleUpper = user.role.toUpperCase();
      hasPermission = requiredRole.some(role => role.toUpperCase() === userRoleUpper);
    } else {
      hasPermission = user.role.toUpperCase() === requiredRole.toUpperCase();
    }
  }
  
  // Default to true if no specific checks
  else {
    hasPermission = true;
  }

  return hasPermission ? <>{children}</> : (showFallback ? <>{fallback}</> : null);
};

/**
 * HOC for permission-based component rendering
 */
export const withPermissions = <P extends object>(
  Component: React.ComponentType<P>,
  permissionConfig: Omit<PermissionGateProps, 'children'>
) => {
  return (props: P) => (
    <PermissionGate {...permissionConfig}>
      <Component {...props} />
    </PermissionGate>
  );
};

/**
 * Component to display user's current permissions for debugging
 */
export const PermissionDebugger: React.FC = () => {
  const { user } = useAuth();
  const permissions = usePermissions();
  
  if (!user) return null;

  const permissionEntries = Object.entries(permissions);
  const allowedPermissions = permissionEntries.filter(([, value]) => value === true);
  const deniedPermissions = permissionEntries.filter(([, value]) => value === false);

  return (
    <div className="bg-gray-100 p-4 rounded-lg text-sm">
      <h3 className="font-bold text-lg mb-2">Permission Debugger</h3>
      <div className="mb-2">
        <strong>User:</strong> {user.name} ({user.role})
      </div>
      
      <div className="mb-4">
        <strong>Allowed Permissions ({allowedPermissions.length}):</strong>
        <div className="max-h-32 overflow-y-auto">
          {allowedPermissions.map(([key]) => (
            <div key={key} className="text-green-600">✓ {key}</div>
          ))}
        </div>
      </div>
      
      <div>
        <strong>Denied Permissions ({deniedPermissions.length}):</strong>
        <div className="max-h-32 overflow-y-auto">
          {deniedPermissions.map(([key]) => (
            <div key={key} className="text-red-600">✗ {key}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Hook to conditionally show UI elements based on permissions
 */
export const useConditionalRender = () => {
  const permissions = usePermissions();
  
  return {
    /**
     * Render element if user has specific permission
     */
    renderIf: (permission: keyof typeof permissions, element: ReactNode) => {
      return permissions[permission] ? element : null;
    },
    
    /**
     * Render element if user has any of the specified permissions
     */
    renderIfAny: (permissionList: (keyof typeof permissions)[], element: ReactNode) => {
      const hasAnyPermission = permissionList.some(permission => permissions[permission]);
      return hasAnyPermission ? element : null;
    },
    
    /**
     * Render element if user has all of the specified permissions
     */
    renderIfAll: (permissionList: (keyof typeof permissions)[], element: ReactNode) => {
      const hasAllPermissions = permissionList.every(permission => permissions[permission]);
      return hasAllPermissions ? element : null;
    }
  };
}; 
