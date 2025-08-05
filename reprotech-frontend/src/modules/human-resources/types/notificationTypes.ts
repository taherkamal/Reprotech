// HR Notification & Workflow Alert Engine Types
// Comprehensive notification system for all HR activities

export type NotificationType = 
  | 'Leave' 
  | 'Claim' 
  | 'Contract' 
  | 'System' 
  | 'Payroll' 
  | 'Document' 
  | 'Compliance' 
  | 'Onboarding' 
  | 'Performance' 
  | 'Training';

export type NotificationPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type NotificationStatus = 'Unread' | 'Read' | 'Archived' | 'Deleted';

export type RecipientRole = 'Employee' | 'Manager' | 'HR' | 'Admin' | 'Finance' | 'CEO';

export interface HRNotification {
  id: string;
  title: string;
  message: string;
  recipientId: string;
  recipientRole: RecipientRole;
  senderId?: string;
  senderName?: string;
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  createdAt: string;
  readAt?: string;
  archivedAt?: string;
  expiresAt?: string;
  // Action-related fields
  actionRequired: boolean;
  actionUrl?: string;
  actionLabel?: string;
  // Metadata
  relatedEntityId?: string; // Leave request ID, claim ID, etc.
  relatedEntityType?: string; // 'leave_request', 'expense_claim', etc.
  tags?: string[];
  // Rich content
  icon?: string;
  color?: string;
  attachments?: NotificationAttachment[];
}

export interface NotificationAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
}

export interface NotificationGroup {
  type: NotificationType;
  count: number;
  unreadCount: number;
  latestNotification?: HRNotification;
  notifications: HRNotification[];
}

export interface NotificationFilter {
  types?: NotificationType[];
  statuses?: NotificationStatus[];
  priorities?: NotificationPriority[];
  dateRange?: {
    startDate: string;
    endDate: string;
  };
  searchTerm?: string;
  actionRequired?: boolean;
}

export interface NotificationPreferences {
  id: string;
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  inAppNotifications: boolean;
  // Type-specific preferences
  typePreferences: {
    [key in NotificationType]: {
      enabled: boolean;
      channels: NotificationChannel[];
      immediateAlert: boolean;
      digestFrequency: 'Real-time' | 'Hourly' | 'Daily' | 'Weekly';
    };
  };
  // Quiet hours
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string;
    timezone: string;
  };
  // Language preferences
  language: 'en' | 'ar';
  notificationSound: boolean;
  autoMarkAsRead: boolean;
  updatedAt: string;
}

export type NotificationChannel = 'email' | 'push' | 'sms' | 'in_app' | 'whatsapp';

export interface NotificationTemplate {
  id: string;
  type: NotificationType;
  event: string; // 'leave_submitted', 'claim_approved', etc.
  title: {
    en: string;
    ar: string;
  };
  message: {
    en: string;
    ar: string;
  };
  priority: NotificationPriority;
  actionRequired: boolean;
  actionLabel?: {
    en: string;
    ar: string;
  };
  icon: string;
  color: string;
  expirationHours?: number;
  isActive: boolean;
  variables: string[]; // Template variables like {{employeeName}}, {{amount}}
}

export interface NotificationRule {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  trigger: {
    event: string; // System event that triggers notification
    conditions?: RuleCondition[];
  };
  recipients: {
    roles: RecipientRole[];
    specificUsers?: string[];
    excludeUsers?: string[];
  };
  template: string; // Template ID
  schedule?: {
    immediate: boolean;
    delay?: number; // minutes
    recurring?: {
      frequency: 'Daily' | 'Weekly' | 'Monthly';
      daysOfWeek?: number[];
      dayOfMonth?: number;
      time: string;
    };
  };
  escalation?: {
    enabled: boolean;
    escalateAfterHours: number;
    escalateToRoles: RecipientRole[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface RuleCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in_range';
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

export interface NotificationStats {
  totalNotifications: number;
  unreadCount: number;
  byType: {
    [key in NotificationType]: number;
  };
  byPriority: {
    [key in NotificationPriority]: number;
  };
  todayCount: number;
  weekCount: number;
  actionRequiredCount: number;
  overdue: number;
}

export interface NotificationEvent {
  id: string;
  eventType: string;
  entityId: string;
  entityType: string;
  userId: string;
  timestamp: string;
  data: Record<string, any>;
  processed: boolean;
  notificationIds: string[];
}

// Smart Notification Triggers
export interface SmartTrigger {
  id: string;
  name: string;
  description: string;
  moduleSource: string; // 'leave', 'payroll', 'claims', etc.
  eventType: string;
  isActive: boolean;
  conditions: TriggerCondition[];
  actions: TriggerAction[];
  createdAt: string;
  updatedAt: string;
}

export interface TriggerCondition {
  field: string;
  operator: string;
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

export interface TriggerAction {
  type: 'notification' | 'email' | 'escalation' | 'workflow';
  templateId: string;
  recipients: string[];
  delay?: number; // minutes
  escalateAfter?: number; // hours
}

// Real-time Integration Types
export interface WebSocketMessage {
  type: 'notification' | 'update' | 'delete' | 'batch';
  data: HRNotification | HRNotification[] | NotificationUpdate;
  timestamp: string;
  userId: string;
}

export interface NotificationUpdate {
  notificationId: string;
  field: keyof HRNotification;
  oldValue: any;
  newValue: any;
  updatedAt: string;
}

// API Response Types
export interface NotificationResponse {
  notifications: HRNotification[];
  total: number;
  unreadCount: number;
  groups?: NotificationGroup[];
  hasMore: boolean;
  nextCursor?: string;
}

export interface CreateNotificationRequest {
  title: string;
  message: string;
  recipientId: string;
  type: NotificationType;
  priority?: NotificationPriority;
  actionRequired?: boolean;
  actionUrl?: string;
  actionLabel?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  expiresAt?: string;
  tags?: string[];
}

export interface BulkNotificationRequest {
  notifications: CreateNotificationRequest[];
  sendImmediately?: boolean;
  scheduleAt?: string;
}

export interface NotificationMetrics {
  deliveryRate: number;
  readRate: number;
  actionRate: number; // Percentage of notifications that led to action
  averageReadTime: number; // Hours to read
  engagementScore: number;
  byChannel: {
    [key in NotificationChannel]: {
      sent: number;
      delivered: number;
      read: number;
      clicked: number;
    };
  };
  trends: {
    daily: Array<{
      date: string;
      sent: number;
      read: number;
      actions: number;
    }>;
  };
}

// Notification Context for UI
export interface NotificationContextType {
  notifications: HRNotification[];
  unreadCount: number;
  loading: boolean;
  error?: string;
  // Actions
  fetchNotifications: (filter?: NotificationFilter) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  archiveNotification: (notificationId: string) => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  createNotification: (notification: CreateNotificationRequest) => Promise<void>;
  updatePreferences: (preferences: Partial<NotificationPreferences>) => Promise<void>;
  // Real-time
  subscribeToUpdates: () => void;
  unsubscribeFromUpdates: () => void;
}

// Export utility types
export type NotificationGroupedByType = {
  [key in NotificationType]?: HRNotification[];
};

export type NotificationGroupedByDate = {
  today: HRNotification[];
  yesterday: HRNotification[];
  thisWeek: HRNotification[];
  older: HRNotification[];
}; 