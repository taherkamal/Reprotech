export enum UserRole {
  FINANCE_MANAGER = 'FINANCE_MANAGER',
  ACCOUNTANT = 'ACCOUNTANT', 
  BILLING_STAFF = 'BILLING_STAFF',
  DEPARTMENT_HEAD = 'DEPARTMENT_HEAD',
  ADMIN = 'ADMIN'
}

export enum Permission {
  // Dashboard permissions
  VIEW_DASHBOARD = 'VIEW_DASHBOARD',
  VIEW_FINANCIAL_ANALYTICS = 'VIEW_FINANCIAL_ANALYTICS',
  
  // Setup & Configuration permissions
  MANAGE_CHART_OF_ACCOUNTS = 'MANAGE_CHART_OF_ACCOUNTS',
  MANAGE_COST_CENTERS = 'MANAGE_COST_CENTERS',
  MANAGE_SERVICES = 'MANAGE_SERVICES',
  MANAGE_ASSETS = 'MANAGE_ASSETS',
  
  // Operations permissions
  CREATE_INVOICES = 'CREATE_INVOICES',
  MANAGE_PAYMENTS = 'MANAGE_PAYMENTS',
  MANAGE_CONTRACTS = 'MANAGE_CONTRACTS',
  MANAGE_EXPENSE_CLAIMS = 'MANAGE_EXPENSE_CLAIMS',
  MANAGE_PAYROLL_SYNC = 'MANAGE_PAYROLL_SYNC',
  
  // Analysis permissions
  VIEW_LEDGER = 'VIEW_LEDGER',
  VIEW_ADVANCED_ANALYTICS = 'VIEW_ADVANCED_ANALYTICS',
  MANAGE_BUDGETS = 'MANAGE_BUDGETS',
  
  // Integration permissions
  MANAGE_INTEGRATIONS = 'MANAGE_INTEGRATIONS',
  
  // Administrative permissions
  APPROVE_EXPENSES = 'APPROVE_EXPENSES',
  APPROVE_CONTRACTS = 'APPROVE_CONTRACTS',
  VIEW_ALL_DEPARTMENTS = 'VIEW_ALL_DEPARTMENTS',
  EXPORT_REPORTS = 'EXPORT_REPORTS'
}

export interface RolePermissions {
  role: UserRole;
  permissions: Permission[];
  description: string;
  tabAccess: string[];
}

export const ROLE_DEFINITIONS: Record<UserRole, RolePermissions> = {
  [UserRole.FINANCE_MANAGER]: {
    role: UserRole.FINANCE_MANAGER,
    description: 'Full access to all finance modules with management capabilities',
    permissions: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_FINANCIAL_ANALYTICS,
      Permission.MANAGE_CHART_OF_ACCOUNTS,
      Permission.MANAGE_COST_CENTERS,
      Permission.MANAGE_SERVICES,
      Permission.MANAGE_ASSETS,
      Permission.CREATE_INVOICES,
      Permission.MANAGE_PAYMENTS,
      Permission.MANAGE_CONTRACTS,
      Permission.MANAGE_EXPENSE_CLAIMS,
      Permission.MANAGE_PAYROLL_SYNC,
      Permission.VIEW_LEDGER,
      Permission.VIEW_ADVANCED_ANALYTICS,
      Permission.MANAGE_BUDGETS,
      Permission.MANAGE_INTEGRATIONS,
      Permission.APPROVE_EXPENSES,
      Permission.APPROVE_CONTRACTS,
      Permission.VIEW_ALL_DEPARTMENTS,
      Permission.EXPORT_REPORTS
    ],
    tabAccess: [
      'dashboard',
      'chart-accounts',
      'cost-centers', 
      'service-management',
      'assets',
      'enhanced-invoicing',
      'payments',
      'contracts',
      'expense-claims',
      'payroll-sync',
      'ledger',
      'analytics',
      'budgeting',
      'integrations'
    ]
  },
  
  [UserRole.ACCOUNTANT]: {
    role: UserRole.ACCOUNTANT,
    description: 'Core accounting functions with limited management access',
    permissions: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_FINANCIAL_ANALYTICS,
      Permission.MANAGE_CHART_OF_ACCOUNTS,
      Permission.CREATE_INVOICES,
      Permission.MANAGE_PAYMENTS,
      Permission.MANAGE_EXPENSE_CLAIMS,
      Permission.VIEW_LEDGER,
      Permission.VIEW_ADVANCED_ANALYTICS,
      Permission.EXPORT_REPORTS
    ],
    tabAccess: [
      'dashboard',
      'chart-accounts',
      'enhanced-invoicing',
      'payments',
      'expense-claims',
      'ledger',
      'analytics'
    ]
  },
  
  [UserRole.BILLING_STAFF]: {
    role: UserRole.BILLING_STAFF,
    description: 'Focused on invoicing, payments, and customer interactions',
    permissions: [
      Permission.VIEW_DASHBOARD,
      Permission.CREATE_INVOICES,
      Permission.MANAGE_PAYMENTS,
      Permission.MANAGE_EXPENSE_CLAIMS,
      Permission.VIEW_LEDGER,
      Permission.EXPORT_REPORTS
    ],
    tabAccess: [
      'dashboard',
      'enhanced-invoicing',
      'payments',
      'expense-claims',
      'ledger'
    ]
  },
  
  [UserRole.DEPARTMENT_HEAD]: {
    role: UserRole.DEPARTMENT_HEAD,
    description: 'Department-specific financial oversight and budget management',
    permissions: [
      Permission.VIEW_DASHBOARD,
      Permission.VIEW_FINANCIAL_ANALYTICS,
      Permission.MANAGE_EXPENSE_CLAIMS,
      Permission.VIEW_ADVANCED_ANALYTICS,
      Permission.MANAGE_BUDGETS,
      Permission.APPROVE_EXPENSES,
      Permission.EXPORT_REPORTS
    ],
    tabAccess: [
      'dashboard',
      'expense-claims',
      'analytics',
      'budgeting'
    ]
  },
  
  [UserRole.ADMIN]: {
    role: UserRole.ADMIN,
    description: 'Full system access with all administrative privileges',
    permissions: Object.values(Permission),
    tabAccess: [
      'dashboard',
      'chart-accounts',
      'cost-centers',
      'service-management', 
      'assets',
      'enhanced-invoicing',
      'payments',
      'contracts',
      'expense-claims',
      'payroll-sync',
      'ledger',
      'analytics',
      'budgeting',
      'integrations'
    ]
  }
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  avatar?: string;
}

export interface RoleContextType {
  user: User | null;
  hasPermission: (permission: Permission) => boolean;
  hasTabAccess: (tabId: string) => boolean;
  canAccessAllDepartments: () => boolean;
  switchRole: (role: UserRole) => void; // For demo purposes
}

// Helper functions
export const getRolePermissions = (role: UserRole): RolePermissions => {
  return ROLE_DEFINITIONS[role];
};

export const hasPermission = (userRole: UserRole, permission: Permission): boolean => {
  const rolePermissions = getRolePermissions(userRole);
  return rolePermissions.permissions.includes(permission);
};

export const hasTabAccess = (userRole: UserRole, tabId: string): boolean => {
  const rolePermissions = getRolePermissions(userRole);
  return rolePermissions.tabAccess.includes(tabId);
};

export const getAccessibleTabs = (userRole: UserRole): string[] => {
  const rolePermissions = getRolePermissions(userRole);
  return rolePermissions.tabAccess;
};

// Mock users for development
export const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@reprotech.com',
    role: UserRole.FINANCE_MANAGER,
    department: 'Finance',
    avatar: 'SJ'
  },
  {
    id: '2', 
    name: 'Ahmed Al-Rashid',
    email: 'ahmed.alrashid@reprotech.com',
    role: UserRole.ACCOUNTANT,
    department: 'Finance',
    avatar: 'AR'
  },
  {
    id: '3',
    name: 'Maria Garcia',
    email: 'maria.garcia@reprotech.com', 
    role: UserRole.BILLING_STAFF,
    department: 'Finance',
    avatar: 'MG'
  },
  {
    id: '4',
    name: 'Dr. Hassan Ali',
    email: 'hassan.ali@reprotech.com',
    role: UserRole.DEPARTMENT_HEAD,
    department: 'Veterinary Services',
    avatar: 'HA'
  },
  {
    id: '5',
    name: 'System Admin',
    email: 'admin@reprotech.com',
    role: UserRole.ADMIN,
    department: 'IT',
    avatar: 'SA'
  }
]; 