// Centralized Notification Service - Replaces all duplicated notification services

interface NotificationConfig {
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  module?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  metadata?: { [key: string]: any };
  actions?: NotificationAction[];
  persistent?: boolean;
  sound?: boolean;
  desktop?: boolean;
}

interface NotificationAction {
  label: string;
  action: () => void;
  style?: 'primary' | 'secondary' | 'danger';
}

interface Notification extends NotificationConfig {
  id: string;
  timestamp: string;
  read: boolean;
  dismissed: boolean;
}

interface NotificationSubscription {
  id: string;
  callback: (notification: Notification) => void;
  filter?: (notification: Notification) => boolean;
}

interface NotificationChannel {
  id: string;
  name: string;
  enabled: boolean;
  settings: {
    desktop: boolean;
    sound: boolean;
    email: boolean;
    push: boolean;
  };
}

class CentralizedNotificationService {
  private static instance: CentralizedNotificationService;
  private notifications: Map<string, Notification> = new Map();
  private subscriptions: Map<string, NotificationSubscription> = new Map();
  private channels: Map<string, NotificationChannel> = new Map();
  private maxNotifications = 100;
  private defaultDuration = 5000; // 5 seconds

  private constructor() {
    this.initializeDefaultChannels();
    this.setupGlobalErrorHandler();
  }

  public static getInstance(): CentralizedNotificationService {
    if (!CentralizedNotificationService.instance) {
      CentralizedNotificationService.instance = new CentralizedNotificationService();
    }
    return CentralizedNotificationService.instance;
  }

  // ========================================
  // CORE NOTIFICATION METHODS
  // ========================================

  public show(config: NotificationConfig): string {
    const notification: Notification = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      read: false,
      dismissed: false,
      duration: config.duration || this.defaultDuration,
      ...config
    };

    this.notifications.set(notification.id, notification);

    // Limit total notifications
    this.enforceNotificationLimit();

    // Send to subscribers
    this.notifySubscribers(notification);

    // Handle auto-dismiss
    if (!notification.persistent && notification.duration > 0) {
      setTimeout(() => {
        this.dismiss(notification.id);
      }, notification.duration);
    }

    // Handle desktop notifications
    if (notification.desktop && this.isDesktopNotificationEnabled()) {
      this.showDesktopNotification(notification);
    }

    // Handle sound
    if (notification.sound && this.isSoundEnabled()) {
      this.playNotificationSound(notification.type);
    }

    return notification.id;
  }

  public success(title: string, message: string, options?: Partial<NotificationConfig>): string {
    return this.show({
      title,
      message,
      type: 'success',
      ...options
    });
  }

  public error(title: string, message: string, options?: Partial<NotificationConfig>): string {
    return this.show({
      title,
      message,
      type: 'error',
      persistent: true, // Errors should be persistent by default
      ...options
    });
  }

  public warning(title: string, message: string, options?: Partial<NotificationConfig>): string {
    return this.show({
      title,
      message,
      type: 'warning',
      duration: 7000, // Longer duration for warnings
      ...options
    });
  }

  public info(title: string, message: string, options?: Partial<NotificationConfig>): string {
    return this.show({
      title,
      message,
      type: 'info',
      ...options
    });
  }

  // ========================================
  // MODULE-SPECIFIC CONVENIENCE METHODS
  // ========================================

  public showModuleNotification(module: string, config: Omit<NotificationConfig, 'module'>): string {
    return this.show({
      ...config,
      module
    });
  }

  // Human Resources notifications
  public hr = {
    employeeAdded: (employeeName: string) => this.success(
      'Employee Added',
      `${employeeName} has been successfully added to the system`,
      { module: 'human-resources' }
    ),
    
    leaveRequest: (employeeName: string, type: string) => this.info(
      'Leave Request',
      `${employeeName} has submitted a ${type} leave request`,
      { module: 'human-resources', priority: 'medium' }
    ),
    
    attendanceAlert: (message: string) => this.warning(
      'Attendance Alert',
      message,
      { module: 'human-resources', priority: 'high' }
    )
  };

  // Procurement notifications
  public procurement = {
    orderCreated: (orderId: string) => this.success(
      'Order Created',
      `Purchase order ${orderId} has been created successfully`,
      { module: 'procurement-management' }
    ),
    
    lowStock: (itemName: string, quantity: number) => this.warning(
      'Low Stock Alert',
      `${itemName} is running low (${quantity} remaining)`,
      { module: 'procurement-management', priority: 'high' }
    ),
    
    deliveryScheduled: (orderId: string, date: string) => this.info(
      'Delivery Scheduled',
      `Order ${orderId} is scheduled for delivery on ${date}`,
      { module: 'procurement-management' }
    )
  };

  // Tender Management notifications
  public tender = {
    tenderSubmitted: (tenderId: string) => this.success(
      'Tender Submitted',
      `Tender ${tenderId} has been submitted successfully`,
      { module: 'tender-management' }
    ),
    
    deadlineReminder: (tenderId: string, deadline: string) => this.warning(
      'Tender Deadline Reminder',
      `Tender ${tenderId} deadline is ${deadline}`,
      { module: 'tender-management', priority: 'high' }
    )
  };

  // Veterinary/Clinical notifications
  public clinical = {
    appointmentScheduled: (animalId: string, date: string) => this.success(
      'Appointment Scheduled',
      `Clinical appointment for ${animalId} scheduled for ${date}`,
      { module: 'clinical-hub' }
    ),
    
    treatmentComplete: (animalId: string, treatment: string) => this.success(
      'Treatment Complete',
      `${treatment} completed for ${animalId}`,
      { module: 'clinical-hub' }
    ),
    
    urgentAlert: (message: string) => this.error(
      'Urgent Clinical Alert',
      message,
      { module: 'clinical-hub', priority: 'urgent', sound: true }
    )
  };

  // Finance notifications
  public finance = {
    paymentReceived: (amount: number, source: string) => this.success(
      'Payment Received',
      `Payment of $${amount.toLocaleString()} received from ${source}`,
      { module: 'finance' }
    ),
    
    invoiceOverdue: (invoiceId: string, amount: number) => this.warning(
      'Invoice Overdue',
      `Invoice ${invoiceId} ($${amount.toLocaleString()}) is overdue`,
      { module: 'finance', priority: 'high' }
    ),
    
    expenseApproved: (amount: number, category: string) => this.info(
      'Expense Approved',
      `${category} expense of $${amount.toLocaleString()} has been approved`,
      { module: 'finance' }
    )
  };

  // Animal/Reproduction notifications
  public reproduction = {
    procedureComplete: (animalId: string, procedure: string) => this.success(
      'Procedure Complete',
      `${procedure} completed for ${animalId}`,
      { module: 'reproduction-hub' }
    ),
    
    pregnancyConfirmed: (animalId: string) => this.success(
      'Pregnancy Confirmed',
      `Pregnancy confirmed for ${animalId}`,
      { module: 'reproduction-hub', priority: 'high' }
    ),
    
    heatDetected: (animalId: string) => this.info(
      'Heat Detected',
      `Heat cycle detected for ${animalId}`,
      { module: 'reproduction-hub', priority: 'medium' }
    )
  };

  // ========================================
  // NOTIFICATION MANAGEMENT
  // ========================================

  public dismiss(notificationId: string): boolean {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.dismissed = true;
      this.notifications.set(notificationId, notification);
      this.notifySubscribers(notification);
      return true;
    }
    return false;
  }

  public markAsRead(notificationId: string): boolean {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.read = true;
      this.notifications.set(notificationId, notification);
      this.notifySubscribers(notification);
      return true;
    }
    return false;
  }

  public markAllAsRead(module?: string): void {
    for (const [id, notification] of this.notifications) {
      if (!module || notification.module === module) {
        notification.read = true;
        this.notifications.set(id, notification);
      }
    }
    this.notifyAllSubscribers();
  }

  public clear(module?: string): void {
    if (module) {
      for (const [id, notification] of this.notifications) {
        if (notification.module === module) {
          this.notifications.delete(id);
        }
      }
    } else {
      this.notifications.clear();
    }
    this.notifyAllSubscribers();
  }

  public getNotifications(filter?: {
    module?: string;
    type?: string;
    unreadOnly?: boolean;
    limit?: number;
  }): Notification[] {
    let notifications = Array.from(this.notifications.values());

    // Apply filters
    if (filter) {
      if (filter.module) {
        notifications = notifications.filter(n => n.module === filter.module);
      }
      if (filter.type) {
        notifications = notifications.filter(n => n.type === filter.type);
      }
      if (filter.unreadOnly) {
        notifications = notifications.filter(n => !n.read && !n.dismissed);
      }
    }

    // Sort by timestamp (newest first)
    notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Apply limit
    if (filter?.limit) {
      notifications = notifications.slice(0, filter.limit);
    }

    return notifications;
  }

  public getUnreadCount(module?: string): number {
    return this.getNotifications({
      module,
      unreadOnly: true
    }).length;
  }

  // ========================================
  // SUBSCRIPTION MANAGEMENT
  // ========================================

  public subscribe(callback: (notification: Notification) => void, filter?: (notification: Notification) => boolean): string {
    const subscription: NotificationSubscription = {
      id: this.generateId(),
      callback,
      filter
    };

    this.subscriptions.set(subscription.id, subscription);
    return subscription.id;
  }

  public unsubscribe(subscriptionId: string): boolean {
    return this.subscriptions.delete(subscriptionId);
  }

  // ========================================
  // CHANNEL MANAGEMENT
  // ========================================

  public configureChannel(channelId: string, settings: Partial<NotificationChannel['settings']>): void {
    const channel = this.channels.get(channelId);
    if (channel) {
      channel.settings = { ...channel.settings, ...settings };
      this.channels.set(channelId, channel);
    }
  }

  public enableChannel(channelId: string): void {
    const channel = this.channels.get(channelId);
    if (channel) {
      channel.enabled = true;
      this.channels.set(channelId, channel);
    }
  }

  public disableChannel(channelId: string): void {
    const channel = this.channels.get(channelId);
    if (channel) {
      channel.enabled = false;
      this.channels.set(channelId, channel);
    }
  }

  // ========================================
  // PRIVATE METHODS
  // ========================================

  private generateId(): string {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private enforceNotificationLimit(): void {
    const notifications = Array.from(this.notifications.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    if (notifications.length > this.maxNotifications) {
      const toRemove = notifications.slice(this.maxNotifications);
      toRemove.forEach(notification => {
        this.notifications.delete(notification.id);
      });
    }
  }

  private notifySubscribers(notification: Notification): void {
    for (const subscription of this.subscriptions.values()) {
      if (!subscription.filter || subscription.filter(notification)) {
        try {
          subscription.callback(notification);
        } catch (error) {
          console.error('Error in notification subscription callback:', error);
        }
      }
    }
  }

  private notifyAllSubscribers(): void {
    const notifications = this.getNotifications();
    for (const notification of notifications) {
      this.notifySubscribers(notification);
    }
  }

  private initializeDefaultChannels(): void {
    const defaultChannels: NotificationChannel[] = [
      {
        id: 'desktop',
        name: 'Desktop Notifications',
        enabled: true,
        settings: { desktop: true, sound: false, email: false, push: false }
      },
      {
        id: 'sound',
        name: 'Sound Notifications',
        enabled: true,
        settings: { desktop: false, sound: true, email: false, push: false }
      },
      {
        id: 'email',
        name: 'Email Notifications',
        enabled: false,
        settings: { desktop: false, sound: false, email: true, push: false }
      }
    ];

    defaultChannels.forEach(channel => {
      this.channels.set(channel.id, channel);
    });
  }

  private setupGlobalErrorHandler(): void {
    // Global error handler for uncaught errors
    window.addEventListener('error', (event) => {
      this.error(
        'System Error',
        `An unexpected error occurred: ${event.error?.message || 'Unknown error'}`,
        {
          priority: 'urgent',
          metadata: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            stack: event.error?.stack
          }
        }
      );
    });

    // Global promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.error(
        'Promise Rejection',
        `Unhandled promise rejection: ${event.reason?.message || event.reason}`,
        {
          priority: 'urgent',
          metadata: {
            reason: event.reason,
            stack: event.reason?.stack
          }
        }
      );
    });
  }

  private isDesktopNotificationEnabled(): boolean {
    const channel = this.channels.get('desktop');
    return channel?.enabled && channel.settings.desktop && 'Notification' in window;
  }

  private isSoundEnabled(): boolean {
    const channel = this.channels.get('sound');
    return channel?.enabled && channel.settings.sound;
  }

  private showDesktopNotification(notification: Notification): void {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: this.getNotificationIcon(notification.type),
          tag: notification.id
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            this.showDesktopNotification(notification);
          }
        });
      }
    }
  }

  private playNotificationSound(type: string): void {
    // In a real implementation, you would play different sounds for different types
    const audio = new Audio();
    
    switch (type) {
      case 'success':
        audio.src = '/sounds/success.mp3';
        break;
      case 'error':
        audio.src = '/sounds/error.mp3';
        break;
      case 'warning':
        audio.src = '/sounds/warning.mp3';
        break;
      default:
        audio.src = '/sounds/info.mp3';
    }
    
    audio.play().catch(() => {
      // Ignore audio play errors (user interaction required, etc.)
    });
  }

  private getNotificationIcon(type: string): string {
    const icons = {
      success: '/icons/success.png',
      error: '/icons/error.png',
      warning: '/icons/warning.png',
      info: '/icons/info.png'
    };
    
    return icons[type as keyof typeof icons] || icons.info;
  }
}

// Export singleton instance
export const centralizedNotificationService = CentralizedNotificationService.getInstance();
export default centralizedNotificationService;

// Export types for use in other modules
export type {
  NotificationConfig,
  Notification,
  NotificationAction,
  NotificationChannel
}; 