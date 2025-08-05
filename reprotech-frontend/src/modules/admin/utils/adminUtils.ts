// Admin Module - Comprehensive Utility Functions
import { UserRole, Permission, SystemSettings, AuditLogEntry, UserActivity } from '@/auth/types';

export interface UserValidationRule {
  field: string;
  rule: 'REQUIRED' | 'EMAIL' | 'MIN_LENGTH' | 'PATTERN' | 'UNIQUE';
  value?: any;
  message: string;
}

export interface RoleMatrix {
  [moduleName: string]: {
    [permission: string]: UserRole[];
  };
}

export interface SystemMetrics {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  pendingUsers: number;
  systemLoad: number;
  memoryUsage: number;
  diskUsage: number;
  networkActivity: number;
  errorRate: number;
  responseTime: number;
}

export interface SecuritySettings {
  passwordPolicy: PasswordPolicy;
  sessionSettings: SessionSettings;
  accessControl: AccessControlSettings;
  auditSettings: AuditSettings;
  encryptionSettings: EncryptionSettings;
}

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  prohibitCommonPasswords: boolean;
  passwordHistory: number;
  maxAge: number; // days
  lockoutThreshold: number;
  lockoutDuration: number; // minutes
}

export interface SessionSettings {
  maxDuration: number; // minutes
  idleTimeout: number; // minutes
  maxConcurrentSessions: number;
  requireReauth: boolean;
  logoutOnClose: boolean;
}

export interface AccessControlSettings {
  enforceRBAC: boolean;
  requireMFA: boolean;
  allowGuestAccess: boolean;
  ipWhitelisting: boolean;
  deviceRegistration: boolean;
  locationTracking: boolean;
}

export interface AuditSettings {
  enableAuditLogging: boolean;
  logLevel: 'MINIMAL' | 'STANDARD' | 'VERBOSE' | 'DETAILED';
  retentionPeriod: number; // days
  realTimeMonitoring: boolean;
  alertThresholds: AlertThreshold[];
}

export interface AlertThreshold {
  metric: string;
  operator: 'GT' | 'LT' | 'EQ' | 'GTE' | 'LTE';
  value: number;
  action: 'LOG' | 'EMAIL' | 'SMS' | 'BLOCK';
  recipients: string[];
}

export interface EncryptionSettings {
  algorithm: string;
  keyLength: number;
  rotationPeriod: number; // days
  encryptInTransit: boolean;
  encryptAtRest: boolean;
  hashAlgorithm: string;
}

// User Management Utilities
export class UserManagementUtils {
  /**
   * Validates user data according to defined rules
   */
  static validateUser(userData: any, rules: UserValidationRule[]): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = userData[rule.field];

      switch (rule.rule) {
        case 'REQUIRED':
          if (!value || (typeof value === 'string' && value.trim() === '')) {
            errors.push(rule.message);
          }
          break;

        case 'EMAIL':
          if (value && !this.isValidEmail(value)) {
            errors.push(rule.message);
          }
          break;

        case 'MIN_LENGTH':
          if (value && value.length < rule.value) {
            errors.push(rule.message);
          }
          break;

        case 'PATTERN':
          if (value && !new RegExp(rule.value).test(value)) {
            errors.push(rule.message);
          }
          break;

        case 'UNIQUE':
          // This would typically check against database
          // For now, we'll assume it's handled elsewhere
          break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validates email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Generates a secure random password
   */
  static generateSecurePassword(length: number = 12, policy?: PasswordPolicy): string {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let chars = lowercase;
    let password = '';

    // Add required character types based on policy
    if (policy?.requireUppercase !== false) {
      chars += uppercase;
      password += uppercase[Math.floor(Math.random() * uppercase.length)];
    }

    if (policy?.requireNumbers !== false) {
      chars += numbers;
      password += numbers[Math.floor(Math.random() * numbers.length)];
    }

    if (policy?.requireSpecialChars !== false) {
      chars += specialChars;
      password += specialChars[Math.floor(Math.random() * specialChars.length)];
    }

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
      password += chars[Math.floor(Math.random() * chars.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Validates password against policy
   */
  static validatePassword(password: string, policy: PasswordPolicy): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < policy.minLength) {
      errors.push(`Password must be at least ${policy.minLength} characters long`);
    }

    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (policy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (policy.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (policy.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    if (policy.prohibitCommonPasswords && this.isCommonPassword(password)) {
      errors.push('Password is too common, please choose a different one');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Checks if password is in common password list
   */
  static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey',
      '1234567890', 'dragon', 'master', 'hello', 'login'
    ];
    return commonPasswords.includes(password.toLowerCase());
  }

  /**
   * Formats user display name
   */
  static formatUserDisplayName(user: { firstName?: string; lastName?: string; username?: string; email?: string }): string {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    if (user.username) {
      return user.username;
    }
    if (user.email) {
      return user.email.split('@')[0];
    }
    return 'Unknown User';
  }

  /**
   * Gets user initials for avatar
   */
  static getUserInitials(user: { firstName?: string; lastName?: string; username?: string; email?: string }): string {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.firstName) {
      return user.firstName.substring(0, 2).toUpperCase();
    }
    if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return 'UN';
  }
}

// Role-Based Access Control Utilities
export class RBACUtils {
  /**
   * Checks if user has specific permission
   */
  static hasPermission(userRole: UserRole, permission: Permission, resourceId?: string): boolean {
    // This would typically check against a permission matrix
    // For now, simplified implementation
    const rolePermissions: { [key in UserRole]: Permission[] } = {
      SUPER_ADMIN: ['READ', 'WRITE', 'DELETE', 'ADMIN', 'SYSTEM_CONFIG', 'USER_MANAGEMENT'],
      ADMIN: ['READ', 'WRITE', 'DELETE', 'ADMIN'],
      MANAGER: ['READ', 'WRITE', 'DELETE'],
      VET: ['READ', 'WRITE'],
      TECHNICIAN: ['READ', 'WRITE'],
      READONLY: ['READ'],
      CUSTOMER: ['READ'],
    };

    return rolePermissions[userRole]?.includes(permission) || false;
  }

  /**
   * Gets all permissions for a role
   */
  static getRolePermissions(role: UserRole): Permission[] {
    const rolePermissions: { [key in UserRole]: Permission[] } = {
      SUPER_ADMIN: ['READ', 'WRITE', 'DELETE', 'ADMIN', 'SYSTEM_CONFIG', 'USER_MANAGEMENT'],
      ADMIN: ['READ', 'WRITE', 'DELETE', 'ADMIN'],
      MANAGER: ['READ', 'WRITE', 'DELETE'],
      VET: ['READ', 'WRITE'],
      TECHNICIAN: ['READ', 'WRITE'],
      READONLY: ['READ'],
      CUSTOMER: ['READ'],
    };

    return rolePermissions[role] || [];
  }

  /**
   * Checks if role can access module
   */
  static canAccessModule(userRole: UserRole, moduleName: string): boolean {
    const moduleAccess: { [key: string]: UserRole[] } = {
      'admin': ['SUPER_ADMIN', 'ADMIN'],
      'animal-management': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'TECHNICIAN'],
      'reproduction': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET'],
      'genetics': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET'],
      'laboratory': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'TECHNICIAN'],
      'finance': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
      'reports': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET'],
      'settings': ['SUPER_ADMIN', 'ADMIN'],
    };

    return moduleAccess[moduleName]?.includes(userRole) || false;
  }

  /**
   * Gets accessible modules for user role
   */
  static getAccessibleModules(userRole: UserRole): string[] {
    const allModules = [
      'admin', 'animal-management', 'reproduction', 'genetics',
      'laboratory', 'finance', 'reports', 'settings'
    ];

    return allModules.filter(module => this.canAccessModule(userRole, module));
  }

  /**
   * Creates role hierarchy matrix
   */
  static createRoleMatrix(): RoleMatrix {
    return {
      'admin': {
        'READ': ['SUPER_ADMIN', 'ADMIN'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN'],
        'DELETE': ['SUPER_ADMIN'],
        'USER_MANAGEMENT': ['SUPER_ADMIN'],
      },
      'animal-management': {
        'READ': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'TECHNICIAN', 'READONLY'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'TECHNICIAN'],
        'DELETE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
      },
      'reproduction': {
        'READ': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'READONLY'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET'],
        'DELETE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
      },
      'genetics': {
        'READ': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'READONLY'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET'],
        'DELETE': ['SUPER_ADMIN', 'ADMIN'],
      },
      'laboratory': {
        'READ': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'TECHNICIAN', 'READONLY'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET', 'TECHNICIAN'],
        'DELETE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
      },
      'finance': {
        'READ': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
        'DELETE': ['SUPER_ADMIN', 'ADMIN'],
      },
      'reports': {
        'READ': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VET'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
        'DELETE': ['SUPER_ADMIN', 'ADMIN'],
      },
      'settings': {
        'READ': ['SUPER_ADMIN', 'ADMIN'],
        'WRITE': ['SUPER_ADMIN', 'ADMIN'],
        'DELETE': ['SUPER_ADMIN'],
      },
    };
  }
}

// System Administration Utilities
export class SystemAdminUtils {
  /**
   * Formats system metrics for display
   */
  static formatSystemMetrics(metrics: SystemMetrics): { [key: string]: string } {
    return {
      'Total Users': metrics.totalUsers.toLocaleString(),
      'Active Users': metrics.activeUsers.toLocaleString(),
      'Inactive Users': metrics.inactiveUsers.toLocaleString(),
      'Pending Users': metrics.pendingUsers.toLocaleString(),
      'System Load': `${metrics.systemLoad.toFixed(1)}%`,
      'Memory Usage': `${metrics.memoryUsage.toFixed(1)}%`,
      'Disk Usage': `${metrics.diskUsage.toFixed(1)}%`,
      'Network Activity': `${this.formatBytes(metrics.networkActivity)}/s`,
      'Error Rate': `${metrics.errorRate.toFixed(2)}%`,
      'Response Time': `${metrics.responseTime.toFixed(0)}ms`,
    };
  }

  /**
   * Formats bytes to human readable format
   */
  static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Gets system health status
   */
  static getSystemHealthStatus(metrics: SystemMetrics): 'HEALTHY' | 'WARNING' | 'CRITICAL' {
    const criticalThresholds = {
      systemLoad: 90,
      memoryUsage: 90,
      diskUsage: 85,
      errorRate: 5,
      responseTime: 5000,
    };

    const warningThresholds = {
      systemLoad: 70,
      memoryUsage: 70,
      diskUsage: 70,
      errorRate: 2,
      responseTime: 2000,
    };

    // Check for critical conditions
    if (
      metrics.systemLoad > criticalThresholds.systemLoad ||
      metrics.memoryUsage > criticalThresholds.memoryUsage ||
      metrics.diskUsage > criticalThresholds.diskUsage ||
      metrics.errorRate > criticalThresholds.errorRate ||
      metrics.responseTime > criticalThresholds.responseTime
    ) {
      return 'CRITICAL';
    }

    // Check for warning conditions
    if (
      metrics.systemLoad > warningThresholds.systemLoad ||
      metrics.memoryUsage > warningThresholds.memoryUsage ||
      metrics.diskUsage > warningThresholds.diskUsage ||
      metrics.errorRate > warningThresholds.errorRate ||
      metrics.responseTime > warningThresholds.responseTime
    ) {
      return 'WARNING';
    }

    return 'HEALTHY';
  }

  /**
   * Generates system recommendations
   */
  static generateSystemRecommendations(metrics: SystemMetrics): string[] {
    const recommendations: string[] = [];

    if (metrics.systemLoad > 80) {
      recommendations.push('High system load detected. Consider scaling resources or optimizing processes.');
    }

    if (metrics.memoryUsage > 80) {
      recommendations.push('High memory usage detected. Consider increasing RAM or optimizing memory usage.');
    }

    if (metrics.diskUsage > 80) {
      recommendations.push('High disk usage detected. Consider cleaning up old files or adding storage.');
    }

    if (metrics.errorRate > 2) {
      recommendations.push('High error rate detected. Review application logs and fix underlying issues.');
    }

    if (metrics.responseTime > 2000) {
      recommendations.push('Slow response times detected. Optimize database queries and application performance.');
    }

    if (metrics.activeUsers / metrics.totalUsers < 0.5) {
      recommendations.push('Low user engagement. Consider user re-engagement strategies.');
    }

    if (recommendations.length === 0) {
      recommendations.push('System is operating within normal parameters.');
    }

    return recommendations;
  }

  /**
   * Validates system settings
   */
  static validateSystemSettings(settings: SystemSettings): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate password policy
    if (settings.passwordPolicy.minLength < 8) {
      errors.push('Minimum password length should be at least 8 characters');
    }

    if (settings.passwordPolicy.maxAge < 30) {
      errors.push('Password maximum age should be at least 30 days');
    }

    // Validate session settings
    if (settings.sessionSettings.maxDuration < 15) {
      errors.push('Session maximum duration should be at least 15 minutes');
    }

    if (settings.sessionSettings.idleTimeout < 5) {
      errors.push('Session idle timeout should be at least 5 minutes');
    }

    // Validate audit settings
    if (settings.auditSettings.retentionPeriod < 30) {
      errors.push('Audit log retention period should be at least 30 days');
    }

    // Validate encryption settings
    if (settings.encryptionSettings.keyLength < 256) {
      errors.push('Encryption key length should be at least 256 bits');
    }

    if (settings.encryptionSettings.rotationPeriod < 90) {
      errors.push('Key rotation period should be at least 90 days');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Audit Logging Utilities
export class AuditUtils {
  /**
   * Creates audit log entry
   */
  static createAuditEntry(
    userId: string,
    action: string,
    resourceType: string,
    resourceId: string,
    details?: any
  ): Omit<AuditLogEntry, 'id' | 'timestamp'> {
    return {
      userId,
      action,
      resourceType,
      resourceId,
      details: details || {},
      ipAddress: this.getClientIpAddress(),
      userAgent: this.getUserAgent(),
      sessionId: this.getSessionId(),
    };
  }

  /**
   * Formats audit log for display
   */
  static formatAuditEntry(entry: AuditLogEntry): string {
    const timestamp = new Date(entry.timestamp).toLocaleString();
    return `[${timestamp}] User ${entry.userId} performed ${entry.action} on ${entry.resourceType} ${entry.resourceId}`;
  }

  /**
   * Filters audit logs by criteria
   */
  static filterAuditLogs(
    logs: AuditLogEntry[],
    criteria: {
      userId?: string;
      action?: string;
      resourceType?: string;
      dateRange?: { start: Date; end: Date };
    }
  ): AuditLogEntry[] {
    return logs.filter(log => {
      if (criteria.userId && log.userId !== criteria.userId) return false;
      if (criteria.action && log.action !== criteria.action) return false;
      if (criteria.resourceType && log.resourceType !== criteria.resourceType) return false;
      
      if (criteria.dateRange) {
        const logDate = new Date(log.timestamp);
        if (logDate < criteria.dateRange.start || logDate > criteria.dateRange.end) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Analyzes user activity patterns
   */
  static analyzeUserActivity(logs: AuditLogEntry[], userId: string): UserActivity {
    const userLogs = logs.filter(log => log.userId === userId);
    
    const activity: UserActivity = {
      totalActions: userLogs.length,
      uniqueDays: new Set(userLogs.map(log => new Date(log.timestamp).toDateString())).size,
      mostActiveHour: this.getMostActiveHour(userLogs),
      actionBreakdown: this.getActionBreakdown(userLogs),
      recentActivity: userLogs.slice(-10),
      riskScore: this.calculateRiskScore(userLogs),
    };

    return activity;
  }

  /**
   * Detects suspicious activity patterns
   */
  static detectSuspiciousActivity(logs: AuditLogEntry[]): { userId: string; suspiciousActions: string[] }[] {
    const userGroups = this.groupLogsByUser(logs);
    const suspicious: { userId: string; suspiciousActions: string[] }[] = [];

    for (const [userId, userLogs] of userGroups.entries()) {
      const suspiciousActions: string[] = [];

      // Check for rapid consecutive actions
      if (this.hasRapidActions(userLogs)) {
        suspiciousActions.push('Rapid consecutive actions detected');
      }

      // Check for unusual time patterns
      if (this.hasUnusualTimePattern(userLogs)) {
        suspiciousActions.push('Activity outside normal hours');
      }

      // Check for privilege escalation attempts
      if (this.hasPrivilegeEscalation(userLogs)) {
        suspiciousActions.push('Potential privilege escalation');
      }

      // Check for multiple failed attempts
      if (this.hasMultipleFailures(userLogs)) {
        suspiciousActions.push('Multiple failed attempts');
      }

      if (suspiciousActions.length > 0) {
        suspicious.push({ userId, suspiciousActions });
      }
    }

    return suspicious;
  }

  // Private helper methods
  private static getClientIpAddress(): string {
    // In a real implementation, this would get the actual client IP
    return '127.0.0.1';
  }

  private static getUserAgent(): string {
    return typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
  }

  private static getSessionId(): string {
    // In a real implementation, this would get the actual session ID
    return 'session-' + Math.random().toString(36).substr(2, 9);
  }

  private static getMostActiveHour(logs: AuditLogEntry[]): number {
    const hourCounts: { [hour: number]: number } = {};
    
    logs.forEach(log => {
      const hour = new Date(log.timestamp).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    return Object.entries(hourCounts).reduce(
      (max, [hour, count]) => count > hourCounts[max] ? parseInt(hour) : max,
      0
    );
  }

  private static getActionBreakdown(logs: AuditLogEntry[]): { [action: string]: number } {
    const breakdown: { [action: string]: number } = {};
    
    logs.forEach(log => {
      breakdown[log.action] = (breakdown[log.action] || 0) + 1;
    });

    return breakdown;
  }

  private static calculateRiskScore(logs: AuditLogEntry[]): number {
    let score = 0;
    
    // Factor in recent activity volume
    const recentLogs = logs.filter(log => 
      new Date(log.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );
    
    if (recentLogs.length > 100) score += 20;
    else if (recentLogs.length > 50) score += 10;
    
    // Factor in failed actions
    const failedActions = logs.filter(log => log.details?.success === false);
    score += Math.min(failedActions.length * 5, 30);
    
    // Factor in administrative actions
    const adminActions = logs.filter(log => 
      log.action.includes('DELETE') || log.action.includes('ADMIN')
    );
    score += Math.min(adminActions.length * 3, 20);

    return Math.min(score, 100);
  }

  private static groupLogsByUser(logs: AuditLogEntry[]): Map<string, AuditLogEntry[]> {
    const groups = new Map<string, AuditLogEntry[]>();
    
    logs.forEach(log => {
      if (!groups.has(log.userId)) {
        groups.set(log.userId, []);
      }
      groups.get(log.userId)!.push(log);
    });

    return groups;
  }

  private static hasRapidActions(logs: AuditLogEntry[]): boolean {
    const sortedLogs = logs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    for (let i = 1; i < sortedLogs.length; i++) {
      const timeDiff = new Date(sortedLogs[i].timestamp).getTime() - new Date(sortedLogs[i-1].timestamp).getTime();
      if (timeDiff < 1000) { // Less than 1 second between actions
        return true;
      }
    }
    
    return false;
  }

  private static hasUnusualTimePattern(logs: AuditLogEntry[]): boolean {
    const nightHours = logs.filter(log => {
      const hour = new Date(log.timestamp).getHours();
      return hour < 6 || hour > 22;
    });
    
    return nightHours.length > logs.length * 0.3; // More than 30% during night hours
  }

  private static hasPrivilegeEscalation(logs: AuditLogEntry[]): boolean {
    const privilegedActions = logs.filter(log => 
      log.action.includes('ADMIN') || 
      log.action.includes('DELETE') || 
      log.action.includes('MODIFY_PERMISSIONS')
    );
    
    return privilegedActions.length > 0;
  }

  private static hasMultipleFailures(logs: AuditLogEntry[]): boolean {
    const failedLogs = logs.filter(log => log.details?.success === false);
    return failedLogs.length > 5;
  }
}

// Utility function exports
export const adminUtils = {
  UserManagementUtils,
  RBACUtils,
  SystemAdminUtils,
  AuditUtils,
};

// Common validation patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-\(\)]+$/,
  USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
} as const;

// Common error messages
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PHONE: 'Please enter a valid phone number',
  INVALID_USERNAME: 'Username must be 3-20 characters and contain only letters, numbers, and underscores',
  WEAK_PASSWORD: 'Password must contain at least one uppercase letter, lowercase letter, number, and special character',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters long',
  PASSWORD_TOO_COMMON: 'This password is too common, please choose a different one',
  UNAUTHORIZED: 'You do not have permission to perform this action',
  SESSION_EXPIRED: 'Your session has expired, please log in again',
  ACCOUNT_LOCKED: 'Your account has been temporarily locked due to multiple failed attempts',
} as const; 