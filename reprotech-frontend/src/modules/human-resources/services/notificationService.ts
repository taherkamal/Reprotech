// HR Notification Service
// Comprehensive service for managing HR notifications with mock data and API integration

import {
  HRNotification,
  NotificationFilter,
  NotificationResponse,
  CreateNotificationRequest,
  BulkNotificationRequest,
  NotificationStats,
  NotificationPreferences,
  NotificationTemplate,
  NotificationRule,
  SmartTrigger,
  NotificationType,
  NotificationPriority,
  RecipientRole,
  NotificationGroupedByType,
  NotificationGroupedByDate,
  NotificationGroup
} from '../types/notificationTypes';

export class NotificationService {
  private static instance: NotificationService;
  private notifications: Map<string, HRNotification> = new Map();
  private templates: Map<string, NotificationTemplate> = new Map();
  private rules: Map<string, NotificationRule> = new Map();
  private triggers: Map<string, SmartTrigger> = new Map();
  private preferences: Map<string, NotificationPreferences> = new Map();
  private subscribers: Set<(notifications: HRNotification[]) => void> = new Set();

  // Mock WebSocket for real-time updates
  private mockWebSocket: {
    connected: boolean;
    listeners: Map<string, Function[]>;
  } = {
    connected: false,
    listeners: new Map()
  };

  private constructor() {
    this.initializeMockData();
    this.initializeTemplates();
    this.initializeRules();
    this.initializeSmartTriggers();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Initialize mock notification data
  private initializeMockData(): void {
    const mockNotifications: HRNotification[] = [
      {
        id: 'notif-001',
        title: 'Leave Request Approved',
        message: 'Your annual leave request for Jan 15-20 has been approved by your manager.',
        recipientId: 'EMP-001',
        recipientRole: 'Employee',
        senderId: 'MGR-001',
        senderName: 'Sarah Johnson',
        type: 'Leave',
        priority: 'Medium',
        status: 'Unread',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        actionRequired: true,
        actionUrl: '/hr/leave/requests/REQ-001',
        actionLabel: 'View Details',
        relatedEntityId: 'REQ-001',
        relatedEntityType: 'leave_request',
        icon: '✅',
        color: 'green',
        tags: ['approval', 'leave']
      },
      {
        id: 'notif-002',
        title: 'Expense Claim Submitted',
        message: 'Ahmed Al-Mansouri has submitted a medical reimbursement claim for $2,500.',
        recipientId: 'HR-001',
        recipientRole: 'HR',
        senderId: 'EMP-002',
        senderName: 'Ahmed Al-Mansouri',
        type: 'Claim',
        priority: 'High',
        status: 'Unread',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        actionRequired: true,
        actionUrl: '/hr/claims/review/CLAIM-002',
        actionLabel: 'Review Claim',
        relatedEntityId: 'CLAIM-002',
        relatedEntityType: 'expense_claim',
        icon: '💰',
        color: 'orange',
        tags: ['claim', 'medical', 'high-value']
      },
      {
        id: 'notif-003',
        title: 'Contract Expiry Warning',
        message: 'Your employment contract expires in 30 days. Please contact HR for renewal.',
        recipientId: 'EMP-003',
        recipientRole: 'Employee',
        senderId: 'SYSTEM',
        senderName: 'HR System',
        type: 'Contract',
        priority: 'Critical',
        status: 'Unread',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
        actionRequired: true,
        actionUrl: '/hr/contracts/renew/CONT-003',
        actionLabel: 'Contact HR',
        relatedEntityId: 'CONT-003',
        relatedEntityType: 'contract',
        icon: '⚠️',
        color: 'red',
        tags: ['urgent', 'contract', 'expiry'],
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      },
      {
        id: 'notif-004',
        title: 'Payslip Available',
        message: 'Your December 2024 payslip is now available for download.',
        recipientId: 'EMP-001',
        recipientRole: 'Employee',
        senderId: 'PAYROLL-SYS',
        senderName: 'Payroll System',
        type: 'Payroll',
        priority: 'Low',
        status: 'Read',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        readAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
        actionRequired: true,
        actionUrl: '/hr/payroll/payslips/2024-12',
        actionLabel: 'Download',
        relatedEntityId: 'PAYSLIP-2024-12-EMP-001',
        relatedEntityType: 'payslip',
        icon: '📄',
        color: 'blue',
        tags: ['payslip', 'download']
      },
      {
        id: 'notif-005',
        title: 'Document Upload Required',
        message: 'Please upload your updated visa copy as it expires in 15 days.',
        recipientId: 'EMP-004',
        recipientRole: 'Employee',
        senderId: 'COMPLIANCE-SYS',
        senderName: 'Compliance System',
        type: 'Document',
        priority: 'High',
        status: 'Unread',
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
        actionRequired: true,
        actionUrl: '/hr/documents/upload?type=visa',
        actionLabel: 'Upload Document',
        relatedEntityId: 'DOC-VISA-EMP-004',
        relatedEntityType: 'document',
        icon: '📋',
        color: 'purple',
        tags: ['document', 'visa', 'expiry']
      },
      {
        id: 'notif-006',
        title: 'Training Session Reminder',
        message: 'Mandatory GOSI compliance training is scheduled for tomorrow at 10:00 AM.',
        recipientId: 'EMP-001',
        recipientRole: 'Employee',
        senderId: 'TRAINING-SYS',
        senderName: 'Training Coordinator',
        type: 'Training',
        priority: 'Medium',
        status: 'Unread',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
        actionRequired: true,
        actionUrl: '/hr/training/sessions/GOSI-101',
        actionLabel: 'View Details',
        relatedEntityId: 'TRAINING-GOSI-101',
        relatedEntityType: 'training_session',
        icon: '🎓',
        color: 'indigo',
        tags: ['training', 'mandatory', 'gosi']
      },
      {
        id: 'notif-007',
        title: 'Performance Review Due',
        message: 'Your annual performance review is due. Please complete the self-assessment form.',
        recipientId: 'EMP-002',
        recipientRole: 'Employee',
        senderId: 'MGR-002',
        senderName: 'Performance Manager',
        type: 'Performance',
        priority: 'Medium',
        status: 'Unread',
        createdAt: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(), // 16 hours ago
        actionRequired: true,
        actionUrl: '/hr/performance/reviews/2024',
        actionLabel: 'Complete Review',
        relatedEntityId: 'PERF-REV-2024-EMP-002',
        relatedEntityType: 'performance_review',
        icon: '📊',
        color: 'teal',
        tags: ['performance', 'review', 'self-assessment']
      }
    ];

    // Store notifications in map
    mockNotifications.forEach(notification => {
      this.notifications.set(notification.id, notification);
    });
  }

  // Initialize notification templates
  private initializeTemplates(): void {
    const templates: NotificationTemplate[] = [
      {
        id: 'template-leave-approved',
        type: 'Leave',
        event: 'leave_approved',
        title: {
          en: 'Leave Request Approved',
          ar: 'تمت الموافقة على طلب الإجازة'
        },
        message: {
          en: 'Your {{leaveType}} request for {{startDate}} to {{endDate}} has been approved.',
          ar: 'تمت الموافقة على طلب {{leaveType}} من {{startDate}} إلى {{endDate}}.'
        },
        priority: 'Medium',
        actionRequired: true,
        actionLabel: {
          en: 'View Details',
          ar: 'عرض التفاصيل'
        },
        icon: '✅',
        color: 'green',
        expirationHours: 168, // 7 days
        isActive: true,
        variables: ['leaveType', 'startDate', 'endDate', 'employeeName']
      },
      {
        id: 'template-claim-submitted',
        type: 'Claim',
        event: 'claim_submitted',
        title: {
          en: 'New Expense Claim Submitted',
          ar: 'تم تقديم مطالبة مصروفات جديدة'
        },
        message: {
          en: '{{employeeName}} has submitted a {{claimType}} claim for {{amount}}.',
          ar: 'قدم {{employeeName}} مطالبة {{claimType}} بقيمة {{amount}}.'
        },
        priority: 'High',
        actionRequired: true,
        actionLabel: {
          en: 'Review Claim',
          ar: 'مراجعة المطالبة'
        },
        icon: '💰',
        color: 'orange',
        expirationHours: 72, // 3 days
        isActive: true,
        variables: ['employeeName', 'claimType', 'amount']
      },
      {
        id: 'template-contract-expiry',
        type: 'Contract',
        event: 'contract_expiry_warning',
        title: {
          en: 'Contract Expiry Warning',
          ar: 'تحذير انتهاء العقد'
        },
        message: {
          en: 'Your employment contract expires in {{daysRemaining}} days. Please contact HR.',
          ar: 'ينتهي عقد عملك خلال {{daysRemaining}} يوم. يرجى الاتصال بالموارد البشرية.'
        },
        priority: 'Critical',
        actionRequired: true,
        actionLabel: {
          en: 'Contact HR',
          ar: 'الاتصال بالموارد البشرية'
        },
        icon: '⚠️',
        color: 'red',
        expirationHours: 720, // 30 days
        isActive: true,
        variables: ['daysRemaining', 'contractEndDate']
      }
    ];

    templates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  // Initialize notification rules
  private initializeRules(): void {
    const rules: NotificationRule[] = [
      {
        id: 'rule-leave-approval',
        name: 'Leave Request Approval Notification',
        description: 'Notify employee when leave request is approved',
        isActive: true,
        trigger: {
          event: 'leave_status_changed',
          conditions: [
            {
              field: 'status',
              operator: 'equals',
              value: 'approved'
            }
          ]
        },
        recipients: {
          roles: ['Employee'],
          specificUsers: []
        },
        template: 'template-leave-approved',
        schedule: {
          immediate: true
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'rule-contract-expiry',
        name: 'Contract Expiry Warning',
        description: 'Warning for contracts expiring in 30 days',
        isActive: true,
        trigger: {
          event: 'contract_expiry_check',
          conditions: [
            {
              field: 'daysUntilExpiry',
              operator: 'less_than',
              value: 31
            }
          ]
        },
        recipients: {
          roles: ['Employee', 'HR'],
          specificUsers: []
        },
        template: 'template-contract-expiry',
        schedule: {
          immediate: false,
          recurring: {
            frequency: 'Daily',
            time: '09:00'
          }
        },
        escalation: {
          enabled: true,
          escalateAfterHours: 72,
          escalateToRoles: ['Manager', 'HR']
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    rules.forEach(rule => {
      this.rules.set(rule.id, rule);
    });
  }

  // Initialize smart triggers
  private initializeSmartTriggers(): void {
    const triggers: SmartTrigger[] = [
      {
        id: 'trigger-leave-workflow',
        name: 'Leave Request Workflow Notifications',
        description: 'Automatic notifications for leave request lifecycle',
        moduleSource: 'leave',
        eventType: 'status_change',
        isActive: true,
        conditions: [
          {
            field: 'requestType',
            operator: 'equals',
            value: 'Leave'
          }
        ],
        actions: [
          {
            type: 'notification',
            templateId: 'template-leave-approved',
            recipients: ['employee', 'manager'],
            delay: 0
          },
          {
            type: 'email',
            templateId: 'email-leave-approved',
            recipients: ['employee'],
            delay: 30
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'trigger-payroll-generated',
        name: 'Payroll Generation Notifications',
        description: 'Notify employees when payslips are generated',
        moduleSource: 'payroll',
        eventType: 'payslip_generated',
        isActive: true,
        conditions: [
          {
            field: 'status',
            operator: 'equals',
            value: 'completed'
          }
        ],
        actions: [
          {
            type: 'notification',
            templateId: 'template-payslip-ready',
            recipients: ['employee'],
            delay: 0
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    triggers.forEach(trigger => {
      this.triggers.set(trigger.id, trigger);
    });
  }

  // Get notifications for a user with filtering
  public async getNotificationsForUser(
    userId: string, 
    filter?: NotificationFilter
  ): Promise<NotificationResponse> {
    let userNotifications = Array.from(this.notifications.values())
      .filter(notification => notification.recipientId === userId);

    // Apply filters
    if (filter) {
      if (filter.types && filter.types.length > 0) {
        userNotifications = userNotifications.filter(n => filter.types!.includes(n.type));
      }
      
      if (filter.statuses && filter.statuses.length > 0) {
        userNotifications = userNotifications.filter(n => filter.statuses!.includes(n.status));
      }
      
      if (filter.priorities && filter.priorities.length > 0) {
        userNotifications = userNotifications.filter(n => filter.priorities!.includes(n.priority));
      }
      
      if (filter.actionRequired !== undefined) {
        userNotifications = userNotifications.filter(n => n.actionRequired === filter.actionRequired);
      }
      
      if (filter.searchTerm) {
        const searchTerm = filter.searchTerm.toLowerCase();
        userNotifications = userNotifications.filter(n => 
          n.title.toLowerCase().includes(searchTerm) ||
          n.message.toLowerCase().includes(searchTerm)
        );
      }
      
      if (filter.dateRange) {
        const startDate = new Date(filter.dateRange.startDate);
        const endDate = new Date(filter.dateRange.endDate);
        userNotifications = userNotifications.filter(n => {
          const notifDate = new Date(n.createdAt);
          return notifDate >= startDate && notifDate <= endDate;
        });
      }
    }

    // Sort by creation date (newest first)
    userNotifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const unreadCount = userNotifications.filter(n => n.status === 'Unread').length;

    // Group notifications
    const groups = this.groupNotificationsByType(userNotifications);

    return {
      notifications: userNotifications,
      total: userNotifications.length,
      unreadCount,
      groups,
      hasMore: false,
      nextCursor: undefined
    };
  }

  // Group notifications by type
  private groupNotificationsByType(notifications: HRNotification[]): NotificationGroup[] {
    const groupMap = new Map<NotificationType, NotificationGroup>();

    notifications.forEach(notification => {
      if (!groupMap.has(notification.type)) {
        groupMap.set(notification.type, {
          type: notification.type,
          count: 0,
          unreadCount: 0,
          notifications: []
        });
      }

      const group = groupMap.get(notification.type)!;
      group.count++;
      group.notifications.push(notification);
      
      if (notification.status === 'Unread') {
        group.unreadCount++;
      }
      
      if (!group.latestNotification || 
          new Date(notification.createdAt) > new Date(group.latestNotification.createdAt)) {
        group.latestNotification = notification;
      }
    });

    return Array.from(groupMap.values()).sort((a, b) => b.unreadCount - a.unreadCount);
  }

  // Mark notification as read
  public async markAsRead(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification && notification.status === 'Unread') {
      notification.status = 'Read';
      notification.readAt = new Date().toISOString();
      this.notifications.set(notificationId, notification);
      this.notifySubscribers();
    }
  }

  // Mark all notifications as read for a user
  public async markAllAsRead(userId: string): Promise<void> {
    const userNotifications = Array.from(this.notifications.values())
      .filter(n => n.recipientId === userId && n.status === 'Unread');

    userNotifications.forEach(notification => {
      notification.status = 'Read';
      notification.readAt = new Date().toISOString();
      this.notifications.set(notification.id, notification);
    });

    this.notifySubscribers();
  }

  // Archive notification
  public async archiveNotification(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.status = 'Archived';
      notification.archivedAt = new Date().toISOString();
      this.notifications.set(notificationId, notification);
      this.notifySubscribers();
    }
  }

  // Delete notification
  public async deleteNotification(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.status = 'Deleted';
      this.notifications.set(notificationId, notification);
      this.notifySubscribers();
    }
  }

  // Create new notification
  public async createNotification(request: CreateNotificationRequest): Promise<HRNotification> {
    const notification: HRNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: request.title,
      message: request.message,
      recipientId: request.recipientId,
      recipientRole: 'Employee', // Default, should be determined from user data
      type: request.type,
      priority: request.priority || 'Medium',
      status: 'Unread',
      createdAt: new Date().toISOString(),
      actionRequired: request.actionRequired || false,
      actionUrl: request.actionUrl,
      actionLabel: request.actionLabel,
      relatedEntityId: request.relatedEntityId,
      relatedEntityType: request.relatedEntityType,
      expiresAt: request.expiresAt,
      tags: request.tags || []
    };

    this.notifications.set(notification.id, notification);
    this.notifySubscribers();
    
    return notification;
  }

  // Bulk create notifications
  public async createBulkNotifications(request: BulkNotificationRequest): Promise<HRNotification[]> {
    const createdNotifications: HRNotification[] = [];

    for (const notificationRequest of request.notifications) {
      const notification = await this.createNotification(notificationRequest);
      createdNotifications.push(notification);
    }

    return createdNotifications;
  }

  // Get notification statistics
  public async getNotificationStats(userId: string): Promise<NotificationStats> {
    const userNotifications = Array.from(this.notifications.values())
      .filter(n => n.recipientId === userId && n.status !== 'Deleted');

    const unreadCount = userNotifications.filter(n => n.status === 'Unread').length;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = userNotifications.filter(n => new Date(n.createdAt) >= today).length;

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekCount = userNotifications.filter(n => new Date(n.createdAt) >= weekAgo).length;

    const actionRequiredCount = userNotifications.filter(n => 
      n.actionRequired && n.status === 'Unread'
    ).length;

    const overdue = userNotifications.filter(n => 
      n.expiresAt && new Date(n.expiresAt) < new Date() && n.status === 'Unread'
    ).length;

    // Count by type
    const byType = {} as { [key in NotificationType]: number };
    const byPriority = {} as { [key in NotificationPriority]: number };

    userNotifications.forEach(notification => {
      byType[notification.type] = (byType[notification.type] || 0) + 1;
      byPriority[notification.priority] = (byPriority[notification.priority] || 0) + 1;
    });

    return {
      totalNotifications: userNotifications.length,
      unreadCount,
      byType,
      byPriority,
      todayCount,
      weekCount,
      actionRequiredCount,
      overdue
    };
  }

  // Smart notification triggers
  public async triggerNotification(
    event: string,
    data: Record<string, any>,
    userId: string
  ): Promise<void> {
    const relevantTriggers = Array.from(this.triggers.values())
      .filter(trigger => trigger.isActive && trigger.eventType === event);

    for (const trigger of relevantTriggers) {
      // Check conditions
      const conditionsMet = trigger.conditions.every(condition => {
        const fieldValue = data[condition.field];
        return this.evaluateCondition(fieldValue, condition.operator, condition.value);
      });

      if (conditionsMet) {
        // Execute actions
        for (const action of trigger.actions) {
          if (action.type === 'notification') {
            await this.createNotificationFromTemplate(action.templateId, data, userId);
          }
        }
      }
    }
  }

  // Create notification from template
  private async createNotificationFromTemplate(
    templateId: string,
    data: Record<string, any>,
    userId: string
  ): Promise<void> {
    const template = this.templates.get(templateId);
    if (!template) return;

    // Replace template variables
    const title = this.replaceTemplateVariables(template.title.en, data);
    const message = this.replaceTemplateVariables(template.message.en, data);

    await this.createNotification({
      title,
      message,
      recipientId: userId,
      type: template.type,
      priority: template.priority,
      actionRequired: template.actionRequired,
      actionLabel: template.actionLabel?.en,
      expiresAt: template.expirationHours ? 
        new Date(Date.now() + template.expirationHours * 60 * 60 * 1000).toISOString() : 
        undefined
    });
  }

  // Replace template variables
  private replaceTemplateVariables(template: string, data: Record<string, any>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return data[key] || match;
    });
  }

  // Evaluate condition
  private evaluateCondition(fieldValue: any, operator: string, conditionValue: any): boolean {
    switch (operator) {
      case 'equals':
        return fieldValue === conditionValue;
      case 'not_equals':
        return fieldValue !== conditionValue;
      case 'greater_than':
        return fieldValue > conditionValue;
      case 'less_than':
        return fieldValue < conditionValue;
      case 'contains':
        return typeof fieldValue === 'string' && fieldValue.includes(conditionValue);
      case 'in_range':
        return Array.isArray(conditionValue) && 
               fieldValue >= conditionValue[0] && 
               fieldValue <= conditionValue[1];
      default:
        return false;
    }
  }

  // Real-time subscription management
  public subscribeToUpdates(callback: (notifications: HRNotification[]) => void): void {
    this.subscribers.add(callback);
    this.mockWebSocket.connected = true;
  }

  public unsubscribeFromUpdates(callback: (notifications: HRNotification[]) => void): void {
    this.subscribers.delete(callback);
    if (this.subscribers.size === 0) {
      this.mockWebSocket.connected = false;
    }
  }

  private notifySubscribers(): void {
    const allNotifications = Array.from(this.notifications.values());
    this.subscribers.forEach(callback => {
      callback(allNotifications);
    });
  }

  // Utility methods for UI
  public groupNotificationsByDate(notifications: HRNotification[]): NotificationGroupedByDate {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    return {
      today: notifications.filter(n => new Date(n.createdAt) >= today),
      yesterday: notifications.filter(n => {
        const date = new Date(n.createdAt);
        return date >= yesterday && date < today;
      }),
      thisWeek: notifications.filter(n => {
        const date = new Date(n.createdAt);
        return date >= weekAgo && date < yesterday;
      }),
      older: notifications.filter(n => new Date(n.createdAt) < weekAgo)
    };
  }

  public getUnreadCount(userId: string): number {
    return Array.from(this.notifications.values())
      .filter(n => n.recipientId === userId && n.status === 'Unread')
      .length;
  }

  // Cleanup expired notifications
  public cleanupExpiredNotifications(): void {
    const now = new Date();
    Array.from(this.notifications.values()).forEach(notification => {
      if (notification.expiresAt && new Date(notification.expiresAt) < now) {
        notification.status = 'Archived';
        notification.archivedAt = now.toISOString();
        this.notifications.set(notification.id, notification);
      }
    });
    this.notifySubscribers();
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance(); 