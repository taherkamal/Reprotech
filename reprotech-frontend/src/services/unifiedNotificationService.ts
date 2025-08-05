export interface UnifiedNotification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info' | 'critical';
  title: string;
  message: string;
  module: 'hr' | 'finance' | 'lab' | 'inventory' | 'reproduction' | 'system' | 'clinical';
  category: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  persistent?: boolean;
  autoClose?: number | false;
  data?: any;
  actions?: NotificationAction[];
  expiresAt?: Date;
  relatedEntity?: {
    type: 'employee' | 'animal' | 'budget' | 'inventory' | 'sample' | 'transfer' | 'invoice';
    id: string;
    name: string;
  };
}

export interface NotificationAction {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  action: () => void;
}

export interface AlertConfiguration {
  id: string;
  module: string;
  eventType: string;
  enabled: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  conditions: AlertCondition[];
  actions: AlertAction[];
  cooldownPeriod?: number; // in minutes
  lastTriggered?: Date;
}

export interface AlertCondition {
  field: string;
  operator: 'gt' | 'lt' | 'eq' | 'contains' | 'between';
  value: any;
  threshold?: number;
}

export interface AlertAction {
  type: 'notification' | 'email' | 'sms' | 'webhook';
  config: any;
}

export interface ModuleStats {
  module: string;
  totalNotifications: number;
  unreadCount: number;
  criticalCount: number;
  lastActivity: Date;
}

class UnifiedNotificationService {
  private notifications: UnifiedNotification[] = [];
  private listeners: ((notifications: UnifiedNotification[]) => void)[] = [];
  private alertConfigurations: AlertConfiguration[] = [];
  private socket: WebSocket | null = null;
  private connected = false;
  private monitoringIntervals: Map<string, NodeJS.Timeout> = new Map();
  private notificationHistory: UnifiedNotification[] = [];

  constructor() {
    this.initializeDefaultAlerts();
    this.initializeWebSocket();
    this.startModuleMonitoring();
  }

  private initializeDefaultAlerts() {
    this.alertConfigurations = [
      // HR Alerts
      {
        id: 'hr-payroll-overrun',
        module: 'hr',
        eventType: 'payroll_budget_overrun',
        enabled: true,
        priority: 'high',
        conditions: [{ field: 'budgetOverrun', operator: 'gt', value: 0.1 }],
        actions: [{ type: 'notification', config: { persistent: true } }],
        cooldownPeriod: 60
      },
      {
        id: 'hr-visa-expiry',
        module: 'hr',
        eventType: 'visa_expiry_warning',
        enabled: true,
        priority: 'critical',
        conditions: [{ field: 'daysToExpiry', operator: 'lt', value: 30 }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },
      {
        id: 'hr-contract-expiry',
        module: 'hr',
        eventType: 'contract_expiry_warning',
        enabled: true,
        priority: 'high',
        conditions: [{ field: 'daysToExpiry', operator: 'lt', value: 45 }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },

      // Finance Alerts
      {
        id: 'finance-budget-overrun',
        module: 'finance',
        eventType: 'budget_overrun',
        enabled: true,
        priority: 'critical',
        conditions: [{ field: 'percentageUsed', operator: 'gt', value: 0.9 }],
        actions: [{ type: 'notification', config: { persistent: true } }],
        cooldownPeriod: 30
      },
      {
        id: 'finance-invoice-overdue',
        module: 'finance',
        eventType: 'invoice_overdue',
        enabled: true,
        priority: 'high',
        conditions: [{ field: 'daysOverdue', operator: 'gt', value: 7 }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },
      {
        id: 'finance-large-expense',
        module: 'finance',
        eventType: 'large_expense_alert',
        enabled: true,
        priority: 'medium',
        conditions: [{ field: 'amount', operator: 'gt', value: 10000 }],
        actions: [{ type: 'notification', config: {} }]
      },

      // Lab Alerts
      {
        id: 'lab-critical-result',
        module: 'lab',
        eventType: 'critical_lab_result',
        enabled: true,
        priority: 'critical',
        conditions: [{ field: 'resultType', operator: 'eq', value: 'CRITICAL' }],
        actions: [{ type: 'notification', config: { persistent: true } }],
        cooldownPeriod: 0
      },
      {
        id: 'lab-equipment-failure',
        module: 'lab',
        eventType: 'equipment_failure',
        enabled: true,
        priority: 'critical',
        conditions: [{ field: 'status', operator: 'eq', value: 'FAILED' }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },
      {
        id: 'lab-sample-contamination',
        module: 'lab',
        eventType: 'sample_contamination',
        enabled: true,
        priority: 'high',
        conditions: [{ field: 'contaminationLevel', operator: 'gt', value: 0.05 }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },

      // Inventory Alerts
      {
        id: 'inventory-low-stock',
        module: 'inventory',
        eventType: 'low_stock_alert',
        enabled: true,
        priority: 'medium',
        conditions: [{ field: 'stockLevel', operator: 'lt', value: 10 }],
        actions: [{ type: 'notification', config: {} }],
        cooldownPeriod: 240
      },
      {
        id: 'inventory-critical-shortage',
        module: 'inventory',
        eventType: 'critical_shortage',
        enabled: true,
        priority: 'critical',
        conditions: [{ field: 'stockLevel', operator: 'lt', value: 5 }],
        actions: [{ type: 'notification', config: { persistent: true } }],
        cooldownPeriod: 60
      },
      {
        id: 'inventory-expiry-warning',
        module: 'inventory',
        eventType: 'expiry_warning',
        enabled: true,
        priority: 'high',
        conditions: [{ field: 'daysToExpiry', operator: 'lt', value: 7 }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },

      // Reproduction Alerts
      {
        id: 'reproduction-pregnancy-check',
        module: 'reproduction',
        eventType: 'pregnancy_check_due',
        enabled: true,
        priority: 'medium',
        conditions: [{ field: 'daysSinceTransfer', operator: 'eq', value: 30 }],
        actions: [{ type: 'notification', config: {} }]
      },
      {
        id: 'reproduction-embryo-development',
        module: 'reproduction',
        eventType: 'embryo_development_alert',
        enabled: true,
        priority: 'high',
        conditions: [{ field: 'developmentStage', operator: 'eq', value: 'ABNORMAL' }],
        actions: [{ type: 'notification', config: { persistent: true } }]
      },
      {
        id: 'reproduction-temperature-alert',
        module: 'reproduction',
        eventType: 'incubator_temperature_alert',
        enabled: true,
        priority: 'critical',
        conditions: [{ field: 'temperatureDeviation', operator: 'gt', value: 1.0 }],
        actions: [{ type: 'notification', config: { persistent: true } }],
        cooldownPeriod: 15
      }
    ];
  }

  private initializeWebSocket() {
    try {
      // In production, this would connect to your WebSocket server
      this.simulateRealTimeConnection();
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
    }
  }

  private simulateRealTimeConnection() {
    this.connected = true;
    
    // Simulate real-time module events
    this.startModuleMonitoring();
  }

  private startModuleMonitoring() {
    // HR Module Monitoring
    this.monitoringIntervals.set('hr-monitoring', setInterval(() => {
      this.checkHRAlerts();
    }, 30000)); // Check every 30 seconds

    // Finance Module Monitoring
    this.monitoringIntervals.set('finance-monitoring', setInterval(() => {
      this.checkFinanceAlerts();
    }, 60000)); // Check every minute

    // Lab Module Monitoring
    this.monitoringIntervals.set('lab-monitoring', setInterval(() => {
      this.checkLabAlerts();
    }, 15000)); // Check every 15 seconds

    // Inventory Module Monitoring
    this.monitoringIntervals.set('inventory-monitoring', setInterval(() => {
      this.checkInventoryAlerts();
    }, 120000)); // Check every 2 minutes

    // Reproduction Module Monitoring
    this.monitoringIntervals.set('reproduction-monitoring', setInterval(() => {
      this.checkReproductionAlerts();
    }, 45000)); // Check every 45 seconds
  }

  private async checkHRAlerts() {
    try {
      // Use real HR API calls
      const payrollBudget = await this.getPayrollBudget();
      const visaExpiries = await this.getVisaExpiries();
      const contractExpiries = await this.getContractExpiries();

      // Check payroll budget overrun
      if (payrollBudget && payrollBudget.used > 0.9) {
        this.triggerAlert('hr-payroll-overrun', {
          percentage: payrollBudget.used * 100,
          amount: payrollBudget.total * payrollBudget.used
        });
      }

      // Check visa expiries
      if (Array.isArray(visaExpiries)) {
        visaExpiries.forEach(visa => {
          if (visa.daysToExpiry < 30) {
            this.triggerAlert('hr-visa-expiry', visa);
          }
        });
      }

      // Check contract expiries
      if (Array.isArray(contractExpiries)) {
        contractExpiries.forEach(contract => {
          if (contract.daysToExpiry < 45) {
            this.triggerAlert('hr-contract-expiry', contract);
          }
        });
      }
    } catch (error) {
      console.error('HR monitoring error:', error);
    }
  }

  private async checkFinanceAlerts() {
    try {
      // Use real Finance API calls
      const budgets = await this.getBudgets();
      const overdueInvoices = await this.getOverdueInvoices();
      const recentExpenses = await this.getRecentExpenses();

      // Check budget overruns
      if (Array.isArray(budgets)) {
        budgets.forEach(budget => {
          if (budget.used > 0.9) {
            this.triggerAlert('finance-budget-overrun', budget);
          }
        });
      }

      // Check overdue invoices
      if (Array.isArray(overdueInvoices)) {
        overdueInvoices.forEach(invoice => {
          if (invoice.daysOverdue > 7) {
            this.triggerAlert('finance-invoice-overdue', invoice);
          }
        });
      }

      // Check large expenses
      if (Array.isArray(recentExpenses)) {
        recentExpenses.forEach(expense => {
          if (expense.amount > 10000) {
            this.triggerAlert('finance-large-expense', expense);
          }
        });
      }
    } catch (error) {
      console.error('Finance monitoring error:', error);
    }
  }

  private async checkLabAlerts() {
    try {
      // Use real Lab API calls
      const criticalResults = await this.getCriticalLabResults();
      const equipment = await this.getLabEquipment();
      const samples = await this.getLabSamples();

      // Check critical results
      if (Array.isArray(criticalResults)) {
        criticalResults.forEach(result => {
          this.triggerAlert('lab-critical-result', result);
        });
      }

      // Check equipment failures
      if (Array.isArray(equipment)) {
        equipment.forEach(equipmentItem => {
          if (equipmentItem.status === 'FAILED') {
            this.triggerAlert('lab-equipment-failure', equipmentItem);
          }
        });
      }

      // Check sample contamination
      if (Array.isArray(samples)) {
        samples.forEach(sample => {
          if (sample.contaminationLevel > 0.05) {
            this.triggerAlert('lab-sample-contamination', sample);
          }
        });
      }
    } catch (error) {
      console.error('Lab monitoring error:', error);
    }
  }

  private async checkInventoryAlerts() {
    try {
      // Use real Inventory API calls
      const lowStockItems = await this.getLowStockItems();
      const expiringItems = await this.getExpiringItems();

      // Check low stock
      if (Array.isArray(lowStockItems)) {
        lowStockItems.forEach(item => {
          if (item.stockLevel < 5) {
            this.triggerAlert('inventory-critical-shortage', item);
          } else if (item.stockLevel < item.minLevel) {
            this.triggerAlert('inventory-low-stock', item);
          }
        });
      }

      // Check expiring items
      if (Array.isArray(expiringItems)) {
        expiringItems.forEach(item => {
          if (item.daysToExpiry < 7) {
            this.triggerAlert('inventory-expiry-warning', item);
          }
        });
      }
    } catch (error) {
      console.error('Inventory monitoring error:', error);
    }
  }

  private async checkReproductionAlerts() {
    try {
      // Get real reproduction data from API
      const [pregnancyChecks, embryoDevelopment, incubators] = await Promise.all([
        this.getPregnancyChecks(),
        this.getEmbryoDevelopment(),
        this.getIncubatorData()
      ]);

      // Check pregnancy checks
      if (Array.isArray(pregnancyChecks)) {
        pregnancyChecks.forEach(check => {
          if (check.daysSinceTransfer >= 30) {
            this.triggerAlert('reproduction-pregnancy-check', check);
          }
        });
      }

      // Check embryo development
      if (Array.isArray(embryoDevelopment)) {
        embryoDevelopment.forEach(embryo => {
          if (embryo.developmentStage === 'ABNORMAL' || embryo.quality < 5) {
            this.triggerAlert('reproduction-embryo-development', embryo);
          }
        });
      }

      // Check incubator temperature
      if (Array.isArray(incubators)) {
        incubators.forEach(incubator => {
          if (incubator.deviation > 1.0) {
            this.triggerAlert('reproduction-temperature-alert', incubator);
          }
        });
      }

    } catch (error) {
      console.error('Reproduction monitoring error:', error);
    }
  }

  // Utility for robust fetch with empty body handling
  private async safeFetchJson<T = any>(input: RequestInfo, init?: RequestInit, defaultValue: T = [] as any): Promise<T> {
    try {
      const response = await fetch(input, init);
      if (!response.ok) {
        console.warn(`${input.toString()} endpoint not found or error:`, response.status);
        return defaultValue;
      }
      const text = await response.text();
      if (!text || text.trim() === '') {
        // Empty response, return default
        console.warn(`${input.toString()}: empty response body, returning default value`);
        return defaultValue;
      }
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch (jsonError) {
        console.warn(`${input.toString()}: invalid or empty JSON response`);
        return defaultValue;
      }
      // Handle different response structures
      if (data && data.items !== undefined) {
        return data.items;
      } else if (data && data.data !== undefined) {
        return data.data;
      } else {
        return data;
      }
    } catch (error) {
      console.error(`Error fetching ${input.toString()}:`, error);
      return defaultValue;
    }
  }

  private async getPregnancyChecks(): Promise<any[]> {
    return this.safeFetchJson('/api/reproduction/embryo-transfers?status=completed&include=pregnancy_checks', undefined, []);
  }

  private async getEmbryoDevelopment(): Promise<any[]> {
    return this.safeFetchJson('/api/reproduction/fertilization/sessions?status=Development Tracking', undefined, []);
  }

  private async getIncubatorData(): Promise<any[]> {
    return this.safeFetchJson('/api/laboratory/equipment?type=incubator&include=temperature', undefined, []);
  }

  private async getPayrollBudget(): Promise<any> {
    return this.safeFetchJson('/api/hr/payroll-budget', undefined, {});
  }

  private async getVisaExpiries(): Promise<any[]> {
    return this.safeFetchJson('/api/hr/visa-expiries', undefined, []);
  }

  private async getContractExpiries(): Promise<any[]> {
    return this.safeFetchJson('/api/hr/contract-expiries', undefined, []);
  }

  private async getBudgets(): Promise<any[]> {
    return this.safeFetchJson('/api/finance/budgets', undefined, []);
  }

  private async getOverdueInvoices(): Promise<any[]> {
    return this.safeFetchJson('/api/finance/overdue-invoices', undefined, []);
  }

  private async getRecentExpenses(): Promise<any[]> {
    return this.safeFetchJson('/api/finance/recent-expenses', undefined, []);
  }

  private async getCriticalLabResults(): Promise<any[]> {
    return this.safeFetchJson('/api/lab/critical-results', undefined, []);
  }

  private async getLabEquipment(): Promise<any[]> {
    return this.safeFetchJson('/api/laboratory/equipment', undefined, []);
  }

  private async getLabSamples(): Promise<any[]> {
    return this.safeFetchJson('/api/lab/samples', undefined, []);
  }

  private async getLowStockItems(): Promise<any[]> {
    return this.safeFetchJson('/api/inventory/low-stock', undefined, []);
  }

  private async getExpiringItems(): Promise<any[]> {
    return this.safeFetchJson('/api/inventory/expiring-items', undefined, []);
  }

  private triggerAlert(alertId: string, data: any) {
    const config = this.alertConfigurations.find(c => c.id === alertId);
    if (!config || !config.enabled) return;

    // Check cooldown period
    if (config.cooldownPeriod && config.lastTriggered) {
      const timeSinceLastTrigger = Date.now() - config.lastTriggered.getTime();
      if (timeSinceLastTrigger < config.cooldownPeriod * 60 * 1000) {
        return; // Still in cooldown
      }
    }

    // Check conditions
    const conditionsMet = config.conditions.every(condition => 
      this.evaluateCondition(condition, data)
    );

    if (!conditionsMet) return;

    // Create notification
    const notification = this.createNotificationFromAlert(config, data);
    this.addNotification(notification);

    // Update last triggered
    config.lastTriggered = new Date();
  }

  private evaluateCondition(condition: AlertCondition, data: any): boolean {
    const value = data[condition.field];
    if (value === undefined) return false;

    switch (condition.operator) {
      case 'gt':
        return value > condition.value;
      case 'lt':
        return value < condition.value;
      case 'eq':
        return value === condition.value;
      case 'contains':
        return typeof value === 'string' && value.includes(condition.value);
      case 'between':
        return Array.isArray(condition.value) && 
               value >= condition.value[0] && 
               value <= condition.value[1];
      default:
        return false;
    }
  }

  private createNotificationFromAlert(config: AlertConfiguration, data: any): UnifiedNotification {
    const messages = this.getAlertMessages(config.eventType, data);
    
    return {
      id: this.generateId(),
      type: config.priority === 'critical' ? 'critical' : 
            config.priority === 'high' ? 'error' : 
            config.priority === 'medium' ? 'warning' : 'info',
      title: messages.title,
      message: messages.message,
      module: config.module as any,
      category: config.eventType,
      timestamp: new Date(),
      priority: config.priority,
      isRead: false,
      persistent: config.priority === 'critical',
      data,
      actions: this.getAlertActions(config.eventType, data),
      relatedEntity: this.getRelatedEntity(config.eventType, data)
    };
  }

  private getAlertMessages(eventType: string, data: any): { title: string; message: string } {
    const messages: { [key: string]: (data: any) => { title: string; message: string } } = {
      'payroll_budget_overrun': (data) => ({
        title: 'Payroll Budget Overrun',
        message: `Payroll budget is ${data.percentage.toFixed(1)}% utilized (${data.amount.toLocaleString()} SAR)`
      }),
      'visa_expiry_warning': (data) => ({
        title: 'Visa Expiry Warning',
        message: `${data.name}'s visa expires in ${data.daysToExpiry} days`
      }),
      'contract_expiry_warning': (data) => ({
        title: 'Contract Expiry Warning',
        message: `${data.name}'s contract expires in ${data.daysToExpiry} days`
      }),
      'budget_overrun': (data) => ({
        title: 'Budget Overrun Alert',
        message: `${data.category} budget is ${(data.used * 100).toFixed(1)}% utilized`
      }),
      'invoice_overdue': (data) => ({
        title: 'Overdue Invoice',
        message: `Invoice ${data.invoiceId} (${data.amount.toLocaleString()} SAR) is ${data.daysOverdue} days overdue`
      }),
      'large_expense_alert': (data) => ({
        title: 'Large Expense Alert',
        message: `Large expense of ${data.amount.toLocaleString()} SAR in ${data.category}`
      }),
      'critical_lab_result': (data) => ({
        title: 'Critical Lab Result',
        message: `Critical result for animal ${data.animalId}: ${data.value}`
      }),
      'equipment_failure': (data) => ({
        title: 'Equipment Failure',
        message: `${data.name} has failed and requires immediate attention`
      }),
      'sample_contamination': (data) => ({
        title: 'Sample Contamination',
        message: `Sample ${data.id} shows contamination level of ${(data.contaminationLevel * 100).toFixed(1)}%`
      }),
      'low_stock_alert': (data) => ({
        title: 'Low Stock Alert',
        message: `${data.name} has only ${data.stockLevel} units remaining`
      }),
      'critical_shortage': (data) => ({
        title: 'Critical Shortage',
        message: `${data.name} is critically low with only ${data.stockLevel} units remaining`
      }),
      'expiry_warning': (data) => ({
        title: 'Item Expiry Warning',
        message: `${data.name} expires in ${data.daysToExpiry} days`
      }),
      'pregnancy_check_due': (data) => ({
        title: 'Pregnancy Check Due',
        message: `30-day pregnancy check due for transfer ${data.transferId}`
      }),
      'embryo_development_alert': (data) => ({
        title: 'Embryo Development Alert',
        message: `Embryo ${data.embryoId} showing abnormal development on day ${data.day}`
      }),
      'incubator_temperature_alert': (data) => ({
        title: 'Incubator Temperature Alert',
        message: `Incubator ${data.id} temperature is ${data.temperature}°C (deviation: ${data.deviation}°C)`
      })
    };

    const messageFunc = messages[eventType];
    return messageFunc ? messageFunc(data) : {
      title: 'System Alert',
      message: `Alert triggered for ${eventType}`
    };
  }

  private getAlertActions(eventType: string, data: any): NotificationAction[] {
    const actionMap: { [key: string]: (data: any) => NotificationAction[] } = {
      'visa_expiry_warning': (data) => [
        {
          id: 'view_employee',
          label: 'View Employee',
          type: 'primary',
          action: () => window.location.href = `/modules/human-resources/employees/${data.employeeId}`
        },
        {
          id: 'renew_visa',
          label: 'Renew Visa',
          type: 'secondary',
          action: () => console.log('Renewing visa for', data.employeeId)
        }
      ],
      'critical_lab_result': (data) => [
        {
          id: 'view_result',
          label: 'View Result',
          type: 'primary',
          action: () => window.location.href = `/modules/laboratory/results/${data.resultId}`
        },
        {
          id: 'contact_vet',
          label: 'Contact Vet',
          type: 'danger',
          action: () => console.log('Contacting veterinarian for', data.animalId)
        }
      ],
      'critical_shortage': (data) => [
        {
          id: 'order_now',
          label: 'Order Now',
          type: 'primary',
          action: () => window.location.href = `/modules/procurement-management/orders/new?item=${data.id}`
        },
        {
          id: 'view_inventory',
          label: 'View Inventory',
          type: 'secondary',
          action: () => window.location.href = `/modules/inventory/items/${data.id}`
        }
      ]
    };

    return actionMap[eventType] ? actionMap[eventType](data) : [];
  }

  private getRelatedEntity(eventType: string, data: any): UnifiedNotification['relatedEntity'] {
    if (eventType.includes('visa') || eventType.includes('contract')) {
      return {
        type: 'employee',
        id: data.employeeId,
        name: data.name
      };
    }
    
    if (eventType.includes('lab')) {
      return {
        type: 'animal',
        id: data.animalId,
        name: data.animalId
      };
    }
    
    if (eventType.includes('stock') || eventType.includes('expiry')) {
      return {
        type: 'inventory',
        id: data.id,
        name: data.name
      };
    }
    
    return undefined;
  }

  private generateId(): string {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private cleanupExpiredNotifications() {
    const now = new Date();
    this.notifications = this.notifications.filter(
      notification => !notification.expiresAt || notification.expiresAt > now
    );
    this.notifyListeners();
  }

  private archiveOldNotifications() {
    const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    const toArchive = this.notifications.filter(n => n.timestamp < cutoffDate);
    
    // Move to history
    this.notificationHistory.push(...toArchive);
    
    // Keep only recent notifications
    this.notifications = this.notifications.filter(n => n.timestamp >= cutoffDate);
    
    // Limit history size
    if (this.notificationHistory.length > 1000) {
      this.notificationHistory = this.notificationHistory.slice(-1000);
    }
    
    this.notifyListeners();
  }

  // Public API methods
  addNotification(notification: UnifiedNotification) {
    this.notifications.unshift(notification);
    // Keep only last 200 notifications
    if (this.notifications.length > 200) {
      this.notifications = this.notifications.slice(0, 200);
    }
    this.notifyListeners();
  }

  markAsRead(notificationId: string) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      this.notifyListeners();
    }
  }

  markAllAsRead() {
    this.notifications.forEach(notification => {
      notification.isRead = true;
    });
    this.notifyListeners();
  }

  removeNotification(notificationId: string) {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.notifyListeners();
  }

  clearAllNotifications() {
    this.notifications = [];
    this.notifyListeners();
  }

  getNotifications(): UnifiedNotification[] {
    return [...this.notifications];
  }

  getNotificationsByModule(module: string): UnifiedNotification[] {
    return this.notifications.filter(n => n.module === module);
  }

  getUnreadNotifications(): UnifiedNotification[] {
    return this.notifications.filter(n => !n.isRead);
  }

  getModuleStats(): ModuleStats[] {
    const modules = ['hr', 'finance', 'lab', 'inventory', 'reproduction', 'system'];
    
    return modules.map(module => {
      const moduleNotifications = this.notifications.filter(n => n.module === module);
      const unreadCount = moduleNotifications.filter(n => !n.isRead).length;
      const criticalCount = moduleNotifications.filter(n => n.priority === 'critical').length;
      const lastActivity = moduleNotifications.length > 0 ? moduleNotifications[0].timestamp : new Date(0);
      
      return {
        module,
        totalNotifications: moduleNotifications.length,
        unreadCount,
        criticalCount,
        lastActivity
      };
    });
  }

  getAlertConfigurations(): AlertConfiguration[] {
    return [...this.alertConfigurations];
  }

  updateAlertConfiguration(alertId: string, updates: Partial<AlertConfiguration>) {
    const config = this.alertConfigurations.find(c => c.id === alertId);
    if (config) {
      Object.assign(config, updates);
    }
  }

  subscribe(listener: (notifications: UnifiedNotification[]) => void) {
    this.listeners.push(listener);
    // Immediately call with current notifications
    listener(this.getNotifications());
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => {
      listener(this.getNotifications());
    });
  }

  // Connection status
  isConnected(): boolean {
    return this.connected;
  }

  // Manual trigger for testing
  triggerTestAlert(module: string, type: string) {
    const testData = {
      hr: { employeeId: 'TEST-001', name: 'Test Employee', daysToExpiry: 15 },
      finance: { category: 'Test Budget', used: 0.95, total: 10000 },
      lab: { resultId: 'TEST-LAB-001', animalId: 'TEST-A-001', resultType: 'CRITICAL', value: 'Test critical result' },
      inventory: { id: 'TEST-ITM-001', name: 'Test Item', stockLevel: 2, minLevel: 10 },
      reproduction: { transferId: 'TEST-ET-001', daysSinceTransfer: 30, recipientId: 'TEST-R-001' }
    };

    const alertId = `${module}-${type}`;
    const data = testData[module as keyof typeof testData];
    
    if (data) {
      this.triggerAlert(alertId, data);
    }
  }

  // Cleanup on destroy
  destroy() {
    this.monitoringIntervals.forEach(interval => clearInterval(interval));
    this.monitoringIntervals.clear();
    
    if (this.socket) {
      this.socket.close();
    }
    
    this.listeners = [];
    this.notifications = [];
  }
}

// Create singleton instance
export const unifiedNotificationService = new UnifiedNotificationService();

export default unifiedNotificationService;
