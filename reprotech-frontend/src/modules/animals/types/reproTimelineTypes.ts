// Animal Reproduction Timeline Types
export interface ReproEvent {
  id: string;
  type: "OPU" | "ET" | "AI" | "Ultrasound" | "Semen" | "ICSI" | "Flush" | "Breeding" | "Vaccination" | "Injection" | "Pregnancy_Check";
  date: string;
  technician: string;
  status: "Completed" | "Pending" | "Failed" | "Cancelled";
  location: string;
  notes?: string;
  linkedEmbryoId?: string;
  linkedSemenId?: string;
  linkedSampleId?: string;
  
  // Additional metadata based on event type
  metadata?: {
    // For OPU events
    oocytesCollected?: number;
    quality?: 'A' | 'B' | 'C' | 'D';
    
    // For ET events
    embryoId?: string;
    grade?: string;
    recipientId?: string;
    
    // For AI events
    semenDose?: string;
    semenQuality?: number;
    
    // For Ultrasound events
    pregnancyStatus?: 'Pregnant' | 'Open' | 'Questionable';
    follicleCount?: number;
    clPresent?: boolean;
    
    // For Semen events
    volume?: number;
    concentration?: number;
    motility?: number;
    
    // For ICSI events
    oocytesInjected?: number;
    fertilizationRate?: number;
    
    // For Flush events
    embryosCollected?: number;
    transferableEmbryos?: number;
    
    // For Breeding events
    method?: 'Natural' | 'AI' | 'ET';
    bullId?: string;
    
    // For Vaccination events
    vaccine?: string;
    batch?: string;
    
    // For Injection events
    medication?: string;
    dosage?: string;
    
    // For Pregnancy Check events
    daysSinceBreeeding?: number;
    confirmationMethod?: 'Ultrasound' | 'Blood Test' | 'Palpation';
  };
  
  // Performance metrics
  duration?: number; // in minutes
  cost?: number;
  success?: boolean;
  
  // Traceability
  sessionId?: string;
  batchId?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt?: string;
}

export interface ReproTimelineFilter {
  dateRange?: {
    start: string;
    end: string;
  };
  eventTypes?: ReproEvent['type'][];
  statuses?: ReproEvent['status'][];
  technicians?: string[];
  locations?: string[];
  successOnly?: boolean;
  hasNotes?: boolean;
  linkedToSamples?: boolean;
}

export interface ReproTimelineStats {
  totalEvents: number;
  completedEvents: number;
  successRate: number;
  averageDuration: number;
  
  // Event type breakdown
  eventTypeBreakdown: {
    type: ReproEvent['type'];
    count: number;
    successRate: number;
  }[];
  
  // Monthly trends
  monthlyTrends: {
    month: string;
    count: number;
    successRate: number;
  }[];
  
  // Technician performance
  technicianStats: {
    technician: string;
    eventCount: number;
    successRate: number;
    averageDuration: number;
  }[];
  
  // Location utilization
  locationStats: {
    location: string;
    eventCount: number;
    utilizationRate: number;
  }[];
}

export interface ReproTimelineOptions {
  groupBy?: 'day' | 'week' | 'month' | 'type' | 'technician';
  sortBy?: 'date' | 'type' | 'technician' | 'status';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  includeStats?: boolean;
  includeLinkedData?: boolean;
} 