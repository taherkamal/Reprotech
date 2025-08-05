import { unifiedNotificationService } from './unifiedNotificationService';

// Module integration interface
interface ModuleIntegration {
  module: string;
  initialize: () => void;
  cleanup: () => void;
  triggerAlert: (eventType: string, data: any) => void;
  getModuleStatus: () => ModuleStatus;
}

interface ModuleStatus {
  isActive: boolean;
  lastHealthCheck: Date;
  alertsEnabled: boolean;
  monitoringInterval?: number;
}

// Base module integration class
abstract class BaseModuleIntegration implements ModuleIntegration {
  protected intervalId?: NodeJS.Timeout;
  protected status: ModuleStatus = {
    isActive: false,
    lastHealthCheck: new Date(),
    alertsEnabled: true
  };

  constructor(public module: string) {}

  abstract initialize(): void;
  abstract cleanup(): void;
  abstract triggerAlert(eventType: string, data: any): void;
  abstract performHealthCheck(): Promise<void>;

  getModuleStatus(): ModuleStatus {
    return { ...this.status };
  }

  protected startMonitoring(intervalMs: number) {
    this.status.monitoringInterval = intervalMs;
    this.intervalId = setInterval(async () => {
      try {
        await this.performHealthCheck();
        this.status.lastHealthCheck = new Date();
      } catch (error) {
        console.error(`Health check failed for ${this.module}:`, error);
      }
    }, intervalMs);
  }

  protected stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
    this.status.isActive = false;
  }
}

// HR Module Integration
class HRModuleIntegration extends BaseModuleIntegration {
  private mockData = {
    employees: [
      { id: 'EMP-001', name: 'Ahmed Hassan', visaExpiry: new Date('2025-02-15'), contractExpiry: new Date('2025-06-30') },
      { id: 'EMP-002', name: 'Sarah Khan', visaExpiry: new Date('2025-03-10'), contractExpiry: new Date('2025-08-15') },
      { id: 'EMP-003', name: 'Omar Ali', visaExpiry: new Date('2025-04-20'), contractExpiry: new Date('2025-07-25') }
    ],
    payrollBudget: { allocated: 100000, used: 92000 }
  };

  initialize() {
    this.status.isActive = true;
    this.startMonitoring(60000); // Check every minute
    console.log('HR Module Integration initialized');
  }

  cleanup() {
    this.stopMonitoring();
    console.log('HR Module Integration cleaned up');
  }

  triggerAlert(eventType: string, data: any) {
    switch (eventType) {
      case 'visa_expiry':
        this.triggerVisaExpiryAlert(data);
        break;
      case 'contract_expiry':
        this.triggerContractExpiryAlert(data);
        break;
      case 'payroll_overrun':
        this.triggerPayrollOverrunAlert(data);
        break;
      default:
        console.warn(`Unknown HR alert type: ${eventType}`);
    }
  }

  async performHealthCheck() {
    // Check visa expiries
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    this.mockData.employees.forEach(employee => {
      const daysToVisaExpiry = Math.ceil((employee.visaExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const daysToContractExpiry = Math.ceil((employee.contractExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysToVisaExpiry <= 30 && daysToVisaExpiry > 0) {
        this.triggerVisaExpiryAlert({
          employeeId: employee.id,
          employeeName: employee.name,
          daysToExpiry: daysToVisaExpiry
        });
      }
      
      if (daysToContractExpiry <= 45 && daysToContractExpiry > 0) {
        this.triggerContractExpiryAlert({
          employeeId: employee.id,
          employeeName: employee.name,
          daysToExpiry: daysToContractExpiry
        });
      }
    });

    // Check payroll budget
    const budgetUsagePercentage = this.mockData.payrollBudget.used / this.mockData.payrollBudget.allocated;
    if (budgetUsagePercentage > 0.9) {
      this.triggerPayrollOverrunAlert({
        used: this.mockData.payrollBudget.used,
        allocated: this.mockData.payrollBudget.allocated,
        percentage: budgetUsagePercentage * 100
      });
    }
  }

  private triggerVisaExpiryAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `hr-visa-${data.employeeId}-${Date.now()}`,
      type: 'warning',
      title: 'Visa Expiry Warning',
      message: `${data.employeeName}'s visa expires in ${data.daysToExpiry} days`,
      module: 'hr',
      category: 'visa_expiry',
      timestamp: new Date(),
      priority: data.daysToExpiry < 15 ? 'critical' : 'high',
      isRead: false,
      persistent: true,
      data,
      relatedEntity: {
        type: 'employee',
        id: data.employeeId,
        name: data.employeeName
      },
      actions: [{
        id: 'view_employee',
        label: 'View Employee',
        type: 'primary',
        action: () => window.open(`/modules/human-resources/employees/${data.employeeId}`, '_blank')
      }]
    });
  }

  private triggerContractExpiryAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `hr-contract-${data.employeeId}-${Date.now()}`,
      type: 'warning',
      title: 'Contract Expiry Warning',
      message: `${data.employeeName}'s contract expires in ${data.daysToExpiry} days`,
      module: 'hr',
      category: 'contract_expiry',
      timestamp: new Date(),
      priority: data.daysToExpiry < 30 ? 'high' : 'medium',
      isRead: false,
      persistent: true,
      data,
      relatedEntity: {
        type: 'employee',
        id: data.employeeId,
        name: data.employeeName
      },
      actions: [{
        id: 'renew_contract',
        label: 'Renew Contract',
        type: 'primary',
        action: () => window.open(`/modules/human-resources/contracts/renew/${data.employeeId}`, '_blank')
      }]
    });
  }

  private triggerPayrollOverrunAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `hr-payroll-${Date.now()}`,
      type: 'error',
      title: 'Payroll Budget Overrun',
      message: `Payroll budget is ${data.percentage.toFixed(1)}% utilized`,
      module: 'hr',
      category: 'payroll_overrun',
      timestamp: new Date(),
      priority: 'high',
      isRead: false,
      persistent: true,
      data,
      actions: [{
        id: 'view_payroll',
        label: 'View Payroll',
        type: 'primary',
        action: () => window.open('/modules/human-resources/payroll', '_blank')
      }]
    });
  }
}

// Finance Module Integration
class FinanceModuleIntegration extends BaseModuleIntegration {
  private mockData = {
    budgets: [
      { id: 'BUD-001', name: 'Lab Equipment', allocated: 50000, used: 47500 },
      { id: 'BUD-002', name: 'Medications', allocated: 25000, used: 21250 },
      { id: 'BUD-003', name: 'Supplies', allocated: 15000, used: 14500 }
    ],
    invoices: [
      { id: 'INV-001', number: 'INV-2025-001', amount: 5000, dueDate: new Date('2024-12-15') },
      { id: 'INV-002', number: 'INV-2025-002', amount: 12000, dueDate: new Date('2024-12-20') }
    ]
  };

  initialize() {
    this.status.isActive = true;
    this.startMonitoring(120000); // Check every 2 minutes
    console.log('Finance Module Integration initialized');
  }

  cleanup() {
    this.stopMonitoring();
    console.log('Finance Module Integration cleaned up');
  }

  triggerAlert(eventType: string, data: any) {
    switch (eventType) {
      case 'budget_overrun':
        this.triggerBudgetOverrunAlert(data);
        break;
      case 'invoice_overdue':
        this.triggerInvoiceOverdueAlert(data);
        break;
      case 'large_expense':
        this.triggerLargeExpenseAlert(data);
        break;
      default:
        console.warn(`Unknown Finance alert type: ${eventType}`);
    }
  }

  async performHealthCheck() {
    const today = new Date();
    
    // Check budget overruns
    this.mockData.budgets.forEach(budget => {
      const usagePercentage = budget.used / budget.allocated;
      if (usagePercentage > 0.9) {
        this.triggerBudgetOverrunAlert({
          budgetId: budget.id,
          budgetName: budget.name,
          percentageUsed: usagePercentage * 100,
          used: budget.used,
          allocated: budget.allocated
        });
      }
    });

    // Check overdue invoices
    this.mockData.invoices.forEach(invoice => {
      const daysOverdue = Math.ceil((today.getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysOverdue > 0) {
        this.triggerInvoiceOverdueAlert({
          invoiceId: invoice.id,
          invoiceNumber: invoice.number,
          amount: invoice.amount,
          daysOverdue
        });
      }
    });
  }

  private triggerBudgetOverrunAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `finance-budget-${data.budgetId}-${Date.now()}`,
      type: 'error',
      title: 'Budget Overrun Alert',
      message: `${data.budgetName} budget is ${data.percentageUsed.toFixed(1)}% utilized`,
      module: 'finance',
      category: 'budget_overrun',
      timestamp: new Date(),
      priority: data.percentageUsed > 95 ? 'critical' : 'high',
      isRead: false,
      persistent: true,
      data,
      actions: [{
        id: 'view_budget',
        label: 'View Budget',
        type: 'primary',
        action: () => window.open(`/modules/finance/budgets/${data.budgetId}`, '_blank')
      }]
    });
  }

  private triggerInvoiceOverdueAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `finance-invoice-${data.invoiceId}-${Date.now()}`,
      type: 'warning',
      title: 'Overdue Invoice',
      message: `Invoice ${data.invoiceNumber} is ${data.daysOverdue} days overdue`,
      module: 'finance',
      category: 'invoice_overdue',
      timestamp: new Date(),
      priority: data.daysOverdue > 30 ? 'high' : 'medium',
      isRead: false,
      persistent: true,
      data,
      relatedEntity: {
        type: 'invoice',
        id: data.invoiceId,
        name: data.invoiceNumber
      },
      actions: [{
        id: 'view_invoice',
        label: 'View Invoice',
        type: 'primary',
        action: () => window.open(`/modules/finance/invoices/${data.invoiceId}`, '_blank')
      }]
    });
  }

  private triggerLargeExpenseAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `finance-expense-${Date.now()}`,
      type: 'info',
      title: 'Large Expense Alert',
      message: `Large expense of ${data.amount.toLocaleString()} SAR in ${data.category}`,
      module: 'finance',
      category: 'large_expense',
      timestamp: new Date(),
      priority: data.amount > 50000 ? 'high' : 'medium',
      isRead: false,
      data,
      actions: [{
        id: 'view_expense',
        label: 'View Expense',
        type: 'primary',
        action: () => window.open('/modules/finance/expenses', '_blank')
      }]
    });
  }
}

// Lab Module Integration
class LabModuleIntegration extends BaseModuleIntegration {
  private mockData = {
    criticalResults: [
      { id: 'LAB-001', animalId: 'A-001', animalName: 'Camel #001', result: 'High fever detected', severity: 'critical' }
    ],
    equipment: [
      { id: 'EQ-001', name: 'Incubator #1', status: 'operational' },
      { id: 'EQ-002', name: 'Microscope #2', status: 'maintenance' }
    ],
    samples: [
      { id: 'S-001', name: 'Blood Sample #001', contaminationLevel: 0.08 }
    ]
  };

  initialize() {
    this.status.isActive = true;
    this.startMonitoring(45000); // Check every 45 seconds
    console.log('Lab Module Integration initialized');
  }

  cleanup() {
    this.stopMonitoring();
    console.log('Lab Module Integration cleaned up');
  }

  triggerAlert(eventType: string, data: any) {
    switch (eventType) {
      case 'critical_result':
        this.triggerCriticalResultAlert(data);
        break;
      case 'equipment_failure':
        this.triggerEquipmentFailureAlert(data);
        break;
      case 'sample_contamination':
        this.triggerSampleContaminationAlert(data);
        break;
      default:
        console.warn(`Unknown Lab alert type: ${eventType}`);
    }
  }

  async performHealthCheck() {
    // Check for critical results
    this.mockData.criticalResults.forEach(result => {
      if (result.severity === 'critical' && Math.random() < 0.1) { // 10% chance
        this.triggerCriticalResultAlert(result);
      }
    });

    // Check equipment status
    this.mockData.equipment.forEach(equipment => {
      if (equipment.status === 'failed' || (equipment.status === 'maintenance' && Math.random() < 0.05)) {
        this.triggerEquipmentFailureAlert(equipment);
      }
    });

    // Check sample contamination
    this.mockData.samples.forEach(sample => {
      if (sample.contaminationLevel > 0.05) {
        this.triggerSampleContaminationAlert(sample);
      }
    });
  }

  private triggerCriticalResultAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `lab-result-${data.id}-${Date.now()}`,
      type: 'critical',
      title: 'Critical Lab Result',
      message: `Critical result for ${data.animalName || data.animalId}: ${data.result}`,
      module: 'lab',
      category: 'critical_result',
      timestamp: new Date(),
      priority: 'critical',
      isRead: false,
      persistent: true,
      data,
      relatedEntity: {
        type: 'animal',
        id: data.animalId,
        name: data.animalName || data.animalId
      },
      actions: [{
        id: 'view_result',
        label: 'View Result',
        type: 'primary',
        action: () => window.open(`/modules/laboratory/results/${data.id}`, '_blank')
      }]
    });
  }

  private triggerEquipmentFailureAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `lab-equipment-${data.id}-${Date.now()}`,
      type: 'error',
      title: 'Equipment Failure',
      message: `${data.name} requires immediate attention`,
      module: 'lab',
      category: 'equipment_failure',
      timestamp: new Date(),
      priority: 'critical',
      isRead: false,
      persistent: true,
      data,
      actions: [{
        id: 'view_equipment',
        label: 'View Equipment',
        type: 'primary',
        action: () => window.open(`/modules/laboratory/equipment/${data.id}`, '_blank')
      }]
    });
  }

  private triggerSampleContaminationAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `lab-sample-${data.id}-${Date.now()}`,
      type: 'warning',
      title: 'Sample Contamination',
      message: `${data.name} shows contamination level of ${(data.contaminationLevel * 100).toFixed(1)}%`,
      module: 'lab',
      category: 'sample_contamination',
      timestamp: new Date(),
      priority: 'high',
      isRead: false,
      persistent: true,
      data,
      relatedEntity: {
        type: 'sample',
        id: data.id,
        name: data.name
      },
      actions: [{
        id: 'view_sample',
        label: 'View Sample',
        type: 'primary',
        action: () => window.open(`/modules/sample-management/samples/${data.id}`, '_blank')
      }]
    });
  }
}

// Inventory Module Integration
class InventoryModuleIntegration extends BaseModuleIntegration {
  private mockData = {
    items: [
      { id: 'ITM-001', name: 'Syringes', currentStock: 8, minStock: 10, expiryDate: new Date('2025-03-15') },
      { id: 'ITM-002', name: 'Culture Media', currentStock: 3, minStock: 5, expiryDate: new Date('2025-02-20') },
      { id: 'ITM-003', name: 'Hormones', currentStock: 15, minStock: 10, expiryDate: new Date('2025-01-25') }
    ]
  };

  initialize() {
    this.status.isActive = true;
    this.startMonitoring(180000); // Check every 3 minutes
    console.log('Inventory Module Integration initialized');
  }

  cleanup() {
    this.stopMonitoring();
    console.log('Inventory Module Integration cleaned up');
  }

  triggerAlert(eventType: string, data: any) {
    switch (eventType) {
      case 'low_stock':
        this.triggerLowStockAlert(data);
        break;
      case 'critical_shortage':
        this.triggerCriticalShortageAlert(data);
        break;
      case 'expiry_warning':
        this.triggerExpiryWarningAlert(data);
        break;
      default:
        console.warn(`Unknown Inventory alert type: ${eventType}`);
    }
  }

  async performHealthCheck() {
    const today = new Date();
    
    this.mockData.items.forEach(item => {
      // Check stock levels
      if (item.currentStock < 5) {
        this.triggerCriticalShortageAlert({
          itemId: item.id,
          itemName: item.name,
          currentStock: item.currentStock,
          minStock: item.minStock
        });
      } else if (item.currentStock < item.minStock) {
        this.triggerLowStockAlert({
          itemId: item.id,
          itemName: item.name,
          currentStock: item.currentStock,
          minStock: item.minStock
        });
      }

      // Check expiry dates
      const daysToExpiry = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (daysToExpiry <= 7 && daysToExpiry > 0) {
        this.triggerExpiryWarningAlert({
          itemId: item.id,
          itemName: item.name,
          daysToExpiry,
          expiryDate: item.expiryDate
        });
      }
    });
  }

  private triggerLowStockAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `inventory-low-${data.itemId}-${Date.now()}`,
      type: 'warning',
      title: 'Low Stock Alert',
      message: `${data.itemName} has only ${data.currentStock} units remaining`,
      module: 'inventory',
      category: 'low_stock',
      timestamp: new Date(),
      priority: 'medium',
      isRead: false,
      data,
      relatedEntity: {
        type: 'inventory',
        id: data.itemId,
        name: data.itemName
      },
      actions: [{
        id: 'order_now',
        label: 'Order Now',
        type: 'primary',
        action: () => window.open(`/modules/procurement-management/orders/new?item=${data.itemId}`, '_blank')
      }]
    });
  }

  private triggerCriticalShortageAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `inventory-critical-${data.itemId}-${Date.now()}`,
      type: 'critical',
      title: 'Critical Shortage',
      message: `${data.itemName} is critically low with only ${data.currentStock} units remaining`,
      module: 'inventory',
      category: 'critical_shortage',
      timestamp: new Date(),
      priority: 'critical',
      isRead: false,
      persistent: true,
      data,
      relatedEntity: {
        type: 'inventory',
        id: data.itemId,
        name: data.itemName
      },
      actions: [{
        id: 'urgent_order',
        label: 'Urgent Order',
        type: 'danger',
        action: () => window.open(`/modules/procurement-management/orders/urgent?item=${data.itemId}`, '_blank')
      }]
    });
  }

  private triggerExpiryWarningAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `inventory-expiry-${data.itemId}-${Date.now()}`,
      type: 'warning',
      title: 'Item Expiry Warning',
      message: `${data.itemName} expires in ${data.daysToExpiry} days`,
      module: 'inventory',
      category: 'expiry_warning',
      timestamp: new Date(),
      priority: data.daysToExpiry < 3 ? 'high' : 'medium',
      isRead: false,
      persistent: data.daysToExpiry < 3,
      data,
      relatedEntity: {
        type: 'inventory',
        id: data.itemId,
        name: data.itemName
      },
      actions: [{
        id: 'view_item',
        label: 'View Item',
        type: 'primary',
        action: () => window.open(`/modules/inventory/items/${data.itemId}`, '_blank')
      }]
    });
  }
}

// Reproduction Module Integration
class ReproductionModuleIntegration extends BaseModuleIntegration {
  initialize() {
    this.status.isActive = true;
    this.startMonitoring(90000); // Check every 1.5 minutes
    console.log('Reproduction Module Integration initialized');
  }

  cleanup() {
    this.stopMonitoring();
    console.log('Reproduction Module Integration cleaned up');
  }

  triggerAlert(eventType: string, data: any) {
    switch (eventType) {
      case 'pregnancy_check':
        this.triggerPregnancyCheckAlert(data);
        break;
      case 'embryo_alert':
        this.triggerEmbryoAlert(data);
        break;
      case 'temperature_alert':
        this.triggerTemperatureAlert(data);
        break;
      default:
        console.warn(`Unknown Reproduction alert type: ${eventType}`);
    }
  }

  async performHealthCheck() {
    try {
      // Get real reproduction data from API
      const [transfers, embryos, incubators] = await Promise.all([
        this.getUpcomingPregnancyChecks(),
        this.getEmbryoDevelopmentAlerts(),
        this.getIncubatorTemperatureAlerts()
      ]);

      // Check pregnancy checks
      transfers.forEach(transfer => {
        if (transfer.daysSinceTransfer >= 30) {
          this.triggerPregnancyCheckAlert(transfer);
        }
      });

      // Check embryo development
      embryos.forEach(embryo => {
        if (embryo.stage === 'abnormal' || embryo.quality < 5) {
          this.triggerEmbryoAlert(embryo);
        }
      });

      // Check incubator temperatures
      incubators.forEach(incubator => {
        if (incubator.deviation > 1.0) {
          this.triggerTemperatureAlert(incubator);
        }
      });
    } catch (error) {
      console.error('Error performing reproduction health check:', error);
    }
  }

  private async getUpcomingPregnancyChecks(): Promise<any[]> {
    try {
      const response = await fetch('/api/reproduction/embryo-transfers?status=completed&include=pregnancy_checks');
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching pregnancy checks:', error);
      return [];
    }
  }

  private async getEmbryoDevelopmentAlerts(): Promise<any[]> {
    try {
      const response = await fetch('/api/reproduction/fertilization/sessions?status=Development Tracking');
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching embryo development alerts:', error);
      return [];
    }
  }

  private async getIncubatorTemperatureAlerts(): Promise<any[]> {
    try {
      const response = await fetch('/api/laboratory/equipment?type=incubator&include=temperature');
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching incubator temperature alerts:', error);
      return [];
    }
  }

  private triggerPregnancyCheckAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `reproduction-pregnancy-${data.id}-${Date.now()}`,
      type: 'info',
      title: 'Pregnancy Check Due',
      message: `${data.daysSinceTransfer}-day pregnancy check due for transfer ${data.id}`,
      module: 'reproduction',
      category: 'pregnancy_check',
      timestamp: new Date(),
      priority: 'medium',
      isRead: false,
      data,
      relatedEntity: {
        type: 'transfer',
        id: data.id,
        name: data.id
      },
      actions: [{
        id: 'schedule_check',
        label: 'Schedule Check',
        type: 'primary',
        action: () => window.open(`/modules/reproduction-hub/schedule-check/${data.id}`, '_blank')
      }]
    });
  }

  private triggerEmbryoAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `reproduction-embryo-${data.id}-${Date.now()}`,
      type: 'warning',
      title: 'Embryo Development Alert',
      message: `Embryo ${data.id} showing abnormal development on day ${data.day}`,
      module: 'reproduction',
      category: 'embryo_alert',
      timestamp: new Date(),
      priority: 'high',
      isRead: false,
      data,
      relatedEntity: {
        type: 'embryo',
        id: data.id,
        name: data.id
      },
      actions: [{
        id: 'review_embryo',
        label: 'Review Embryo',
        type: 'primary',
        action: () => window.open(`/modules/fertilization/embryo/${data.id}`, '_blank')
      }]
    });
  }

  private triggerTemperatureAlert(data: any) {
    unifiedNotificationService.addNotification({
      id: `reproduction-temperature-${data.id}-${Date.now()}`,
      type: 'error',
      title: 'Incubator Temperature Alert',
      message: `Incubator ${data.id} temperature deviation: ${data.deviation}°C`,
      module: 'reproduction',
      category: 'temperature_alert',
      timestamp: new Date(),
      priority: 'urgent',
      isRead: false,
      data,
      relatedEntity: {
        type: 'equipment',
        id: data.id,
        name: data.id
      },
      actions: [{
        id: 'check_equipment',
        label: 'Check Equipment',
        type: 'primary',
        action: () => window.open(`/modules/laboratory/equipment/${data.id}`, '_blank')
      }]
    });
  }
}

// Module Integration Manager
class ModuleIntegrationManager {
  private integrations: Map<string, BaseModuleIntegration> = new Map();
  private isInitialized = false;

  constructor() {
    this.setupIntegrations();
  }

  private setupIntegrations() {
    this.integrations.set('hr', new HRModuleIntegration('hr'));
    this.integrations.set('finance', new FinanceModuleIntegration('finance'));
    this.integrations.set('lab', new LabModuleIntegration('lab'));
    this.integrations.set('inventory', new InventoryModuleIntegration('inventory'));
    this.integrations.set('reproduction', new ReproductionModuleIntegration('reproduction'));
  }

  initialize() {
    if (this.isInitialized) return;
    
    this.integrations.forEach((integration, module) => {
      try {
        integration.initialize();
        console.log(`${module} module integration initialized`);
      } catch (error) {
        console.error(`Failed to initialize ${module} integration:`, error);
      }
    });
    
    this.isInitialized = true;
    console.log('Module Integration Manager initialized');
  }

  cleanup() {
    this.integrations.forEach((integration, module) => {
      try {
        integration.cleanup();
        console.log(`${module} module integration cleaned up`);
      } catch (error) {
        console.error(`Failed to cleanup ${module} integration:`, error);
      }
    });
    
    this.isInitialized = false;
    console.log('Module Integration Manager cleaned up');
  }

  triggerAlert(module: string, eventType: string, data: any) {
    const integration = this.integrations.get(module);
    if (integration) {
      integration.triggerAlert(eventType, data);
    } else {
      console.warn(`No integration found for module: ${module}`);
    }
  }

  getModuleStatus(module: string): ModuleStatus | null {
    const integration = this.integrations.get(module);
    return integration ? integration.getModuleStatus() : null;
  }

  getAllModuleStatuses(): { [module: string]: ModuleStatus } {
    const statuses: { [module: string]: ModuleStatus } = {};
    this.integrations.forEach((integration, module) => {
      statuses[module] = integration.getModuleStatus();
    });
    return statuses;
  }

  isModuleIntegrated(module: string): boolean {
    return this.integrations.has(module);
  }

  getIntegratedModules(): string[] {
    return Array.from(this.integrations.keys());
  }
}

// Create and export singleton instance
export const moduleIntegrationManager = new ModuleIntegrationManager();

// Export types and classes for testing
export type { ModuleIntegration, ModuleStatus };
export { BaseModuleIntegration, ModuleIntegrationManager };

export default moduleIntegrationManager; 
