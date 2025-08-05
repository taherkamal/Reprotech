import { LedgerEntry } from './ledgerTypes';

export interface PayrollLedgerEntry {
  employeeId: string;
  employeeName: string;
  department: string;
  payPeriod: string; // "June 2025"
  amount: number;
  payrollId: string;
  postedToLedger: boolean;
  postingDate?: string;
  reference?: string;
  costCenterId?: string;
  jobTitle?: string;
  employeeNumber?: string;
}

export interface PayrollLedgerSyncRequest {
  payrollEntries: PayrollLedgerEntry[];
  syncDate: string;
  userId: string;
  batchId: string;
  totalAmount: number;
  departmentBreakdown: DepartmentPayrollSummary[];
}

export interface DepartmentPayrollSummary {
  department: string;
  employeeCount: number;
  totalAmount: number;
  costCenterId?: string;
  averageSalary: number;
}

export interface PayrollLedgerSyncResult {
  success: boolean;
  syncedCount: number;
  skippedCount: number;
  totalAmount: number;
  createdLedgerEntries: LedgerEntry[];
  errors: PayrollSyncError[];
  syncBatchId: string;
  syncDate: string;
}

export interface PayrollSyncError {
  employeeId: string;
  employeeName: string;
  error: string;
  errorCode: 'DUPLICATE_ENTRY' | 'INVALID_AMOUNT' | 'MISSING_COST_CENTER' | 'VALIDATION_ERROR';
}

export interface PayrollLedgerConfiguration {
  autoSync: boolean;
  requireCostCenterAssignment: boolean;
  excludeFromAging: boolean;
  defaultAccountCode: string;
  approvalRequired: boolean;
  notificationSettings: {
    emailOnSync: boolean;
    alertOnLargeAmounts: boolean;
    thresholdAmount: number;
  };
}

export interface PayrollLedgerFilter {
  dateFrom?: string;
  dateTo?: string;
  department?: string;
  employeeId?: string;
  payPeriod?: string;
  postedToLedger?: boolean;
  costCenterId?: string;
  amountRange?: {
    min: number;
    max: number;
  };
}

export interface PayrollLedgerStats {
  totalPayrollEntries: number;
  totalSyncedEntries: number;
  totalPendingSync: number;
  totalPayrollAmount: number;
  averagePayrollAmount: number;
  lastSyncDate?: string;
  departmentStats: {
    department: string;
    entryCount: number;
    totalAmount: number;
    syncedCount: number;
    pendingCount: number;
  }[];
}

export interface PayrollLedgerAuditLog {
  id: string;
  action: 'SYNC' | 'SKIP' | 'ERROR' | 'REVERSE';
  payrollId: string;
  employeeId: string;
  employeeName: string;
  amount: number;
  timestamp: string;
  userId: string;
  details: string;
  batchId?: string;
}

export interface MonthlyPayrollSummary {
  month: string;
  year: number;
  totalEmployees: number;
  totalAmount: number;
  syncedAmount: number;
  pendingAmount: number;
  departmentBreakdown: DepartmentPayrollSummary[];
  syncStatus: 'COMPLETED' | 'PARTIAL' | 'PENDING' | 'FAILED';
  lastUpdated: string;
}

// Helper type for payroll ledger integration
export interface PayrollToLedgerMapping {
  payrollEntry: PayrollLedgerEntry;
  ledgerEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'>;
  validationErrors: string[];
  canSync: boolean;
}

// Sync status tracking
export interface PayrollSyncStatus {
  batchId: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  startTime: string;
  endTime?: string;
  processedCount: number;
  totalCount: number;
  errors: PayrollSyncError[];
  progress: number; // 0-100
}

// Department-specific payroll configurations
export interface DepartmentPayrollConfig {
  department: string;
  defaultCostCenter: string;
  requiresApproval: boolean;
  autoSync: boolean;
  accountCode: string;
  managerApproval: boolean;
  budgetLimit?: number;
} 