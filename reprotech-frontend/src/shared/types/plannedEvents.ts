export interface PlannedEvent {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  eventType: string;
  plannedDate: string;
  injectionProtocol: string;
  yard: string;
  createdAt: string;
  status: 'pending' | 'scheduled' | 'completed' | 'missed';
  isPlanned: boolean;
  assignedTechnician?: string;
  notes?: string;
  actualEventId?: string; // Link to actual event when completed
}

export interface InjectionProtocol {
  id: string;
  name: string;
  medication: string;
  dosage: string;
  route: 'IM' | 'IV' | 'SC';
  purpose: string;
  species?: string[];
  notes?: string;
}

export interface YardOption {
  value: string;
  label: string;
  capacity: number;
  current: number;
  type: 'DONOR' | 'RECIPIENT' | 'RECOVERY' | 'ISOLATION' | 'QUARANTINE' | 'GENERAL';
  location?: string;
}

export interface EventTypeConfig {
  value: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  defaultDuration: number;
  requiresPreparation: boolean;
  suggestedYardTypes: string[];
}

export interface SchedulerValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface BulkScheduleResult {
  success: boolean;
  scheduledEvents: PlannedEvent[];
  failedAnimals: string[];
  message: string;
}

export interface PlannedEventFilter {
  eventType?: string[];
  status?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  assignedTechnician?: string;
  yard?: string[];
  species?: string[];
}

export interface PlannedEventSummary {
  total: number;
  byStatus: Record<string, number>;
  byEventType: Record<string, number>;
  byYard: Record<string, number>;
  todayEvents: number;
  overdueEvents: number;
  upcomingEvents: number;
} 