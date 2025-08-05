// Types
export * from './types';

// Provider and hooks
export { AuthProvider } from './AuthProvider';
export { useAuth, useRole, useRoles, usePermissions, useModulePermissions } from './useAuth';

// Components
export { ProtectedRoute, withRoleProtection, RoleGate } from './ProtectedRoute';
export { default as LoginPage } from './LoginPage';
export { default as RegisterPage } from './RegisterPage';
export { UserProfile, UserProfileCompact } from './UserProfile';
export { PermissionGate, withPermissions, PermissionDebugger, useConditionalRender } from './PermissionGate';

// API
export { mockAuthApi } from './mockAuthApi'; 