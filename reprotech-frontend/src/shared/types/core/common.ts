// Common Utility Types - Shared Across All Modules
// Common interfaces and types used throughout the application

// Address and location types
export interface Address {
  id?: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  type?: 'Home' | 'Work' | 'Billing' | 'Shipping' | 'Farm' | 'Laboratory' | 'Office';
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  isPrimary?: boolean;
  isActive?: boolean;
}

// Contact information
export interface ContactInfo {
  email: string;
  phone: string;
  mobile?: string;
  fax?: string;
  website?: string;
  socialMedia?: {
    platform: string;
    handle: string;
  }[];
}

// Date and time utilities
export interface DateRange {
  startDate: string;
  endDate: string;
  isActive?: boolean;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  dayOfWeek?: string;
  isAvailable?: boolean;
}

// File and document management
export interface FileUpload {
  id: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  filePath: string;
  uploadDate: string;
  uploadedBy: string;
  category?: string;
  description?: string;
  isActive: boolean;
}

export interface DocumentReference {
  id: string;
  name: string;
  type: 'PDF' | 'Word' | 'Excel' | 'Image' | 'Video' | 'Other';
  url: string;
  size: number;
  uploadDate: string;
  category: string;
}

// Audit and tracking
export interface AuditTrail {
  id: string;
  entityType: string;
  entityId: string;
  action: 'Create' | 'Update' | 'Delete' | 'View' | 'Export' | 'Import';
  userId: string;
  userName: string;
  timestamp: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  ipAddress?: string;
  userAgent?: string;
  notes?: string;
}

export interface SystemMetadata {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
  version?: string;
  isActive?: boolean;
  notes?: string;
}

// Status and state management
export interface StatusInfo {
  status: string;
  statusDate: string;
  statusBy: string;
  notes?: string;
  isActive: boolean;
}

export interface WorkflowState {
  currentState: string;
  nextPossibleStates: string[];
  stateHistory: {
    state: string;
    timestamp: string;
    changedBy: string;
    notes?: string;
  }[];
}

// Validation and error handling
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  severity: 'Error' | 'Warning' | 'Info';
}

export interface ValidationWarning {
  field: string;
  message: string;
  code: string;
  canIgnore: boolean;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  requestId?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

// Search and filtering
export interface SearchFilters {
  query?: string;
  category?: string;
  status?: string;
  dateRange?: DateRange;
  tags?: string[];
  customFilters?: {
    field: string;
    operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan' | 'between';
    value: any;
  }[];
}

export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

// Configuration and settings
export interface ConfigurationItem {
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description?: string;
  category?: string;
  isRequired?: boolean;
  isActive?: boolean;
}

// Notification and alert types
export interface NotificationItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
  actionText?: string;
  expiryDate?: string;
}

export interface AlertItem {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  title: string;
  description: string;
  timestamp: string;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  actionRequired: boolean;
}

// Permission and access control
export interface PermissionLevel {
  level: 'None' | 'Read' | 'Write' | 'Admin' | 'Owner';
  description: string;
  allowedActions: string[];
}

export interface AccessControl {
  userId: string;
  resourceType: string;
  resourceId: string;
  permissions: PermissionLevel;
  grantedBy: string;
  grantedAt: string;
  expiryDate?: string;
  isActive: boolean;
}

// Analytics and metrics
export interface MetricValue {
  name: string;
  value: number;
  unit: string;
  timestamp: string;
  category?: string;
}

export interface KPIMetric {
  id: string;
  name: string;
  description: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  changePercentage: number;
  lastUpdated: string;
}

// Geographic and location
export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: string;
}

export interface GeographicRegion {
  id: string;
  name: string;
  type: 'Country' | 'State' | 'Province' | 'City' | 'Region' | 'Zone';
  parentId?: string;
  coordinates?: Coordinates;
  boundaries?: Coordinates[];
  isActive: boolean;
}

// Currency and monetary
export interface MonetaryAmount {
  amount: number;
  currency: string;
  formattedAmount?: string;
  exchangeRate?: number;
  baseCurrency?: string;
}

export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
  isActive: boolean;
}

// Common enums and constants
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'Active' | 'Inactive' | 'Pending' | 'Suspended' | 'Archived';
export type Gender = 'Male' | 'Female' | 'Unknown';
export type YesNo = 'Yes' | 'No';
export type Currency = 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED' | 'KWD' | 'QAR' | 'BHD' | 'OMR';

// Common constants
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES: Status[] = ['Active', 'Inactive', 'Pending', 'Suspended', 'Archived'];
export const GENDERS: Gender[] = ['Male', 'Female', 'Unknown'];
export const YES_NO_OPTIONS: YesNo[] = ['Yes', 'No'];
export const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'KWD', 'QAR', 'BHD', 'OMR'];

// Common utility functions
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export const formatDate = (date: string | Date, format: 'short' | 'medium' | 'long' = 'medium'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const options: Record<string, Intl.DateTimeFormatOptions> = {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    medium: { year: 'numeric', month: 'short', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }
  };
  
  return dateObj.toLocaleDateString('en-US', options[format]);
};

export const formatPhoneNumber = (phone: string, countryCode: string = 'US'): string => {
  // Basic phone number formatting - can be enhanced based on country
  const cleaned = phone.replace(/\D/g, '');
  
  if (countryCode === 'US' && cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  return phone; // Return original if no formatting rule matches
};

export const generateId = (prefix: string = 'ID'): string => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substr(2, 5);
  return `${prefix}-${timestamp}-${randomStr}`.toUpperCase();
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

export const calculateAge = (birthDate: string): number => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}; 
