export interface PlannedReproAction {
  id: string;
  animalId: string;
  source: 'AI' | 'Manual' | 'Protocol';
  title: string;
  description?: string;
  assignedBy: string;
  plannedDate: Date;
  timeSlot?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  targetModule: 'Ultrasound' | 'Injection' | 'Flushing' | 'Transfer' | 'Breeding';
  confirmed: boolean;
  notes?: string;
  linkedAISuggestionId?: string;
  status: 'Pending' | 'Completed' | 'Cancelled';
  
  // Additional metadata
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  completedBy?: string;
  rescheduleHistory?: RescheduleRecord[];
  estimatedDuration?: number; // in minutes
  location?: string;
  equipment?: string[];
  prerequisites?: string[];
}

export interface RescheduleRecord {
  id: string;
  previousDate: Date;
  newDate: Date;
  reason: string;
  rescheduledBy: string;
  rescheduledAt: Date;
}

export interface TreatmentCalendarEvent {
  id: string;
  action: PlannedReproAction;
  animal: {
    id: string;
    name: string;
    internalNumber: string;
    species: string;
    reproductionType: 'Donor' | 'Recipient' | 'Breeding';
  };
  conflicts?: ConflictInfo[];
}

export interface ConflictInfo {
  type: 'TimeOverlap' | 'ResourceConflict' | 'AnimalUnavailable';
  description: string;
  conflictingActionId: string;
  severity: 'Warning' | 'Error';
}

export interface TreatmentCalendarFilters {
  dateRange: {
    start: Date;
    end: Date;
  };
  animalTypes: ('Donor' | 'Recipient' | 'Breeding')[];
  modules: ('Ultrasound' | 'Injection' | 'Flushing' | 'Transfer' | 'Breeding')[];
  priorities: ('Low' | 'Medium' | 'High' | 'Urgent')[];
  sources: ('AI' | 'Manual' | 'Protocol')[];
  statuses: ('Pending' | 'Completed' | 'Cancelled')[];
  assignedBy: string[];
  confirmed: boolean | null;
}

export interface CalendarViewMode {
  type: 'month' | 'week' | 'day';
  currentDate: Date;
}

export interface TreatmentPlanSummary {
  animalId: string;
  totalActions: number;
  pendingActions: number;
  completedActions: number;
  cancelledActions: number;
  upcomingUrgent: number;
  nextActionDate?: Date;
  lastCompletedDate?: Date;
}

// Color coding system for modules
export const MODULE_COLORS = {
  Ultrasound: '#3B82F6', // Blue
  Injection: '#F59E0B',  // Orange
  Flushing: '#10B981',   // Green
  Transfer: '#8B5CF6',   // Purple
  Breeding: '#EF4444'    // Red
} as const;

// Priority color system
export const PRIORITY_COLORS = {
  Low: '#6B7280',     // Gray
  Medium: '#F59E0B',  // Orange
  High: '#EF4444',    // Red
  Urgent: '#DC2626'   // Dark Red
} as const;

// Status color system
export const STATUS_COLORS = {
  Pending: '#F59E0B',   // Orange
  Completed: '#10B981', // Green
  Cancelled: '#6B7280'  // Gray
} as const;

export interface CreatePlannedActionRequest {
  animalId: string;
  source: 'AI' | 'Manual' | 'Protocol';
  title: string;
  description?: string;
  plannedDate: Date;
  timeSlot?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  targetModule: 'Ultrasound' | 'Injection' | 'Flushing' | 'Transfer' | 'Breeding';
  notes?: string;
  linkedAISuggestionId?: string;
  estimatedDuration?: number;
  location?: string;
  equipment?: string[];
  prerequisites?: string[];
}

export interface UpdatePlannedActionRequest {
  id: string;
  plannedDate?: Date;
  timeSlot?: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  notes?: string;
  confirmed?: boolean;
  status?: 'Pending' | 'Completed' | 'Cancelled';
}

export interface CompletePlannedActionRequest {
  id: string;
  completedBy: string;
  completionNotes?: string;
  actualDuration?: number;
  outcome?: 'Success' | 'Partial' | 'Failed';
  complications?: string;
}

// Calendar integration interfaces
export interface CalendarSlot {
  datetime: Date;
  duration: number; // in minutes
  available: boolean;
  conflicts: ConflictInfo[];
  capacity: number;
  currentBookings: number;
}

export interface DailySchedule {
  date: Date;
  slots: CalendarSlot[];
  totalActions: number;
  completedActions: number;
  pendingActions: number;
  conflicts: number;
  utilization: number; // percentage
}

export interface WeeklySchedule {
  weekStart: Date;
  weekEnd: Date;
  days: DailySchedule[];
  weeklyStats: {
    totalActions: number;
    completedActions: number;
    completionRate: number;
    conflicts: number;
    peakDay: Date;
    utilization: number;
  };
}

export interface MonthlySchedule {
  monthStart: Date;
  monthEnd: Date;
  weeks: WeeklySchedule[];
  monthlyStats: {
    totalActions: number;
    completedActions: number;
    completionRate: number;
    conflicts: number;
    busyDays: number;
    averageUtilization: number;
    moduleBreakdown: Record<string, number>;
    priorityBreakdown: Record<string, number>;
  };
} 