// Core Tax System Types
export interface TaxProfile {
  id: string;
  name: string;
  country: string;
  region?: string;
  taxType: TaxType;
  rate: number; // Decimal format: 0.15 for 15%
  appliesTo: TaxApplicationScope[];
  effectiveDate: string;
  expiryDate?: string;
  isActive: boolean;
  
  // Configuration
  description?: string;
  taxCode: string;
  accountCode?: string;
  reportingCategory: string;
  
  // Compliance Settings
  filingFrequency: 'Monthly' | 'Quarterly' | 'Annually';
  dueDate: number; // Day of month/quarter
  requiresDeclaration: boolean;
  minimumThreshold?: number;
  maximumThreshold?: number;
  
  // Authority Information
  taxAuthority: string;
  registrationNumber?: string;
  contactInfo?: TaxAuthorityContact;
  
  // Audit Trail
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export enum TaxType {
  VAT = 'VAT',
  WHT = 'WHT', // Withholding Tax
  ZAKAT = 'ZAKAT',
  CORPORATE_TAX = 'CORPORATE_TAX',
  INCOME_TAX = 'INCOME_TAX',
  CUSTOMS_DUTY = 'CUSTOMS_DUTY',
  EXCISE_TAX = 'EXCISE_TAX',
  SOCIAL_SECURITY = 'SOCIAL_SECURITY',
  OTHER = 'OTHER'
}

export enum TaxApplicationScope {
  SALES = 'Sales',
  PURCHASES = 'Purchases',
  PAYROLL = 'Payroll',
  IMPORTS = 'Imports',
  EXPORTS = 'Exports',
  SERVICES = 'Services',
  GOODS = 'Goods',
  ALL = 'All'
}

export interface TaxAuthorityContact {
  name: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
}

export interface TaxTransaction {
  id: string;
  reference: string;
  taxProfileId: string;
  taxProfile?: TaxProfile;
  
  // Entity Information
  entityType: 'Customer' | 'Supplier' | 'Employee' | 'Internal';
  entityId: string;
  entityName: string;
  entityTaxNumber?: string;
  
  // Transaction Details
  transactionType: 'Invoice' | 'Purchase' | 'Payroll' | 'Adjustment' | 'Refund';
  transactionId: string;
  transactionDate: string;
  
  // Amounts
  baseAmount: number;
  taxableAmount: number;
  taxRate: number;
  taxAmount: number;
  withholdingAmount?: number;
  totalAmount: number;
  
  // Tax Breakdown
  taxBreakdown: TaxBreakdownItem[];
  
  // Status and Processing
  status: TaxTransactionStatus;
  paymentStatus: 'Pending' | 'Paid' | 'Overdue' | 'Cancelled';
  paymentDate?: string;
  paymentReference?: string;
  
  // Compliance
  declarationPeriod: string; // YYYY-MM for monthly, YYYY-QQ for quarterly
  declarationStatus: 'Not Filed' | 'Filed' | 'Accepted' | 'Rejected';
  declarationDate?: string;
  declarationReference?: string;
  
  // Integration
  ledgerEntryId?: string;
  invoiceId?: string;
  purchaseOrderId?: string;
  payrollEntryId?: string;
  
  // Additional Information
  description?: string;
  notes?: string;
  currency: string;
  exchangeRate?: number;
  
  // Audit Trail
  createdAt: string;
  createdBy: string;
  lastModifiedAt: string;
  lastModifiedBy: string;
}

export enum TaxTransactionStatus {
  DRAFT = 'Draft',
  CALCULATED = 'Calculated',
  APPROVED = 'Approved',
  SUBMITTED = 'Submitted',
  PAID = 'Paid',
  CANCELLED = 'Cancelled',
  DISPUTED = 'Disputed'
}

export interface TaxBreakdownItem {
  taxType: TaxType;
  taxCode: string;
  description: string;
  rate: number;
  taxableAmount: number;
  taxAmount: number;
  exemptAmount?: number;
  exemptionReason?: string;
}

// Zakat-specific Types
export interface ZakatData {
  id: string;
  year: number;
  companyName: string;
  reportingPeriod: string;
  
  // Assets
  cashAndBankBalances: number;
  accountsReceivable: number;
  inventory: number;
  investments: number;
  otherCurrentAssets: number;
  totalAssets: number;
  
  // Liabilities
  accountsPayable: number;
  shortTermLoans: number;
  accruals: number;
  otherCurrentLiabilities: number;
  totalLiabilities: number;
  
  // Calculated Values
  netAssets: number;
  zakatableAssets: number;
  zakatBase: number;
  zakatRate: number; // Usually 0.025 (2.5%)
  zakatAmount: number;
  
  // Additional Calculations
  goldEquivalent?: number;
  nisab?: number; // Minimum threshold
  isZakatDue: boolean;
  
  // Payment Information
  paymentStatus: 'Pending' | 'Paid' | 'Exempt';
  paymentDate?: string;
  paymentReference?: string;
  
  // Authority Information
  authoritySubmissionDate?: string;
  authorityReference?: string;
  authorityApprovalDate?: string;
  
  // Audit and Verification
  verifiedBy?: string;
  verificationDate?: string;
  auditedBy?: string;
  auditDate?: string;
  
  // Supporting Documents
  attachments: ZakatAttachment[];
  
  // Audit Trail
  createdAt: string;
  createdBy: string;
  lastModifiedAt: string;
  lastModifiedBy: string;
}

export interface ZakatAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate: string;
  uploadedBy: string;
  description?: string;
  category: 'Balance Sheet' | 'P&L Statement' | 'Bank Statement' | 'Audit Report' | 'Other';
}

export interface ZakatCalculationBreakdown {
  component: string;
  description: string;
  amount: number;
  isDeductible: boolean;
  notes?: string;
}

// Tax Reporting Types
export interface TaxReport {
  id: string;
  reportType: TaxReportType;
  title: string;
  description: string;
  
  // Period Information
  reportingPeriod: string;
  startDate: string;
  endDate: string;
  
  // Filters Applied
  taxTypes: TaxType[];
  entityTypes: string[];
  statuses: TaxTransactionStatus[];
  countries: string[];
  
  // Summary Data
  summary: TaxReportSummary;
  
  // Detailed Data
  transactions: TaxTransaction[];
  breakdowns: TaxReportBreakdown[];
  
  // Export Information
  generatedAt: string;
  generatedBy: string;
  format: 'PDF' | 'Excel' | 'CSV' | 'JSON';
  fileSize?: number;
  downloadUrl?: string;
  
  // Compliance
  submissionRequired: boolean;
  submissionDeadline?: string;
  submissionStatus: 'Not Required' | 'Pending' | 'Submitted' | 'Accepted' | 'Rejected';
  submissionDate?: string;
  submissionReference?: string;
}

export enum TaxReportType {
  VAT_RETURN = 'VAT Return',
  WHT_STATEMENT = 'Withholding Tax Statement',
  ZAKAT_DECLARATION = 'Zakat Declaration',
  TAX_SUMMARY = 'Tax Summary',
  COMPLIANCE_REPORT = 'Compliance Report',
  AUDIT_TRAIL = 'Audit Trail',
  CUSTOM_REPORT = 'Custom Report'
}

export interface TaxReportSummary {
  totalTransactions: number;
  totalTaxableAmount: number;
  totalTaxAmount: number;
  totalPaidTax: number;
  totalOutstandingTax: number;
  
  // By Tax Type
  byTaxType: Record<TaxType, TaxTypeSummary>;
  
  // By Status
  byStatus: Record<TaxTransactionStatus, number>;
  
  // By Entity Type
  byEntityType: Record<string, TaxEntitySummary>;
  
  // Trends
  monthlyTrends: TaxTrendData[];
  quarterlyTrends: TaxTrendData[];
}

export interface TaxTypeSummary {
  transactionCount: number;
  taxableAmount: number;
  taxAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  averageRate: number;
}

export interface TaxEntitySummary {
  entityCount: number;
  transactionCount: number;
  totalTaxAmount: number;
  averageTaxAmount: number;
}

export interface TaxTrendData {
  period: string;
  taxableAmount: number;
  taxAmount: number;
  transactionCount: number;
  complianceRate: number;
}

export interface TaxReportBreakdown {
  category: string;
  subcategory?: string;
  amount: number;
  percentage: number;
  count: number;
  details: any[];
}

// Tax Configuration Types
export interface TaxConfiguration {
  id: string;
  companyInfo: CompanyTaxInfo;
  defaultSettings: TaxDefaultSettings;
  complianceSettings: TaxComplianceSettings;
  integrationSettings: TaxIntegrationSettings;
  
  // Regional Settings
  primaryCountry: string;
  operatingCountries: string[];
  baseCurrency: string;
  
  // Calculation Settings
  roundingMethod: 'Round' | 'RoundUp' | 'RoundDown';
  roundingPrecision: number;
  
  // Audit Settings
  auditTrailEnabled: boolean;
  documentRetentionYears: number;
  approvalWorkflowEnabled: boolean;
  
  // Notification Settings
  notificationSettings: TaxNotificationSettings;
  
  // Last Updated
  lastUpdatedAt: string;
  lastUpdatedBy: string;
}

export interface CompanyTaxInfo {
  companyName: string;
  legalName: string;
  taxRegistrationNumber: string;
  vatRegistrationNumber?: string;
  zakatCertificateNumber?: string;
  commercialRegistrationNumber: string;
  
  // Address Information
  address: CompanyAddress;
  
  // Contact Information
  taxContactPerson: string;
  taxContactEmail: string;
  taxContactPhone: string;
  
  // Registration Dates
  taxRegistrationDate: string;
  vatRegistrationDate?: string;
  zakatRegistrationDate?: string;
}

export interface CompanyAddress {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface TaxDefaultSettings {
  defaultVATRate: number;
  defaultWHTRate: number;
  defaultZakatRate: number;
  
  // Default Application
  autoApplyVAT: boolean;
  autoApplyWHT: boolean;
  autoCalculateZakat: boolean;
  
  // Default Accounts
  vatPayableAccount: string;
  vatReceivableAccount: string;
  whtPayableAccount: string;
  zakatPayableAccount: string;
}

export interface TaxComplianceSettings {
  // Filing Requirements
  vatFilingFrequency: 'Monthly' | 'Quarterly';
  whtFilingFrequency: 'Monthly' | 'Quarterly';
  zakatFilingFrequency: 'Annually';
  
  // Due Dates
  vatReturnDueDate: number; // Day of month after period end
  whtStatementDueDate: number;
  zakatDeclarationDueDate: string; // MM-DD format
  
  // Thresholds
  vatRegistrationThreshold: number;
  whtMinimumThreshold: number;
  zakatMinimumThreshold: number;
  
  // Compliance Checks
  enableComplianceChecks: boolean;
  requireTaxNumberValidation: boolean;
  enforceFilingDeadlines: boolean;
}

export interface TaxIntegrationSettings {
  // Module Integration
  integrateWithInvoicing: boolean;
  integrateWithPayroll: boolean;
  integrateWithProcurement: boolean;
  integrateWithLedger: boolean;
  
  // External Systems
  externalTaxSystemEnabled: boolean;
  externalTaxSystemUrl?: string;
  externalTaxSystemApiKey?: string;
  
  // Automation
  autoPostToLedger: boolean;
  autoGenerateReports: boolean;
  autoSubmitReturns: boolean;
}

export interface TaxNotificationSettings {
  // Email Notifications
  enableEmailNotifications: boolean;
  notificationEmails: string[];
  
  // Reminder Settings
  filingReminders: boolean;
  paymentReminders: boolean;
  complianceAlerts: boolean;
  
  // Timing
  reminderDaysBeforeDue: number[];
  escalationHours: number;
}

// Analytics and Dashboard Types
export interface TaxDashboardData {
  // Overview Metrics
  totalTaxLiability: number;
  totalTaxPaid: number;
  totalOutstanding: number;
  complianceRate: number;
  
  // Current Period
  currentPeriodTax: number;
  currentPeriodPaid: number;
  currentPeriodOutstanding: number;
  
  // By Tax Type
  vatSummary: TaxTypeDashboardData;
  whtSummary: TaxTypeDashboardData;
  zakatSummary: TaxTypeDashboardData;
  
  // Upcoming Obligations
  upcomingDeadlines: TaxDeadline[];
  overdueItems: TaxTransaction[];
  
  // Trends
  monthlyTrends: TaxDashboardTrend[];
  complianceTrends: ComplianceTrendData[];
  
  // Alerts
  alerts: TaxAlert[];
  
  // Performance Indicators
  kpis: TaxKPI[];
}

export interface TaxTypeDashboardData {
  taxType: TaxType;
  totalLiability: number;
  totalPaid: number;
  totalOutstanding: number;
  transactionCount: number;
  averageRate: number;
  lastFilingDate?: string;
  nextDueDate?: string;
  complianceStatus: 'Compliant' | 'Warning' | 'Overdue';
}

export interface TaxDeadline {
  id: string;
  description: string;
  taxType: TaxType;
  dueDate: string;
  daysUntilDue: number;
  amount?: number;
  status: 'Upcoming' | 'Due' | 'Overdue';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  actionRequired: string;
}

export interface TaxDashboardTrend {
  period: string;
  taxLiability: number;
  taxPaid: number;
  complianceRate: number;
  filingCount: number;
}

export interface ComplianceTrendData {
  period: string;
  onTimeFilings: number;
  lateFilings: number;
  missedFilings: number;
  complianceScore: number;
}

export interface TaxAlert {
  id: string;
  type: 'Deadline' | 'Compliance' | 'Error' | 'Warning' | 'Info';
  title: string;
  message: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  taxType?: TaxType;
  entityId?: string;
  dueDate?: string;
  actionRequired: string;
  actionUrl?: string;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}

export interface TaxKPI {
  name: string;
  label: string;
  value: number;
  target?: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  color: 'green' | 'yellow' | 'red' | 'blue';
  description: string;
}

// API Request/Response Types
export interface TaxCalculationRequest {
  amount: number;
  taxProfileIds: string[];
  entityId?: string;
  entityType?: string;
  transactionType: string;
  transactionDate: string;
  description?: string;
  applyWithholding?: boolean;
}

export interface TaxCalculationResponse {
  success: boolean;
  message: string;
  calculationId: string;
  
  // Original Request
  requestAmount: number;
  
  // Calculated Results
  taxableAmount: number;
  totalTaxAmount: number;
  totalWithholdingAmount: number;
  netAmount: number;
  
  // Breakdown
  taxBreakdown: TaxBreakdownItem[];
  
  // Integration Data
  suggestedLedgerEntries: LedgerEntryData[];
  
  // Warnings/Errors
  warnings: string[];
  errors: string[];
}

export interface LedgerEntryData {
  account: string;
  accountName: string;
  debit?: number;
  credit?: number;
  description: string;
  taxType?: TaxType;
}

export interface TaxFilingRequest {
  reportId: string;
  filingType: TaxReportType;
  reportingPeriod: string;
  electronicFiling: boolean;
  contactEmail: string;
  notes?: string;
}

export interface TaxFilingResponse {
  success: boolean;
  message: string;
  filingId: string;
  confirmationNumber?: string;
  estimatedProcessingTime?: string;
  requiredDocuments?: string[];
  nextSteps?: string[];
}

// Filter and Search Types
export interface TaxFilter {
  taxTypes?: TaxType[];
  statuses?: TaxTransactionStatus[];
  entityTypes?: string[];
  countries?: string[];
  dateFrom?: string;
  dateTo?: string;
  amountFrom?: number;
  amountTo?: number;
  searchTerm?: string;
  
  // Specific Filters
  paymentStatus?: string[];
  declarationStatus?: string[];
  complianceStatus?: string[];
  
  // Sorting
  sortBy?: TaxSortField;
  sortOrder?: 'asc' | 'desc';
  
  // Pagination
  page?: number;
  pageSize?: number;
}

export enum TaxSortField {
  TRANSACTION_DATE = 'transactionDate',
  ENTITY_NAME = 'entityName',
  TAX_AMOUNT = 'taxAmount',
  STATUS = 'status',
  DUE_DATE = 'dueDate',
  CREATED_AT = 'createdAt'
}

// Export Types
export interface TaxExportRequest {
  format: 'PDF' | 'Excel' | 'CSV' | 'JSON';
  reportType: TaxReportType;
  filters: TaxFilter;
  includeDetails: boolean;
  includeBreakdown: boolean;
  includeSummary: boolean;
  customFields?: string[];
}

export interface TaxExportResponse {
  success: boolean;
  message: string;
  exportId: string;
  fileName: string;
  fileSize: number;
  downloadUrl: string;
  expiresAt: string;
  recordCount: number;
}

// Validation Types
export interface TaxValidationRule {
  id: string;
  name: string;
  description: string;
  ruleType: 'Required' | 'Range' | 'Format' | 'BusinessRule' | 'Custom';
  targetField: string;
  condition: string;
  errorMessage: string;
  warningMessage?: string;
  isActive: boolean;
  severity: 'Error' | 'Warning' | 'Info';
}

export interface TaxValidationResult {
  isValid: boolean;
  errors: TaxValidationError[];
  warnings: TaxValidationWarning[];
  transactionId?: string;
  profileId?: string;
}

export interface TaxValidationError {
  field: string;
  message: string;
  value: any;
  rule: string;
  severity: 'Error' | 'Critical';
}

export interface TaxValidationWarning {
  field: string;
  message: string;
  value: any;
  rule: string;
  canProceed: boolean;
}

// Bulk Operations Types
export interface TaxBulkOperation {
  operation: 'Calculate' | 'Approve' | 'Submit' | 'Pay' | 'Cancel' | 'Export';
  transactionIds: string[];
  parameters?: Record<string, any>;
  performedBy: string;
  performedAt: string;
  results: TaxBulkResult[];
}

export interface TaxBulkResult {
  transactionId: string;
  success: boolean;
  message: string;
  data?: any;
}

// Integration Types for other modules
export interface InvoiceTaxIntegration {
  invoiceId: string;
  customerId: string;
  lineItems: InvoiceLineItemTax[];
  totalAmount: number;
  taxCalculations: TaxCalculationResponse;
  autoApply: boolean;
}

export interface InvoiceLineItemTax {
  lineItemId: string;
  description: string;
  amount: number;
  taxProfileIds: string[];
  taxExempt: boolean;
  exemptionReason?: string;
}

export interface PayrollTaxIntegration {
  payrollId: string;
  employeeId: string;
  grossSalary: number;
  withholdingTaxAmount: number;
  socialSecurityAmount: number;
  netSalary: number;
  taxProfiles: string[];
}

// Statistical and Analysis Types
export interface TaxAnalytics {
  period: string;
  metrics: TaxMetrics;
  comparisons: TaxComparison[];
  forecasts: TaxForecast[];
  recommendations: TaxRecommendation[];
}

export interface TaxMetrics {
  totalRevenue: number;
  totalTaxCollected: number;
  effectiveTaxRate: number;
  complianceScore: number;
  averageProcessingTime: number;
  costOfCompliance: number;
}

export interface TaxComparison {
  metric: string;
  currentPeriod: number;
  previousPeriod: number;
  change: number;
  changePercentage: number;
  trend: 'positive' | 'negative' | 'neutral';
}

export interface TaxForecast {
  period: string;
  forecastType: 'Conservative' | 'Realistic' | 'Optimistic';
  projectedTaxLiability: number;
  projectedCashFlow: number;
  confidence: number;
  assumptions: string[];
}

export interface TaxRecommendation {
  id: string;
  type: 'Process' | 'Compliance' | 'Financial' | 'Strategic';
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  effort: 'High' | 'Medium' | 'Low';
  estimatedSavings?: number;
  implementationSteps: string[];
}

// Export all main types for easier importing
export type {
  TaxProfile,
  TaxTransaction,
  ZakatData,
  TaxReport,
  TaxDashboardData,
  TaxConfiguration
}; 