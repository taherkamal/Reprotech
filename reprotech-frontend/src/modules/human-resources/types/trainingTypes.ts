// Training & Certification Tracker Types

export interface TrainingSession {
  id: string;
  topic: string;
  trainer: string;
  trainerId: string;
  mode: "Online" | "In-Person";
  location?: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: string[]; // employee IDs
  materials?: string;
  description?: string;
  department?: string;
  maxAttendees?: number;
  status: "Scheduled" | "Completed" | "Cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface Certification {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  issueDate: string;
  expiryDate?: string;
  authority: string;
  status: "Valid" | "Expired" | "Pending" | "Revoked";
  certificateNumber?: string;
  credentialUrl?: string;
  attachments?: string[];
  reminderSent?: boolean;
  category: CertificationCategory;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingLog {
  id: string;
  employeeId: string;
  employeeName: string;
  sessionId: string;
  sessionTopic: string;
  completionStatus: "Completed" | "Pending" | "Failed" | "Absent";
  attendanceDate: string;
  feedback?: string;
  score?: number;
  certificate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trainer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specializations: string[];
  experience: number; // years
  rating: number; // 1-5
  totalSessions: number;
  department?: string;
  isExternal: boolean;
  bio?: string;
  credentials?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TrainingMaterial {
  id: string;
  sessionId: string;
  title: string;
  type: "PDF" | "Video" | "Presentation" | "Document" | "Link";
  url: string;
  size?: number;
  uploadDate: string;
  description?: string;
}

export interface TrainingFeedback {
  id: string;
  sessionId: string;
  employeeId: string;
  rating: number; // 1-5
  comments?: string;
  suggestions?: string;
  wouldRecommend: boolean;
  createdAt: string;
}

export interface TrainingStatistics {
  totalSessions: number;
  completedSessions: number;
  upcomingSessions: number;
  cancelledSessions: number;
  totalAttendees: number;
  averageAttendance: number;
  totalCertifications: number;
  validCertifications: number;
  expiredCertifications: number;
  pendingCertifications: number;
  expiringThisMonth: number;
  topTrainers: TopTrainer[];
  trainingByDepartment: DepartmentTraining[];
  monthlyTrainingTrends: MonthlyTrend[];
  certificationsByCategory: CategoryStats[];
}

export interface TopTrainer {
  id: string;
  name: string;
  sessionsCount: number;
  averageRating: number;
  totalAttendees: number;
}

export interface DepartmentTraining {
  department: string;
  totalSessions: number;
  completedSessions: number;
  totalEmployees: number;
  trainedEmployees: number;
  certifications: number;
}

export interface MonthlyTrend {
  month: string;
  sessions: number;
  attendees: number;
  completions: number;
}

export interface CategoryStats {
  category: string;
  count: number;
  percentage: number;
}

export interface TrainingPlan {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  sessions: string[]; // session IDs
  startDate: string;
  endDate: string;
  status: "Active" | "Completed" | "Paused";
  progress: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

export interface TrainingAlert {
  id: string;
  type: "Certification Expiry" | "Session Reminder" | "Completion Due" | "Trainer Assignment";
  title: string;
  message: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  employeeId?: string;
  sessionId?: string;
  certificationId?: string;
  isRead: boolean;
  createdAt: string;
  dueDate?: string;
}

// Type definitions
export type TrainingMode = "Online" | "In-Person";
export type CertificationStatus = "Valid" | "Expired" | "Pending" | "Revoked";
export type CompletionStatus = "Completed" | "Pending" | "Failed" | "Absent";
export type SessionStatus = "Scheduled" | "Completed" | "Cancelled";
export type TrainingStatus = "Active" | "Completed" | "Paused";
export type AlertSeverity = "Low" | "Medium" | "High" | "Critical";

export type CertificationCategory = 
  | "Technical Skills"
  | "Safety Training"
  | "Compliance"
  | "Leadership"
  | "Software Training"
  | "Industry Specific"
  | "Language"
  | "Professional Development"
  | "Quality Assurance"
  | "Health & Safety";

export type TrainingType = 
  | "Mandatory"
  | "Optional"
  | "Certification"
  | "Onboarding"
  | "Skill Development"
  | "Compliance"
  | "Leadership"
  | "Technical";

// Form interfaces
export interface TrainingSessionFormData {
  topic: string;
  trainerId: string;
  mode: TrainingMode;
  location?: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: string[];
  materials?: string;
  description?: string;
  department?: string;
  maxAttendees?: number;
  type: TrainingType;
}

export interface CertificationFormData {
  employeeId: string;
  title: string;
  issueDate: string;
  expiryDate?: string;
  authority: string;
  certificateNumber?: string;
  credentialUrl?: string;
  category: CertificationCategory;
  attachments?: string[];
}

export interface TrainingLogFormData {
  employeeId: string;
  sessionId: string;
  completionStatus: CompletionStatus;
  feedback?: string;
  score?: number;
  certificate?: string;
  notes?: string;
}

export interface TrainerFormData {
  name: string;
  email: string;
  phone?: string;
  specializations: string[];
  experience: number;
  department?: string;
  isExternal: boolean;
  bio?: string;
  credentials?: string[];
}

// Filter interfaces
export interface TrainingFilters {
  department?: string;
  trainer?: string;
  mode?: TrainingMode;
  status?: SessionStatus;
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
}

export interface CertificationFilters {
  status?: CertificationStatus;
  category?: CertificationCategory;
  employee?: string;
  expiryRange?: {
    start: string;
    end: string;
  };
  search?: string;
}

// Default values
export const DEFAULT_TRAINING_CATEGORIES: CertificationCategory[] = [
  "Technical Skills",
  "Safety Training",
  "Compliance",
  "Leadership",
  "Software Training",
  "Industry Specific",
  "Language",
  "Professional Development",
  "Quality Assurance",
  "Health & Safety"
];

export const DEFAULT_TRAINING_TYPES: TrainingType[] = [
  "Mandatory",
  "Optional",
  "Certification",
  "Onboarding",
  "Skill Development",
  "Compliance",
  "Leadership",
  "Technical"
];

export const DEFAULT_SPECIALIZATIONS = [
  "Technical Training",
  "Safety Training",
  "Leadership Development",
  "Software Training",
  "Compliance Training",
  "Communication Skills",
  "Project Management",
  "Quality Assurance",
  "Health & Safety",
  "Industry Specific"
]; 