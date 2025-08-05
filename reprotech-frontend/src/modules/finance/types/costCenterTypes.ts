export interface CostCenter {
  id: string;
  name: string;
  code: string;
  department: string;
  description?: string;
  linkedServices: string[]; // IVF, pharma, embryo transfer, etc.
  budgetLimit?: number;
  currentSpent: number;
  isActive: boolean;
  manager?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CostCenterBudget {
  id: string;
  costCenterId: string;
  period: string; // 'MONTHLY' | 'QUARTERLY' | 'YEARLY'
  budgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  startDate: string;
  endDate: string;
  status: 'UNDER_BUDGET' | 'AT_BUDGET' | 'OVER_BUDGET';
}

export interface CostCenterAnalytics {
  costCenterId: string;
  costCenterName: string;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  transactionCount: number;
  averageTransactionValue: number;
  topServices: {
    serviceName: string;
    revenue: number;
    count: number;
  }[];
  monthlyTrends: {
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
  }[];
}

export interface ServiceCostMapping {
  serviceType: string;
  defaultCostCenter: string;
  revenueAccount: string;
  expenseAccount: string;
  defaultPrice: number;
  isActive: boolean;
}

export type CostCenterDepartment = 
  | 'REPRODUCTION'
  | 'LABORATORY'
  | 'CLINICAL'
  | 'PHARMACY'
  | 'ADMINISTRATION'
  | 'RESEARCH'
  | 'MARKETING'
  | 'MAINTENANCE';

export interface CostCenterFilter {
  department?: CostCenterDepartment;
  isActive?: boolean;
  hasLinkedServices?: boolean;
  budgetStatus?: 'UNDER_BUDGET' | 'AT_BUDGET' | 'OVER_BUDGET';
}

export interface CostCenterAssignment {
  entryId: string;
  costCenterId: string;
  percentage: number; // For split assignments across multiple cost centers
  assignedBy: string;
  assignedAt: string;
  notes?: string;
} 