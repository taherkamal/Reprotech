export interface ProcurementNotification {
  id: string;
  type: 'request_submitted' | 'request_approved' | 'request_rejected' | 'po_created' | 'po_updated' | 
        'invoice_received' | 'payment_due' | 'payment_completed' | 'stock_received' | 'approval_required' |
        'budget_exceeded' | 'supplier_updated' | 'delivery_delayed' | 'quality_issue' | 'system_alert';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  recipients: UserRole[];
  entityId?: string;
  entityType?: 'request' | 'order' | 'invoice' | 'payment' | 'receipt' | 'supplier';
  isRead: boolean;
  actions?: NotificationAction[];
  metadata?: Record<string, any>;
}

export interface NotificationAction {
  id: string;
  label: string;
  type: 'approve' | 'reject' | 'view' | 'edit' | 'download' | 'acknowledge';
  url?: string;
  handler?: () => void;
}

export type UserRole = 'admin' | 'manager' | 'finance' | 'procurement' | 'warehouse' | 'employee' | 'accountant';

export interface NotificationSettings {
  email: boolean;
  inApp: boolean;
  push: boolean;
  frequency: 'immediate' | 'hourly' | 'daily';
}

export interface UserNotificationPreferences {
  userId: string;
  role: UserRole;
  settings: {
    [key in ProcurementNotification['type']]: NotificationSettings;
  };
}

class ProcurementNotificationService {
  private notifications: ProcurementNotification[] = [];
  private listeners: ((notifications: ProcurementNotification[]) => void)[] = [];
  private currentUser: { id: string; role: UserRole } | null = null;
  private mainNotificationService: any = null;

  constructor() {
    this.loadNotifications();
    this.initializeCurrentUser();
  }

  // Set the main notification service hook
  public setMainNotificationService(notificationService: any) {
    this.mainNotificationService = notificationService;
  }

  private loadNotifications() {
    const stored = localStorage.getItem('procurementNotifications');
    if (stored) {
      this.notifications = JSON.parse(stored);
    } else {
      // Initialize with sample notifications
      this.notifications = this.generateSampleNotifications();
      this.saveNotifications();
    }
  }

  private saveNotifications() {
    localStorage.setItem('procurementNotifications', JSON.stringify(this.notifications));
  }

  private initializeCurrentUser() {
    // Get current user from localStorage or context
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      this.currentUser = JSON.parse(stored);
    } else {
      // Default user for demo
      this.currentUser = { id: 'user-1', role: 'manager' };
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }
  }

  public setCurrentUser(user: { id: string; role: UserRole }) {
    this.currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.notifyListeners();
  }

  public addListener(callback: (notifications: ProcurementNotification[]) => void) {
    this.listeners.push(callback);
    callback(this.getNotificationsForCurrentUser());
  }

  public removeListener(callback: (notifications: ProcurementNotification[]) => void) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  private notifyListeners() {
    const userNotifications = this.getNotificationsForCurrentUser();
    this.listeners.forEach(callback => callback(userNotifications));
  }

  public getNotificationsForCurrentUser(): ProcurementNotification[] {
    if (!this.currentUser) return [];
    
    return this.notifications
      .filter(notification => notification.recipients.includes(this.currentUser!.role))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getUnreadCount(): number {
    return this.getNotificationsForCurrentUser().filter(n => !n.isRead).length;
  }

  public markAsRead(notificationId: string) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      this.saveNotifications();
      this.notifyListeners();
    }
  }

  public markAllAsRead() {
    const userNotifications = this.getNotificationsForCurrentUser();
    userNotifications.forEach(notification => {
      notification.isRead = true;
    });
    this.saveNotifications();
    this.notifyListeners();
  }

  public deleteNotification(notificationId: string) {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.saveNotifications();
    this.notifyListeners();
  }

  // Notification creation methods for different procurement events
  public createRequestSubmittedNotification(requestId: string, requester: string, amount: number) {
    const notification: ProcurementNotification = {
      id: `req-${Date.now()}`,
      type: 'request_submitted',
      title: 'New Purchase Request Submitted',
      message: `${requester} submitted a purchase request (${requestId}) for $${amount.toLocaleString()}`,
      priority: amount > 10000 ? 'high' : 'medium',
      timestamp: new Date().toISOString(),
      recipients: ['manager', 'procurement', 'finance'],
      entityId: requestId,
      entityType: 'request',
      isRead: false,
      actions: [
        { id: 'view', label: 'View Request', type: 'view' },
        { id: 'approve', label: 'Approve', type: 'approve' },
        { id: 'reject', label: 'Reject', type: 'reject' }
      ]
    };
    
    this.addNotification(notification);
  }

  public createApprovalRequiredNotification(requestId: string, amount: number, reason: string) {
    const notification: ProcurementNotification = {
      id: `approval-${Date.now()}`,
      type: 'approval_required',
      title: 'Purchase Request Requires Approval',
      message: `Request ${requestId} ($${amount.toLocaleString()}) requires approval: ${reason}`,
      priority: 'high',
      timestamp: new Date().toISOString(),
      recipients: ['manager', 'admin'],
      entityId: requestId,
      entityType: 'request',
      isRead: false,
      actions: [
        { id: 'approve', label: 'Approve Now', type: 'approve' },
        { id: 'view', label: 'View Details', type: 'view' }
      ]
    };
    
    this.addNotification(notification);
  }

  public createBudgetExceededNotification(requestId: string, amount: number, budgetLimit: number) {
    const notification: ProcurementNotification = {
      id: `budget-${Date.now()}`,
      type: 'budget_exceeded',
      title: 'Budget Limit Exceeded',
      message: `Request ${requestId} ($${amount.toLocaleString()}) exceeds budget limit of $${budgetLimit.toLocaleString()}`,
      priority: 'critical',
      timestamp: new Date().toISOString(),
      recipients: ['manager', 'finance', 'admin'],
      entityId: requestId,
      entityType: 'request',
      isRead: false,
      actions: [
        { id: 'view', label: 'Review Request', type: 'view' },
        { id: 'acknowledge', label: 'Acknowledge', type: 'acknowledge' }
      ]
    };
    
    this.addNotification(notification);
  }

  public createPaymentDueNotification(invoiceId: string, amount: number, dueDate: string, supplierName: string) {
    const notification: ProcurementNotification = {
      id: `payment-due-${Date.now()}`,
      type: 'payment_due',
      title: 'Payment Due Soon',
      message: `Payment of $${amount.toLocaleString()} to ${supplierName} is due on ${dueDate}`,
      priority: 'high',
      timestamp: new Date().toISOString(),
      recipients: ['finance', 'accountant', 'manager'],
      entityId: invoiceId,
      entityType: 'invoice',
      isRead: false,
      actions: [
        { id: 'view', label: 'View Invoice', type: 'view' },
        { id: 'pay', label: 'Process Payment', type: 'edit' }
      ]
    };
    
    this.addNotification(notification);
  }

  public createStockReceivedNotification(receiptId: string, poId: string, itemCount: number) {
    const notification: ProcurementNotification = {
      id: `stock-${Date.now()}`,
      type: 'stock_received',
      title: 'Stock Received',
      message: `${itemCount} items received for PO ${poId}. Receipt ID: ${receiptId}`,
      priority: 'medium',
      timestamp: new Date().toISOString(),
      recipients: ['warehouse', 'procurement', 'manager'],
      entityId: receiptId,
      entityType: 'receipt',
      isRead: false,
      actions: [
        { id: 'view', label: 'View Receipt', type: 'view' },
        { id: 'verify', label: 'Verify Items', type: 'edit' }
      ]
    };
    
    this.addNotification(notification);
  }

  public createQualityIssueNotification(receiptId: string, itemName: string, issue: string) {
    const notification: ProcurementNotification = {
      id: `quality-${Date.now()}`,
      type: 'quality_issue',
      title: 'Quality Control Issue',
      message: `Quality issue detected with ${itemName} in receipt ${receiptId}: ${issue}`,
      priority: 'critical',
      timestamp: new Date().toISOString(),
      recipients: ['warehouse', 'procurement', 'manager', 'admin'],
      entityId: receiptId,
      entityType: 'receipt',
      isRead: false,
      actions: [
        { id: 'view', label: 'Investigate', type: 'view' },
        { id: 'contact-supplier', label: 'Contact Supplier', type: 'edit' }
      ]
    };
    
    this.addNotification(notification);
  }

  public createDeliveryDelayedNotification(poId: string, supplierName: string, originalDate: string, newDate: string) {
    const notification: ProcurementNotification = {
      id: `delay-${Date.now()}`,
      type: 'delivery_delayed',
      title: 'Delivery Delayed',
      message: `${supplierName} has delayed delivery for PO ${poId} from ${originalDate} to ${newDate}`,
      priority: 'medium',
      timestamp: new Date().toISOString(),
      recipients: ['procurement', 'manager', 'warehouse'],
      entityId: poId,
      entityType: 'order',
      isRead: false,
      actions: [
        { id: 'view', label: 'View Order', type: 'view' },
        { id: 'contact', label: 'Contact Supplier', type: 'edit' }
      ]
    };
    
    this.addNotification(notification);
  }

  private addNotification(notification: ProcurementNotification) {
    this.notifications.push(notification);
    this.saveNotifications();
    this.notifyListeners();
    
    // Trigger browser notification if permissions are granted
    this.showBrowserNotification(notification);
    
    // Send to main app notification system
    this.sendToMainNotificationSystem(notification);
  }

  private showBrowserNotification(notification: ProcurementNotification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: notification.id
      });

      browserNotification.onclick = () => {
        window.focus();
        // Handle notification click
        if (notification.actions && notification.actions.length > 0) {
          const primaryAction = notification.actions[0];
          if (primaryAction.handler) {
            primaryAction.handler();
          }
        }
      };

      // Auto-close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);
    }
  }

  private sendToMainNotificationSystem(notification: ProcurementNotification) {
    if (this.mainNotificationService) {
      const notificationType = this.mapToMainNotificationType(notification.type);
      this.mainNotificationService.showNotification(
        notificationType,
        notification.message,
        {
          title: notification.title,
          persistent: notification.priority === 'critical',
          action: notification.actions?.[0] ? {
            label: notification.actions[0].label,
            onClick: () => this.handleNotificationAction(notification.actions![0], notification)
          } : undefined
        }
      );
    }
  }

  private mapToMainNotificationType(type: ProcurementNotification['type']): 'info' | 'success' | 'warning' | 'error' {
    switch (type) {
      case 'request_submitted':
      case 'po_created':
      case 'stock_received':
      case 'payment_completed':
        return 'info';
      case 'approval_required':
      case 'payment_due':
      case 'delivery_delayed':
        return 'warning';
      case 'budget_exceeded':
      case 'quality_issue':
      case 'request_rejected':
        return 'error';
      case 'request_approved':
        return 'success';
      default:
        return 'info';
    }
  }

  private handleNotificationAction(action: NotificationAction, notification: ProcurementNotification) {
    console.log('Notification action clicked:', action, notification);
    // You can implement navigation or other actions here
    // For example, redirect to the relevant procurement section
    if (action.handler) {
      action.handler();
    }
  }

  public requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  private generateSampleNotifications(): ProcurementNotification[] {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    return [
      {
        id: 'sample-1',
        type: 'approval_required',
        title: 'High-Value Purchase Request Pending',
        message: 'Purchase request PR-2025-001 for $15,000 requires manager approval',
        priority: 'high',
        timestamp: oneHourAgo.toISOString(),
        recipients: ['manager', 'admin'],
        entityId: 'PR-2025-001',
        entityType: 'request',
        isRead: false,
        actions: [
          { id: 'approve', label: 'Approve', type: 'approve' },
          { id: 'view', label: 'View Details', type: 'view' }
        ]
      },
      {
        id: 'sample-2',
        type: 'payment_due',
        title: 'Payment Due Tomorrow',
        message: 'Invoice INV-2025-003 ($8,500) to MediCorp is due tomorrow',
        priority: 'high',
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        recipients: ['finance', 'accountant'],
        entityId: 'INV-2025-003',
        entityType: 'invoice',
        isRead: false,
        actions: [
          { id: 'pay', label: 'Process Payment', type: 'edit' },
          { id: 'view', label: 'View Invoice', type: 'view' }
        ]
      },
      {
        id: 'sample-3',
        type: 'stock_received',
        title: 'Stock Delivery Received',
        message: '25 items received for PO-2025-045. Quality check required.',
        priority: 'medium',
        timestamp: oneDayAgo.toISOString(),
        recipients: ['warehouse', 'procurement'],
        entityId: 'SR-2025-012',
        entityType: 'receipt',
        isRead: true,
        actions: [
          { id: 'verify', label: 'Verify Items', type: 'edit' },
          { id: 'view', label: 'View Receipt', type: 'view' }
        ]
      }
    ];
  }

  // Real-time notification simulation
  public simulateRealTimeNotifications() {
    // Simulate notifications coming in every 30 seconds to 2 minutes
    setInterval(() => {
      const randomNotifications = [
        () => this.createRequestSubmittedNotification('PR-' + Date.now(), 'John Smith', Math.random() * 5000 + 1000),
        () => this.createPaymentDueNotification('INV-' + Date.now(), Math.random() * 10000 + 1000, new Date(Date.now() + 86400000).toLocaleDateString(), 'Sample Supplier'),
        () => this.createStockReceivedNotification('SR-' + Date.now(), 'PO-' + Date.now(), Math.floor(Math.random() * 50) + 1)
      ];

      // 30% chance of creating a random notification
      if (Math.random() < 0.3) {
        const randomIndex = Math.floor(Math.random() * randomNotifications.length);
        randomNotifications[randomIndex]();
      }
    }, 60000); // Check every minute
  }
}

export const procurementNotificationService = new ProcurementNotificationService(); 