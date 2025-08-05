// Shared Notification Service
// Consolidates all module-specific notification services into a single unified service

import { unifiedNotificationService } from '../../services/unifiedNotificationService';
import type { UnifiedNotification, AlertConfiguration, NotificationAction } from '../../services/unifiedNotificationService';

// Common notification types used across modules
export interface NotificationBase {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  persistent?: boolean;
  autoClose?: number | false;
  data?: any;
  actions?: NotificationAction[];
}

// Module-specific notification types
export interface HRNotification extends NotificationBase {
  module: 'hr';
  category: 'payroll' | 'attendance' | 'leave' | 'visa' | 'contract' | 'performance';
  employeeId?: string;
  departmentId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface ProcurementNotification extends NotificationBase {
  module: 'procurement';
  category: 'request' | 'order' | 'approval' | 'invoice' | 'payment' | 'supplier';
  requestId?: string;
  orderId?: string;
  supplierId?: string;
  amount?: number;
  currency?: string;
  urgency: 'low' | 'normal' | 'high' | 'urgent';
}

export interface InventoryNotification extends NotificationBase {
  module: 'inventory';
  category: 'stock' | 'expiry' | 'reorder' | 'quality' | 'location' | 'audit';
  itemId?: string;
  locationId?: string;
  batchId?: string;
  quantity?: number;
  threshold?: number;
  level: 'info' | 'warning' | 'critical';
}

export interface ReproductionNotification extends NotificationBase {
  module: 'reproduction';
  category: 'breeding' | 'transfer' | 'pregnancy' | 'development' | 'scheduling' | 'ai_suggestion';
  animalId?: string;
  sessionId?: string;
  embryoId?: string;
  confidence?: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface FinanceNotification extends NotificationBase {
  module: 'finance';
  category: 'budget' | 'expense' | 'revenue' | 'invoice' | 'payment' | 'alert';
  budgetId?: string;
  invoiceId?: string;
  amount?: number;
  currency?: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface TenderNotification extends NotificationBase {
  module: 'tender';
  category: 'submission' | 'evaluation' | 'award' | 'deadline' | 'update';
  tenderId?: string;
  supplierId?: string;
  deadline?: Date;
  amount?: number;
  status: 'draft' | 'submitted' | 'evaluated' | 'awarded' | 'rejected';
}

// Union type for all module notifications
export type ModuleNotification = 
  | HRNotification 
  | ProcurementNotification 
  | InventoryNotification 
  | ReproductionNotification 
  | FinanceNotification 
  | TenderNotification;

// Shared notification service that acts as a facade over the unified service
export class NotificationService {
  private static instance: NotificationService;
  private unifiedService = unifiedNotificationService;

  private constructor() {
    // Initialize any additional setup if needed
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Core notification methods
  addNotification(notification: UnifiedNotification): void {
    this.unifiedService.addNotification(notification);
  }

  markAsRead(notificationId: string): void {
    this.unifiedService.markAsRead(notificationId);
  }

  markAllAsRead(): void {
    this.unifiedService.markAllAsRead();
  }

  removeNotification(notificationId: string): void {
    this.unifiedService.removeNotification(notificationId);
  }

  clearAllNotifications(): void {
    this.unifiedService.clearAllNotifications();
  }

  getNotifications(): UnifiedNotification[] {
    return this.unifiedService.getNotifications();
  }

  getNotificationsByModule(module: string): UnifiedNotification[] {
    return this.unifiedService.getNotificationsByModule(module);
  }

  getUnreadNotifications(): UnifiedNotification[] {
    return this.unifiedService.getUnreadNotifications();
  }

  subscribe(listener: (notifications: UnifiedNotification[]) => void): () => void {
    return this.unifiedService.subscribe(listener);
  }

  // Module-specific notification creators
  createHRNotification(notification: Omit<HRNotification, 'id' | 'timestamp'>): void {
    const unifiedNotification: UnifiedNotification = {
      id: this.generateId(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      module: 'hr',
      category: notification.category,
      timestamp: new Date(),
      priority: notification.priority,
      isRead: false,
      persistent: notification.persistent,
      autoClose: notification.autoClose,
      data: notification.data,
      actions: notification.actions,
      relatedEntity: notification.employeeId ? {
        type: 'employee',
        id: notification.employeeId,
        name: notification.title
      } : undefined
    };

    this.addNotification(unifiedNotification);
  }

  createProcurementNotification(notification: Omit<ProcurementNotification, 'id' | 'timestamp'>): void {
    const unifiedNotification: UnifiedNotification = {
      id: this.generateId(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      module: 'finance', // Procurement notifications go to finance module
      category: notification.category,
      timestamp: new Date(),
      priority: this.mapUrgencyToPriority(notification.urgency),
      isRead: false,
      persistent: notification.persistent,
      autoClose: notification.autoClose,
      data: {
        ...notification.data,
        requestId: notification.requestId,
        orderId: notification.orderId,
        supplierId: notification.supplierId,
        amount: notification.amount,
        currency: notification.currency
      },
      actions: notification.actions
    };

    this.addNotification(unifiedNotification);
  }

  createInventoryNotification(notification: Omit<InventoryNotification, 'id' | 'timestamp'>): void {
    const unifiedNotification: UnifiedNotification = {
      id: this.generateId(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      module: 'inventory',
      category: notification.category,
      timestamp: new Date(),
      priority: this.mapLevelToPriority(notification.level),
      isRead: false,
      persistent: notification.persistent,
      autoClose: notification.autoClose,
      data: {
        ...notification.data,
        itemId: notification.itemId,
        locationId: notification.locationId,
        batchId: notification.batchId,
        quantity: notification.quantity,
        threshold: notification.threshold
      },
      actions: notification.actions,
      relatedEntity: notification.itemId ? {
        type: 'inventory',
        id: notification.itemId,
        name: notification.title
      } : undefined
    };

    this.addNotification(unifiedNotification);
  }

  createReproductionNotification(notification: Omit<ReproductionNotification, 'id' | 'timestamp'>): void {
    const unifiedNotification: UnifiedNotification = {
      id: this.generateId(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      module: 'reproduction',
      category: notification.category,
      timestamp: new Date(),
      priority: notification.priority as any,
      isRead: false,
      persistent: notification.persistent,
      autoClose: notification.autoClose,
      data: {
        ...notification.data,
        animalId: notification.animalId,
        sessionId: notification.sessionId,
        embryoId: notification.embryoId,
        confidence: notification.confidence
      },
      actions: notification.actions,
      relatedEntity: notification.animalId ? {
        type: 'animal',
        id: notification.animalId,
        name: notification.title
      } : undefined
    };

    this.addNotification(unifiedNotification);
  }

  createFinanceNotification(notification: Omit<FinanceNotification, 'id' | 'timestamp'>): void {
    const unifiedNotification: UnifiedNotification = {
      id: this.generateId(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      module: 'finance',
      category: notification.category,
      timestamp: new Date(),
      priority: this.mapSeverityToPriority(notification.severity),
      isRead: false,
      persistent: notification.persistent,
      autoClose: notification.autoClose,
      data: {
        ...notification.data,
        budgetId: notification.budgetId,
        invoiceId: notification.invoiceId,
        amount: notification.amount,
        currency: notification.currency
      },
      actions: notification.actions,
      relatedEntity: notification.invoiceId ? {
        type: 'invoice',
        id: notification.invoiceId,
        name: notification.title
      } : undefined
    };

    this.addNotification(unifiedNotification);
  }

  createTenderNotification(notification: Omit<TenderNotification, 'id' | 'timestamp'>): void {
    const unifiedNotification: UnifiedNotification = {
      id: this.generateId(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      module: 'finance', // Tender notifications go to finance module
      category: notification.category,
      timestamp: new Date(),
      priority: this.mapStatusToPriority(notification.status),
      isRead: false,
      persistent: notification.persistent,
      autoClose: notification.autoClose,
      data: {
        ...notification.data,
        tenderId: notification.tenderId,
        supplierId: notification.supplierId,
        deadline: notification.deadline,
        amount: notification.amount,
        status: notification.status
      },
      actions: notification.actions
    };

    this.addNotification(unifiedNotification);
  }

  // Convenience methods for common notification patterns
  showSuccess(title: string, message: string, module: string = 'system'): void {
    this.addNotification({
      id: this.generateId(),
      type: 'success',
      title,
      message,
      module: module as any,
      category: 'general',
      timestamp: new Date(),
      priority: 'low',
      isRead: false,
      autoClose: 5000
    });
  }

  showError(title: string, message: string, module: string = 'system'): void {
    this.addNotification({
      id: this.generateId(),
      type: 'error',
      title,
      message,
      module: module as any,
      category: 'error',
      timestamp: new Date(),
      priority: 'high',
      isRead: false,
      persistent: true
    });
  }

  showWarning(title: string, message: string, module: string = 'system'): void {
    this.addNotification({
      id: this.generateId(),
      type: 'warning',
      title,
      message,
      module: module as any,
      category: 'warning',
      timestamp: new Date(),
      priority: 'medium',
      isRead: false,
      autoClose: 8000
    });
  }

  showInfo(title: string, message: string, module: string = 'system'): void {
    this.addNotification({
      id: this.generateId(),
      type: 'info',
      title,
      message,
      module: module as any,
      category: 'info',
      timestamp: new Date(),
      priority: 'low',
      isRead: false,
      autoClose: 5000
    });
  }

  // Alert configuration methods
  getAlertConfigurations(): AlertConfiguration[] {
    return this.unifiedService.getAlertConfigurations();
  }

  updateAlertConfiguration(alertId: string, updates: Partial<AlertConfiguration>): void {
    this.unifiedService.updateAlertConfiguration(alertId, updates);
  }

  triggerTestAlert(module: string, type: string): void {
    this.unifiedService.triggerTestAlert(module, type);
  }

  // WebSocket connection status
  isConnected(): boolean {
    return this.unifiedService.isConnected();
  }

  // Statistics and analytics
  getModuleStats() {
    return this.unifiedService.getModuleStats();
  }

  // Helper methods
  private generateId(): string {
    return `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private mapUrgencyToPriority(urgency: string): 'low' | 'medium' | 'high' | 'critical' {
    switch (urgency) {
      case 'urgent': return 'critical';
      case 'high': return 'high';
      case 'normal': return 'medium';
      case 'low': return 'low';
      default: return 'medium';
    }
  }

  private mapLevelToPriority(level: string): 'low' | 'medium' | 'high' | 'critical' {
    switch (level) {
      case 'critical': return 'critical';
      case 'warning': return 'high';
      case 'info': return 'low';
      default: return 'medium';
    }
  }

  private mapSeverityToPriority(severity: string): 'low' | 'medium' | 'high' | 'critical' {
    switch (severity) {
      case 'critical': return 'critical';
      case 'warning': return 'high';
      case 'info': return 'low';
      default: return 'medium';
    }
  }

  private mapStatusToPriority(status: string): 'low' | 'medium' | 'high' | 'critical' {
    switch (status) {
      case 'awarded': return 'high';
      case 'rejected': return 'medium';
      case 'evaluated': return 'medium';
      case 'submitted': return 'low';
      case 'draft': return 'low';
      default: return 'medium';
    }
  }
}

// Create and export singleton instance
export const notificationService = NotificationService.getInstance();

// Export legacy compatibility functions for existing code
export const showNotification = (notification: UnifiedNotification) => {
  notificationService.addNotification(notification);
};

export const markAsRead = (id: string) => notificationService.markAsRead(id);
export const markAllAsRead = () => notificationService.markAllAsRead();
export const removeNotification = (id: string) => notificationService.removeNotification(id);
export const clearAll = () => notificationService.clearAllNotifications();
export const subscribe = (listener: (notifications: UnifiedNotification[]) => void) => notificationService.subscribe(listener);
export const isConnected = () => notificationService.isConnected();

// Export default for backward compatibility
export default notificationService; 
