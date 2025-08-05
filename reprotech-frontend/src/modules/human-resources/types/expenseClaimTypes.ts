export interface ExpenseClaim {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  jobTitle?: string;
  category: ExpenseCategory;
  subcategory?: string;
  amount: number;
  date: string;
  description: string;
  businessPurpose: string;
  receiptUrl?: string;
  receiptFileName?: string;
  status: ExpenseStatus;
  priority: ExpensePriority;
  approverId?: string;
  approverName?: string;
  approvedDate?: string;
  rejectionReason?: string;
  financeProcessed?: boolean;
  financeProcessedDate?: string;
  costCenterId?: string;
  costCenterName?: string;
  budgetYear: number;
  submittedDate: string;
  expectedReimbursementDate?: string;
  paymentMethod?: PaymentMethod;
  bankAccountId?: string;
  taxDeductible: boolean;
  vatAmount?: number;
  currencyCode: string;
  exchangeRate?: number;
  originalAmount?: number;
  originalCurrency?: string;
  location?: string;
  projectCode?: string;
  clientCode?: string;
  tags: string[];
  attachments: ExpenseAttachment[];
  approvalHistory: ApprovalHistory[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export enum ExpenseCategory {
  TRAVEL = 'Travel',
  ACCOMMODATION = 'Accommodation',
  MEALS = 'Meals & Entertainment',
  TRANSPORT = 'Transportation',
  MEDICAL = 'Medical',
  SUPPLIES = 'Office Supplies',
  EQUIPMENT = 'Equipment',
  TRAINING = 'Training & Education',
  SOFTWARE = 'Software & Licenses',
  COMMUNICATION = 'Communication',
  UTILITIES = 'Utilities',
  MAINTENANCE = 'Maintenance',
  MARKETING = 'Marketing',
  LEGAL = 'Legal & Professional',
  INSURANCE = 'Insurance',
  OTHER = 'Other'
}

export enum ExpenseStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  UNDER_REVIEW = 'Under Review',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  PAID = 'Paid',
  CANCELLED = 'Cancelled',
  PENDING_RECEIPT = 'Pending Receipt',
  REQUIRES_CLARIFICATION = 'Requires Clarification'
}

export enum ExpensePriority {
  LOW = 'Low',
  NORMAL = 'Normal',
  HIGH = 'High',
  URGENT = 'Urgent'
}

export enum PaymentMethod {
  BANK_TRANSFER = 'Bank Transfer',
  CASH = 'Cash',
  CHECK = 'Check',
  PAYROLL = 'Payroll Advance',
  PETTY_CASH = 'Petty Cash'
}

export interface ExpenseAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate: string;
  uploadedBy: string;
  description?: string;
  isReceipt: boolean;
  base64Data?: string; // For demo purposes
  url?: string;
}

export interface ApprovalHistory {
  id: string;
  action: ApprovalAction;
  approverId: string;
  approverName: string;
  approverRole: string;
  date: string;
  comments?: string;
  previousStatus: ExpenseStatus;
  newStatus: ExpenseStatus;
}

export enum ApprovalAction {
  SUBMITTED = 'Submitted',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  RETURNED = 'Returned for Revision',
  ESCALATED = 'Escalated',
  CANCELLED = 'Cancelled',
  PAID = 'Marked as Paid'
}

export interface ExpenseClaimFilter {
  employeeId?: string;
  department?: string;
  status?: ExpenseStatus[];
  category?: ExpenseCategory[];
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
  costCenterId?: string;
  approverId?: string;
  priority?: ExpensePriority[];
  financeProcessed?: boolean;
  searchTerm?: string;
  sortBy?: ExpenseClaimSortField;
  sortOrder?: 'asc' | 'desc';
}

export enum ExpenseClaimSortField {
  DATE = 'date',
  AMOUNT = 'amount',
  STATUS = 'status',
  EMPLOYEE = 'employeeName',
  CATEGORY = 'category',
  SUBMITTED_DATE = 'submittedDate',
  PRIORITY = 'priority'
}

export interface ExpenseClaimSummary {
  totalClaims: number;
  totalAmount: number;
  pendingApproval: number;
  pendingApprovalAmount: number;
  approved: number;
  approvedAmount: number;
  rejected: number;
  rejectedAmount: number;
  paid: number;
  paidAmount: number;
  avgProcessingTime: number; // in days
  avgClaimAmount: number;
  monthlyTrend: ExpenseMonthlyTrend[];
  categoryBreakdown: ExpenseCategoryBreakdown[];
  departmentBreakdown: ExpenseDepartmentBreakdown[];
  costCenterBreakdown: ExpenseCostCenterBreakdown[];
}

export interface ExpenseMonthlyTrend {
  month: string;
  year: number;
  totalClaims: number;
  totalAmount: number;
  avgAmount: number;
  topCategory: ExpenseCategory;
}

export interface ExpenseCategoryBreakdown {
  category: ExpenseCategory;
  totalClaims: number;
  totalAmount: number;
  percentage: number;
  avgAmount: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ExpenseDepartmentBreakdown {
  department: string;
  totalClaims: number;
  totalAmount: number;
  percentage: number;
  avgAmount: number;
  employeeCount: number;
  avgClaimsPerEmployee: number;
}

export interface ExpenseCostCenterBreakdown {
  costCenterId: string;
  costCenterName: string;
  totalClaims: number;
  totalAmount: number;
  budgetAllocated: number;
  budgetUsed: number;
  budgetRemaining: number;
  budgetUtilization: number; // percentage
  overBudget: boolean;
}

export interface ExpenseClaimFormData {
  category: ExpenseCategory;
  subcategory?: string;
  amount: number;
  date: string;
  description: string;
  businessPurpose: string;
  location?: string;
  projectCode?: string;
  clientCode?: string;
  taxDeductible: boolean;
  currencyCode: string;
  originalAmount?: number;
  originalCurrency?: string;
  exchangeRate?: number;
  costCenterId?: string;
  priority: ExpensePriority;
  paymentMethod: PaymentMethod;
  bankAccountId?: string;
  notes: string;
  tags: string[];
  attachments: File[];
}

export interface ExpenseValidationResult {
  isValid: boolean;
  errors: ExpenseValidationError[];
  warnings: ExpenseValidationWarning[];
}

export interface ExpenseValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ExpenseValidationWarning {
  field: string;
  message: string;
  code: string;
  suggestion?: string;
}

export interface ExpenseClaimConfig {
  maxClaimAmount: number;
  requireReceiptAmount: number;
  autoApprovalAmount: number;
  allowedCategories: ExpenseCategory[];
  requireCostCenter: boolean;
  allowMultipleCurrency: boolean;
  defaultCurrency: string;
  approvalLevels: ApprovalLevel[];
  retentionPeriod: number; // in months
  notificationSettings: ExpenseNotificationSettings;
}

export interface ApprovalLevel {
  level: number;
  name: string;
  description: string;
  minAmount: number;
  maxAmount: number;
  approverRoles: string[];
  requiredApprovers: number;
  autoEscalationDays: number;
}

export interface ExpenseNotificationSettings {
  notifyOnSubmission: boolean;
  notifyOnApproval: boolean;
  notifyOnRejection: boolean;
  notifyOnPayment: boolean;
  escalationNotifications: boolean;
  reminderDays: number[];
  emailTemplates: {
    [key: string]: string;
  };
}

export interface ExpenseReport {
  id: string;
  title: string;
  type: ExpenseReportType;
  parameters: ExpenseReportParameters;
  generatedDate: string;
  generatedBy: string;
  data: any;
  summary: ExpenseReportSummary;
  chartData: any[];
  exportFormats: string[];
}

export enum ExpenseReportType {
  EMPLOYEE_SUMMARY = 'Employee Summary',
  DEPARTMENT_ANALYSIS = 'Department Analysis',
  CATEGORY_BREAKDOWN = 'Category Breakdown',
  COST_CENTER_USAGE = 'Cost Center Usage',
  APPROVAL_METRICS = 'Approval Metrics',
  PAYMENT_STATUS = 'Payment Status',
  BUDGET_UTILIZATION = 'Budget Utilization',
  COMPLIANCE_AUDIT = 'Compliance Audit',
  TREND_ANALYSIS = 'Trend Analysis'
}

export interface ExpenseReportParameters {
  dateFrom: string;
  dateTo: string;
  departments?: string[];
  employees?: string[];
  categories?: ExpenseCategory[];
  costCenters?: string[];
  status?: ExpenseStatus[];
  includeRejected: boolean;
  groupBy: 'employee' | 'department' | 'category' | 'costCenter' | 'month';
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface ExpenseReportSummary {
  totalClaims: number;
  totalAmount: number;
  averageAmount: number;
  averageProcessingTime: number;
  approvalRate: number;
  rejectionRate: number;
  topCategory: ExpenseCategory;
  topDepartment: string;
  largestClaim: number;
  smallestClaim: number;
}

// Audit trail for expense claims
export interface ExpenseAuditLog {
  id: string;
  expenseClaimId: string;
  action: string;
  performedBy: string;
  performedByRole: string;
  timestamp: string;
  oldValue?: any;
  newValue?: any;
  ipAddress?: string;
  userAgent?: string;
  notes?: string;
}

// Integration with finance system
export interface ExpenseFinanceIntegration {
  expenseClaimId: string;
  ledgerEntryId?: string;
  costCenterId?: string;
  accountCode?: string;
  posted: boolean;
  postingDate?: string;
  postingReference?: string;
  reversalEntryId?: string;
  errors?: string[];
}

// Bulk operations
export interface ExpenseBulkOperation {
  operation: 'approve' | 'reject' | 'export' | 'assign_cost_center' | 'change_status';
  expenseClaimIds: string[];
  parameters?: {
    reason?: string;
    costCenterId?: string;
    newStatus?: ExpenseStatus;
    comments?: string;
  };
  performedBy: string;
  performedAt: string;
  results: ExpenseBulkOperationResult[];
}

export interface ExpenseBulkOperationResult {
  expenseClaimId: string;
  success: boolean;
  error?: string;
  warnings?: string[];
}

// Mobile/API response types
export interface ExpenseClaimListResponse {
  claims: ExpenseClaim[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  summary: ExpenseClaimSummary;
  filters: ExpenseClaimFilter;
}

export interface ExpenseClaimCreateRequest {
  formData: ExpenseClaimFormData;
  attachments: File[];
}

export interface ExpenseClaimCreateResponse {
  success: boolean;
  expenseClaim?: ExpenseClaim;
  errors?: ExpenseValidationError[];
  warnings?: ExpenseValidationWarning[];
  message: string;
} 