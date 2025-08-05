// Smart Attendance Automation & Rules Engine Types
// Comprehensive types for attendance tracking, shift management, and automation

export type AttendanceStatus = 
  | 'Present' 
  | 'Late' 
  | 'Absent' 
  | 'Leave' 
  | 'Half-day' 
  | 'Overtime' 
  | 'Weekend' 
  | 'Holiday' 
  | 'Sick' 
  | 'Emergency';

export type ShiftType = 
  | 'Regular' 
  | 'Night' 
  | 'Weekend' 
  | 'Holiday' 
  | 'Flexible' 
  | 'Part-time' 
  | 'On-call';

export type PenaltyType = 
  | 'None' 
  | 'Warning' 
  | 'Deduction' 
  | 'LeaveCut' 
  | 'Fine' 
  | 'Suspension';

export type WorkingDay = 
  | 'Sunday' 
  | 'Monday' 
  | 'Tuesday' 
  | 'Wednesday' 
  | 'Thursday' 
  | 'Friday' 
  | 'Saturday';

export type BiometricType = 
  | 'Fingerprint' 
  | 'Face' 
  | 'Iris' 
  | 'Voice' 
  | 'Card' 
  | 'QR' 
  | 'GPS' 
  | 'Manual';

// Core Shift Rule Definition
export interface ShiftRule {
  id: string;
  name: string;
  description: string;
  shiftType: ShiftType;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  breakDuration: number; // minutes
  gracePeriodMins: number;
  latePenaltyMins: number; // minutes after which penalty applies
  latePenaltyType: PenaltyType;
  latePenaltyAmount: number; // percentage or fixed amount
  overtimeThresholdMins: number; // minutes beyond shift for overtime
  overtimeRate: number; // multiplier (e.g., 1.5 for time and half)
  workingDays: WorkingDay[];
  isActive: boolean;
  requiresApproval: boolean;
  allowFlexTime: boolean;
  minWorkingHours: number;
  maxWorkingHours: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// Employee Shift Assignment
export interface EmployeeShiftAssignment {
  id: string;
  employeeId: string;
  employeeName: string;
  shiftId: string;
  shiftName: string;
  department: string;
  position: string;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
  assignedBy: string;
  assignedAt: string;
  notes?: string;
}

// Daily Attendance Record
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  shiftId: string;
  shiftName: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  checkInMethod: BiometricType;
  checkOutMethod: BiometricType;
  status: AttendanceStatus;
  totalHours: number;
  workingHours: number;
  breakHours: number;
  overtimeHours: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  isLateExcused: boolean;
  isEarlyLeaveExcused: boolean;
  remarks?: string;
  approvedBy?: string;
  approvedAt?: string;
  penalties: AttendancePenalty[];
  location?: LocationData;
  deviceInfo?: DeviceInfo;
  createdAt: string;
  updatedAt: string;
}

// Attendance Penalty
export interface AttendancePenalty {
  id: string;
  attendanceId: string;
  employeeId: string;
  penaltyType: PenaltyType;
  reason: string;
  amount: number;
  deductFromSalary: boolean;
  deductFromLeaves: number; // days
  appliedDate: string;
  appliedBy: string;
  isActive: boolean;
  appealedAt?: string;
  appealReason?: string;
  appealStatus?: 'Pending' | 'Approved' | 'Rejected';
}

// Location and Device Tracking
export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  address: string;
  isWithinOfficeRadius: boolean;
  officeDistance: number; // meters
}

export interface DeviceInfo {
  deviceId: string;
  deviceType: string;
  ipAddress: string;
  userAgent: string;
  isTrustedDevice: boolean;
}

// Attendance Rule Configuration
export interface AttendanceRule {
  id: string;
  name: string;
  description: string;
  ruleType: 'Late' | 'Absent' | 'Overtime' | 'Break' | 'Leave';
  isActive: boolean;
  priority: number;
  conditions: RuleCondition[];
  actions: RuleAction[];
  applicableDepartments: string[];
  applicablePositions: string[];
  effectiveFrom: string;
  effectiveTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface RuleCondition {
  field: string; // 'lateMinutes', 'absentDays', 'month', etc.
  operator: 'equals' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in';
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

export interface RuleAction {
  actionType: 'Warning' | 'Deduction' | 'Notification' | 'Escalation' | 'Block';
  amount?: number;
  unit?: 'percentage' | 'fixed' | 'days' | 'hours';
  notificationTemplate?: string;
  escalateToRole?: string;
  escalateAfterDays?: number;
  blockAction?: string;
}

// Monthly Attendance Summary
export interface MonthlyAttendanceSummary {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string; // YYYY-MM
  totalWorkingDays: number;
  totalPresentDays: number;
  totalAbsentDays: number;
  totalLateDays: number;
  totalHalfDays: number;
  totalLeaveDays: number;
  totalOvertimeHours: number;
  totalWorkingHours: number;
  attendancePercentage: number;
  totalLateMinutes: number;
  totalPenalties: number;
  salaryDeductions: number;
  leaveDeductions: number;
  perfectAttendanceDays: number;
  consecutiveAbsences: number;
  averageCheckInTime: string;
  averageCheckOutTime: string;
  status: 'Draft' | 'Finalized' | 'Approved' | 'Processed';
  finalizedBy?: string;
  finalizedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Attendance Dashboard Statistics
export interface AttendanceDashboardStats {
  today: {
    totalEmployees: number;
    present: number;
    absent: number;
    late: number;
    onLeave: number;
    notCheckedIn: number;
    onTime: number;
    overtime: number;
  };
  thisMonth: {
    averageAttendance: number;
    totalLateInstances: number;
    totalAbsences: number;
    totalOvertimeHours: number;
    perfectAttendanceEmployees: number;
  };
  trends: {
    attendanceByDay: Array<{
      date: string;
      present: number;
      absent: number;
      late: number;
    }>;
    departmentAttendance: Array<{
      department: string;
      attendance: number;
      employees: number;
    }>;
    latenessTrends: Array<{
      week: string;
      averageLateMinutes: number;
      lateEmployees: number;
    }>;
  };
}

// Leave Integration
export interface LeaveAttendanceLink {
  id: string;
  leaveRequestId: string;
  attendanceRecordId: string;
  employeeId: string;
  leaveDate: string;
  leaveType: string;
  isApproved: boolean;
  autoApplied: boolean;
  appliedAt: string;
}

// Shift Schedule Template
export interface ShiftScheduleTemplate {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  scheduleType: 'Weekly' | 'Monthly' | 'Rotating' | 'Flexible';
  rotationDays?: number;
  shifts: Array<{
    day: WorkingDay;
    shiftId: string;
    isWorkingDay: boolean;
    isOptional: boolean;
  }>;
  applicableDepartments: string[];
  effectiveFrom: string;
  effectiveTo?: string;
  createdBy: string;
  createdAt: string;
}

// Attendance Exception
export interface AttendanceException {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  exceptionType: 'Missing_CheckIn' | 'Missing_CheckOut' | 'Long_Break' | 'Location_Mismatch' | 'Device_Mismatch' | 'Time_Discrepancy';
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Investigating' | 'Resolved' | 'Dismissed';
  reportedAt: string;
  reportedBy: string;
  assignedTo?: string;
  resolvedAt?: string;
  resolution?: string;
  resolutionNotes?: string;
}

// Biometric Integration
export interface BiometricDevice {
  id: string;
  name: string;
  deviceType: BiometricType;
  location: string;
  ipAddress: string;
  isActive: boolean;
  lastSyncAt?: string;
  firmware: string;
  capacity: number;
  currentUsers: number;
  status: 'Online' | 'Offline' | 'Maintenance' | 'Error';
  installationDate: string;
  maintenanceSchedule?: string;
}

export interface BiometricLog {
  id: string;
  deviceId: string;
  employeeId: string;
  biometricType: BiometricType;
  timestamp: string;
  success: boolean;
  confidence: number; // 0-100
  action: 'CheckIn' | 'CheckOut' | 'Access' | 'Verification';
  location: string;
  deviceInfo: DeviceInfo;
  imageUrl?: string;
  errorCode?: string;
  errorMessage?: string;
}

// Payroll Integration
export interface PayrollAttendanceData {
  employeeId: string;
  month: string;
  regularHours: number;
  overtimeHours: number;
  absentDays: number;
  latePenalties: number;
  attendanceBonus: number;
  perfectAttendanceBonus: number;
  deductions: Array<{
    type: string;
    amount: number;
    reason: string;
  }>;
  additions: Array<{
    type: string;
    amount: number;
    reason: string;
  }>;
  netAttendanceEffect: number;
  calculatedAt: string;
}

// Reporting and Analytics
export interface AttendanceReport {
  id: string;
  reportType: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual' | 'Custom';
  title: string;
  description: string;
  parameters: {
    startDate: string;
    endDate: string;
    departments?: string[];
    employees?: string[];
    includeCharts: boolean;
    includeDetails: boolean;
  };
  status: 'Generating' | 'Completed' | 'Failed';
  fileUrl?: string;
  filePath?: string;
  fileSize?: number;
  generatedBy: string;
  generatedAt: string;
  scheduledGeneration?: {
    frequency: 'Daily' | 'Weekly' | 'Monthly';
    dayOfWeek?: number;
    dayOfMonth?: number;
    time: string;
    isActive: boolean;
  };
}

// Attendance Policy
export interface AttendancePolicy {
  id: string;
  name: string;
  description: string;
  version: string;
  isActive: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  policies: {
    workingHoursPerDay: number;
    workingDaysPerWeek: number;
    lunchBreakMinutes: number;
    shortBreakMinutes: number;
    maxShortBreaksPerDay: number;
    gracePeriodMinutes: number;
    minimumWorkingHours: number;
    overtimeThreshold: number;
    flexTimeAllowed: boolean;
    flexTimeWindow: number; // minutes
    weekendWorkAllowed: boolean;
    holidayWorkAllowed: boolean;
    remoteWorkAllowed: boolean;
    attendanceRequired: boolean;
  };
  penalties: {
    lateArrival: {
      firstOffense: PenaltyType;
      secondOffense: PenaltyType;
      thirdOffense: PenaltyType;
      subsequentOffenses: PenaltyType;
    };
    earlyLeave: {
      deductionType: 'Hours' | 'Days' | 'Percentage';
      deductionAmount: number;
    };
    absence: {
      excusedLimit: number; // days per month
      unexcusedPenalty: PenaltyType;
      consecutiveAbsenceLimit: number;
    };
  };
  approvals: Array<{
    role: string;
    approvedBy: string;
    approvedAt: string;
  }>;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// API Request/Response Types
export interface AttendanceFilter {
  employeeIds?: string[];
  departments?: string[];
  positions?: string[];
  startDate?: string;
  endDate?: string;
  statuses?: AttendanceStatus[];
  shiftIds?: string[];
  hasExceptions?: boolean;
  hasPenalties?: boolean;
  isLate?: boolean;
  isOvertime?: boolean;
}

export interface AttendanceResponse {
  records: AttendanceRecord[];
  summary: {
    total: number;
    present: number;
    absent: number;
    late: number;
    onLeave: number;
  };
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface BulkAttendanceRequest {
  records: Array<{
    employeeId: string;
    date: string;
    checkIn?: string;
    checkOut?: string;
    status?: AttendanceStatus;
    remarks?: string;
  }>;
  overwriteExisting: boolean;
  notifyEmployees: boolean;
  applyRules: boolean;
}

// Automation Configuration
export interface AttendanceAutomation {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  triggerType: 'Schedule' | 'Event' | 'Manual';
  triggerConditions: {
    schedule?: {
      frequency: 'Daily' | 'Weekly' | 'Monthly';
      time: string;
      daysOfWeek?: number[];
      daysOfMonth?: number[];
    };
    event?: {
      eventType: string;
      conditions: RuleCondition[];
    };
  };
  actions: Array<{
    actionType: 'CalculateAttendance' | 'ApplyPenalties' | 'SendNotifications' | 'GenerateReport' | 'SyncPayroll';
    parameters: Record<string, any>;
    delay?: number; // minutes
  }>;
  lastExecuted?: string;
  nextExecution?: string;
  executionCount: number;
  successCount: number;
  failureCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Context Type for React Components
export interface AttendanceContextType {
  // Data
  attendanceRecords: AttendanceRecord[];
  shiftRules: ShiftRule[];
  attendanceRules: AttendanceRule[];
  dashboardStats: AttendanceDashboardStats | null;
  exceptions: AttendanceException[];
  loading: boolean;
  error?: string;
  
  // Actions
  fetchAttendanceRecords: (filter?: AttendanceFilter) => Promise<void>;
  createAttendanceRecord: (record: Partial<AttendanceRecord>) => Promise<void>;
  updateAttendanceRecord: (id: string, updates: Partial<AttendanceRecord>) => Promise<void>;
  deleteAttendanceRecord: (id: string) => Promise<void>;
  bulkUpdateAttendance: (request: BulkAttendanceRequest) => Promise<void>;
  
  // Shift Management
  createShiftRule: (rule: Omit<ShiftRule, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateShiftRule: (id: string, updates: Partial<ShiftRule>) => Promise<void>;
  deleteShiftRule: (id: string) => Promise<void>;
  assignShiftToEmployee: (assignment: Omit<EmployeeShiftAssignment, 'id' | 'assignedAt'>) => Promise<void>;
  
  // Rule Engine
  evaluateAttendanceRules: (date?: string) => Promise<void>;
  applyPenalties: (employeeId: string, date: string) => Promise<void>;
  
  // Reports
  generateReport: (parameters: AttendanceReport['parameters']) => Promise<string>;
  exportAttendance: (format: 'CSV' | 'Excel' | 'PDF', filter?: AttendanceFilter) => Promise<string>;
  
  // Real-time
  subscribeToUpdates: () => void;
  unsubscribeFromUpdates: () => void;
}

// Utility Types
export type AttendanceGroupedByDate = {
  [date: string]: AttendanceRecord[];
};

export type AttendanceGroupedByEmployee = {
  [employeeId: string]: AttendanceRecord[];
};

export type AttendanceGroupedByStatus = {
  [status in AttendanceStatus]?: AttendanceRecord[];
};

export interface AttendanceCalendarDay {
  date: string;
  isWorkingDay: boolean;
  isHoliday: boolean;
  attendanceRecords: AttendanceRecord[];
  summaryStats: {
    total: number;
    present: number;
    absent: number;
    late: number;
    onLeave: number;
  };
}

export interface AttendanceMetrics {
  punctualityScore: number; // 0-100
  attendanceRate: number; // 0-100
  overtimeFrequency: number;
  averageDailyHours: number;
  consecutivePresentDays: number;
  totalWarnings: number;
  totalPenalties: number;
  improvementTrend: 'Improving' | 'Stable' | 'Declining';
}

// Export commonly used enums and constants
export const WORKING_DAYS: WorkingDay[] = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const DEFAULT_WORKING_DAYS: WorkingDay[] = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'
];

export const ATTENDANCE_STATUS_COLORS = {
  Present: 'green',
  Late: 'yellow',
  Absent: 'red',
  Leave: 'blue',
  'Half-day': 'orange',
  Overtime: 'purple',
  Weekend: 'gray',
  Holiday: 'cyan',
  Sick: 'pink',
  Emergency: 'indigo'
} as const;

export const PENALTY_SEVERITY = {
  None: 0,
  Warning: 1,
  Deduction: 2,
  LeaveCut: 3,
  Fine: 4,
  Suspension: 5
} as const; 