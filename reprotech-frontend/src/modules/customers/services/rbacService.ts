export interface UserRole {
  id: string;
  name: string;
  level: number;
  permissions: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface RBACPermissions {
  deleteCustomer: boolean;
  viewFinancial: boolean;
  configurePortal: boolean;
  accessAnalytics: boolean;
  editCustomer: boolean;
  createCustomer: boolean;
  viewCustomer: boolean;
  manageDocuments: boolean;
  bulkOperations: boolean;
  exportData: boolean;
  accessCommunicationTools: boolean;
}

// Role definitions
export const ROLES: { [key: string]: UserRole } = {
  ADMIN: {
    id: 'admin',
    name: 'Administrator',
    level: 100,
    permissions: [
      'deleteCustomer',
      'viewFinancial',
      'configurePortal',
      'accessAnalytics',
      'editCustomer',
      'createCustomer',
      'viewCustomer',
      'manageDocuments',
      'bulkOperations',
      'exportData',
      'accessCommunicationTools'
    ]
  },
  FINANCE: {
    id: 'finance',
    name: 'Finance Manager',
    level: 80,
    permissions: [
      'viewFinancial',
      'editCustomer',
      'createCustomer',
      'viewCustomer',
      'manageDocuments',
      'exportData',
      'accessCommunicationTools'
    ]
  },
  SALES: {
    id: 'sales',
    name: 'Sales Representative',
    level: 60,
    permissions: [
      'configurePortal',
      'editCustomer',
      'createCustomer',
      'viewCustomer',
      'manageDocuments',
      'accessCommunicationTools'
    ]
  },
  VIEWER: {
    id: 'viewer',
    name: 'Viewer',
    level: 20,
    permissions: [
      'viewCustomer'
    ]
  }
};

// Mock current user - in real app, this would come from auth context
let currentUser: User = {
  id: 'admin-001',
  name: 'Admin User',
  email: 'admin@reprotech.com',
  role: ROLES.ADMIN
};

export class RBACService {
  // Get current user
  static getCurrentUser(): User {
    return currentUser;
  }

  // Set current user (for testing/demo purposes)
  static setCurrentUser(user: User): void {
    currentUser = user;
  }

  // Check if user has specific permission
  static hasPermission(permission: string): boolean {
    return currentUser.role.permissions.includes(permission);
  }

  // Check if user has any of the specified permissions
  static hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(permission => 
      currentUser.role.permissions.includes(permission)
    );
  }

  // Check if user has all of the specified permissions
  static hasAllPermissions(permissions: string[]): boolean {
    return permissions.every(permission => 
      currentUser.role.permissions.includes(permission)
    );
  }

  // Get all permissions for current user
  static getUserPermissions(): RBACPermissions {
    return {
      deleteCustomer: this.hasPermission('deleteCustomer'),
      viewFinancial: this.hasPermission('viewFinancial'),
      configurePortal: this.hasPermission('configurePortal'),
      accessAnalytics: this.hasPermission('accessAnalytics'),
      editCustomer: this.hasPermission('editCustomer'),
      createCustomer: this.hasPermission('createCustomer'),
      viewCustomer: this.hasPermission('viewCustomer'),
      manageDocuments: this.hasPermission('manageDocuments'),
      bulkOperations: this.hasPermission('bulkOperations'),
      exportData: this.hasPermission('exportData'),
      accessCommunicationTools: this.hasPermission('accessCommunicationTools')
    };
  }

  // Check if user has higher role level than specified
  static hasMinimumRole(roleLevel: number): boolean {
    return currentUser.role.level >= roleLevel;
  }

  // Get available roles for user assignment (only roles at or below current user level)
  static getAvailableRoles(): UserRole[] {
    return Object.values(ROLES).filter(role => 
      role.level <= currentUser.role.level
    );
  }

  // Create demo users for testing
  static createDemoUsers(): User[] {
    return [
      {
        id: 'admin-001',
        name: 'Admin User',
        email: 'admin@reprotech.com',
        role: ROLES.ADMIN
      },
      {
        id: 'finance-001',
        name: 'Finance Manager',
        email: 'finance@reprotech.com',
        role: ROLES.FINANCE
      },
      {
        id: 'sales-001',
        name: 'Sales Rep',
        email: 'sales@reprotech.com',
        role: ROLES.SALES
      },
      {
        id: 'viewer-001',
        name: 'Viewer User',
        email: 'viewer@reprotech.com',
        role: ROLES.VIEWER
      }
    ];
  }
}

export default RBACService; 