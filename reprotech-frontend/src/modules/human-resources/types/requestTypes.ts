// HR Request Center Types
export interface HRRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  department: string;
  type: RequestType;
  subject: string;
  description: string;
  startDate?: string;
  endDate?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: RequestStatus;
  approverId?: string;
  approverName?: string;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string;
  response?: string;
  attachments?: RequestAttachment[];
  metadata?: RequestMetadata;
}

export type RequestType = 'Leave' | 'Travel' | 'Device' | 'Training';

export type RequestStatus = 'Draft' | 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Cancelled';

export interface RequestAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  url?: string;
}

export interface RequestMetadata {
  // Leave Request specific
  leaveType?: 'Annual' | 'Sick' | 'Maternity' | 'Paternity' | 'Hajj' | 'Umrah' | 'Emergency' | 'Unpaid';
  totalDays?: number;
  remainingBalance?: number;
  coveringEmployee?: string;
  
  // Travel Request specific
  destination?: string;
  purpose?: string;
  estimatedCost?: number;
  currency?: string;
  accommodation?: string;
  transportation?: string;
  
  // Device Request specific
  deviceType?: 'Laptop' | 'Mobile' | 'Tablet' | 'Desktop' | 'Monitor' | 'Printer' | 'Other';
  specification?: string;
  urgency?: 'Standard' | 'Urgent' | 'Critical';
  currentDevice?: string;
  
  // Training Request specific
  trainingType?: 'Internal' | 'External' | 'Online' | 'Certification';
  provider?: string;
  duration?: string;
  cost?: number;
  expectedOutcome?: string;
}

export interface LeaveRequest extends HRRequest {
  type: 'Leave';
  startDate: string;
  endDate: string;
  metadata: {
    leaveType: 'Annual' | 'Sick' | 'Maternity' | 'Paternity' | 'Hajj' | 'Umrah' | 'Emergency' | 'Unpaid';
    totalDays: number;
    remainingBalance: number;
    coveringEmployee?: string;
  };
}

export interface TravelRequest extends HRRequest {
  type: 'Travel';
  startDate: string;
  endDate: string;
  metadata: {
    destination: string;
    purpose: string;
    estimatedCost: number;
    currency: string;
    accommodation?: string;
    transportation?: string;
  };
}

export interface DeviceRequest extends HRRequest {
  type: 'Device';
  metadata: {
    deviceType: 'Laptop' | 'Mobile' | 'Tablet' | 'Desktop' | 'Monitor' | 'Printer' | 'Other';
    specification: string;
    urgency: 'Standard' | 'Urgent' | 'Critical';
    currentDevice?: string;
  };
}

export interface TrainingRequest extends HRRequest {
  type: 'Training';
  metadata: {
    trainingType: 'Internal' | 'External' | 'Online' | 'Certification';
    provider: string;
    duration: string;
    cost: number;
    expectedOutcome: string;
  };
}

// Request Dashboard Analytics
export interface RequestAnalytics {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  requestsByType: {
    leave: number;
    travel: number;
    device: number;
    training: number;
  };
  averageProcessingTime: number;
  recentActivity: RequestActivity[];
}

export interface RequestActivity {
  id: string;
  requestId: string;
  type: 'Created' | 'Submitted' | 'Approved' | 'Rejected' | 'Updated' | 'Cancelled';
  description: string;
  timestamp: string;
  actor: string;
}

// Filter and Search
export interface RequestFilter {
  types?: RequestType[];
  statuses?: RequestStatus[];
  dateRange?: {
    start: string;
    end: string;
  };
  employee?: string;
  department?: string;
  priority?: ('Low' | 'Medium' | 'High' | 'Urgent')[];
}

export interface RequestFormData {
  type: RequestType;
  subject: string;
  description: string;
  startDate?: string;
  endDate?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  metadata?: Partial<RequestMetadata>;
  attachments?: File[];
}

// API Response Types
export interface RequestResponse {
  success: boolean;
  message: string;
  data?: HRRequest;
  error?: string;
}

export interface RequestListResponse {
  success: boolean;
  data: HRRequest[];
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface RequestReviewPayload {
  requestId: string;
  status: 'Approved' | 'Rejected';
  response: string;
  approverId: string;
}

// Department-specific configurations
export interface DepartmentConfig {
  id: string;
  name: string;
  allowedRequestTypes: RequestType[];
  approvers: {
    primary: string;
    secondary?: string;
  };
  autoApprovalLimits?: {
    leave: number; // days
    travel: number; // amount
    device: number; // amount
    training: number; // amount
  };
}

// Notification Types
export interface RequestNotification {
  id: string;
  type: 'New Request' | 'Status Change' | 'Reminder' | 'Approval Required';
  title: string;
  message: string;
  requestId: string;
  recipientId: string;
  read: boolean;
  createdAt: string;
}

// Integration Types
export interface LeaveBalance {
  employeeId: string;
  leaveType: string;
  totalEntitlement: number;
  used: number;
  remaining: number;
  carryOver: number;
  year: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  type: 'leave' | 'travel' | 'training';
  employeeId: string;
  requestId: string;
  approved: boolean;
}

// Constants
export const REQUEST_TYPES: { value: RequestType; label: string; icon: string }[] = [
  { value: 'Leave', label: 'Leave Request', icon: '📅' },
  { value: 'Travel', label: 'Business Travel', icon: '✈️' },
  { value: 'Device', label: 'Device Request', icon: '💻' },
  { value: 'Training', label: 'Training Request', icon: '📚' }
];

export const REQUEST_STATUSES: { value: RequestStatus; label: string; color: string }[] = [
  { value: 'Draft', label: 'Draft', color: 'gray' },
  { value: 'Pending', label: 'Pending', color: 'yellow' },
  { value: 'Under Review', label: 'Under Review', color: 'blue' },
  { value: 'Approved', label: 'Approved', color: 'green' },
  { value: 'Rejected', label: 'Rejected', color: 'red' },
  { value: 'Cancelled', label: 'Cancelled', color: 'gray' }
];

export const PRIORITY_LEVELS = [
  { value: 'Low', label: 'Low Priority', color: 'green' },
  { value: 'Medium', label: 'Medium Priority', color: 'yellow' },
  { value: 'High', label: 'High Priority', color: 'orange' },
  { value: 'Urgent', label: 'Urgent', color: 'red' }
] as const;

export const LEAVE_TYPES = [
  { value: 'Annual', label: 'Annual Leave', allowance: 30 },
  { value: 'Sick', label: 'Sick Leave', allowance: 10 },
  { value: 'Maternity', label: 'Maternity Leave', allowance: 90 },
  { value: 'Paternity', label: 'Paternity Leave', allowance: 3 },
  { value: 'Hajj', label: 'Hajj Leave', allowance: 21 },
  { value: 'Umrah', label: 'Umrah Leave', allowance: 7 },
  { value: 'Emergency', label: 'Emergency Leave', allowance: 5 },
  { value: 'Unpaid', label: 'Unpaid Leave', allowance: 0 }
] as const;

export const DEVICE_TYPES = [
  'Laptop', 'Mobile', 'Tablet', 'Desktop', 'Monitor', 'Printer', 'Other'
] as const;

export const TRAINING_TYPES = [
  'Internal', 'External', 'Online', 'Certification'
] as const; 