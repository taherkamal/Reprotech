// Organizational Structure Types
export interface OrgNode {
  id: string;
  employeeId: string;
  name: string;
  title: string;
  department: string;
  division?: string;
  level: HierarchyLevel;
  supervisorId?: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  startDate: string;
  status: EmployeeStatus;
  location: string;
  children?: OrgNode[];
  directReports: number;
  isExpanded?: boolean;
  coordinates?: {
    x: number;
    y: number;
  };
}

export interface OrgStructure {
  rootNode: OrgNode;
  totalEmployees: number;
  departmentCounts: Record<string, number>;
  levelCounts: Record<HierarchyLevel, number>;
  lastUpdated: string;
}

export interface TeamAssignment {
  employeeId: string;
  fromSupervisorId?: string;
  toSupervisorId: string;
  fromDepartment?: string;
  toDepartment: string;
  effectiveDate: string;
  reason: string;
  approvedBy: string;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
}

// Hierarchy and Settings Types
export type HierarchyLevel = 
  | 'CEO' 
  | 'Executive' 
  | 'Director' 
  | 'Manager' 
  | 'Senior Staff' 
  | 'Staff' 
  | 'Junior Staff' 
  | 'Intern';

export type EmployeeStatus = 'active' | 'inactive' | 'on_leave' | 'terminated' | 'onboarding';

export interface HierarchyConfig {
  level: HierarchyLevel;
  order: number;
  title: string;
  description: string;
  maxDirectReports: number;
  approvalLimits: {
    leave: boolean;
    payroll: boolean;
    hiring: boolean;
    performance: boolean;
  };
}

export interface ApprovalPath {
  type: ApprovalType;
  department: string;
  requiredApprovers: ApprovalStep[];
  escalationRules: EscalationRule[];
}

export type ApprovalType = 'leave' | 'payroll' | 'performance' | 'hiring' | 'expense' | 'promotion';

export interface ApprovalStep {
  order: number;
  approverLevel: HierarchyLevel;
  required: boolean;
  timeoutDays: number;
}

export interface EscalationRule {
  condition: 'timeout' | 'rejection' | 'amount_threshold';
  value?: number;
  escalateTo: HierarchyLevel;
  notificationEmails: string[];
}

// Onboarding Types
export interface OnboardingTask {
  id: string;
  employeeId: string;
  taskName: string;
  description: string;
  category: OnboardingCategory;
  assignedTo: string;
  assignedToRole: 'hr' | 'manager' | 'it' | 'employee' | 'mentor';
  priority: TaskPriority;
  dueDate: string;
  estimatedDuration: number; // minutes
  status: OnboardingStatus;
  dependencies: string[]; // task IDs that must be completed first
  completedAt?: string;
  completedBy?: string;
  notes?: string;
  attachments?: TaskAttachment[];
  isRequired: boolean;
  departmentSpecific: boolean;
}

export type OnboardingCategory = 
  | 'documentation' 
  | 'it_setup' 
  | 'orientation' 
  | 'training' 
  | 'compliance' 
  | 'introductions' 
  | 'workspace_setup'
  | 'benefits_enrollment';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type OnboardingStatus = 'not_started' | 'in_progress' | 'completed' | 'overdue' | 'blocked';

export interface TaskAttachment {
  id: string;
  name: string;
  type: 'document' | 'video' | 'link' | 'form';
  url: string;
  isRequired: boolean;
  viewedAt?: string;
}

export interface OnboardingTemplate {
  id: string;
  name: string;
  department: string;
  position?: string;
  description: string;
  tasks: Omit<OnboardingTask, 'id' | 'employeeId' | 'assignedTo' | 'dueDate'>[];
  estimatedDuration: number; // days
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  lastModified: string;
}

export interface NewHireRequest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  division?: string;
  supervisorId: string;
  startDate: string;
  employmentType: 'full_time' | 'part_time' | 'contract' | 'intern';
  location: string;
  salary?: number;
  workSchedule: WorkSchedule;
  onboardingTemplateId: string;
  requestedBy: string;
  approvedBy?: string;
  status: HireStatus;
  createdAt: string;
  notes?: string;
}

export type HireStatus = 'draft' | 'pending_approval' | 'approved' | 'onboarding' | 'completed' | 'cancelled';

export interface WorkSchedule {
  type: 'standard' | 'flexible' | 'remote' | 'hybrid';
  hoursPerWeek: number;
  workDays: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
  startTime?: string;
  endTime?: string;
}

export interface OnboardingProgress {
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  startDate: string;
  daysOnboarding: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  progressPercentage: number;
  currentPhase: OnboardingPhase;
  estimatedCompletionDate: string;
  mentor?: {
    id: string;
    name: string;
    email: string;
  };
  checkIns: OnboardingCheckIn[];
}

export type OnboardingPhase = 'pre_arrival' | 'first_day' | 'first_week' | 'first_month' | 'probation' | 'completed';

export interface OnboardingCheckIn {
  id: string;
  date: string;
  conductedBy: string;
  employeeSatisfaction: number; // 1-5
  managerSatisfaction: number; // 1-5
  issues: string[];
  feedback: string;
  actionItems: string[];
  nextCheckIn?: string;
}

// Dashboard and Analytics Types
export interface OnboardingDashboard {
  activePeriod: string;
  summary: {
    activeOnboarding: number;
    completedThisMonth: number;
    overdueItems: number;
    averageCompletionDays: number;
    satisfactionScore: number;
  };
  departmentStats: DepartmentOnboardingStats[];
  upcomingDeadlines: UpcomingDeadline[];
  recentCompletions: RecentCompletion[];
  trends: OnboardingTrend[];
  alerts: OnboardingAlert[];
}

export interface DepartmentOnboardingStats {
  department: string;
  activeEmployees: number;
  completionRate: number;
  averageDays: number;
  satisfactionScore: number;
  overdueItems: number;
}

export interface UpcomingDeadline {
  employeeName: string;
  taskName: string;
  dueDate: string;
  priority: TaskPriority;
  daysUntilDue: number;
}

export interface RecentCompletion {
  employeeName: string;
  taskName: string;
  completedDate: string;
  completionTime: number; // days
  isOnTime: boolean;
}

export interface OnboardingTrend {
  month: string;
  newHires: number;
  completionRate: number;
  averageDays: number;
  satisfactionScore: number;
}

export interface OnboardingAlert {
  id: string;
  type: 'overdue' | 'deadline_approaching' | 'satisfaction_low' | 'completion_delay';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  employeeId?: string;
  employeeName?: string;
  taskId?: string;
  createdAt: string;
  isRead: boolean;
  actionRequired: boolean;
}

// Search and Filter Types
export interface OrgSearchFilters {
  searchTerm: string;
  department: string;
  level: HierarchyLevel | '';
  status: EmployeeStatus | '';
  location: string;
  showVacantPositions: boolean;
}

export interface OnboardingFilters {
  searchTerm: string;
  department: string;
  status: OnboardingStatus | '';
  phase: OnboardingPhase | '';
  priority: TaskPriority | '';
  assignedTo: string;
  dateRange: {
    start: string;
    end: string;
  };
  showOverdueOnly: boolean;
}

// Integration Types
export interface EmployeeProfile {
  id: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    photoUrl?: string;
    dateOfBirth?: string;
    address?: Address;
  };
  employment: {
    employeeId: string;
    position: string;
    department: string;
    division?: string;
    startDate: string;
    employmentType: string;
    status: EmployeeStatus;
    location: string;
    workSchedule: WorkSchedule;
  };
  organizational: {
    supervisorId?: string;
    supervisorName?: string;
    directReports: string[];
    level: HierarchyLevel;
    orgPath: string[];
  };
  performance: {
    lastReviewDate?: string;
    nextReviewDate?: string;
    currentRating?: number;
    performanceBadge?: 'outstanding' | 'exceeds' | 'meets' | 'below' | 'unsatisfactory';
  };
  attendance: {
    daysPresent: number;
    daysAbsent: number;
    attendanceRate: number;
    lastThirtyDays: AttendanceRecord[];
  };
  onboarding?: {
    isOnboarding: boolean;
    progress: number;
    currentPhase: OnboardingPhase;
    mentorId?: string;
  };
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent' | 'late' | 'holiday' | 'sick_leave' | 'vacation';
  hoursWorked?: number;
  checkIn?: string;
  checkOut?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Constants
export const HIERARCHY_LEVELS: HierarchyLevel[] = [
  'CEO',
  'Executive', 
  'Director',
  'Manager',
  'Senior Staff',
  'Staff',
  'Junior Staff',
  'Intern'
];

export const ONBOARDING_PHASES: OnboardingPhase[] = [
  'pre_arrival',
  'first_day', 
  'first_week',
  'first_month',
  'probation',
  'completed'
];

export const ONBOARDING_CATEGORIES: OnboardingCategory[] = [
  'documentation',
  'it_setup',
  'orientation', 
  'training',
  'compliance',
  'introductions',
  'workspace_setup',
  'benefits_enrollment'
];

export const DEFAULT_DEPARTMENTS = [
  'Research & Development',
  'Laboratory Operations', 
  'Clinical Services',
  'Sales & Marketing',
  'Administration',
  'Quality Assurance',
  'IT & Technology',
  'Human Resources',
  'Finance & Accounting',
  'Operations'
]; 