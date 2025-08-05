export interface BudgetAllocation {
  id: string;
  entityType: "Supplier" | "CostCenter";
  entityId: string;
  entityName: string;
  period: "Monthly" | "Yearly";
  month?: string; // YYYY-MM format for monthly budgets
  year: number;
  amount: number;
  committed: number; // actual spending
  remaining: number;
  alertLevel: "Normal" | "Warning" | "Exceeded";
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  isActive: boolean;
  notes?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface BudgetUsage {
  id: string;
  budgetId: string;
  transactionId: string;
  transactionType: "PurchaseOrder" | "Invoice" | "ExpenseClaim" | "LedgerEntry";
  amount: number;
  date: string;
  description: string;
  reference: string;
  source: string; // which module generated this usage
  category?: string;
  isReversed?: boolean;
  reversalDate?: string;
  reversalReason?: string;
}

export interface BudgetAlert {
  id: string;
  budgetId: string;
  entityName: string;
  alertType: "Warning" | "Critical" | "Exceeded" | "NoAllocation";
  threshold: number; // percentage (e.g., 80, 100)
  currentUsage: number;
  budgetAmount: number;
  usagePercentage: number;
  remainingAmount: number;
  alertDate: string;
  isAcknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  message: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  notificationSent: boolean;
  resolvedAt?: string;
}

export interface BudgetForecast {
  budgetId: string;
  entityName: string;
  currentPeriod: string;
  projectedSpending: number;
  projectionConfidence: number; // 0-100 percentage
  projectionMethod: "Linear" | "Exponential" | "Seasonal" | "ML";
  averageMonthlySpending: number;
  trendDirection: "Increasing" | "Decreasing" | "Stable";
  expectedExhaustionDate?: string;
  recommendedAction: "None" | "IncreasebudgetTypes" | "ReviewSpending" | "Reallocate";
  forecastData: MonthlyForecastPoint[];
}

export interface MonthlyForecastPoint {
  month: string; // YYYY-MM
  projectedSpending: number;
  actualSpending?: number;
  cumulativeProjected: number;
  cumulativeActual?: number;
  variance?: number;
}

export interface BudgetReport {
  id: string;
  reportType: "Summary" | "Detailed" | "Variance" | "Forecast" | "Compliance";
  period: "Monthly" | "Quarterly" | "Yearly" | "Custom";
  startDate: string;
  endDate: string;
  generatedAt: string;
  generatedBy: string;
  summary: BudgetReportSummary;
  details: BudgetReportDetail[];
  charts: BudgetChartData[];
  alerts: BudgetAlert[];
  recommendations: string[];
}

export interface BudgetReportSummary {
  totalBudgetAllocated: number;
  totalSpent: number;
  totalRemaining: number;
  utilizationRate: number; // percentage
  numberOfBudgets: number;
  budgetsExceeded: number;
  budgetsAtRisk: number; // >80% usage
  averageUtilization: number;
  topSpendingCategory: string;
  topSpendingAmount: number;
  savingsOpportunities: number;
}

export interface BudgetReportDetail {
  budgetId: string;
  entityName: string;
  entityType: "Supplier" | "CostCenter";
  allocated: number;
  spent: number;
  remaining: number;
  utilization: number;
  variance: number; // vs previous period
  status: "OnTrack" | "AtRisk" | "Exceeded";
  lastTransactionDate?: string;
  transactionCount: number;
  averageTransactionSize: number;
}

export interface BudgetChartData {
  chartType: "Line" | "Bar" | "Pie" | "Area" | "Gauge";
  title: string;
  data: any[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  colors?: string[];
  metadata?: {
    period: string;
    currency: string;
    lastUpdated: string;
  };
}

export interface BudgetThreshold {
  id: string;
  name: string;
  entityType: "Supplier" | "CostCenter" | "Global";
  warningThreshold: number; // percentage (e.g., 80)
  criticalThreshold: number; // percentage (e.g., 95)
  exceededThreshold: number; // percentage (e.g., 100)
  enableEmailAlerts: boolean;
  enableSystemAlerts: boolean;
  emailRecipients: string[];
  alertFrequency: "Immediate" | "Daily" | "Weekly";
  escalationRules: EscalationRule[];
  isActive: boolean;
}

export interface EscalationRule {
  threshold: number;
  delayHours: number;
  escalateTo: string[];
  escalationMessage: string;
}

export interface BudgetFilter {
  entityType?: "Supplier" | "CostCenter";
  entityId?: string;
  period?: "Monthly" | "Yearly";
  year?: number;
  month?: string;
  alertLevel?: "Normal" | "Warning" | "Exceeded";
  isActive?: boolean;
  amountRange?: {
    min: number;
    max: number;
  };
  utilizationRange?: {
    min: number;
    max: number;
  };
  searchTerm?: string;
  sortBy?: BudgetSortField;
  sortOrder?: "asc" | "desc";
}

export enum BudgetSortField {
  ENTITY_NAME = "entityName",
  AMOUNT = "amount",
  COMMITTED = "committed",
  REMAINING = "remaining",
  UTILIZATION = "utilization",
  ALERT_LEVEL = "alertLevel",
  CREATED_AT = "createdAt",
  UPDATED_AT = "updatedAt"
}

export interface BudgetStats {
  totalBudgets: number;
  totalAllocated: number;
  totalCommitted: number;
  totalRemaining: number;
  overallUtilization: number;
  budgetsByType: {
    supplier: number;
    costCenter: number;
  };
  budgetsByStatus: {
    normal: number;
    warning: number;
    exceeded: number;
  };
  monthlyTrend: MonthlyBudgetTrend[];
  topSpenders: TopSpender[];
  alertSummary: {
    total: number;
    acknowledged: number;
    pending: number;
    critical: number;
  };
}

export interface MonthlyBudgetTrend {
  month: string;
  year: number;
  allocated: number;
  spent: number;
  utilization: number;
  budgetCount: number;
  averageBudgetSize: number;
}

export interface TopSpender {
  entityId: string;
  entityName: string;
  entityType: "Supplier" | "CostCenter";
  totalSpent: number;
  budgetAllocated: number;
  utilization: number;
  transactionCount: number;
  lastTransactionDate: string;
}

export interface BudgetConfiguration {
  defaultWarningThreshold: number;
  defaultCriticalThreshold: number;
  autoCreateBudgets: boolean;
  requireApprovalForChanges: boolean;
  enableForecasting: boolean;
  forecastingMethod: "Linear" | "Exponential" | "Seasonal" | "ML";
  forecastAccuracyTarget: number;
  budgetCurrency: string;
  fiscalYearStart: string; // MM-DD format
  allowOverspending: boolean;
  maxOverspendPercentage: number;
  notificationSettings: BudgetNotificationSettings;
  retentionPolicy: {
    keepBudgetHistory: number; // months
    keepUsageHistory: number; // months
    keepAlertHistory: number; // months
  };
}

export interface BudgetNotificationSettings {
  enableEmailNotifications: boolean;
  enableSystemNotifications: boolean;
  enableSMSNotifications: boolean;
  adminEmails: string[];
  managerEmails: string[];
  notificationFrequency: "Immediate" | "Daily" | "Weekly";
  quietHours: {
    start: string; // HH:mm
    end: string; // HH:mm
  };
  weekendNotifications: boolean;
  templates: {
    warning: string;
    critical: string;
    exceeded: string;
    forecast: string;
  };
}

export interface BudgetAuditLog {
  id: string;
  budgetId: string;
  action: "Created" | "Updated" | "Deleted" | "Allocated" | "Spent" | "AlertTriggered";
  performedBy: string;
  performedAt: string;
  previousValue?: any;
  newValue?: any;
  amount?: number;
  description: string;
  source: string; // which module triggered the action
  ipAddress?: string;
  userAgent?: string;
}

// Integration types for connecting with other modules
export interface ProcurementBudgetIntegration {
  purchaseOrderId: string;
  supplierId: string;
  costCenterId?: string;
  amount: number;
  currency: string;
  budgetImpact: BudgetImpact[];
  budgetValidation: BudgetValidationResult;
}

export interface BudgetImpact {
  budgetId: string;
  entityType: "Supplier" | "CostCenter";
  entityId: string;
  impactAmount: number;
  remainingAfterImpact: number;
  utilizationAfterImpact: number;
  alertTriggered: boolean;
  alertLevel?: "Warning" | "Critical" | "Exceeded";
}

export interface BudgetValidationResult {
  isValid: boolean;
  canProceed: boolean;
  warnings: BudgetValidationWarning[];
  errors: BudgetValidationError[];
  totalImpact: number;
  suggestedActions: string[];
}

export interface BudgetValidationWarning {
  budgetId: string;
  entityName: string;
  message: string;
  severity: "Low" | "Medium" | "High";
  threshold: number;
  impact: number;
}

export interface BudgetValidationError {
  budgetId: string;
  entityName: string;
  message: string;
  errorCode: string;
  impact: number;
  canOverride: boolean;
  requiresApproval: boolean;
}

// Bulk operations
export interface BudgetBulkOperation {
  operation: "Create" | "Update" | "Delete" | "Allocate" | "Adjust";
  budgetIds: string[];
  parameters: {
    amount?: number;
    period?: "Monthly" | "Yearly";
    adjustmentType?: "Increase" | "Decrease" | "Set";
    adjustmentValue?: number;
    reason?: string;
  };
  performedBy: string;
  performedAt: string;
  results: BudgetBulkOperationResult[];
}

export interface BudgetBulkOperationResult {
  budgetId: string;
  success: boolean;
  error?: string;
  warnings?: string[];
  previousValue?: number;
  newValue?: number;
}

// API response types
export interface BudgetListResponse {
  budgets: BudgetAllocation[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  stats: BudgetStats;
  filters: BudgetFilter;
}

export interface BudgetCreateRequest {
  entityType: "Supplier" | "CostCenter";
  entityId: string;
  period: "Monthly" | "Yearly";
  month?: string;
  year: number;
  amount: number;
  notes?: string;
}

export interface BudgetCreateResponse {
  success: boolean;
  budget?: BudgetAllocation;
  errors?: BudgetValidationError[];
  warnings?: BudgetValidationWarning[];
  message: string;
}

// Export helper type for budget period calculations
export type BudgetPeriodKey = `${number}-${string}` | `${number}`; // "2025-01" or "2025" 