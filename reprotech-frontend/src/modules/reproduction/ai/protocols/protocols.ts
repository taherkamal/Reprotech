export interface ReproEvent {
  id: string;
  animalId: string;
  eventType: 'ULTRASOUND' | 'INJECTION' | 'FLUSHING' | 'TRANSFER' | 'BREEDING' | 'AI_SUGGESTION';
  eventDate: Date;
  moduleData?: any;
  technicianId: string;
  source: 'MANUAL' | 'AI' | 'ULTRASOUND' | 'INJECTION' | 'FLUSHING' | 'TRANSFER' | 'BREEDING';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  notes?: string;
  findings?: {
    follicleSize?: number;
    uterusStatus?: 'Good' | 'Fair' | 'Poor';
    clPresence?: boolean;
    oocyteCount?: number;
    quality?: number;
  };
}

export interface Animal {
  id: string;
  name: string;
  internalNumber: string;
  reproductionType: 'Donor' | 'Recipient' | 'Breeding';
  species: string;
  age: number;
  breed?: string;
  currentStatus: string;
}

export interface AISuggestion {
  id: string;
  animalId: string;
  title: string;
  recommendedAction: 'INJECTION' | 'ULTRASOUND' | 'FLUSHING' | 'TRANSFER' | 'BREEDING' | 'WAIT';
  suggestedDate: Date;
  confidence: number; // 0-100
  reason: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  followUp?: {
    title: string;
    date: Date;
    action: string;
  };
  veterinarianApproved?: boolean;
  reviewNotes?: string;
  createdAt: Date;
  expiresAt?: Date;
  moduleData?: {
    medication?: string;
    dosage?: string;
    route?: string;
    expectedOutcome?: string;
    protocolStep?: string;
  };
}

export interface AIProtocolRule {
  id: string;
  title: string;
  description: string;
  appliesTo: 'Donor' | 'Recipient' | 'Breeding';
  species?: string[]; // Optional species filtering
  condition: (events: ReproEvent[], animal: Animal) => boolean;
  suggestion: (events: ReproEvent[], animal: Animal) => AISuggestion;
  isActive: boolean;
  priority: number; // Higher numbers = higher priority
  cooldownHours?: number; // Minimum hours between applications
}

// Helper functions for protocol conditions
export const getLastEvent = (events: ReproEvent[], eventType: string): ReproEvent | null => {
  const filteredEvents = events.filter(e => e.eventType === eventType);
  return filteredEvents.length > 0 ? filteredEvents[filteredEvents.length - 1] : null;
};

export const hasEvent = (events: ReproEvent[], eventType: string, withinDays?: number): boolean => {
  const now = new Date();
  return events.some(e => {
    if (e.eventType !== eventType) return false;
    if (!withinDays) return true;
    const eventDate = new Date(e.eventDate);
    const daysDiff = Math.abs(now.getTime() - eventDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= withinDays;
  });
};

export const getEventsSince = (events: ReproEvent[], days: number): ReproEvent[] => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  return events.filter(e => new Date(e.eventDate) >= cutoffDate);
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const generateId = (): string => {
  return `ai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Protocol Rules Database
export const protocolRules: AIProtocolRule[] = [
  {
    id: 'recipient-pre-sync-1',
    title: 'Recipient Prep - Day 1 Sync',
    description: 'Assign GnRH if first scan shows follicle 12–18mm and uterus is clean.',
    appliesTo: 'Recipient',
    species: ['Bovine', 'Camel'],
    condition: (events, animal) => {
      const lastScan = getLastEvent(events, 'ULTRASOUND');
      return !!(lastScan &&
        !hasEvent(events, 'AI_SUGGESTION', 7) && // No recent AI suggestions
        lastScan.findings?.follicleSize &&
        lastScan.findings.follicleSize >= 12 &&
        lastScan.findings.follicleSize <= 18 &&
        lastScan.findings.uterusStatus === 'Good');
    },
    suggestion: (events, animal) => ({
      id: generateId(),
      animalId: animal.id,
      title: 'Inject GnRH and Schedule Second Scan',
      recommendedAction: 'INJECTION',
      suggestedDate: new Date(),
      followUp: {
        title: 'Follow-up Ultrasound',
        date: addDays(new Date(), 7),
        action: 'ULTRASOUND'
      },
      confidence: 95,
      reason: 'Follicle size is appropriate for synchronization and uterus is ready.',
      priority: 'HIGH',
      createdAt: new Date(),
      expiresAt: addDays(new Date(), 2),
      moduleData: {
        medication: 'GnRH',
        dosage: '2ml',
        route: 'IM',
        expectedOutcome: 'Follicle regression and CL formation',
        protocolStep: 'Synchronization Start'
      }
    }),
    isActive: true,
    priority: 1,
    cooldownHours: 168 // 7 days
  },
  {
    id: 'donor-follicle-check',
    title: 'Donor Follicle Development Check',
    description: 'Monitor follicle growth in donor animals for optimal timing.',
    appliesTo: 'Donor',
    condition: (events, animal) => {
      const lastScan = getLastEvent(events, 'ULTRASOUND');
      const lastInjection = getLastEvent(events, 'INJECTION');
      return !!(lastScan &&
        lastInjection &&
        lastScan.findings?.follicleSize &&
        lastScan.findings.follicleSize >= 8 &&
        lastScan.findings.follicleSize <= 12 &&
        !hasEvent(events, 'AI_SUGGESTION', 3));
    },
    suggestion: (events, animal) => ({
      id: generateId(),
      animalId: animal.id,
      title: 'Continue Follicle Monitoring',
      recommendedAction: 'ULTRASOUND',
      suggestedDate: addDays(new Date(), 2),
      confidence: 88,
      reason: 'Follicle size indicates continued growth monitoring needed.',
      priority: 'MEDIUM',
      createdAt: new Date(),
      expiresAt: addDays(new Date(), 1),
      moduleData: {
        expectedOutcome: 'Follicle size assessment',
        protocolStep: 'Growth Monitoring'
      }
    }),
    isActive: true,
    priority: 2,
    cooldownHours: 72 // 3 days
  },
  {
    id: 'recipient-luteal-regression',
    title: 'Recipient Luteal Regression',
    description: 'Induce luteal regression in recipient with PGF2α.',
    appliesTo: 'Recipient',
    condition: (events, animal) => {
      const lastScan = getLastEvent(events, 'ULTRASOUND');
      const lastGnRH = getLastEvent(events, 'INJECTION');
      return !!(lastScan &&
        lastGnRH &&
        lastScan.findings?.clPresence &&
        !hasEvent(events, 'AI_SUGGESTION', 5));
    },
    suggestion: (events, animal) => ({
      id: generateId(),
      animalId: animal.id,
      title: 'Inject PGF2α for Luteal Regression',
      recommendedAction: 'INJECTION',
      suggestedDate: new Date(),
      followUp: {
        title: 'Check Regression Response',
        date: addDays(new Date(), 3),
        action: 'ULTRASOUND'
      },
      confidence: 92,
      reason: 'CL presence detected, optimal timing for regression induction.',
      priority: 'HIGH',
      createdAt: new Date(),
      expiresAt: addDays(new Date(), 1),
      moduleData: {
        medication: 'PGF2α',
        dosage: '5ml',
        route: 'IM',
        expectedOutcome: 'Luteal regression and follicle recruitment',
        protocolStep: 'Regression Induction'
      }
    }),
    isActive: true,
    priority: 1,
    cooldownHours: 120 // 5 days
  },
  {
    id: 'donor-superovulation-start',
    title: 'Donor Superovulation Protocol',
    description: 'Start superovulation protocol for donor animals.',
    appliesTo: 'Donor',
    condition: (events, animal) => {
      const lastScan = getLastEvent(events, 'ULTRASOUND');
      const recentInjections = getEventsSince(events, 14).filter(e => e.eventType === 'INJECTION');
      return !!(lastScan &&
        recentInjections.length === 0 &&
        lastScan.findings?.follicleSize &&
        lastScan.findings.follicleSize >= 5 &&
        lastScan.findings.follicleSize <= 10);
    },
    suggestion: (events, animal) => ({
      id: generateId(),
      animalId: animal.id,
      title: 'Start Superovulation Protocol',
      recommendedAction: 'INJECTION',
      suggestedDate: new Date(),
      followUp: {
        title: 'Monitor Response',
        date: addDays(new Date(), 4),
        action: 'ULTRASOUND'
      },
      confidence: 85,
      reason: 'Baseline follicle conditions optimal for superovulation start.',
      priority: 'HIGH',
      createdAt: new Date(),
      expiresAt: addDays(new Date(), 2),
      moduleData: {
        medication: 'FSH',
        dosage: '400IU',
        route: 'IM',
        expectedOutcome: 'Multiple follicle development',
        protocolStep: 'Superovulation Start'
      }
    }),
    isActive: true,
    priority: 1,
    cooldownHours: 336 // 14 days
  },
  {
    id: 'breeding-optimal-timing',
    title: 'Optimal Breeding Timing',
    description: 'Suggest optimal breeding timing based on follicle development.',
    appliesTo: 'Breeding',
    condition: (events, animal) => {
      const lastScan = getLastEvent(events, 'ULTRASOUND');
      const lastBreeding = getLastEvent(events, 'BREEDING');
      return !!(lastScan &&
        (!lastBreeding || !hasEvent(events, 'BREEDING', 21)) &&
        lastScan.findings?.follicleSize &&
        lastScan.findings.follicleSize >= 15 &&
        lastScan.findings.follicleSize <= 20);
    },
    suggestion: (events, animal) => ({
      id: generateId(),
      animalId: animal.id,
      title: 'Optimal Breeding Window',
      recommendedAction: 'BREEDING',
      suggestedDate: addDays(new Date(), 1),
      confidence: 90,
      reason: 'Follicle size indicates optimal breeding timing within 24 hours.',
      priority: 'HIGH',
      createdAt: new Date(),
      expiresAt: addDays(new Date(), 1),
      moduleData: {
        expectedOutcome: 'Conception',
        protocolStep: 'Breeding Execution'
      }
    }),
    isActive: true,
    priority: 1,
    cooldownHours: 504 // 21 days
  }
];

// Helper function to get applicable rules for an animal
export const getApplicableRules = (animal: Animal): AIProtocolRule[] => {
  return protocolRules.filter(rule => 
    rule.isActive &&
    rule.appliesTo === animal.reproductionType &&
    (!rule.species || rule.species.includes(animal.species))
  ).sort((a, b) => b.priority - a.priority);
}; 