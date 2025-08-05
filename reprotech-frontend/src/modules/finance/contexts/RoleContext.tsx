import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User, 
  UserRole, 
  Permission, 
  RoleContextType, 
  MOCK_USERS, 
  hasPermission, 
  hasTabAccess,
  getRolePermissions
} from '../types/roleTypes';

const RoleContext = createContext<RoleContextType | undefined>(undefined);

interface RoleProviderProps {
  children: ReactNode;
}

export const RoleProvider: React.FC<RoleProviderProps> = ({ children }) => {
  // Initialize with Finance Manager for demo purposes
  const [user, setUser] = useState<User | null>(MOCK_USERS[0]);

  const contextValue: RoleContextType = {
    user,
    hasPermission: (permission: Permission) => {
      if (!user) return false;
      return hasPermission(user.role, permission);
    },
    hasTabAccess: (tabId: string) => {
      if (!user) return false;
      return hasTabAccess(user.role, tabId);
    },
    canAccessAllDepartments: () => {
      if (!user) return false;
      return hasPermission(user.role, Permission.VIEW_ALL_DEPARTMENTS);
    },
    switchRole: (role: UserRole) => {
      const newUser = MOCK_USERS.find(u => u.role === role);
      if (newUser) {
        setUser(newUser);
        // Store in localStorage for persistence during development
        localStorage.setItem('finance-demo-user', JSON.stringify(newUser));
      }
    }
  };

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('finance-demo-user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error loading saved user:', error);
      }
    }
  }, []);

  return (
    <RoleContext.Provider value={contextValue}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = (): RoleContextType => {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};

// Hook for specific permission checks
export const usePermission = (permission: Permission): boolean => {
  const { hasPermission } = useRole();
  return hasPermission(permission);
};

// Hook for tab access checks
export const useTabAccess = (tabId: string): boolean => {
  const { hasTabAccess } = useRole();
  return hasTabAccess(tabId);
};

// Hook to get current user info
export const useCurrentUser = (): User | null => {
  const { user } = useRole();
  return user;
};

// Hook to get role-specific information
export const useRoleInfo = () => {
  const { user } = useRole();
  
  if (!user) return null;
  
  const rolePermissions = getRolePermissions(user.role);
  
  return {
    user,
    rolePermissions,
    tabCount: rolePermissions.tabAccess.length,
    permissionCount: rolePermissions.permissions.length
  };
}; 