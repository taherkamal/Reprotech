// Scheduled Event Engine Types for Reproduction Workflow
// Central event management system for all modules

export interface ScheduledEvent {
  id: string;
  internalNumber: string;
  animalId: string;
  animalName: string;
  
  // Event Definition
  module: 'ultrasound' | 'injection' | 'breeding' | 'flushing' | 'transfer' | 'notes' | 'opu' | 'vaccinations';
  title: string;
  description?: string;
  
  // Scheduling
  scheduledDate: string; // ISO Date
  scheduledTime?: string; // HH:MM format
  estimatedDuration?: number; // minutes
  
  // Assignment
  createdBy: string; // technician ID
  assignedTo: string; // technician ID
  assignedToName?: string;
  
  // Status Management
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Missed' | 'Cancelled';
  priority: 'Low' | 'Normal' | 'High' | 'Critical';
  
  // Event-specific metadata
  metadata?: {
    // For injections
    medication?: string;
    dosage?: string;
    route?: 'IM' | 'IV' | 'SC';
    
    // For ultrasound
    purpose?: 'Routine' | 'Pregnancy Check' | 'Follicle Monitoring' | 'Post Procedure';
    
    // For breeding
    serviceType?: 'AI' | 'Natural' | 'ET';
    sireId?: string;
    
    // For procedures
    equipment?: string[];
    specialInstructions?: string;
    
    // For workflow linking
    workflowId?: string;
    workflowStepId?: string;
    parentEventId?: string;
    
    // Location and logistics
    location?: string;
    yard?: string;
    room?: string;
  };
  
  // Completion tracking
  completedAt?: string;
  completedBy?: string;
  completionNotes?: string;
  actualDuration?: number; // minutes
  
  // Alerts and notifications
  sendReminder?: boolean;
  reminderMinutes?: number; // minutes before event
  isOverdue?: boolean;
  
  // Audit trail
  createdAt: string;
  updatedAt?: string;
  
  // Related events
  childEvents?: string[]; // IDs of dependent events
  dependsOn?: string[]; // IDs of prerequisite events
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Synchronization' | 'Superovulation' | 'AI Protocol' | 'ET Protocol' | 'Custom';
  species: 'Bovine' | 'Equine' | 'Camel' | 'Ovine' | 'Caprine' | 'All';
  
  // Template steps
  steps: WorkflowStep[];
  
  // Metrics
  estimatedDuration: number; // days
  successRate?: number; // percentage
  timesUsed: number;
  
  // Management
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  module: ScheduledEvent['module'];
  
  // Timing
  dayOffset: number; // days from workflow start
  timeOfDay?: string; // preferred time HH:MM
  
  // Dependencies
  dependsOnSteps?: string[]; // step IDs
  
  // Event template
  eventTemplate: {
    title: string;
    description?: string;
    estimatedDuration?: number;
    priority: ScheduledEvent['priority'];
    metadata?: ScheduledEvent['metadata'];
  };
  
  // Configuration
  isOptional: boolean;
  canSkip: boolean;
  requiresConfirmation: boolean;
}

export interface ScheduleAssignment {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  
  // Workflow or custom events
  workflowTemplateId?: string;
  workflowTemplateName?: string;
  customEvents?: Partial<ScheduledEvent>[];
  
  // Assignment details
  assignedBy: string;
  assignedTo: string; // primary technician
  backupTechnician?: string;
  
  // Scheduling
  startDate: string;
  batchId?: string; // for group assignments
  
  // Status
  status: 'Pending' | 'Active' | 'Completed' | 'Cancelled';
  progress: number; // 0-100%
  
  // Generated events
  generatedEvents: string[]; // event IDs
  
  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TechnicianSchedule {
  technicianId: string;
  technicianName: string;
  date: string; // YYYY-MM-DD
  
  // Daily schedule
  scheduledEvents: ScheduledEvent[];
  workload: {
    totalEvents: number;
    totalDuration: number; // minutes
    highPriorityEvents: number;
    overdueEvents: number;
  };
  
  // Availability
  isAvailable: boolean;
  unavailableReason?: string;
  
  // Performance metrics
  completionRate: number; // percentage for the day
  avgDelayMinutes: number;
  
  // Alerts
  alerts: {
    type: 'Overdue' | 'Conflict' | 'Heavy Workload' | 'Equipment Issue';
    message: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
  }[];
}

export interface AnimalScheduleTimeline {
  animalId: string;
  animalName: string;
  internalNumber: string;
  
  // Timeline events
  events: ScheduledEvent[];
  
  // Active workflows
  activeWorkflows: {
    id: string;
    name: string;
    progress: number;
    currentStep: string;
    nextEvent?: ScheduledEvent;
  }[];
  
  // Summary
  totalEvents: number;
  completedEvents: number;
  upcomingEvents: number;
  overdueEvents: number;
  
  // Next critical event
  nextCriticalEvent?: ScheduledEvent;
  
  // Recent activity
  recentActivity: {
    date: string;
    event: string;
    technician: string;
    status: 'Completed' | 'Missed' | 'Cancelled';
  }[];
}

// Workflow execution types
export interface WorkflowExecution {
  id: string;
  assignmentId: string;
  animalId: string;
  templateId: string;
  
  // Progress tracking
  currentStepId: string;
  completedSteps: string[];
  failedSteps: string[];
  skippedSteps: string[];
  
  // Status
  status: 'Running' | 'Completed' | 'Failed' | 'Paused' | 'Cancelled';
  startDate: string;
  endDate?: string;
  
  // Events
  scheduledEvents: string[]; // event IDs
  
  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

// Dashboard and reporting types
export interface ScheduleDashboardStats {
  today: {
    totalEvents: number;
    completedEvents: number;
    pendingEvents: number;
    overdueEvents: number;
    criticalEvents: number;
  };
  
  technicians: {
    totalTechnicians: number;
    availableTechnicians: number;
    overloadedTechnicians: number;
    avgWorkload: number;
  };
  
  animals: {
    totalAnimals: number;
    animalsWithSchedule: number;
    activeWorkflows: number;
    completionRate: number;
  };
  
  alerts: {
    equipmentIssues: number;
    scheduleConflicts: number;
    overdueEvents: number;
    highPriorityEvents: number;
  };
}

export interface EventFilter {
  startDate?: string;
  endDate?: string;
  status?: ScheduledEvent['status'];
  priority?: ScheduledEvent['priority'];
  module?: ScheduledEvent['module'];
  technicianId?: string;
  animalId?: string;
  workflowId?: string;
}

// API service interfaces
export interface ScheduleApiService {
  // Event management
  getEvents(filter?: EventFilter): Promise<ScheduledEvent[]>;
  createEvent(event: Omit<ScheduledEvent, 'id' | 'createdAt'>): Promise<ScheduledEvent>;
  updateEvent(id: string, updates: Partial<ScheduledEvent>): Promise<ScheduledEvent>;
  deleteEvent(id: string): Promise<void>;
  
  // Workflow templates
  getWorkflowTemplates(): Promise<WorkflowTemplate[]>;
  createWorkflowTemplate(template: Omit<WorkflowTemplate, 'id' | 'createdAt'>): Promise<WorkflowTemplate>;
  updateWorkflowTemplate(id: string, updates: Partial<WorkflowTemplate>): Promise<WorkflowTemplate>;
  
  // Schedule assignments
  assignWorkflow(assignment: Omit<ScheduleAssignment, 'id' | 'createdAt' | 'generatedEvents'>): Promise<ScheduleAssignment>;
  assignCustomEvents(events: Partial<ScheduledEvent>[], assignmentDetails: any): Promise<ScheduleAssignment>;
  
  // Technician schedules
  getTechnicianSchedule(technicianId: string, date: string): Promise<TechnicianSchedule>;
  getTechnicianWorkload(technicianId: string, startDate: string, endDate: string): Promise<any>;
  
  // Animal timelines
  getAnimalTimeline(animalId: string): Promise<AnimalScheduleTimeline>;
  
  // Dashboard and reports
  getDashboardStats(date?: string): Promise<ScheduleDashboardStats>;
  generateReport(type: string, params: any): Promise<any>;
}

// Notification types
export interface ScheduleNotification {
  id: string;
  type: 'Reminder' | 'Overdue' | 'Conflict' | 'Assignment' | 'Completion' | 'Cancellation';
  eventId: string;
  recipientId: string;
  title: string;
  message: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  sentAt: string;
  readAt?: string;
  actionRequired: boolean;
  actionUrl?: string;
}

// Export commonly used types
export type EventStatus = ScheduledEvent['status'];
export type EventPriority = ScheduledEvent['priority'];
export type EventModule = ScheduledEvent['module'];
export type WorkflowCategory = WorkflowTemplate['category'];
export type SpeciesType = WorkflowTemplate['species']; 