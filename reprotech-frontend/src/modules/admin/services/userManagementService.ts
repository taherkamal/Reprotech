import { UserRole } from '@/auth/types';
import { 
  AdminUser, 
  UserStatus, 
  UserListResponse,
  UserStatsResponse,
  CreateUserForm,
  UpdateUserForm,
  BulkUserOperation,
  UserActivity,
  UserSearchFilters,
  SystemStats,
  UserPermissions,
  ModuleAccessConfig,
  AdminRole,
  RoleCategory,
  ActivityAction,
  BulkOperationType,
  BulkOperationStatus,
  CreateRoleForm,
  UpdateRoleForm,
  PermissionMatrix,
  PermissionMatrixCell,
  PermissionDefinition,
  DataFilterConfig,
  PageAccess,
  ModuleAccess
} from '../types/adminTypes';

// Mock Data
const generateMockUsers = (): AdminUser[] => {
  const departments = ['Veterinary', 'Laboratory', 'Administration', 'Research', 'Customer Service'];
  const locations = ['Main Office', 'Lab A', 'Lab B', 'Field Unit 1', 'Field Unit 2', 'Remote'];
  const specializations = ['Reproduction', 'Genetics', 'Surgery', 'Diagnostics', 'Research'];
  
  const defaultModuleAccess: ModuleAccessConfig = {
    commandCenter: {
      enabled: true,
      permissions: { view: true, edit: false, delete: false, manage: false, export: true, import: false },
      pages: [
        { pageId: 'analytics-dashboard', pageName: 'Analytics Dashboard', enabled: true, permissions: { view: true, edit: false, delete: false, export: true } },
        { pageId: 'realtime-monitoring', pageName: 'Live Monitoring', enabled: true, permissions: { view: true, edit: false, delete: false, export: true } }
      ]
    },
    animalLifecycle: {
      enabled: true,
      permissions: { view: true, edit: true, delete: false, manage: false, export: true, import: true },
      pages: [
        { pageId: 'animals', pageName: 'Animal Registry', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
        { pageId: 'phenotype', pageName: 'Trait Analysis', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } }
      ]
    },
    reproductionWorkflow: {
      enabled: true,
      permissions: { view: true, edit: true, delete: true, manage: true, export: true, import: true },
      pages: [
        { pageId: 'calendar', pageName: 'Reproductive Calendar', enabled: true, permissions: { view: true, edit: true, delete: true, export: true } },
        { pageId: 'breeding', pageName: 'Breeding Programs', enabled: true, permissions: { view: true, edit: true, delete: true, export: true } }
      ]
    },
    laboratoryOperations: {
      enabled: true,
      permissions: { view: true, edit: true, delete: false, manage: true, export: true, import: true },
      pages: [
        { pageId: 'sample-management', pageName: 'Sample Management', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
        { pageId: 'laboratory', pageName: 'Laboratory Hub', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } }
      ]
    },
    geneticIntelligence: {
      enabled: false,
      permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
      pages: []
    },
    businessOperations: {
      enabled: false,
      permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
      pages: []
    },
    supplyChain: {
      enabled: false,
      permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
      pages: []
    },
    researchDevelopment: {
      enabled: false,
      permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false },
      pages: []
    }
  };

  const mockUsers: AdminUser[] = [
    {
      id: 'usr-001',
      email: 'admin@reprotech.com',
      name: 'System Administrator',
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
      phoneNumber: '+1-555-0101',
      department: 'Administration',
      position: 'System Administrator',
      employeeId: 'EMP-001',
      location: 'Main Office',
      timezone: 'America/New_York',
      language: 'en',
      createdAt: '2024-01-15T08:00:00Z',
      lastLogin: '2025-01-07T14:30:00Z',
      lastActivity: '2025-01-07T15:45:00Z',
      createdBy: 'system',
      isOnline: true,
      failedLoginAttempts: 0,
      accountLocked: false,
      mustChangePassword: false,
      twoFactorEnabled: true,
      permissions: {
        canView: true, canEdit: true, canDelete: true, canExport: true, canImport: true, canBulkOperations: true,
        canManageUsers: true, canManageRoles: true, canAccessAdmin: true, canManageSystem: true,
        canViewFinancials: true, canManageFinancials: true, canAccessAuditLogs: true, canManageBackups: true,
        canPerformProcedures: true, canAccessPatientData: true, canModifyTreatments: true, canViewMedicalRecords: true,
        canAccessEmergencyData: true, canManageBreeding: true, canAccessVet: true, canManageVet: true,
        canAccessLab: true, canManageLab: true, canOrderTests: true, canViewTestResults: true, canModifyTestResults: true,
        canManageQualityControl: true, canAccessLabEquipment: true, canAccessGenomics: true, canManageGenomics: true,
        canAccessResearch: true, canManageResearch: true, canGenerateReports: true, canAdvancedSearch: true,
        canAccessBiobank: true, canManageBiobank: true, canAccessInventory: true, canManageInventory: true,
        canAccessHR: true, canManageHR: true, canAccessTenders: true, canManageTenders: true,
        canAccessDevTools: true, canManageIntegrations: true, canModifySchema: true
      },
      moduleAccess: {
        ...defaultModuleAccess,
        geneticIntelligence: { ...defaultModuleAccess.geneticIntelligence, enabled: true, permissions: { view: true, edit: true, delete: true, manage: true, export: true, import: true } },
        businessOperations: { ...defaultModuleAccess.businessOperations, enabled: true, permissions: { view: true, edit: true, delete: true, manage: true, export: true, import: true } },
        supplyChain: { ...defaultModuleAccess.supplyChain, enabled: true, permissions: { view: true, edit: true, delete: true, manage: true, export: true, import: true } },
        researchDevelopment: { ...defaultModuleAccess.researchDevelopment, enabled: true, permissions: { view: true, edit: true, delete: true, manage: true, export: true, import: true } }
      },
      sessionInfo: {
        sessionId: 'sess-001',
        loginTime: '2025-01-07T14:30:00Z',
        lastActivity: '2025-01-07T15:45:00Z',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        location: 'New York, USA',
        isActive: true
      }
    },
    {
      id: 'usr-002',
      email: 'dr.smith@reprotech.com',
      name: 'Dr. Michael Smith',
      firstName: 'Michael',
      lastName: 'Smith',
      role: UserRole.VETERINARIAN,
      status: UserStatus.ACTIVE,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael',
      phoneNumber: '+1-555-0102',
      department: 'Veterinary',
      position: 'Senior Veterinarian',
      employeeId: 'EMP-002',
      licenseNumber: 'VET-2024-001',
      specialization: ['Reproduction', 'Surgery'],
      location: 'Main Office',
      timezone: 'America/New_York',
      language: 'en',
      createdAt: '2024-01-20T10:00:00Z',
      lastLogin: '2025-01-07T13:15:00Z',
      lastActivity: '2025-01-07T15:20:00Z',
      createdBy: 'usr-001',
      isOnline: true,
      failedLoginAttempts: 0,
      accountLocked: false,
      mustChangePassword: false,
      twoFactorEnabled: true,
      permissions: {
        canView: true, canEdit: true, canDelete: true, canExport: true, canImport: true, canBulkOperations: true,
        canManageUsers: false, canManageRoles: false, canAccessAdmin: false, canManageSystem: false,
        canViewFinancials: true, canManageFinancials: false, canAccessAuditLogs: false, canManageBackups: false,
        canPerformProcedures: true, canAccessPatientData: true, canModifyTreatments: true, canViewMedicalRecords: true,
        canAccessEmergencyData: true, canManageBreeding: true, canAccessVet: true, canManageVet: true,
        canAccessLab: true, canManageLab: false, canOrderTests: true, canViewTestResults: true, canModifyTestResults: false,
        canManageQualityControl: false, canAccessLabEquipment: true, canAccessGenomics: true, canManageGenomics: true,
        canAccessResearch: true, canManageResearch: true, canGenerateReports: true, canAdvancedSearch: true,
        canAccessBiobank: true, canManageBiobank: false, canAccessInventory: true, canManageInventory: false,
        canAccessHR: false, canManageHR: false, canAccessTenders: false, canManageTenders: false,
        canAccessDevTools: false, canManageIntegrations: false, canModifySchema: false
      },
      moduleAccess: {
        ...defaultModuleAccess,
        geneticIntelligence: { ...defaultModuleAccess.geneticIntelligence, enabled: true, permissions: { view: true, edit: true, delete: false, manage: true, export: true, import: false } }
      }
    },
    {
      id: 'usr-003',
      email: 'lab.tech@reprotech.com',
      name: 'Emma Wilson',
      firstName: 'Emma',
      lastName: 'Wilson',
      role: UserRole.LAB_TECHNICIAN,
      status: UserStatus.ACTIVE,
      phoneNumber: '+1-555-0103',
      department: 'Laboratory',
      position: 'Senior Lab Technician',
      employeeId: 'EMP-003',
      specialization: ['Genetics', 'Diagnostics'],
      location: 'Lab A',
      timezone: 'America/New_York',
      language: 'en',
      createdAt: '2024-02-01T09:00:00Z',
      lastLogin: '2025-01-07T12:00:00Z',
      lastActivity: '2025-01-07T14:30:00Z',
      createdBy: 'usr-001',
      isOnline: false,
      failedLoginAttempts: 0,
      accountLocked: false,
      mustChangePassword: false,
      twoFactorEnabled: false,
      permissions: {
        canView: true, canEdit: true, canDelete: false, canExport: true, canImport: true, canBulkOperations: true,
        canManageUsers: false, canManageRoles: false, canAccessAdmin: false, canManageSystem: false,
        canViewFinancials: false, canManageFinancials: false, canAccessAuditLogs: false, canManageBackups: false,
        canPerformProcedures: false, canAccessPatientData: true, canModifyTreatments: false, canViewMedicalRecords: true,
        canAccessEmergencyData: false, canManageBreeding: false, canAccessVet: false, canManageVet: false,
        canAccessLab: true, canManageLab: true, canOrderTests: true, canViewTestResults: true, canModifyTestResults: true,
        canManageQualityControl: true, canAccessLabEquipment: true, canAccessGenomics: true, canManageGenomics: false,
        canAccessResearch: true, canManageResearch: false, canGenerateReports: true, canAdvancedSearch: true,
        canAccessBiobank: true, canManageBiobank: true, canAccessInventory: true, canManageInventory: true,
        canAccessHR: false, canManageHR: false, canAccessTenders: false, canManageTenders: false,
        canAccessDevTools: false, canManageIntegrations: false, canModifySchema: false
      },
      moduleAccess: defaultModuleAccess
    },
    {
      id: 'usr-004',
      email: 'customer@farmxyz.com',
      name: 'John Farmer',
      firstName: 'John',
      lastName: 'Farmer',
      role: UserRole.CUSTOMER,
      status: UserStatus.ACTIVE,
      phoneNumber: '+1-555-0104',
      department: 'Customer',
      position: 'Farm Owner',
      location: 'Remote',
      timezone: 'America/Chicago',
      language: 'en',
      createdAt: '2024-03-15T11:00:00Z',
      lastLogin: '2025-01-06T16:00:00Z',
      lastActivity: '2025-01-06T16:45:00Z',
      createdBy: 'usr-002',
      isOnline: false,
      failedLoginAttempts: 1,
      accountLocked: false,
      mustChangePassword: false,
      twoFactorEnabled: false,
      permissions: {
        canView: true, canEdit: false, canDelete: false, canExport: true, canImport: false, canBulkOperations: false,
        canManageUsers: false, canManageRoles: false, canAccessAdmin: false, canManageSystem: false,
        canViewFinancials: false, canManageFinancials: false, canAccessAuditLogs: false, canManageBackups: false,
        canPerformProcedures: false, canAccessPatientData: false, canModifyTreatments: false, canViewMedicalRecords: false,
        canAccessEmergencyData: false, canManageBreeding: false, canAccessVet: false, canManageVet: false,
        canAccessLab: false, canManageLab: false, canOrderTests: false, canViewTestResults: true, canModifyTestResults: false,
        canManageQualityControl: false, canAccessLabEquipment: false, canAccessGenomics: false, canManageGenomics: false,
        canAccessResearch: false, canManageResearch: false, canGenerateReports: false, canAdvancedSearch: false,
        canAccessBiobank: false, canManageBiobank: false, canAccessInventory: false, canManageInventory: false,
        canAccessHR: false, canManageHR: false, canAccessTenders: false, canManageTenders: false,
        canAccessDevTools: false, canManageIntegrations: false, canModifySchema: false
      },
      moduleAccess: {
        commandCenter: { enabled: true, permissions: { view: true, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] },
        animalLifecycle: { enabled: true, permissions: { view: true, edit: false, delete: false, manage: false, export: true, import: false }, pages: [] },
        reproductionWorkflow: { enabled: false, permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] },
        laboratoryOperations: { enabled: false, permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] },
        geneticIntelligence: { enabled: false, permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] },
        businessOperations: { enabled: false, permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] },
        supplyChain: { enabled: false, permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] },
        researchDevelopment: { enabled: false, permissions: { view: false, edit: false, delete: false, manage: false, export: false, import: false }, pages: [] }
      }
    },
    {
      id: 'usr-005',
      email: 'researcher@reprotech.com',
      name: 'Dr. Lisa Chen',
      firstName: 'Lisa',
      lastName: 'Chen',
      role: UserRole.VETERINARIAN,
      status: UserStatus.SUSPENDED,
      phoneNumber: '+1-555-0105',
      department: 'Research',
      position: 'Research Scientist',
      employeeId: 'EMP-005',
      licenseNumber: 'VET-2024-005',
      specialization: ['Research', 'Genetics'],
      location: 'Lab B',
      timezone: 'America/Los_Angeles',
      language: 'en',
      createdAt: '2024-04-10T14:00:00Z',
      lastLogin: '2025-01-05T10:00:00Z',
      createdBy: 'usr-001',
      isOnline: false,
      failedLoginAttempts: 5,
      accountLocked: true,
      mustChangePassword: true,
      twoFactorEnabled: false,
      permissions: {
        canView: true, canEdit: true, canDelete: false, canExport: true, canImport: false, canBulkOperations: false,
        canManageUsers: false, canManageRoles: false, canAccessAdmin: false, canManageSystem: false,
        canViewFinancials: false, canManageFinancials: false, canAccessAuditLogs: false, canManageBackups: false,
        canPerformProcedures: false, canAccessPatientData: true, canModifyTreatments: false, canViewMedicalRecords: true,
        canAccessEmergencyData: false, canManageBreeding: false, canAccessVet: true, canManageVet: false,
        canAccessLab: true, canManageLab: false, canOrderTests: false, canViewTestResults: true, canModifyTestResults: false,
        canManageQualityControl: false, canAccessLabEquipment: false, canAccessGenomics: true, canManageGenomics: false,
        canAccessResearch: true, canManageResearch: true, canGenerateReports: true, canAdvancedSearch: true,
        canAccessBiobank: true, canManageBiobank: false, canAccessInventory: false, canManageInventory: false,
        canAccessHR: false, canManageHR: false, canAccessTenders: false, canManageTenders: false,
        canAccessDevTools: false, canManageIntegrations: false, canModifySchema: false
      },
      moduleAccess: {
        ...defaultModuleAccess,
        geneticIntelligence: { ...defaultModuleAccess.geneticIntelligence, enabled: true, permissions: { view: true, edit: false, delete: false, manage: false, export: true, import: false } },
        researchDevelopment: { ...defaultModuleAccess.researchDevelopment, enabled: true, permissions: { view: true, edit: true, delete: false, manage: true, export: true, import: false } }
      }
    }
  ];

  return mockUsers;
};

const generateMockActivity = (): UserActivity[] => {
  const actions = Object.values(ActivityAction);
  const modules = ['animals', 'laboratory', 'genomics', 'admin', 'breeding', 'ultrasound'];
  const users = generateMockUsers();
  
  const activities: UserActivity[] = [];
  
  for (let i = 0; i < 50; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const module = modules[Math.floor(Math.random() * modules.length)];
    
    activities.push({
      id: `act-${String(i + 1).padStart(3, '0')}`,
      userId: user.id,
      userName: user.name,
      action,
      module,
      resource: `${module}_resource`,
      resourceId: `res-${i + 1}`,
      description: `User ${action.toLowerCase()} operation in ${module} module`,
      ipAddress: `192.168.1.${100 + (i % 155)}`,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      duration: Math.floor(Math.random() * 300) + 10,
      success: Math.random() > 0.1,
      metadata: { action: action, module: module }
    });
  }
  
  return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

// Service Class
export class UserManagementService {
  private static instance: UserManagementService;
  private mockUsers: AdminUser[] = generateMockUsers();
  private mockActivity: UserActivity[] = generateMockActivity();
  private mockBulkOperations: BulkUserOperation[] = [];

  public static getInstance(): UserManagementService {
    if (!UserManagementService.instance) {
      UserManagementService.instance = new UserManagementService();
    }
    return UserManagementService.instance;
  }

  // User Management Methods
  async getUsers(
    page: number = 1,
    pageSize: number = 10,
    filters?: UserSearchFilters
  ): Promise<UserListResponse> {
    await this.delay(500); // Simulate network delay
    
    let filteredUsers = [...this.mockUsers];
    
    // Apply filters
    if (filters) {
      if (filters.role?.length) {
        filteredUsers = filteredUsers.filter(user => filters.role!.includes(user.role));
      }
      if (filters.status?.length) {
        filteredUsers = filteredUsers.filter(user => filters.status!.includes(user.status));
      }
      if (filters.department?.length) {
        filteredUsers = filteredUsers.filter(user => 
          user.department && filters.department!.includes(user.department)
        );
      }
      if (filters.isOnline !== undefined) {
        filteredUsers = filteredUsers.filter(user => user.isOnline === filters.isOnline);
      }
      if (filters.searchTerm) {
        const term = filters.searchTerm.toLowerCase();
        filteredUsers = filteredUsers.filter(user =>
          user.name.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term) ||
          user.employeeId?.toLowerCase().includes(term)
        );
      }
    }
    
    const total = filteredUsers.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const users = filteredUsers.slice(startIndex, endIndex);
    
    return {
      users,
      total,
      page,
      pageSize,
      hasNext: endIndex < total,
      hasPrevious: page > 1
    };
  }

  async getUserById(id: string): Promise<AdminUser | null> {
    await this.delay(200);
    return this.mockUsers.find(user => user.id === id) || null;
  }

  async createUser(userData: CreateUserForm): Promise<AdminUser> {
    await this.delay(800);
    
    const newUser: AdminUser = {
      id: `usr-${String(this.mockUsers.length + 1).padStart(3, '0')}`,
      email: userData.email,
      name: `${userData.firstName} ${userData.lastName}`,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role,
      status: UserStatus.PENDING,
      phoneNumber: userData.phoneNumber,
      department: userData.department,
      position: userData.position,
      employeeId: userData.employeeId,
      licenseNumber: userData.licenseNumber,
      specialization: userData.specialization,
      location: userData.location,
      timezone: 'America/New_York',
      language: 'en',
      createdAt: new Date().toISOString(),
      createdBy: 'current-user-id',
      isOnline: false,
      failedLoginAttempts: 0,
      accountLocked: false,
      mustChangePassword: userData.mustChangePassword,
      twoFactorEnabled: false,
      permissions: this.getDefaultPermissionsByRole(userData.role),
      moduleAccess: userData.moduleAccess
    };
    
    this.mockUsers.push(newUser);
    return newUser;
  }

  async updateUser(id: string, userData: UpdateUserForm): Promise<AdminUser> {
    await this.delay(600);
    
    const userIndex = this.mockUsers.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    const existingUser = this.mockUsers[userIndex];
    const updatedUser: AdminUser = {
      ...existingUser,
      ...userData,
      name: userData.firstName && userData.lastName ? 
        `${userData.firstName} ${userData.lastName}` : existingUser.name,
      modifiedAt: new Date().toISOString(),
      modifiedBy: 'current-user-id'
    };
    
    this.mockUsers[userIndex] = updatedUser;
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    await this.delay(400);
    
    const userIndex = this.mockUsers.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    this.mockUsers.splice(userIndex, 1);
  }

  async bulkUpdateUsers(userIds: string[], updates: Partial<AdminUser>): Promise<BulkUserOperation> {
    await this.delay(1000);
    
    const operation: BulkUserOperation = {
      id: `bulk-${Date.now()}`,
      operation: BulkOperationType.UPDATE_PERMISSIONS,
      userIds,
      parameters: updates,
      status: BulkOperationStatus.COMPLETED,
      createdBy: 'current-user-id',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      results: userIds.map(id => {
        const user = this.mockUsers.find(u => u.id === id);
        return {
          userId: id,
          userName: user?.name || 'Unknown',
          success: true
        };
      }),
      summary: {
        total: userIds.length,
        successful: userIds.length,
        failed: 0,
        skipped: 0,
        errors: []
      }
    };
    
    // Apply updates
    userIds.forEach(id => {
      const userIndex = this.mockUsers.findIndex(user => user.id === id);
      if (userIndex !== -1) {
        this.mockUsers[userIndex] = {
          ...this.mockUsers[userIndex],
          ...updates,
          modifiedAt: new Date().toISOString(),
          modifiedBy: 'current-user-id'
        };
      }
    });
    
    this.mockBulkOperations.push(operation);
    return operation;
  }

  // Statistics and Analytics
  async getSystemStats(): Promise<UserStatsResponse> {
    await this.delay(300);
    
    const users = this.mockUsers;
    const activities = this.mockActivity;
    
    const stats: SystemStats = {
      users: {
        total: users.length,
        active: users.filter(u => u.status === UserStatus.ACTIVE).length,
        online: users.filter(u => u.isOnline).length,
        byRole: {
          [UserRole.ADMIN]: users.filter(u => u.role === UserRole.ADMIN).length,
          [UserRole.VETERINARIAN]: users.filter(u => u.role === UserRole.VETERINARIAN).length,
          [UserRole.LAB_TECHNICIAN]: users.filter(u => u.role === UserRole.LAB_TECHNICIAN).length,
          [UserRole.CUSTOMER]: users.filter(u => u.role === UserRole.CUSTOMER).length,
          [UserRole.VIEWER]: users.filter(u => u.role === UserRole.VIEWER).length
        },
        byStatus: {
          [UserStatus.ACTIVE]: users.filter(u => u.status === UserStatus.ACTIVE).length,
          [UserStatus.INACTIVE]: users.filter(u => u.status === UserStatus.INACTIVE).length,
          [UserStatus.SUSPENDED]: users.filter(u => u.status === UserStatus.SUSPENDED).length,
          [UserStatus.PENDING]: users.filter(u => u.status === UserStatus.PENDING).length,
          [UserStatus.LOCKED]: users.filter(u => u.status === UserStatus.LOCKED).length
        },
        newThisMonth: users.filter(u => {
          const created = new Date(u.createdAt);
          const now = new Date();
          return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
        }).length,
        loginsTodaybyDay: {}
      },
      activity: {
        totalToday: activities.filter(a => {
          const activityDate = new Date(a.timestamp);
          const today = new Date();
          return activityDate.toDateString() === today.toDateString();
        }).length,
        totalThisWeek: activities.filter(a => {
          const activityDate = new Date(a.timestamp);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return activityDate > weekAgo;
        }).length,
        totalThisMonth: activities.filter(a => {
          const activityDate = new Date(a.timestamp);
          const now = new Date();
          return activityDate.getMonth() === now.getMonth() && activityDate.getFullYear() === now.getFullYear();
        }).length,
        byAction: activities.reduce((acc, activity) => {
          acc[activity.action] = (acc[activity.action] || 0) + 1;
          return acc;
        }, {} as Record<ActivityAction, number>),
        byModule: activities.reduce((acc, activity) => {
          acc[activity.module] = (acc[activity.module] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        peakHours: ['09:00', '14:00', '16:00']
      },
      security: {
        failedLogins: users.reduce((sum, user) => sum + user.failedLoginAttempts, 0),
        lockedAccounts: users.filter(u => u.accountLocked).length,
        suspiciousActivity: 3,
        twoFactorEnabled: users.filter(u => u.twoFactorEnabled).length
      },
      system: {
        uptime: '99.9%',
        lastBackup: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        systemHealth: 'HEALTHY',
        activeConnections: users.filter(u => u.isOnline).length
      }
    };
    
    return {
      stats,
      trends: {
        userGrowth: this.generateTrendData(30, 'growth'),
        activityTrend: this.generateTrendData(7, 'activity'),
        loginPattern: this.generateHourlyPattern()
      }
    };
  }

  async getUserActivity(userId?: string, limit: number = 50): Promise<UserActivity[]> {
    await this.delay(300);
    
    let activities = [...this.mockActivity];
    
    if (userId) {
      activities = activities.filter(a => a.userId === userId);
    }
    
    return activities.slice(0, limit);
  }

  // Helper Methods
  private getDefaultPermissionsByRole(role: UserRole): UserPermissions {
    const basePermissions: UserPermissions = {
      canView: false, canEdit: false, canDelete: false, canExport: false, canImport: false, canBulkOperations: false,
      canManageUsers: false, canManageRoles: false, canAccessAdmin: false, canManageSystem: false,
      canViewFinancials: false, canManageFinancials: false, canAccessAuditLogs: false, canManageBackups: false,
      canPerformProcedures: false, canAccessPatientData: false, canModifyTreatments: false, canViewMedicalRecords: false,
      canAccessEmergencyData: false, canManageBreeding: false, canAccessVet: false, canManageVet: false,
      canAccessLab: false, canManageLab: false, canOrderTests: false, canViewTestResults: false, canModifyTestResults: false,
      canManageQualityControl: false, canAccessLabEquipment: false, canAccessGenomics: false, canManageGenomics: false,
      canAccessResearch: false, canManageResearch: false, canGenerateReports: false, canAdvancedSearch: false,
      canAccessBiobank: false, canManageBiobank: false, canAccessInventory: false, canManageInventory: false,
      canAccessHR: false, canManageHR: false, canAccessTenders: false, canManageTenders: false,
      canAccessDevTools: false, canManageIntegrations: false, canModifySchema: false
    };

    switch (role) {
      case UserRole.ADMIN:
        return Object.keys(basePermissions).reduce((acc, key) => {
          acc[key as keyof UserPermissions] = true;
          return acc;
        }, {} as UserPermissions);
      
      case UserRole.VETERINARIAN:
        return {
          ...basePermissions,
          canView: true, canEdit: true, canDelete: true, canExport: true, canImport: true, canBulkOperations: true,
          canViewFinancials: true, canPerformProcedures: true, canAccessPatientData: true, canModifyTreatments: true,
          canViewMedicalRecords: true, canAccessEmergencyData: true, canManageBreeding: true, canAccessVet: true, canManageVet: true,
          canAccessLab: true, canOrderTests: true, canViewTestResults: true, canAccessGenomics: true, canManageGenomics: true,
          canAccessResearch: true, canManageResearch: true, canGenerateReports: true, canAdvancedSearch: true,
          canAccessBiobank: true, canAccessInventory: true
        };
      
      case UserRole.LAB_TECHNICIAN:
        return {
          ...basePermissions,
          canView: true, canEdit: true, canExport: true, canImport: true, canBulkOperations: true,
          canAccessPatientData: true, canViewMedicalRecords: true, canAccessLab: true, canManageLab: true,
          canOrderTests: true, canViewTestResults: true, canModifyTestResults: true, canManageQualityControl: true,
          canAccessLabEquipment: true, canAccessGenomics: true, canAccessResearch: true, canGenerateReports: true,
          canAdvancedSearch: true, canAccessBiobank: true, canManageBiobank: true, canAccessInventory: true, canManageInventory: true
        };
      
      case UserRole.CUSTOMER:
        return {
          ...basePermissions,
          canView: true, canExport: true, canViewTestResults: true
        };
      
      default:
        return basePermissions;
    }
  }

  private generateTrendData(days: number, type: 'growth' | 'activity'): Array<{ date: string; count: number }> {
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const count = type === 'growth' ? 
        Math.floor(Math.random() * 5) + 1 : 
        Math.floor(Math.random() * 50) + 10;
      data.push({
        date: date.toISOString().split('T')[0],
        count
      });
    }
    return data;
  }

  private generateHourlyPattern(): Array<{ hour: number; count: number }> {
    const pattern = [];
    for (let hour = 0; hour < 24; hour++) {
      let count = Math.floor(Math.random() * 20);
      // Simulate business hours peak
      if (hour >= 8 && hour <= 18) {
        count += Math.floor(Math.random() * 30) + 10;
      }
      pattern.push({ hour, count });
    }
    return pattern;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const userManagementService = UserManagementService.getInstance();

// Enhanced Role Management
export const roleManagementService = {
  // Get all roles
  async getRoles(): Promise<AdminRole[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockRoles);
      }, 300);
    });
  },

  // Create new role
  async createRole(roleData: CreateRoleForm): Promise<AdminRole> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if role name already exists
        const existingRole = mockRoles.find(r => r.name === roleData.name);
        if (existingRole) {
          reject(new Error('Role name already exists'));
          return;
        }

        const newRole: AdminRole = {
          id: `role-${Date.now()}`,
          ...roleData,
          isSystemRole: false,
          isCustomRole: true,
          createdAt: new Date().toISOString(),
          createdBy: 'current-user-id',
          userCount: 0,
          isActive: true,
          restrictions: roleData.restrictions || []
        };

        mockRoles.push(newRole);
        resolve(newRole);
      }, 500);
    });
  },

  // Update existing role
  async updateRole(roleData: UpdateRoleForm): Promise<AdminRole> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const roleIndex = mockRoles.findIndex(r => r.id === roleData.id);
        if (roleIndex === -1) {
          reject(new Error('Role not found'));
          return;
        }

        const updatedRole: AdminRole = {
          ...mockRoles[roleIndex],
          ...roleData,
          modifiedAt: new Date().toISOString(),
          modifiedBy: 'current-user-id'
        };

        mockRoles[roleIndex] = updatedRole;
        resolve(updatedRole);
      }, 500);
    });
  },

  // Delete role
  async deleteRole(roleId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const roleIndex = mockRoles.findIndex(r => r.id === roleId);
        if (roleIndex === -1) {
          reject(new Error('Role not found'));
          return;
        }

        const role = mockRoles[roleIndex];
        if (role.isSystemRole) {
          reject(new Error('Cannot delete system role'));
          return;
        }

        if (role.userCount > 0) {
          reject(new Error('Cannot delete role with active users'));
          return;
        }

        mockRoles.splice(roleIndex, 1);
        resolve();
      }, 500);
    });
  },

  // Get role by ID
  async getRoleById(roleId: string): Promise<AdminRole | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const role = mockRoles.find(r => r.id === roleId);
        resolve(role || null);
      }, 200);
    });
  },

  // Clone role
  async cloneRole(roleId: string, newName: string): Promise<AdminRole> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const sourceRole = mockRoles.find(r => r.id === roleId);
        if (!sourceRole) {
          reject(new Error('Source role not found'));
          return;
        }

        const clonedRole: AdminRole = {
          ...sourceRole,
          id: `role-${Date.now()}`,
          name: newName,
          displayName: `${newName} (Copy)`,
          isSystemRole: false,
          isCustomRole: true,
          createdAt: new Date().toISOString(),
          createdBy: 'current-user-id',
          userCount: 0,
          modifiedAt: undefined,
          modifiedBy: undefined
        };

        mockRoles.push(clonedRole);
        resolve(clonedRole);
      }, 500);
    });
  }
};

// Permission Matrix Service
export const permissionMatrixService = {
  // Get permission matrix
  async getPermissionMatrix(): Promise<PermissionMatrix> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const matrix = generatePermissionMatrix();
        resolve(matrix);
      }, 500);
    });
  },

  // Update permission matrix
  async updatePermissionMatrix(updates: PermissionMatrixCell[]): Promise<PermissionMatrix> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Apply updates to roles
        updates.forEach(update => {
          const role = mockRoles.find(r => r.id === update.roleId);
          if (role) {
            // Update the permission in the role
            const permissionKey = update.permissionId as keyof UserPermissions;
            if (permissionKey in role.permissions) {
              (role.permissions as any)[permissionKey] = update.granted;
            }
          }
        });

        const matrix = generatePermissionMatrix();
        resolve(matrix);
      }, 500);
    });
  },

  // Get permission definitions
  async getPermissionDefinitions(): Promise<PermissionDefinition[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockPermissionDefinitions);
      }, 200);
    });
  }
};

// Mock data for roles
const mockRoles: AdminRole[] = [
  {
    id: 'role-1',
    name: 'super_admin',
    displayName: 'Super Administrator',
    description: 'Full system access with all permissions',
    category: RoleCategory.ADMINISTRATIVE,
    permissions: {
      canView: true,
      canEdit: true,
      canDelete: true,
      canExport: true,
      canImport: true,
      canBulkOperations: true,
      canManageUsers: true,
      canManageRoles: true,
      canAccessAdmin: true,
      canManageSystem: true,
      canViewFinancials: true,
      canManageFinancials: true,
      canAccessAuditLogs: true,
      canManageBackups: true,
      canPerformProcedures: true,
      canAccessPatientData: true,
      canModifyTreatments: true,
      canViewMedicalRecords: true,
      canAccessEmergencyData: true,
      canManageBreeding: true,
      canAccessVet: true,
      canManageVet: true,
      canAccessLab: true,
      canManageLab: true,
      canOrderTests: true,
      canViewTestResults: true,
      canModifyTestResults: true,
      canManageQualityControl: true,
      canAccessLabEquipment: true,
      canAccessGenomics: true,
      canManageGenomics: true,
      canAccessResearch: true,
      canManageResearch: true,
      canGenerateReports: true,
      canAdvancedSearch: true,
      canAccessBiobank: true,
      canManageBiobank: true,
      canAccessInventory: true,
      canManageInventory: true,
      canAccessHR: true,
      canManageHR: true,
      canAccessTenders: true,
      canManageTenders: true,
      canAccessDevTools: true,
      canManageIntegrations: true,
      canModifySchema: true
    },
    moduleAccess: generateFullModuleAccess(),
    dataFilters: generateFullDataFilters(),
    isSystemRole: true,
    isCustomRole: false,
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'system',
    userCount: 1,
    isActive: true,
    restrictions: []
  },
  {
    id: 'role-2',
    name: 'veterinarian',
    displayName: 'Veterinarian',
    description: 'Clinical access with patient management capabilities',
    category: RoleCategory.CLINICAL,
    permissions: {
      canView: true,
      canEdit: true,
      canDelete: false,
      canExport: true,
      canImport: false,
      canBulkOperations: false,
      canManageUsers: false,
      canManageRoles: false,
      canAccessAdmin: false,
      canManageSystem: false,
      canViewFinancials: false,
      canManageFinancials: false,
      canAccessAuditLogs: false,
      canManageBackups: false,
      canPerformProcedures: true,
      canAccessPatientData: true,
      canModifyTreatments: true,
      canViewMedicalRecords: true,
      canAccessEmergencyData: true,
      canManageBreeding: true,
      canAccessVet: true,
      canManageVet: false,
      canAccessLab: true,
      canManageLab: false,
      canOrderTests: true,
      canViewTestResults: true,
      canModifyTestResults: false,
      canManageQualityControl: false,
      canAccessLabEquipment: false,
      canAccessGenomics: true,
      canManageGenomics: false,
      canAccessResearch: false,
      canManageResearch: false,
      canGenerateReports: true,
      canAdvancedSearch: true,
      canAccessBiobank: true,
      canManageBiobank: false,
      canAccessInventory: true,
      canManageInventory: false,
      canAccessHR: false,
      canManageHR: false,
      canAccessTenders: false,
      canManageTenders: false,
      canAccessDevTools: false,
      canManageIntegrations: false,
      canModifySchema: false
    },
    moduleAccess: generateVeterinarianModuleAccess(),
    dataFilters: generateVeterinarianDataFilters(),
    isSystemRole: true,
    isCustomRole: false,
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'system',
    userCount: 3,
    isActive: true,
    restrictions: []
  },
  {
    id: 'role-3',
    name: 'lab_technician',
    displayName: 'Laboratory Technician',
    description: 'Laboratory operations and sample management',
    category: RoleCategory.LABORATORY,
    permissions: {
      canView: true,
      canEdit: true,
      canDelete: false,
      canExport: true,
      canImport: true,
      canBulkOperations: true,
      canManageUsers: false,
      canManageRoles: false,
      canAccessAdmin: false,
      canManageSystem: false,
      canViewFinancials: false,
      canManageFinancials: false,
      canAccessAuditLogs: false,
      canManageBackups: false,
      canPerformProcedures: false,
      canAccessPatientData: true,
      canModifyTreatments: false,
      canViewMedicalRecords: true,
      canAccessEmergencyData: false,
      canManageBreeding: false,
      canAccessVet: false,
      canManageVet: false,
      canAccessLab: true,
      canManageLab: true,
      canOrderTests: false,
      canViewTestResults: true,
      canModifyTestResults: true,
      canManageQualityControl: true,
      canAccessLabEquipment: true,
      canAccessGenomics: true,
      canManageGenomics: false,
      canAccessResearch: true,
      canManageResearch: false,
      canGenerateReports: true,
      canAdvancedSearch: true,
      canAccessBiobank: true,
      canManageBiobank: true,
      canAccessInventory: true,
      canManageInventory: true,
      canAccessHR: false,
      canManageHR: false,
      canAccessTenders: false,
      canManageTenders: false,
      canAccessDevTools: false,
      canManageIntegrations: false,
      canModifySchema: false
    },
    moduleAccess: generateLabTechnicianModuleAccess(),
    dataFilters: generateLabTechnicianDataFilters(),
    isSystemRole: true,
    isCustomRole: false,
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'system',
    userCount: 2,
    isActive: true,
    restrictions: []
  },
  {
    id: 'role-4',
    name: 'customer',
    displayName: 'Customer',
    description: 'Customer portal access with limited permissions',
    category: RoleCategory.CUSTOMER,
    permissions: {
      canView: true,
      canEdit: false,
      canDelete: false,
      canExport: false,
      canImport: false,
      canBulkOperations: false,
      canManageUsers: false,
      canManageRoles: false,
      canAccessAdmin: false,
      canManageSystem: false,
      canViewFinancials: true,
      canManageFinancials: false,
      canAccessAuditLogs: false,
      canManageBackups: false,
      canPerformProcedures: false,
      canAccessPatientData: true,
      canModifyTreatments: false,
      canViewMedicalRecords: true,
      canAccessEmergencyData: false,
      canManageBreeding: false,
      canAccessVet: false,
      canManageVet: false,
      canAccessLab: false,
      canManageLab: false,
      canOrderTests: false,
      canViewTestResults: true,
      canModifyTestResults: false,
      canManageQualityControl: false,
      canAccessLabEquipment: false,
      canAccessGenomics: false,
      canManageGenomics: false,
      canAccessResearch: false,
      canManageResearch: false,
      canGenerateReports: false,
      canAdvancedSearch: false,
      canAccessBiobank: false,
      canManageBiobank: false,
      canAccessInventory: false,
      canManageInventory: false,
      canAccessHR: false,
      canManageHR: false,
      canAccessTenders: false,
      canManageTenders: false,
      canAccessDevTools: false,
      canManageIntegrations: false,
      canModifySchema: false
    },
    moduleAccess: generateCustomerModuleAccess(),
    dataFilters: generateCustomerDataFilters(),
    isSystemRole: true,
    isCustomRole: false,
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'system',
    userCount: 15,
    isActive: true,
    restrictions: []
  },
  {
    id: 'role-5',
    name: 'custom_researcher',
    displayName: 'Research Specialist',
    description: 'Custom role for research activities and genomic analysis',
    category: RoleCategory.CUSTOM,
    permissions: {
      canView: true,
      canEdit: true,
      canDelete: false,
      canExport: true,
      canImport: true,
      canBulkOperations: true,
      canManageUsers: false,
      canManageRoles: false,
      canAccessAdmin: false,
      canManageSystem: false,
      canViewFinancials: false,
      canManageFinancials: false,
      canAccessAuditLogs: false,
      canManageBackups: false,
      canPerformProcedures: false,
      canAccessPatientData: true,
      canModifyTreatments: false,
      canViewMedicalRecords: true,
      canAccessEmergencyData: false,
      canManageBreeding: false,
      canAccessVet: false,
      canManageVet: false,
      canAccessLab: true,
      canManageLab: false,
      canOrderTests: false,
      canViewTestResults: true,
      canModifyTestResults: false,
      canManageQualityControl: false,
      canAccessLabEquipment: false,
      canAccessGenomics: true,
      canManageGenomics: true,
      canAccessResearch: true,
      canManageResearch: true,
      canGenerateReports: true,
      canAdvancedSearch: true,
      canAccessBiobank: true,
      canManageBiobank: false,
      canAccessInventory: false,
      canManageInventory: false,
      canAccessHR: false,
      canManageHR: false,
      canAccessTenders: false,
      canManageTenders: false,
      canAccessDevTools: false,
      canManageIntegrations: false,
      canModifySchema: false
    },
    moduleAccess: generateResearcherModuleAccess(),
    dataFilters: generateResearcherDataFilters(),
    isSystemRole: false,
    isCustomRole: true,
    createdAt: '2024-06-15T10:30:00Z',
    createdBy: 'admin-user-id',
    userCount: 1,
    isActive: true,
    restrictions: [
      {
        type: 'TIME_BASED',
        config: { allowedHours: '08:00-18:00', timezone: 'UTC' },
        description: 'Access limited to business hours'
      }
    ]
  }
];

// Permission definitions for the matrix
const mockPermissionDefinitions: PermissionDefinition[] = [
  // Basic Operations
  { id: 'canView', name: 'View', category: 'Basic Operations', description: 'View records and data', riskLevel: 'LOW' },
  { id: 'canEdit', name: 'Edit', category: 'Basic Operations', description: 'Edit existing records', riskLevel: 'MEDIUM', dependencies: ['canView'] },
  { id: 'canDelete', name: 'Delete', category: 'Basic Operations', description: 'Delete records', riskLevel: 'HIGH', dependencies: ['canView'] },
  { id: 'canExport', name: 'Export', category: 'Basic Operations', description: 'Export data', riskLevel: 'MEDIUM', dependencies: ['canView'] },
  { id: 'canImport', name: 'Import', category: 'Basic Operations', description: 'Import data', riskLevel: 'HIGH' },
  { id: 'canBulkOperations', name: 'Bulk Operations', category: 'Basic Operations', description: 'Perform bulk operations', riskLevel: 'HIGH', dependencies: ['canEdit'] },
  
  // Administrative
  { id: 'canManageUsers', name: 'Manage Users', category: 'Administrative', description: 'Manage user accounts', riskLevel: 'CRITICAL' },
  { id: 'canManageRoles', name: 'Manage Roles', category: 'Administrative', description: 'Manage roles and permissions', riskLevel: 'CRITICAL' },
  { id: 'canAccessAdmin', name: 'Access Admin', category: 'Administrative', description: 'Access admin interfaces', riskLevel: 'HIGH' },
  { id: 'canManageSystem', name: 'Manage System', category: 'Administrative', description: 'System management', riskLevel: 'CRITICAL' },
  { id: 'canViewFinancials', name: 'View Financials', category: 'Administrative', description: 'View financial data', riskLevel: 'HIGH' },
  { id: 'canManageFinancials', name: 'Manage Financials', category: 'Administrative', description: 'Manage financial data', riskLevel: 'CRITICAL', dependencies: ['canViewFinancials'] },
  { id: 'canAccessAuditLogs', name: 'Access Audit Logs', category: 'Administrative', description: 'View audit logs', riskLevel: 'HIGH' },
  { id: 'canManageBackups', name: 'Manage Backups', category: 'Administrative', description: 'Manage system backups', riskLevel: 'CRITICAL' },
  
  // Clinical & Veterinary
  { id: 'canPerformProcedures', name: 'Perform Procedures', category: 'Clinical', description: 'Perform clinical procedures', riskLevel: 'HIGH' },
  { id: 'canAccessPatientData', name: 'Access Patient Data', category: 'Clinical', description: 'Access patient information', riskLevel: 'MEDIUM' },
  { id: 'canModifyTreatments', name: 'Modify Treatments', category: 'Clinical', description: 'Modify treatment plans', riskLevel: 'HIGH', dependencies: ['canAccessPatientData'] },
  { id: 'canViewMedicalRecords', name: 'View Medical Records', category: 'Clinical', description: 'View medical records', riskLevel: 'MEDIUM' },
  { id: 'canAccessEmergencyData', name: 'Access Emergency Data', category: 'Clinical', description: 'Access emergency information', riskLevel: 'HIGH' },
  { id: 'canManageBreeding', name: 'Manage Breeding', category: 'Clinical', description: 'Manage breeding programs', riskLevel: 'MEDIUM' },
  { id: 'canAccessVet', name: 'Access Vet', category: 'Clinical', description: 'Access veterinary modules', riskLevel: 'MEDIUM' },
  { id: 'canManageVet', name: 'Manage Vet', category: 'Clinical', description: 'Manage veterinary operations', riskLevel: 'HIGH', dependencies: ['canAccessVet'] },
  
  // Laboratory
  { id: 'canAccessLab', name: 'Access Lab', category: 'Laboratory', description: 'Access laboratory modules', riskLevel: 'MEDIUM' },
  { id: 'canManageLab', name: 'Manage Lab', category: 'Laboratory', description: 'Manage laboratory operations', riskLevel: 'HIGH', dependencies: ['canAccessLab'] },
  { id: 'canOrderTests', name: 'Order Tests', category: 'Laboratory', description: 'Order laboratory tests', riskLevel: 'MEDIUM' },
  { id: 'canViewTestResults', name: 'View Test Results', category: 'Laboratory', description: 'View test results', riskLevel: 'MEDIUM' },
  { id: 'canModifyTestResults', name: 'Modify Test Results', category: 'Laboratory', description: 'Modify test results', riskLevel: 'HIGH', dependencies: ['canViewTestResults'] },
  { id: 'canManageQualityControl', name: 'Manage Quality Control', category: 'Laboratory', description: 'Manage quality control', riskLevel: 'HIGH' },
  { id: 'canAccessLabEquipment', name: 'Access Lab Equipment', category: 'Laboratory', description: 'Access lab equipment', riskLevel: 'MEDIUM' },
  
  // Research & Analytics
  { id: 'canAccessGenomics', name: 'Access Genomics', category: 'Research', description: 'Access genomic modules', riskLevel: 'MEDIUM' },
  { id: 'canManageGenomics', name: 'Manage Genomics', category: 'Research', description: 'Manage genomic operations', riskLevel: 'HIGH', dependencies: ['canAccessGenomics'] },
  { id: 'canAccessResearch', name: 'Access Research', category: 'Research', description: 'Access research modules', riskLevel: 'MEDIUM' },
  { id: 'canManageResearch', name: 'Manage Research', category: 'Research', description: 'Manage research operations', riskLevel: 'HIGH', dependencies: ['canAccessResearch'] },
  { id: 'canGenerateReports', name: 'Generate Reports', category: 'Research', description: 'Generate reports', riskLevel: 'LOW' },
  { id: 'canAdvancedSearch', name: 'Advanced Search', category: 'Research', description: 'Use advanced search', riskLevel: 'LOW' },
  
  // Specialized Modules
  { id: 'canAccessBiobank', name: 'Access Biobank', category: 'Specialized', description: 'Access biobank modules', riskLevel: 'MEDIUM' },
  { id: 'canManageBiobank', name: 'Manage Biobank', category: 'Specialized', description: 'Manage biobank operations', riskLevel: 'HIGH', dependencies: ['canAccessBiobank'] },
  { id: 'canAccessInventory', name: 'Access Inventory', category: 'Specialized', description: 'Access inventory modules', riskLevel: 'LOW' },
  { id: 'canManageInventory', name: 'Manage Inventory', category: 'Specialized', description: 'Manage inventory operations', riskLevel: 'MEDIUM', dependencies: ['canAccessInventory'] },
  { id: 'canAccessHR', name: 'Access HR', category: 'Specialized', description: 'Access HR modules', riskLevel: 'MEDIUM' },
  { id: 'canManageHR', name: 'Manage HR', category: 'Specialized', description: 'Manage HR operations', riskLevel: 'HIGH', dependencies: ['canAccessHR'] },
  { id: 'canAccessTenders', name: 'Access Tenders', category: 'Specialized', description: 'Access tender modules', riskLevel: 'MEDIUM' },
  { id: 'canManageTenders', name: 'Manage Tenders', category: 'Specialized', description: 'Manage tender operations', riskLevel: 'HIGH', dependencies: ['canAccessTenders'] },
  
  // Development & Integration
  { id: 'canAccessDevTools', name: 'Access Dev Tools', category: 'Development', description: 'Access development tools', riskLevel: 'CRITICAL' },
  { id: 'canManageIntegrations', name: 'Manage Integrations', category: 'Development', description: 'Manage integrations', riskLevel: 'CRITICAL' },
  { id: 'canModifySchema', name: 'Modify Schema', category: 'Development', description: 'Modify database schema', riskLevel: 'CRITICAL' }
];

// Helper functions for generating mock data
function generatePermissionMatrix(): PermissionMatrix {
  const matrix: PermissionMatrixCell[][] = [];
  
  mockRoles.forEach(role => {
    const row: PermissionMatrixCell[] = [];
    mockPermissionDefinitions.forEach(permission => {
      const permissionKey = permission.id as keyof UserPermissions;
      const granted = role.permissions[permissionKey] as boolean;
      
      row.push({
        roleId: role.id,
        permissionId: permission.id,
        granted,
        inherited: false,
        source: undefined
      });
    });
    matrix.push(row);
  });
  
  return {
    roles: mockRoles,
    permissions: mockPermissionDefinitions,
    matrix
  };
}

function generateFullModuleAccess(): ModuleAccessConfig {
  const fullAccess: ModuleAccess = {
    enabled: true,
    permissions: {
      view: true,
      edit: true,
      delete: true,
      manage: true,
      export: true,
      import: true
    },
    pages: generateAllPages(),
    restrictions: []
  };

  return {
    commandCenter: fullAccess,
    animalLifecycle: fullAccess,
    reproductionWorkflow: fullAccess,
    laboratoryOperations: fullAccess,
    geneticIntelligence: fullAccess,
    businessOperations: fullAccess,
    supplyChain: fullAccess,
    researchDevelopment: fullAccess
  };
}

function generateVeterinarianModuleAccess(): ModuleAccessConfig {
  const clinicalAccess: ModuleAccess = {
    enabled: true,
    permissions: {
      view: true,
      edit: true,
      delete: false,
      manage: false,
      export: true,
      import: false
    },
    pages: generateClinicalPages(),
    restrictions: []
  };

  return {
    commandCenter: clinicalAccess,
    animalLifecycle: clinicalAccess,
    reproductionWorkflow: clinicalAccess,
    laboratoryOperations: { ...clinicalAccess, permissions: { ...clinicalAccess.permissions, edit: false } },
    geneticIntelligence: { ...clinicalAccess, permissions: { ...clinicalAccess.permissions, edit: false } },
    businessOperations: { ...clinicalAccess, enabled: false, permissions: { ...clinicalAccess.permissions, view: false } },
    supplyChain: { ...clinicalAccess, permissions: { ...clinicalAccess.permissions, edit: false } },
    researchDevelopment: { ...clinicalAccess, enabled: false, permissions: { ...clinicalAccess.permissions, view: false } }
  };
}

function generateLabTechnicianModuleAccess(): ModuleAccessConfig {
  const labAccess: ModuleAccess = {
    enabled: true,
    permissions: {
      view: true,
      edit: true,
      delete: false,
      manage: true,
      export: true,
      import: true
    },
    pages: generateLabPages(),
    restrictions: []
  };

  return {
    commandCenter: { ...labAccess, permissions: { ...labAccess.permissions, manage: false } },
    animalLifecycle: { ...labAccess, permissions: { ...labAccess.permissions, edit: false, manage: false } },
    reproductionWorkflow: { ...labAccess, permissions: { ...labAccess.permissions, edit: false, manage: false } },
    laboratoryOperations: labAccess,
    geneticIntelligence: labAccess,
    businessOperations: { ...labAccess, enabled: false, permissions: { ...labAccess.permissions, view: false } },
    supplyChain: labAccess,
    researchDevelopment: labAccess
  };
}

function generateCustomerModuleAccess(): ModuleAccessConfig {
  const customerAccess: ModuleAccess = {
    enabled: true,
    permissions: {
      view: true,
      edit: false,
      delete: false,
      manage: false,
      export: false,
      import: false
    },
    pages: generateCustomerPages(),
    restrictions: []
  };

  return {
    commandCenter: customerAccess,
    animalLifecycle: customerAccess,
    reproductionWorkflow: customerAccess,
    laboratoryOperations: { ...customerAccess, enabled: false, permissions: { ...customerAccess.permissions, view: false } },
    geneticIntelligence: { ...customerAccess, enabled: false, permissions: { ...customerAccess.permissions, view: false } },
    businessOperations: { ...customerAccess, enabled: false, permissions: { ...customerAccess.permissions, view: false } },
    supplyChain: { ...customerAccess, enabled: false, permissions: { ...customerAccess.permissions, view: false } },
    researchDevelopment: { ...customerAccess, enabled: false, permissions: { ...customerAccess.permissions, view: false } }
  };
}

function generateResearcherModuleAccess(): ModuleAccessConfig {
  const researchAccess: ModuleAccess = {
    enabled: true,
    permissions: {
      view: true,
      edit: true,
      delete: false,
      manage: true,
      export: true,
      import: true
    },
    pages: generateResearchPages(),
    restrictions: []
  };

  return {
    commandCenter: { ...researchAccess, permissions: { ...researchAccess.permissions, manage: false } },
    animalLifecycle: { ...researchAccess, permissions: { ...researchAccess.permissions, edit: false, manage: false } },
    reproductionWorkflow: { ...researchAccess, permissions: { ...researchAccess.permissions, edit: false, manage: false } },
    laboratoryOperations: researchAccess,
    geneticIntelligence: researchAccess,
    businessOperations: { ...researchAccess, enabled: false, permissions: { ...researchAccess.permissions, view: false } },
    supplyChain: { ...researchAccess, enabled: false, permissions: { ...researchAccess.permissions, view: false } },
    researchDevelopment: researchAccess
  };
}

function generateFullDataFilters(): DataFilterConfig {
  return {
    animalFilters: {
      ownCustomersOnly: false,
      specificCustomers: [],
      animalTypes: [],
      locations: [],
      projects: []
    },
    customerFilters: {
      ownCustomersOnly: false,
      customerCategories: [],
      geographicRegions: [],
      assignedOnly: false
    },
    locationFilters: {
      facilities: [],
      departments: [],
      laboratories: [],
      fieldUnits: []
    },
    departmentFilters: {
      allowedDepartments: [],
      restrictToOwnDepartment: false,
      crossDepartmentAccess: true
    },
    dateRangeFilters: {
      maxHistoryDays: 365 * 10, // 10 years
      futureAccessDays: 365 * 2, // 2 years
      restrictToCurrentYear: false
    },
    customFilters: []
  };
}

function generateVeterinarianDataFilters(): DataFilterConfig {
  return {
    animalFilters: {
      ownCustomersOnly: false,
      specificCustomers: [],
      animalTypes: [],
      locations: [],
      projects: []
    },
    customerFilters: {
      ownCustomersOnly: false,
      customerCategories: [],
      geographicRegions: [],
      assignedOnly: false
    },
    locationFilters: {
      facilities: [],
      departments: ['clinical', 'veterinary'],
      laboratories: [],
      fieldUnits: []
    },
    departmentFilters: {
      allowedDepartments: ['clinical', 'veterinary'],
      restrictToOwnDepartment: false,
      crossDepartmentAccess: true
    },
    dateRangeFilters: {
      maxHistoryDays: 365 * 5, // 5 years
      futureAccessDays: 365, // 1 year
      restrictToCurrentYear: false
    },
    customFilters: []
  };
}

function generateLabTechnicianDataFilters(): DataFilterConfig {
  return {
    animalFilters: {
      ownCustomersOnly: false,
      specificCustomers: [],
      animalTypes: [],
      locations: [],
      projects: []
    },
    customerFilters: {
      ownCustomersOnly: false,
      customerCategories: [],
      geographicRegions: [],
      assignedOnly: false
    },
    locationFilters: {
      facilities: [],
      departments: ['laboratory', 'research'],
      laboratories: [],
      fieldUnits: []
    },
    departmentFilters: {
      allowedDepartments: ['laboratory', 'research'],
      restrictToOwnDepartment: true,
      crossDepartmentAccess: false
    },
    dateRangeFilters: {
      maxHistoryDays: 365 * 2, // 2 years
      futureAccessDays: 90, // 3 months
      restrictToCurrentYear: false
    },
    customFilters: []
  };
}

function generateCustomerDataFilters(): DataFilterConfig {
  return {
    animalFilters: {
      ownCustomersOnly: true,
      specificCustomers: [],
      animalTypes: [],
      locations: [],
      projects: []
    },
    customerFilters: {
      ownCustomersOnly: true,
      customerCategories: [],
      geographicRegions: [],
      assignedOnly: true
    },
    locationFilters: {
      facilities: [],
      departments: [],
      laboratories: [],
      fieldUnits: []
    },
    departmentFilters: {
      allowedDepartments: [],
      restrictToOwnDepartment: true,
      crossDepartmentAccess: false
    },
    dateRangeFilters: {
      maxHistoryDays: 365, // 1 year
      futureAccessDays: 30, // 1 month
      restrictToCurrentYear: false
    },
    customFilters: []
  };
}

function generateResearcherDataFilters(): DataFilterConfig {
  return {
    animalFilters: {
      ownCustomersOnly: false,
      specificCustomers: [],
      animalTypes: [],
      locations: [],
      projects: []
    },
    customerFilters: {
      ownCustomersOnly: false,
      customerCategories: ['research'],
      geographicRegions: [],
      assignedOnly: false
    },
    locationFilters: {
      facilities: [],
      departments: ['research', 'laboratory'],
      laboratories: [],
      fieldUnits: []
    },
    departmentFilters: {
      allowedDepartments: ['research', 'laboratory'],
      restrictToOwnDepartment: false,
      crossDepartmentAccess: true
    },
    dateRangeFilters: {
      maxHistoryDays: 365 * 10, // 10 years
      futureAccessDays: 365 * 2, // 2 years
      restrictToCurrentYear: false
    },
    customFilters: []
  };
}

function generateAllPages(): PageAccess[] {
  return [
    { pageId: 'dashboard', pageName: 'Dashboard', enabled: true, permissions: { view: true, edit: true, delete: true, export: true } },
    { pageId: 'analytics', pageName: 'Analytics', enabled: true, permissions: { view: true, edit: true, delete: true, export: true } },
    { pageId: 'reports', pageName: 'Reports', enabled: true, permissions: { view: true, edit: true, delete: true, export: true } },
    { pageId: 'settings', pageName: 'Settings', enabled: true, permissions: { view: true, edit: true, delete: true, export: true } }
  ];
}

function generateClinicalPages(): PageAccess[] {
  return [
    { pageId: 'dashboard', pageName: 'Dashboard', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'patients', pageName: 'Patients', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'procedures', pageName: 'Procedures', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'reports', pageName: 'Reports', enabled: true, permissions: { view: true, edit: false, delete: false, export: true } }
  ];
}

function generateLabPages(): PageAccess[] {
  return [
    { pageId: 'dashboard', pageName: 'Dashboard', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'samples', pageName: 'Samples', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'tests', pageName: 'Tests', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'equipment', pageName: 'Equipment', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } }
  ];
}

function generateCustomerPages(): PageAccess[] {
  return [
    { pageId: 'dashboard', pageName: 'Dashboard', enabled: true, permissions: { view: true, edit: false, delete: false, export: false } },
    { pageId: 'animals', pageName: 'My Animals', enabled: true, permissions: { view: true, edit: false, delete: false, export: false } },
    { pageId: 'reports', pageName: 'Reports', enabled: true, permissions: { view: true, edit: false, delete: false, export: false } }
  ];
}

function generateResearchPages(): PageAccess[] {
  return [
    { pageId: 'dashboard', pageName: 'Dashboard', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'genomics', pageName: 'Genomics', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'analysis', pageName: 'Analysis', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } },
    { pageId: 'datasets', pageName: 'Datasets', enabled: true, permissions: { view: true, edit: true, delete: false, export: true } }
  ];
} 