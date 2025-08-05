// Payroll Engine Types
export interface SalaryStructure {
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  contractType: 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
  
  // Base Compensation
  baseSalary: number;
  currency: string;
  
  // Saudi-specific Allowances
  housingAllowance: number;
  transportAllowance: number;
  mobileAllowance: number;
  mealAllowance: number;
  performanceBonus: number;
  
  // GOSI & Benefits
  gosiEmployeeRate: number; // 9%
  gosiEmployerRate: number; // 11%
  medicalInsurance: number;
  lifeInsurance: number;
  
  // Overtime Configuration
  overtimeRate: number; // multiplier (e.g., 1.5)
  overtimeCapHours: number; // max overtime hours per month
  
  // Effective dates
  effectiveFrom: string;
  effectiveTo?: string;
  lastUpdated: string;
  updatedBy: string;
}

export interface AttendanceData {
  employeeId: string;
  period: string;
  workedDays: number;
  totalWorkingDays: number;
  overtimeHours: number;
  lateHours: number;
  absentDays: number;
  weekendWorked: number;
  publicHolidayWorked: number;
  
  // Penalties
  latePenalty: number;
  absentPenalty: number;
  
  // Performance metrics
  attendancePercentage: number;
  punctualityScore: number;
}

export interface LeaveData {
  employeeId: string;
  period: string;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  sickLeaveDays: number;
  maternityLeaveDays: number;
  paternityLeaveDays: number;
  hajjLeaveDays: number;
  emergencyLeaveDays: number;
  
  // Leave impact on salary
  leaveDeduction: number;
  leaveAllowance: number; // some leaves might have partial pay
}

export interface PayrollAdjustment {
  id: string;
  employeeId: string;
  type: 'Bonus' | 'Deduction' | 'Allowance' | 'Penalty' | 'Reimbursement';
  category: string;
  amount: number;
  reason: string;
  description: string;
  isRecurring: boolean;
  recurringMonths?: number;
  approvedBy: string;
  createdAt: string;
}

export interface PayrollCalculation {
  employeeId: string;
  period: string;
  
  // Gross components
  baseSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  mobileAllowance: number;
  mealAllowance: number;
  overtimePay: number;
  bonuses: number;
  totalAllowances: number;
  grossSalary: number;
  
  // Deductions
  gosiEmployee: number;
  gosiEmployer: number;
  medicalInsurance: number;
  lifeInsurance: number;
  loanDeductions: number;
  advanceDeductions: number;
  latePenalties: number;
  absentDeductions: number;
  leaveDeductions: number;
  otherDeductions: number;
  totalDeductions: number;
  
  // Net calculation
  netSalary: number;
  
  // Working days calculation
  workedDays: number;
  totalWorkingDays: number;
  workingDaysRatio: number;
  
  // Tax information (if applicable)
  taxableIncome: number;
  incomeTax: number;
  zakatDeduction: number;
}

export interface PayrollRun {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  period: string; // YYYY-MM format
  periodLabel: string; // "January 2025"
  
  // Salary breakdown
  calculation: PayrollCalculation;
  adjustments: PayrollAdjustment[];
  
  // Status and processing
  status: PayrollStatus;
  processedAt?: string;
  processedBy?: string;
  paidAt?: string;
  paidBy?: string;
  
  // Integration
  payslipId: string;
  financeTransactionId?: string;
  bankTransactionId?: string;
  
  // Audit
  createdAt: string;
  updatedAt: string;
  version: number;
  notes?: string;
}

export type PayrollStatus = 
  | 'Draft' 
  | 'Calculated' 
  | 'Pending Approval' 
  | 'Approved' 
  | 'Processed' 
  | 'Paid' 
  | 'Failed' 
  | 'Cancelled';

export interface Payslip {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  department: string;
  position: string;
  
  // Period information
  period: string;
  periodLabel: string;
  payDate: string;
  
  // Salary breakdown
  earnings: {
    basicSalary: number;
    housingAllowance: number;
    transportAllowance: number;
    mobileAllowance: number;
    mealAllowance: number;
    overtimePay: number;
    bonuses: number;
    otherEarnings: number;
    totalEarnings: number;
  };
  
  deductions: {
    gosiEmployee: number;
    medicalInsurance: number;
    lifeInsurance: number;
    loanDeductions: number;
    advanceDeductions: number;
    penalties: number;
    leaveDeductions: number;
    otherDeductions: number;
    totalDeductions: number;
  };
  
  // Summary
  grossPay: number;
  netPay: number;
  
  // Working days
  totalWorkingDays: number;
  workedDays: number;
  absentDays: number;
  
  // GOSI information
  gosiSalary: number;
  gosiEmployeeContribution: number;
  gosiEmployerContribution: number;
  
  // Company information
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  
  // Generation info
  generatedAt: string;
  generatedBy: string;
  isLocked: boolean;
}

export interface PayrollPeriod {
  id: string;
  period: string; // YYYY-MM
  periodLabel: string;
  startDate: string;
  endDate: string;
  payDate: string;
  cutoffDate: string;
  
  status: 'Open' | 'Processing' | 'Completed' | 'Closed';
  
  // Statistics
  totalEmployees: number;
  processedEmployees: number;
  paidEmployees: number;
  totalGross: number;
  totalNet: number;
  totalDeductions: number;
  
  // Audit
  createdAt: string;
  createdBy: string;
  completedAt?: string;
  completedBy?: string;
}

export interface PayrollDashboardStats {
  currentPeriod: PayrollPeriod;
  
  // Current month stats
  totalEmployees: number;
  processedPayrolls: number;
  pendingPayrolls: number;
  paidPayrolls: number;
  
  // Financial summary
  totalGrossPay: number;
  totalNetPay: number;
  totalDeductions: number;
  totalBonuses: number;
  totalAllowances: number;
  
  // By department
  departmentBreakdown: DepartmentPayrollStats[];
  
  // Trends
  monthlyTrends: MonthlyPayrollTrend[];
  
  // Alerts
  pendingApprovals: number;
  failedPayrolls: number;
  overduePayments: number;
}

export interface DepartmentPayrollStats {
  department: string;
  employeeCount: number;
  totalGross: number;
  totalNet: number;
  averageSalary: number;
  processedCount: number;
  pendingCount: number;
}

export interface MonthlyPayrollTrend {
  period: string;
  periodLabel: string;
  totalEmployees: number;
  totalGross: number;
  totalNet: number;
  averageSalary: number;
  totalBonuses: number;
  totalDeductions: number;
}

export interface BulkPayrollRequest {
  period: string;
  employeeIds: string[];
  departments?: string[];
  includeInactive?: boolean;
  autoApprove?: boolean;
  payDate?: string;
  notes?: string;
}

export interface PayrollTemplate {
  id: string;
  name: string;
  description: string;
  departments: string[];
  salaryComponents: {
    includeBaseSalary: boolean;
    includeAllowances: boolean;
    includeBonuses: boolean;
    includeOvertime: boolean;
    calculateGOSI: boolean;
    calculateTax: boolean;
  };
  defaultAdjustments: PayrollAdjustment[];
  createdAt: string;
  createdBy: string;
}

export interface PayrollReport {
  id: string;
  type: 'Summary' | 'Detailed' | 'Department' | 'GOSI' | 'Tax' | 'Bank Transfer';
  period: string;
  periodLabel: string;
  generatedAt: string;
  generatedBy: string;
  
  // Report data
  data: any;
  
  // Export options
  format: 'PDF' | 'Excel' | 'CSV';
  fileName: string;
  fileSize: number;
  downloadUrl?: string;
}

export interface PayrollValidation {
  employeeId: string;
  employeeName: string;
  validationType: 'Error' | 'Warning' | 'Info';
  message: string;
  field?: string;
  suggestedAction?: string;
}

export interface PayrollIntegration {
  // Attendance integration
  attendanceServiceUrl: string;
  attendanceEnabled: boolean;
  
  // Contract integration
  contractServiceUrl: string;
  contractEnabled: boolean;
  
  // Leave integration
  leaveServiceUrl: string;
  leaveEnabled: boolean;
  
  // Finance integration
  financeServiceUrl: string;
  financeEnabled: boolean;
  chartOfAccounts?: string;
  
  // Bank integration
  bankingEnabled: boolean;
  bankApiUrl?: string;
  bankApiKey?: string;
  
  // Email integration
  emailEnabled: boolean;
  emailTemplate?: string;
  
  // Audit integration
  auditEnabled: boolean;
  retentionPeriod: number; // months
}

// Constants
export const PAYROLL_STATUS_OPTIONS: { value: PayrollStatus; label: string; color: string }[] = [
  { value: 'Draft', label: 'Draft', color: 'gray' },
  { value: 'Calculated', label: 'Calculated', color: 'blue' },
  { value: 'Pending Approval', label: 'Pending Approval', color: 'yellow' },
  { value: 'Approved', label: 'Approved', color: 'green' },
  { value: 'Processed', label: 'Processed', color: 'indigo' },
  { value: 'Paid', label: 'Paid', color: 'emerald' },
  { value: 'Failed', label: 'Failed', color: 'red' },
  { value: 'Cancelled', label: 'Cancelled', color: 'gray' }
];

export const SAUDI_ALLOWANCE_TYPES = [
  { value: 'housing', label: 'Housing Allowance', percentage: 25 },
  { value: 'transport', label: 'Transport Allowance', percentage: 10 },
  { value: 'mobile', label: 'Mobile Allowance', fixed: 200 },
  { value: 'meal', label: 'Meal Allowance', fixed: 300 },
  { value: 'performance', label: 'Performance Bonus', variable: true }
] as const;

export const GOSI_RATES = {
  employee: 0.09, // 9%
  employer: 0.11, // 11%
  maxSalary: 45000, // Maximum GOSI salary
  minSalary: 3000   // Minimum GOSI salary
} as const;

export const DEDUCTION_TYPES = [
  'GOSI Employee',
  'Medical Insurance',
  'Life Insurance',
  'Loan Deduction',
  'Advance Deduction',
  'Late Penalty',
  'Absent Deduction',
  'Leave Deduction',
  'Other Deduction'
] as const;

export const EARNING_TYPES = [
  'Basic Salary',
  'Housing Allowance',
  'Transport Allowance',
  'Mobile Allowance',
  'Meal Allowance',
  'Overtime Pay',
  'Performance Bonus',
  'Commission',
  'Other Earning'
] as const;

// Additional types as requested
export interface SalaryComponent {
  id: string;
  type: 'earning' | 'deduction';
  category: string;
  name: string;
  amount: number;
  isFixed: boolean;
  isPercentage: boolean;
  isMandatory: boolean;
  description?: string;
  taxable: boolean;
  gosiApplicable: boolean;
}

export type SalaryStatus = 'Draft' | 'Finalized' | 'Paid';

// Service Integration Types
export interface EmployeeContract {
  employeeId: string;
  contractType: 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
  startDate: string;
  endDate?: string;
  baseSalary: number;
  allowances: {
    housing: number;
    transport: number;
    mobile: number;
    meal: number;
  };
  benefits: {
    medicalInsurance: boolean;
    lifeInsurance: boolean;
    gosiCoverage: boolean;
  };
  workingHours: {
    dailyHours: number;
    weeklyHours: number;
    overtimeRate: number;
  };
}

export interface EmployeeAttendanceRecord {
  employeeId: string;
  month: string;
  totalWorkingDays: number;
  workedDays: number;
  absentDays: number;
  lateDays: number;
  overtimeHours: number;
  leaveBalance: {
    annual: number;
    sick: number;
    emergency: number;
  };
  penalties: {
    lateDeduction: number;
    absentDeduction: number;
  };
}

export interface PerformanceBonusData {
  employeeId: string;
  month: string;
  performanceScore: number;
  bonusAmount: number;
  bonusPercentage: number;
  approvedBy: string;
  approvalDate: string;
  status: 'pending' | 'approved' | 'rejected';
} 

// Export related types
export type ExportFormat = 'pdf' | 'csv' | 'zip';

export interface ExportOptions {
  format: ExportFormat;
  period: string;
  departments: string[];
  employeeIds: string[];
  includeAllowances: boolean;
  includeDeductions: boolean;
  includeTaxDetails: boolean;
  includePaymentDetails: boolean;
  bulkDownload: boolean;
  fileName: string;
  dateRange: {
    start: string;
    end: string;
  };
}

export interface ExportResult {
  success: boolean;
  format: ExportFormat;
  fileName?: string;
  recordCount?: number;
  downloadUrl?: string;
  error?: string;
}

export interface PayslipData {
  employeeInfo: {
    id: string;
    name: string;
    department: string;
    position: string;
    joinDate: string;
  };
  payPeriod: string;
  earnings: {
    basicSalary: number;
    allowances: number;
    overtime: number;
    bonuses: number;
    total: number;
  };
  deductions: {
    gosiEmployee: number;
    incomeTax: number;
    otherDeductions: number;
    total: number;
  };
  netSalary: number;
  paymentDetails: {
    paymentDate?: string;
    paymentMethod: string;
    bankAccount: string;
  };
}

// Payroll Summary Report Types
export interface PayrollSummaryData {
  period: string;
  totalEmployees: number;
  totalGrossPay: number;
  totalNetPay: number;
  totalDeductions: number;
  totalBonuses: number;
  averageSalary: number;
  departmentSalaries: DepartmentSalaryData[];
  salaryTrends: SalaryTrendData[];
  bonusData: BonusData[];
  employeeStatus: EmployeeStatusData;
  comparisonData?: {
    period: string;
    totalGrossPay: number;
    totalNetPay: number;
    totalEmployees: number;
    averageSalary: number;
    percentageChange: {
      totalPay: number;
      averageSalary: number;
      employees: number;
    };
  };
}

export interface DepartmentSalaryData {
  department: string;
  totalSalary: number;
  employees: number;
  averageSalary: number;
  percentage: number;
}

export interface SalaryTrendData {
  month: string;
  totalSalary: number;
  bonuses: number;
  employees: number;
}

export interface BonusData {
  department: string;
  totalBonuses: number;
  recipients: number;
  averageBonus: number;
}

export interface EmployeeStatusData {
  paid: number;
  pending: number;
  failed: number;
  total: number;
}

// Enhanced existing interfaces
export interface PayrollRun {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  position?: string;
  payPeriod: string;
  basicSalary: number;
  allowances: number;
  overtime: number;
  bonuses: number;
  grossSalary: number;
  gosiEmployee: number;
  gosiEmployer: number;
  incomeTax: number;
  otherDeductions: number;
  totalDeductions: number;
  netSalary: number;
  status: PayrollStatus;
  paymentDate?: string;
  bankAccount?: string;
  costCenter?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Ledger integration types
export interface PayrollLedgerEntry {
  payrollId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  jobTitle?: string;
  payPeriod: string;
  amount: number;
  paymentDate: string;
  costCenterId?: string;
  postedToLedger: boolean;
}

export interface PayrollLedgerSyncResult {
  success: boolean;
  syncedCount: number;
  skippedCount: number;
  totalAmount: number;
  createdLedgerEntries: any[];
  errors: PayrollSyncError[];
  syncBatchId: string;
  syncDate: string;
}

export interface PayrollSyncError {
  employeeId: string;
  employeeName: string;
  error: string;
  errorCode: string;
} 