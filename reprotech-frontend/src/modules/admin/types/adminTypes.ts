import { UserRole } from '@/auth/types';

// Enhanced User Management Types
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  phoneNumber?: string;
  department?: string;
  position?: string;
  employeeId?: string;
  licenseNumber?: string;
  specialization?: string[];
  location?: string;
  timezone?: string;
  language?: string;
  createdAt: string;
  lastLogin?: string;
  lastActivity?: string;
  createdBy: string;
  modifiedBy?: string;
  modifiedAt?: string;
  isOnline: boolean;
  failedLoginAttempts: number;
  accountLocked: boolean;
  mustChangePassword: boolean;
  twoFactorEnabled: boolean;
  permissions: UserPermissions;
  moduleAccess: ModuleAccessConfig;
  dataFilters: DataFilterConfig;
  sessionInfo?: UserSession;
  preferences?: UserPreferences;
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
  LOCKED = 'LOCKED'
}

export interface UserPermissions {
  // Basic Operations
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
  canImport: boolean;
  canBulkOperations: boolean;
  
  // Administrative
  canManageUsers: boolean;
  canManageRoles: boolean;
  canAccessAdmin: boolean;
  canManageSystem: boolean;
  canViewFinancials: boolean;
  canManageFinancials: boolean;
  canAccessAuditLogs: boolean;
  canManageBackups: boolean;
  
  // Clinical & Veterinary
  canPerformProcedures: boolean;
  canAccessPatientData: boolean;
  canModifyTreatments: boolean;
  canViewMedicalRecords: boolean;
  canAccessEmergencyData: boolean;
  canManageBreeding: boolean;
  canAccessVet: boolean;
  canManageVet: boolean;
  
  // Laboratory
  canAccessLab: boolean;
  canManageLab: boolean;
  canOrderTests: boolean;
  canViewTestResults: boolean;
  canModifyTestResults: boolean;
  canManageQualityControl: boolean;
  canAccessLabEquipment: boolean;
  
  // Research & Analytics
  canAccessGenomics: boolean;
  canManageGenomics: boolean;
  canAccessResearch: boolean;
  canManageResearch: boolean;
  canGenerateReports: boolean;
  canAdvancedSearch: boolean;
  
  // Specialized Modules
  canAccessBiobank: boolean;
  canManageBiobank: boolean;
  canAccessInventory: boolean;
  canManageInventory: boolean;
  canAccessHR: boolean;
  canManageHR: boolean;
  canAccessTenders: boolean;
  canManageTenders: boolean;
  
  // Development & Integration
  canAccessDevTools: boolean;
  canManageIntegrations: boolean;
  canModifySchema: boolean;
}

export interface ModuleAccessConfig {
  commandCenter: ModuleAccess;
  animalLifecycle: ModuleAccess;
  reproductionWorkflow: ModuleAccess;
  laboratoryOperations: ModuleAccess;
  geneticIntelligence: ModuleAccess;
  businessOperations: ModuleAccess;
  supplyChain: ModuleAccess;
  researchDevelopment: ModuleAccess;
}

export interface ModuleAccess {
  enabled: boolean;
  permissions: {
    view: boolean;
    edit: boolean;
    delete: boolean;
    manage: boolean;
    export: boolean;
    import: boolean;
  };
  pages: PageAccess[];
  restrictions?: AccessRestriction[];
}

export interface PageAccess {
  pageId: string;
  pageName: string;
  enabled: boolean;
  permissions: {
    view: boolean;
    edit: boolean;
    delete: boolean;
    export: boolean;
  };
  dataFilters?: PageDataFilter[];
}

export interface DataFilterConfig {
  animalFilters: AnimalDataFilter;
  customerFilters: CustomerDataFilter;
  locationFilters: LocationDataFilter;
  departmentFilters: DepartmentDataFilter;
  dateRangeFilters: DateRangeFilter;
  customFilters: CustomDataFilter[];
}

export interface AnimalDataFilter {
  ownCustomersOnly: boolean;
  specificCustomers: string[];
  animalTypes: string[];
  locations: string[];
  projects: string[];
}

export interface CustomerDataFilter {
  ownCustomersOnly: boolean;
  customerCategories: string[];
  geographicRegions: string[];
  assignedOnly: boolean;
}

export interface LocationDataFilter {
  facilities: string[];
  departments: string[];
  laboratories: string[];
  fieldUnits: string[];
}

export interface DepartmentDataFilter {
  allowedDepartments: string[];
  restrictToOwnDepartment: boolean;
  crossDepartmentAccess: boolean;
}

export interface DateRangeFilter {
  maxHistoryDays: number;
  futureAccessDays: number;
  restrictToCurrentYear: boolean;
}

export interface CustomDataFilter {
  id: string;
  name: string;
  field: string;
  operator: FilterOperator;
  value: string | number | boolean;
  description: string;
}

export enum FilterOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  CONTAINS = 'CONTAINS',
  STARTS_WITH = 'STARTS_WITH',
  ENDS_WITH = 'ENDS_WITH',
  GREATER_THAN = 'GREATER_THAN',
  LESS_THAN = 'LESS_THAN',
  IN_LIST = 'IN_LIST',
  NOT_IN_LIST = 'NOT_IN_LIST'
}

export interface PageDataFilter {
  pageId: string;
  filters: CustomDataFilter[];
  inheritFromModule: boolean;
}

export interface AccessRestriction {
  type: 'TIME' | 'IP' | 'LOCATION' | 'DEVICE';
  value: string;
  description: string;
}

export interface UserSession {
  sessionId: string;
  loginTime: string;
  lastActivity: string;
  ipAddress: string;
  userAgent: string;
  location?: string;
  isActive: boolean;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  notifications: NotificationPreferences;
  dashboard: DashboardPreferences;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  categories: {
    security: boolean;
    system: boolean;
    workflow: boolean;
    reports: boolean;
  };
}

export interface DashboardPreferences {
  defaultView: string;
  widgetLayout: string[];
  refreshInterval: number;
}

// Enhanced Role Management Types
export interface AdminRole {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: RoleCategory;
  permissions: UserPermissions;
  moduleAccess: ModuleAccessConfig;
  dataFilters: DataFilterConfig;
  isSystemRole: boolean;
  isCustomRole: boolean;
  createdAt: string;
  createdBy: string;
  modifiedAt?: string;
  modifiedBy?: string;
  userCount: number;
  isActive: boolean;
  restrictions?: RoleRestriction[];
}

export interface RoleRestriction {
  type: 'TIME_BASED' | 'LOCATION_BASED' | 'IP_BASED' | 'SESSION_LIMIT';
  config: Record<string, any>;
  description: string;
}

export enum RoleCategory {
  ADMINISTRATIVE = 'ADMINISTRATIVE',
  CLINICAL = 'CLINICAL',
  LABORATORY = 'LABORATORY',
  BUSINESS = 'BUSINESS',
  RESEARCH = 'RESEARCH',
  CUSTOMER = 'CUSTOMER',
  CUSTOM = 'CUSTOM'
}

// Permission Matrix Types
export interface PermissionMatrix {
  roles: AdminRole[];
  permissions: PermissionDefinition[];
  matrix: PermissionMatrixCell[][];
}

export interface PermissionDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  dependencies?: string[];
}

export interface PermissionMatrixCell {
  roleId: string;
  permissionId: string;
  granted: boolean;
  inherited: boolean;
  source?: string;
}

// Page Configuration Types
export interface PageConfiguration {
  pageId: string;
  moduleName: string;
  pageName: string;
  route: string;
  requiredPermissions: string[];
  dataFilters: PageDataFilter[];
  isEnabled: boolean;
  customizations: PageCustomization[];
}

export interface PageCustomization {
  roleId: string;
  hiddenFields: string[];
  readOnlyFields: string[];
  customActions: CustomAction[];
}

export interface CustomAction {
  id: string;
  name: string;
  icon: string;
  handler: string;
  requiredPermission: string;
}

// User Activity Types
export interface UserActivity {
  id: string;
  userId: string;
  userName: string;
  action: ActivityAction;
  module: string;
  resource?: string;
  resourceId?: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  duration?: number;
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export enum ActivityAction {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
  SEARCH = 'SEARCH',
  REPORT = 'REPORT',
  ADMIN = 'ADMIN',
  BULK_OPERATION = 'BULK_OPERATION'
}

// Bulk Operations Types
export interface BulkUserOperation {
  id: string;
  operation: BulkOperationType;
  userIds: string[];
  parameters: Record<string, any>;
  status: BulkOperationStatus;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
  results?: BulkOperationResult[];
  summary?: BulkOperationSummary;
}

export enum BulkOperationType {
  UPDATE_ROLE = 'UPDATE_ROLE',
  UPDATE_STATUS = 'UPDATE_STATUS',
  UPDATE_PERMISSIONS = 'UPDATE_PERMISSIONS',
  UPDATE_MODULE_ACCESS = 'UPDATE_MODULE_ACCESS',
  UPDATE_DATA_FILTERS = 'UPDATE_DATA_FILTERS',
  SEND_NOTIFICATION = 'SEND_NOTIFICATION',
  RESET_PASSWORD = 'RESET_PASSWORD',
  EXPORT_USERS = 'EXPORT_USERS',
  DELETE_USERS = 'DELETE_USERS'
}

export enum BulkOperationStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export interface BulkOperationResult {
  userId: string;
  userName: string;
  success: boolean;
  error?: string;
}

export interface BulkOperationSummary {
  total: number;
  successful: number;
  failed: number;
  skipped: number;
  errors: string[];
}

// System Statistics Types
export interface SystemStats {
  users: {
    total: number;
    active: number;
    online: number;
    byRole: Record<UserRole, number>;
    byStatus: Record<UserStatus, number>;
    newThisMonth: number;
    loginsTodaybyDay: Record<string, number>;
  };
  activity: {
    totalToday: number;
    totalThisWeek: number;
    totalThisMonth: number;
    byAction: Record<ActivityAction, number>;
    byModule: Record<string, number>;
    peakHours: string[];
  };
  security: {
    failedLogins: number;
    lockedAccounts: number;
    suspiciousActivity: number;
    twoFactorEnabled: number;
  };
  system: {
    uptime: string;
    lastBackup: string;
    systemHealth: 'HEALTHY' | 'WARNING' | 'CRITICAL';
    activeConnections: number;
  };
}

// Search and Filter Types
export interface UserSearchFilters {
  role?: UserRole[];
  status?: UserStatus[];
  department?: string[];
  location?: string[];
  createdDateRange?: {
    start: string;
    end: string;
  };
  lastLoginRange?: {
    start: string;
    end: string;
  };
  isOnline?: boolean;
  twoFactorEnabled?: boolean;
  accountLocked?: boolean;
  searchTerm?: string;
}

export interface UserTableColumn {
  key: string;
  label: string;
  sortable: boolean;
  width?: string;
  visible: boolean;
  type: 'text' | 'badge' | 'date' | 'boolean' | 'action';
}

// Form Types
export interface CreateUserForm {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  position?: string;
  phoneNumber?: string;
  employeeId?: string;
  licenseNumber?: string;
  specialization?: string[];
  location?: string;
  sendWelcomeEmail: boolean;
  mustChangePassword: boolean;
  moduleAccess: ModuleAccessConfig;
  dataFilters: DataFilterConfig;
}

export interface UpdateUserForm extends Partial<CreateUserForm> {
  id: string;
  status?: UserStatus;
}

export interface CreateRoleForm {
  name: string;
  displayName: string;
  description: string;
  category: RoleCategory;
  permissions: UserPermissions;
  moduleAccess: ModuleAccessConfig;
  dataFilters: DataFilterConfig;
  restrictions?: RoleRestriction[];
}

export interface UpdateRoleForm extends Partial<CreateRoleForm> {
  id: string;
}

export interface PasswordResetForm {
  userId: string;
  newPassword?: string;
  mustChangePassword: boolean;
  sendNotification: boolean;
}

// API Response Types
export interface UserListResponse {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface RoleListResponse {
  roles: AdminRole[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface UserStatsResponse {
  stats: SystemStats;
  trends: {
    userGrowth: Array<{ date: string; count: number }>;
    activityTrend: Array<{ date: string; actions: number }>;
    loginPattern: Array<{ hour: number; count: number }>;
  };
}

export interface PermissionMatrixResponse {
  matrix: PermissionMatrix;
  lastUpdated: string;
  updatedBy: string;
} 