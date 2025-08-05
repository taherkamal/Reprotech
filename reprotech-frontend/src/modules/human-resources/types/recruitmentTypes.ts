export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  status: CandidateStatus;
  resumeUrl: string;
  applicationDate: string;
  interviewDate?: string;
  interviewer?: string;
  interviewNotes?: string;
  offerLetter?: string;
  offerDetails?: OfferDetails;
  onboardingStatus?: OnboardingStatus;
  onboardingProgress?: OnboardingChecklistItem[];
  salary?: number;
  startDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CandidateStatus = 
  | "Applied" 
  | "Screening" 
  | "Interview Scheduled" 
  | "Interviewed" 
  | "Second Interview" 
  | "Reference Check" 
  | "Offered" 
  | "Hired" 
  | "Rejected" 
  | "Withdrawn";

export type OnboardingStatus = 
  | "Pending" 
  | "In Progress" 
  | "Completed" 
  | "Delayed";

export interface OfferDetails {
  id: string;
  candidateId: string;
  offerCode: string;
  salary: number;
  currency: string;
  startDate: string;
  benefits: string[];
  terms: string;
  validUntil: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
  generatedAt: string;
  acceptedAt?: string;
}

export interface OnboardingChecklistItem {
  id: string;
  title: string;
  description: string;
  category: OnboardingCategory;
  required: boolean;
  completed: boolean;
  completedAt?: string;
  completedBy?: string;
  notes?: string;
  dueDate?: string;
  priority: 'Low' | 'Medium' | 'High';
}

export type OnboardingCategory = 
  | "Documentation" 
  | "System Access" 
  | "Orientation" 
  | "Safety" 
  | "Medical" 
  | "Equipment" 
  | "Training";

export interface Interview {
  id: string;
  candidateId: string;
  candidateName: string;
  position: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number; // in minutes
  interviewer: string;
  interviewerEmail: string;
  type: InterviewType;
  location: string;
  meetingLink?: string;
  status: InterviewStatus;
  feedback?: string;
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type InterviewType = 
  | "Phone Screening" 
  | "Video Call" 
  | "In-Person" 
  | "Panel Interview" 
  | "Technical Interview" 
  | "HR Interview";

export type InterviewStatus = 
  | "Scheduled" 
  | "Confirmed" 
  | "Completed" 
  | "Cancelled" 
  | "Rescheduled" 
  | "No Show";

export interface RecruitmentDashboardStats {
  totalCandidates: number;
  activeApplications: number;
  hiredThisMonth: number;
  interviewsToday: number;
  offersPending: number;
  onboardingInProgress: number;
  averageTimeToHire: number;
  statusBreakdown: {
    status: CandidateStatus;
    count: number;
    percentage: number;
  }[];
  monthlyHiring: {
    month: string;
    hired: number;
    offers: number;
  }[];
  positionBreakdown: {
    position: string;
    count: number;
    hired: number;
  }[];
}

export interface RecruitmentFilters {
  position?: string;
  department?: string;
  status?: CandidateStatus;
  dateRange?: {
    start: string;
    end: string;
  };
  interviewer?: string;
}

export interface NewCandidateForm {
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  resumeUrl: string;
  notes?: string;
}

export interface InterviewScheduleForm {
  candidateId: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number;
  interviewer: string;
  interviewerEmail: string;
  type: InterviewType;
  location: string;
  meetingLink?: string;
  notes?: string;
}

export interface OfferLetterForm {
  candidateId: string;
  salary: number;
  currency: string;
  startDate: string;
  benefits: string[];
  terms: string;
  validUntil: string;
}

// Default onboarding checklist template
export const DEFAULT_ONBOARDING_CHECKLIST: Omit<OnboardingChecklistItem, 'id' | 'completed' | 'completedAt' | 'completedBy' | 'notes'>[] = [
  {
    title: "ID & Documents Collection",
    description: "Collect identification documents, passport, visa, and other required paperwork",
    category: "Documentation",
    required: true,
    priority: "High",
    dueDate: "Day 1"
  },
  {
    title: "Employment Contract Signing",
    description: "Review and sign employment contract and company policies",
    category: "Documentation",
    required: true,
    priority: "High",
    dueDate: "Day 1"
  },
  {
    title: "System Access Setup",
    description: "Create user accounts, email, and system access permissions",
    category: "System Access",
    required: true,
    priority: "High",
    dueDate: "Day 1"
  },
  {
    title: "IT Equipment Assignment",
    description: "Assign laptop, phone, and other IT equipment",
    category: "Equipment",
    required: true,
    priority: "High",
    dueDate: "Day 1"
  },
  {
    title: "Company Orientation",
    description: "General company overview, values, and culture introduction",
    category: "Orientation",
    required: true,
    priority: "Medium",
    dueDate: "Day 2"
  },
  {
    title: "Safety Orientation",
    description: "Workplace safety training and emergency procedures",
    category: "Safety",
    required: true,
    priority: "High",
    dueDate: "Day 2"
  },
  {
    title: "Medical Check",
    description: "Complete required medical examinations and health screening",
    category: "Medical",
    required: true,
    priority: "Medium",
    dueDate: "Week 1"
  },
  {
    title: "Department Introduction",
    description: "Meet team members and understand department structure",
    category: "Orientation",
    required: true,
    priority: "Medium",
    dueDate: "Day 3"
  },
  {
    title: "Job-Specific Training",
    description: "Role-specific training and skill development sessions",
    category: "Training",
    required: true,
    priority: "Medium",
    dueDate: "Week 2"
  },
  {
    title: "Probation Review Setup",
    description: "Schedule probation period check-ins and evaluation dates",
    category: "Documentation",
    required: true,
    priority: "Low",
    dueDate: "Week 2"
  }
];

export interface RecruitmentMetrics {
  totalApplications: number;
  conversionRate: number;
  averageTimeToHire: number;
  costPerHire: number;
  sourceEffectiveness: {
    source: string;
    applications: number;
    hires: number;
    conversion: number;
  }[];
  interviewMetrics: {
    totalInterviews: number;
    averageRating: number;
    completionRate: number;
  };
} 