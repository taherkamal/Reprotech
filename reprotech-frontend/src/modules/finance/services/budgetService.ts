import { 
  BudgetAllocation, 
  BudgetUsage, 
  BudgetAlert, 
  BudgetStats,
  BudgetFilter,
  BudgetValidationResult,
  BudgetImpact,
  BudgetConfiguration,
  BudgetAuditLog,
  BudgetCreateRequest,
  BudgetCreateResponse,
  BudgetSortField
} from '../types/budgetTypes';
import { LedgerEntry } from '../types/ledgerTypes';
import { costCenterService } from './costCenterService';

const BUDGETS_STORAGE_KEY = 'reprotech_budgets';
const BUDGET_USAGE_STORAGE_KEY = 'reprotech_budget_usage';
const BUDGET_ALERTS_STORAGE_KEY = 'reprotech_budget_alerts';
const BUDGET_AUDIT_STORAGE_KEY = 'reprotech_budget_audit';

class BudgetService {
  private configuration: BudgetConfiguration = {
    defaultWarningThreshold: 80,
    defaultCriticalThreshold: 95,
    autoCreateBudgets: false,
    requireApprovalForChanges: true,
    enableForecasting: true,
    forecastingMethod: 'Linear',
    forecastAccuracyTarget: 85,
    budgetCurrency: 'SAR',
    fiscalYearStart: '01-01',
    allowOverspending: false,
    maxOverspendPercentage: 10,
    notificationSettings: {
      enableEmailNotifications: true,
      enableSystemNotifications: true,
      enableSMSNotifications: false,
      adminEmails: ['admin@reprotech.com'],
      managerEmails: ['manager@reprotech.com'],
      notificationFrequency: 'Immediate',
      quietHours: { start: '22:00', end: '06:00' },
      weekendNotifications: false,
      templates: {
        warning: 'Budget warning: {entityName} has reached {percentage}% usage',
        critical: 'Budget critical: {entityName} has reached {percentage}% usage',
        exceeded: 'Budget exceeded: {entityName} has exceeded budget by {amount}',
        forecast: 'Budget forecast: {entityName} projected to exceed budget by {date}'
      }
    },
    retentionPolicy: {
      keepBudgetHistory: 24,
      keepUsageHistory: 12,
      keepAlertHistory: 6
    }
  };

  // Generate comprehensive mock data for development
  private generateMockBudgets(): BudgetAllocation[] {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    return [
      {
        id: 'BUD-001',
        entityType: 'CostCenter',
        entityId: 'CC-001',
        entityName: 'Reproductive Services',
        period: 'Monthly',
        month: currentMonth,
        year: currentYear,
        amount: 50000,
        committed: 32500,
        remaining: 17500,
        alertLevel: 'Normal',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-15T10:30:00Z',
        createdBy: 'admin@reprotech.com',
        updatedBy: 'admin@reprotech.com',
        isActive: true,
        notes: 'Monthly budget for reproductive services including IVF procedures',
        approvedBy: 'manager@reprotech.com',
        approvedAt: '2025-01-01T08:00:00Z'
      },
      {
        id: 'BUD-002',
        entityType: 'CostCenter',
        entityId: 'CC-002',
        entityName: 'Laboratory Operations',
        period: 'Monthly',
        month: currentMonth,
        year: currentYear,
        amount: 35000,
        committed: 29750,
        remaining: 5250,
        alertLevel: 'Warning',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-18T14:20:00Z',
        createdBy: 'admin@reprotech.com',
        updatedBy: 'lab.manager@reprotech.com',
        isActive: true,
        notes: 'Laboratory testing and equipment maintenance budget',
        approvedBy: 'manager@reprotech.com',
        approvedAt: '2025-01-01T08:00:00Z'
      },
      {
        id: 'BUD-003',
        entityType: 'Supplier',
        entityId: 'SUP-001',
        entityName: 'VetTech Supplies Ltd',
        period: 'Monthly',
        month: currentMonth,
        year: currentYear,
        amount: 25000,
        committed: 26500,
        remaining: -1500,
        alertLevel: 'Exceeded',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-20T09:15:00Z',
        createdBy: 'admin@reprotech.com',
        updatedBy: 'procurement@reprotech.com',
        isActive: true,
        notes: 'Medical equipment and supplies procurement',
        approvedBy: 'manager@reprotech.com',
        approvedAt: '2025-01-01T08:00:00Z'
      },
      {
        id: 'BUD-004',
        entityType: 'CostCenter',
        entityId: 'CC-003',
        entityName: 'Clinical Services',
        period: 'Yearly',
        year: currentYear,
        amount: 150000,
        committed: 45200,
        remaining: 104800,
        alertLevel: 'Normal',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-10T11:45:00Z',
        createdBy: 'admin@reprotech.com',
        updatedBy: 'clinical.manager@reprotech.com',
        isActive: true,
        notes: 'Annual budget for clinical examinations and diagnostic services',
        approvedBy: 'ceo@reprotech.com',
        approvedAt: '2025-01-01T10:00:00Z'
      },
      {
        id: 'BUD-005',
        entityType: 'Supplier',
        entityId: 'SUP-002',
        entityName: 'Saudi Pharmaceuticals Co',
        period: 'Monthly',
        month: currentMonth,
        year: currentYear,
        amount: 40000,
        committed: 33200,
        remaining: 6800,
        alertLevel: 'Warning',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-22T16:30:00Z',
        createdBy: 'admin@reprotech.com',
        updatedBy: 'pharmacy@reprotech.com',
        isActive: true,
        notes: 'Pharmaceutical supplies and hormones',
        approvedBy: 'manager@reprotech.com',
        approvedAt: '2025-01-01T08:00:00Z'
      }
    ];
  }

  private generateMockUsage(): BudgetUsage[] {
    return [
      {
        id: 'USAGE-001',
        budgetId: 'BUD-001',
        transactionId: 'PO-2025-001',
        transactionType: 'PurchaseOrder',
        amount: 12500,
        date: '2025-01-15T00:00:00Z',
        description: 'IVF equipment purchase',
        reference: 'PO-2025-001',
        source: 'Procurement Module',
        category: 'Equipment'
      },
      {
        id: 'USAGE-002',
        budgetId: 'BUD-002',
        transactionId: 'INV-2025-015',
        transactionType: 'Invoice',
        amount: 8750,
        date: '2025-01-18T00:00:00Z',
        description: 'Laboratory testing supplies',
        reference: 'INV-2025-015',
        source: 'Finance Module',
        category: 'Supplies'
      },
      {
        id: 'USAGE-003',
        budgetId: 'BUD-003',
        transactionId: 'EXP-2025-008',
        transactionType: 'ExpenseClaim',
        amount: 3200,
        date: '2025-01-20T00:00:00Z',
        description: 'Medical conference attendance',
        reference: 'EXP-2025-008',
        source: 'HR Module',
        category: 'Training'
      }
    ];
  }

  private generateMockAlerts(): BudgetAlert[] {
    return [
      {
        id: 'ALERT-001',
        budgetId: 'BUD-002',
        entityName: 'Laboratory Operations',
        alertType: 'Warning',
        threshold: 80,
        currentUsage: 29750,
        budgetAmount: 35000,
        usagePercentage: 85,
        remainingAmount: 5250,
        alertDate: '2025-01-18T14:20:00Z',
        isAcknowledged: false,
        message: 'Laboratory Operations budget has reached 85% usage (SAR 29,750 of SAR 35,000)',
        severity: 'Medium',
        notificationSent: true
      },
      {
        id: 'ALERT-002',
        budgetId: 'BUD-003',
        entityName: 'VetTech Supplies Ltd',
        alertType: 'Exceeded',
        threshold: 100,
        currentUsage: 26500,
        budgetAmount: 25000,
        usagePercentage: 106,
        remainingAmount: -1500,
        alertDate: '2025-01-20T09:15:00Z',
        isAcknowledged: false,
        message: 'VetTech Supplies Ltd budget exceeded by SAR 1,500 (106% usage)',
        severity: 'Critical',
        notificationSent: true
      }
    ];
  }

  // Core budget management methods
  async getAllBudgets(): Promise<BudgetAllocation[]> {
    try {
      const stored = localStorage.getItem(BUDGETS_STORAGE_KEY);
      if (!stored) {
        const mockData = this.generateMockBudgets();
        this.saveBudgets(mockData);
        return mockData;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading budgets:', error);
      return this.generateMockBudgets();
    }
  }

  async getBudgetById(id: string): Promise<BudgetAllocation | null> {
    const budgets = await this.getAllBudgets();
    return budgets.find(budget => budget.id === id) || null;
  }

  async createBudget(request: BudgetCreateRequest): Promise<BudgetCreateResponse> {
    try {
      const budgets = await this.getAllBudgets();
      
      // Validate the request
      const validation = await this.validateBudgetRequest(request);
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors,
          warnings: validation.warnings,
          message: 'Budget validation failed'
        };
      }

      // Create new budget
      const newBudget: BudgetAllocation = {
        id: `BUD-${Date.now().toString().slice(-6)}`,
        entityType: request.entityType,
        entityId: request.entityId,
        entityName: await this.getEntityName(request.entityType, request.entityId),
        period: request.period,
        month: request.month,
        year: request.year,
        amount: request.amount,
        committed: 0,
        remaining: request.amount,
        alertLevel: 'Normal',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'current-user',
        updatedBy: 'current-user',
        isActive: true,
        notes: request.notes
      };

      budgets.push(newBudget);
      this.saveBudgets(budgets);

      // Log the action
      await this.logAuditAction({
        budgetId: newBudget.id,
        action: 'Created',
        performedBy: 'current-user',
        performedAt: new Date().toISOString(),
        newValue: newBudget,
        amount: newBudget.amount,
        description: `Created budget for ${newBudget.entityName}`,
        source: 'Budget Service'
      });

      return {
        success: true,
        budget: newBudget,
        warnings: validation.warnings,
        message: 'Budget created successfully'
      };
    } catch (error) {
      return {
        success: false,
        errors: [{ 
          budgetId: '', 
          entityName: '', 
          message: error instanceof Error ? error.message : 'Unknown error', 
          errorCode: 'SYSTEM_ERROR',
          impact: 0,
          canOverride: false,
          requiresApproval: false
        }],
        message: 'Failed to create budget'
      };
    }
  }

  async updateBudgetUsage(entityType: 'Supplier' | 'CostCenter', entityId: string, amount: number, source: string, reference: string): Promise<void> {
    try {
      const budgets = await this.getAllBudgets();
      const currentPeriod = new Date().toISOString().slice(0, 7);
      
      // Find applicable budgets
      const applicableBudgets = budgets.filter(budget => 
        budget.entityType === entityType && 
        budget.entityId === entityId && 
        budget.isActive &&
        (budget.period === 'Yearly' || budget.month === currentPeriod)
      );

      for (const budget of applicableBudgets) {
        const oldCommitted = budget.committed;
        budget.committed += amount;
        budget.remaining = budget.amount - budget.committed;
        budget.updatedAt = new Date().toISOString();
        
        // Update alert level
        const utilizationRate = (budget.committed / budget.amount) * 100;
        if (utilizationRate >= 100) {
          budget.alertLevel = 'Exceeded';
        } else if (utilizationRate >= this.configuration.defaultWarningThreshold) {
          budget.alertLevel = 'Warning';
        } else {
          budget.alertLevel = 'Normal';
        }

        // Create usage record
        const usage: BudgetUsage = {
          id: `USAGE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          budgetId: budget.id,
          transactionId: reference,
          transactionType: this.inferTransactionType(source),
          amount,
          date: new Date().toISOString(),
          description: `Spending from ${source}`,
          reference,
          source,
          category: 'General'
        };

        await this.saveUsageRecord(usage);

        // Check for alerts
        await this.checkAndCreateAlert(budget);

        // Log the action
        await this.logAuditAction({
          budgetId: budget.id,
          action: 'Spent',
          performedBy: 'system',
          performedAt: new Date().toISOString(),
          previousValue: oldCommitted,
          newValue: budget.committed,
          amount,
          description: `Budget usage: ${source} - ${reference}`,
          source
        });
      }

      this.saveBudgets(budgets);
    } catch (error) {
      console.error('Error updating budget usage:', error);
    }
  }

  async checkAlerts(): Promise<BudgetAlert[]> {
    try {
      const stored = localStorage.getItem(BUDGET_ALERTS_STORAGE_KEY);
      if (!stored) {
        const mockData = this.generateMockAlerts();
        this.saveAlerts(mockData);
        return mockData;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading alerts:', error);
      return this.generateMockAlerts();
    }
  }

  async getBudgetStats(): Promise<BudgetStats> {
    const budgets = await this.getAllBudgets();
    const alerts = await this.checkAlerts();
    
    const totalAllocated = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalCommitted = budgets.reduce((sum, b) => sum + b.committed, 0);
    const totalRemaining = budgets.reduce((sum, b) => sum + b.remaining, 0);
    
    return {
      totalBudgets: budgets.length,
      totalAllocated,
      totalCommitted,
      totalRemaining,
      overallUtilization: totalAllocated > 0 ? (totalCommitted / totalAllocated) * 100 : 0,
      budgetsByType: {
        supplier: budgets.filter(b => b.entityType === 'Supplier').length,
        costCenter: budgets.filter(b => b.entityType === 'CostCenter').length
      },
      budgetsByStatus: {
        normal: budgets.filter(b => b.alertLevel === 'Normal').length,
        warning: budgets.filter(b => b.alertLevel === 'Warning').length,
        exceeded: budgets.filter(b => b.alertLevel === 'Exceeded').length
      },
      monthlyTrend: this.generateMockMonthlyTrend(),
      topSpenders: this.generateMockTopSpenders(budgets),
      alertSummary: {
        total: alerts.length,
        acknowledged: alerts.filter(a => a.isAcknowledged).length,
        pending: alerts.filter(a => !a.isAcknowledged).length,
        critical: alerts.filter(a => a.severity === 'Critical').length
      }
    };
  }

  async getFilteredBudgets(filter: BudgetFilter): Promise<BudgetAllocation[]> {
    let budgets = await this.getAllBudgets();
    
    if (filter.entityType) {
      budgets = budgets.filter(b => b.entityType === filter.entityType);
    }
    
    if (filter.entityId) {
      budgets = budgets.filter(b => b.entityId === filter.entityId);
    }
    
    if (filter.period) {
      budgets = budgets.filter(b => b.period === filter.period);
    }
    
    if (filter.year) {
      budgets = budgets.filter(b => b.year === filter.year);
    }
    
    if (filter.month) {
      budgets = budgets.filter(b => b.month === filter.month);
    }
    
    if (filter.alertLevel) {
      budgets = budgets.filter(b => b.alertLevel === filter.alertLevel);
    }
    
    if (filter.isActive !== undefined) {
      budgets = budgets.filter(b => b.isActive === filter.isActive);
    }
    
    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      budgets = budgets.filter(b => 
        b.entityName.toLowerCase().includes(term) ||
        b.notes?.toLowerCase().includes(term)
      );
    }
    
    if (filter.amountRange) {
      budgets = budgets.filter(b => 
        b.amount >= filter.amountRange!.min && 
        b.amount <= filter.amountRange!.max
      );
    }
    
    if (filter.utilizationRange) {
      budgets = budgets.filter(b => {
        const utilization = (b.committed / b.amount) * 100;
        return utilization >= filter.utilizationRange!.min && 
               utilization <= filter.utilizationRange!.max;
      });
    }
    
    // Sorting
    if (filter.sortBy) {
      budgets.sort((a, b) => {
        let aValue: any, bValue: any;
        
        switch (filter.sortBy) {
          case BudgetSortField.ENTITY_NAME:
            aValue = a.entityName;
            bValue = b.entityName;
            break;
          case BudgetSortField.AMOUNT:
            aValue = a.amount;
            bValue = b.amount;
            break;
          case BudgetSortField.COMMITTED:
            aValue = a.committed;
            bValue = b.committed;
            break;
          case BudgetSortField.REMAINING:
            aValue = a.remaining;
            bValue = b.remaining;
            break;
          case BudgetSortField.UTILIZATION:
            aValue = (a.committed / a.amount) * 100;
            bValue = (b.committed / b.amount) * 100;
            break;
          default:
            aValue = a.createdAt;
            bValue = b.createdAt;
        }
        
        if (filter.sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });
    }
    
    return budgets;
  }

  // Helper methods
  private saveBudgets(budgets: BudgetAllocation[]): void {
    try {
      localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
    } catch (error) {
      console.error('Error saving budgets:', error);
    }
  }

  private saveAlerts(alerts: BudgetAlert[]): void {
    try {
      localStorage.setItem(BUDGET_ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch (error) {
      console.error('Error saving alerts:', error);
    }
  }

  private async saveUsageRecord(usage: BudgetUsage): Promise<void> {
    try {
      const stored = localStorage.getItem(BUDGET_USAGE_STORAGE_KEY);
      const usageRecords = stored ? JSON.parse(stored) : [];
      usageRecords.push(usage);
      localStorage.setItem(BUDGET_USAGE_STORAGE_KEY, JSON.stringify(usageRecords));
    } catch (error) {
      console.error('Error saving usage record:', error);
    }
  }

  private async logAuditAction(action: Omit<BudgetAuditLog, 'id'>): Promise<void> {
    try {
      const stored = localStorage.getItem(BUDGET_AUDIT_STORAGE_KEY);
      const auditLog = stored ? JSON.parse(stored) : [];
      const newEntry: BudgetAuditLog = {
        id: `AUDIT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ...action
      };
      auditLog.push(newEntry);
      // Keep only last 1000 entries
      if (auditLog.length > 1000) {
        auditLog.splice(0, auditLog.length - 1000);
      }
      localStorage.setItem(BUDGET_AUDIT_STORAGE_KEY, JSON.stringify(auditLog));
    } catch (error) {
      console.error('Error logging audit action:', error);
    }
  }

  private async getEntityName(entityType: 'Supplier' | 'CostCenter', entityId: string): Promise<string> {
    if (entityType === 'CostCenter') {
      const costCenter = await costCenterService.getCostCenterById(entityId);
      return costCenter ? costCenter.name : `Cost Center ${entityId}`;
    } else {
      // For suppliers, we'll use a simple name - in a real app this would come from supplier service
      return `Supplier ${entityId}`;
    }
  }

  private async validateBudgetRequest(request: BudgetCreateRequest): Promise<BudgetValidationResult> {
    const errors = [];
    const warnings = [];
    
    if (!request.entityId) {
      errors.push({
        budgetId: '',
        entityName: '',
        message: 'Entity ID is required',
        errorCode: 'MISSING_ENTITY_ID',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      });
    }
    
    if (request.amount <= 0) {
      errors.push({
        budgetId: '',
        entityName: '',
        message: 'Budget amount must be greater than 0',
        errorCode: 'INVALID_AMOUNT',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      });
    }
    
    if (request.amount > 1000000) {
      warnings.push({
        budgetId: '',
        entityName: '',
        message: 'Large budget amount detected - consider approval workflow',
        severity: 'Medium',
        threshold: 1000000,
        impact: request.amount
      });
    }
    
    return {
      isValid: errors.length === 0,
      canProceed: errors.length === 0,
      errors,
      warnings,
      totalImpact: request.amount,
      suggestedActions: warnings.length > 0 ? ['Consider manager approval for large amounts'] : []
    };
  }

  private inferTransactionType(source: string): BudgetUsage['transactionType'] {
    if (source.includes('Procurement')) return 'PurchaseOrder';
    if (source.includes('Finance')) return 'Invoice';
    if (source.includes('HR')) return 'ExpenseClaim';
    return 'LedgerEntry';
  }

  private async checkAndCreateAlert(budget: BudgetAllocation): Promise<void> {
    const utilizationRate = (budget.committed / budget.amount) * 100;
    const alerts = await this.checkAlerts();
    
    // Check if alert already exists for this budget
    const existingAlert = alerts.find(a => 
      a.budgetId === budget.id && 
      !a.isAcknowledged && 
      a.alertType === this.getAlertType(utilizationRate)
    );
    
    if (existingAlert) return; // Alert already exists
    
    let shouldCreateAlert = false;
    let alertType: BudgetAlert['alertType'] = 'Warning';
    let severity: BudgetAlert['severity'] = 'Low';
    
    if (utilizationRate >= 100) {
      shouldCreateAlert = true;
      alertType = 'Exceeded';
      severity = 'Critical';
    } else if (utilizationRate >= this.configuration.defaultCriticalThreshold) {
      shouldCreateAlert = true;
      alertType = 'Critical';
      severity = 'High';
    } else if (utilizationRate >= this.configuration.defaultWarningThreshold) {
      shouldCreateAlert = true;
      alertType = 'Warning';
      severity = 'Medium';
    }
    
    if (shouldCreateAlert) {
      const newAlert: BudgetAlert = {
        id: `ALERT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        budgetId: budget.id,
        entityName: budget.entityName,
        alertType,
        threshold: alertType === 'Exceeded' ? 100 : 
                  alertType === 'Critical' ? this.configuration.defaultCriticalThreshold :
                  this.configuration.defaultWarningThreshold,
        currentUsage: budget.committed,
        budgetAmount: budget.amount,
        usagePercentage: utilizationRate,
        remainingAmount: budget.remaining,
        alertDate: new Date().toISOString(),
        isAcknowledged: false,
        message: this.generateAlertMessage(budget, utilizationRate, alertType),
        severity,
        notificationSent: false
      };
      
      alerts.push(newAlert);
      this.saveAlerts(alerts);
      
      // Log the alert
      await this.logAuditAction({
        budgetId: budget.id,
        action: 'AlertTriggered',
        performedBy: 'system',
        performedAt: new Date().toISOString(),
        newValue: newAlert,
        description: `${alertType} alert triggered for ${budget.entityName}`,
        source: 'Budget Service'
      });
    }
  }

  private getAlertType(utilizationRate: number): BudgetAlert['alertType'] {
    if (utilizationRate >= 100) return 'Exceeded';
    if (utilizationRate >= this.configuration.defaultCriticalThreshold) return 'Critical';
    return 'Warning';
  }

  private generateAlertMessage(budget: BudgetAllocation, utilizationRate: number, alertType: BudgetAlert['alertType']): string {
    if (alertType === 'Exceeded') {
      const overAmount = budget.committed - budget.amount;
      return `${budget.entityName} budget exceeded by ${this.formatCurrency(overAmount)} (${utilizationRate.toFixed(1)}% usage)`;
    }
    return `${budget.entityName} budget has reached ${utilizationRate.toFixed(1)}% usage (${this.formatCurrency(budget.committed)} of ${this.formatCurrency(budget.amount)})`;
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.configuration.budgetCurrency,
      minimumFractionDigits: 0
    }).format(amount);
  }

  private generateMockMonthlyTrend() {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      months.push({
        month: date.toLocaleString('default', { month: 'long' }),
        year: date.getFullYear(),
        allocated: 180000 + (Math.random() - 0.5) * 20000,
        spent: 120000 + (Math.random() - 0.5) * 30000,
        utilization: 65 + (Math.random() - 0.5) * 20,
        budgetCount: 15 + Math.floor(Math.random() * 5),
        averageBudgetSize: 12000 + (Math.random() - 0.5) * 4000
      });
    }
    
    return months;
  }

  private generateMockTopSpenders(budgets: BudgetAllocation[]) {
    return budgets
      .sort((a, b) => b.committed - a.committed)
      .slice(0, 5)
      .map(budget => ({
        entityId: budget.entityId,
        entityName: budget.entityName,
        entityType: budget.entityType,
        totalSpent: budget.committed,
        budgetAllocated: budget.amount,
        utilization: (budget.committed / budget.amount) * 100,
        transactionCount: Math.floor(Math.random() * 20) + 5,
        lastTransactionDate: budget.updatedAt
      }));
  }

  async getConfiguration(): Promise<BudgetConfiguration> {
    return { ...this.configuration };
  }

  async updateConfiguration(config: Partial<BudgetConfiguration>): Promise<void> {
    this.configuration = { ...this.configuration, ...config };
  }
}

export const budgetService = new BudgetService(); 