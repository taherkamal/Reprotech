import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';
import { UserRole } from './types';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole | UserRole[];
  requireAuth?: boolean;
  fallbackPath?: string;
}

/**
 * ProtectedRoute component that handles role-based access control
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requireAuth = true,
  fallbackPath = '/login'
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Check if authentication is required
  if (requireAuth && !isAuthenticated) {
    // Redirect to login with return URL
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // Check role-based access
  if (requiredRole && user) {
    const userRole = user.role;
    
    // Handle single role requirement
    if (typeof requiredRole === 'string') {
      const userRoleUpper = userRole.toUpperCase();
      const requiredRoleUpper = requiredRole.toUpperCase();
      if (userRoleUpper !== requiredRoleUpper) {
        return <UnauthorizedAccess userRole={userRole} requiredRole={requiredRole} />;
      }
    }
    // Handle multiple role requirements
    else if (Array.isArray(requiredRole)) {
      const userRoleUpper = userRole.toUpperCase();
      const hasRequiredRole = requiredRole.some(role => role.toUpperCase() === userRoleUpper);
      if (!hasRequiredRole) {
        return <UnauthorizedAccess userRole={userRole} requiredRole={requiredRole} />;
      }
    }
  }

  // If all checks pass, render the protected content
  return <>{children}</>;
};

/**
 * Unauthorized access component
 */
interface UnauthorizedAccessProps {
  userRole: UserRole;
  requiredRole: UserRole | UserRole[];
}

const UnauthorizedAccess: React.FC<UnauthorizedAccessProps> = ({ userRole, requiredRole }) => {
  const requiredRoleText = Array.isArray(requiredRole) 
    ? requiredRole.join(', ') 
    : requiredRole;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6 text-center">
        <div className="mb-4">
          <svg 
            className="mx-auto h-12 w-12 text-red-500" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" 
            />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Access Denied
        </h2>
        
        <p className="text-gray-600 mb-4">
          You don't have permission to access this page.
        </p>
        
        <div className="bg-gray-100 rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-700">
            <span className="font-medium">Your Role:</span> {userRole}
          </p>
          <p className="text-sm text-gray-700">
            <span className="font-medium">Required Role:</span> {requiredRoleText}
          </p>
        </div>
        
        <div className="space-y-2">
          <button
            onClick={() => window.history.back()}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
          
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Higher-order component for protecting components with role requirements
 */
export const withRoleProtection = (
  Component: React.ComponentType<any>, 
  requiredRole: UserRole | UserRole[]
) => {
  return (props: any) => (
    <ProtectedRoute requiredRole={requiredRole}>
      <Component {...props} />
    </ProtectedRoute>
  );
};

/**
 * Component to conditionally render content based on user role
 */
interface RoleGateProps {
  children: ReactNode;
  allowedRoles: UserRole | UserRole[];
  fallback?: ReactNode;
}

export const RoleGate: React.FC<RoleGateProps> = ({ 
  children, 
  allowedRoles, 
  fallback = null 
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  const userRole = user.role;
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (roles.includes(userRole)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}; 
