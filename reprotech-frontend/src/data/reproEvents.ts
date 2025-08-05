// Central ReproEvents Database - Mock Implementation
// This serves as the central repository for all reproduction events across modules

export interface ReproEvent {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  eventType: 'Ultrasound' | 'Injection' | 'Breeding' | 'Flushing' | 'Embryo Transfer' | 'OPU' | 'AI' | 'Pregnancy Check' | 'Vaccination' | 'ICSI' | 'Semen Collection';
  module: 'ultrasound' | 'injection' | 'breeding' | 'flushing' | 'embryo-transfer' | 'opu' | 'ai' | 'pregnancy-check' | 'vaccination' | 'icsi' | 'semen-management';
  date: string;
  time: string;
  performedBy: string; // Employee name
  employeeId: string;
  location: string;
  status: 'Completed' | 'Planned' | 'Cancelled' | 'In Progress' | 'Failed';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  notes?: string;
  
  // Event-specific data
  eventData?: {
    // Ultrasound specific
    follicleCount?: number;
    clPresent?: boolean;
    pregnancyStatus?: 'Pregnant' | 'Open' | 'Questionable';
    breedingReadiness?: 'NOT_READY' | 'MONITOR' | 'READY' | 'OPTIMAL';
    
    // Injection specific
    medication?: string;
    dosage?: string;
    route?: 'IM' | 'IV' | 'SC';
    
    // Breeding specific
    sireId?: string;
    method?: 'Natural' | 'AI';
    
    // Flushing specific
    embryosRecovered?: number;
    viableEmbryos?: number;
    qualityGrade?: 'A' | 'B' | 'C' | 'D';
    
    // Embryo Transfer specific
    embryoId?: string;
    embryoGrade?: string;
    recipientId?: string;
    transferMethod?: 'Fresh' | 'Frozen';
    
    // OPU specific
    oocytesCollected?: number;
    qualityScore?: number;
    
    // Semen Collection specific
    volume?: number;
    concentration?: number;
    motility?: number;
    morphology?: number;
  };
  
  // Metadata
  duration?: number; // minutes
  cost?: number;
  success?: boolean;
  createdAt: string;
  updatedAt?: string;
}

// Mock database storage
class ReproEventsDatabase {
  private events: ReproEvent[] = [];
  
  constructor() {
    this.initializeMockData();
  }
  
  private initializeMockData() {
    const animals = [
      { id: 'ANM-001', name: 'Bella', internalNumber: 'RT-2025-001' },
      { id: 'ANM-002', name: 'Luna', internalNumber: 'RT-2025-002' },
      { id: 'ANM-003', name: 'Nala', internalNumber: 'RT-2025-003' },
      { id: 'ANM-004', name: 'Zara', internalNumber: 'RT-2025-004' },
      { id: 'ANM-005', name: 'Amira', internalNumber: 'RT-2025-005' },
      { id: 'ANM-006', name: 'Star', internalNumber: 'RT-2025-006' },
      { id: 'ANM-007', name: 'Diamond', internalNumber: 'RT-2025-007' },
      { id: 'ANM-008', name: 'Ruby', internalNumber: 'RT-2025-008' }
    ];
    
    const employees = [
      { id: 'EMP-001', name: 'Dr. Sarah Al-Ahmed' },
      { id: 'EMP-002', name: 'Dr. Ahmed Al-Rashid' },
      { id: 'EMP-003', name: 'Dr. Mohammed Hassan' },
      { id: 'EMP-004', name: 'Dr. Fatima Al-Zahra' },
      { id: 'EMP-005', name: 'Tech. Layla Omar' },
      { id: 'EMP-006', name: 'Tech. Khalid Mansour' }
    ];
    
    const locations = [
      'Main Laboratory',
      'Ultrasound Room 1',
      'Ultrasound Room 2',
      'Surgery Suite A',
      'Surgery Suite B',
      'AI Station 1',
      'AI Station 2',
      'Recovery Room',
      'Field Station'
    ];
    
    // Generate events for each animal over the past 6 months
    animals.forEach(animal => {
      const eventCount = Math.floor(Math.random() * 20) + 15; // 15-35 events per animal
      
      for (let i = 0; i < eventCount; i++) {
        const daysAgo = Math.floor(Math.random() * 180); // Last 6 months
        const eventDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
        const employee = employees[Math.floor(Math.random() * employees.length)];
        const location = locations[Math.floor(Math.random() * locations.length)];
        
        // Determine event type based on logical sequence and randomness
        const eventTypes = this.getRelevantEventTypes(i);
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        
        const event: ReproEvent = {
          id: `${animal.internalNumber}-${eventType}-${i.toString().padStart(3, '0')}`,
          animalId: animal.id,
          animalName: animal.name,
          internalNumber: animal.internalNumber,
          eventType,
          module: this.getModuleForEventType(eventType),
          date: eventDate.toISOString().split('T')[0],
          time: this.generateRandomTime(),
          performedBy: employee.name,
          employeeId: employee.id,
          location,
          status: this.getEventStatus(daysAgo),
          priority: this.getEventPriority(),
          notes: Math.random() > 0.7 ? this.generateEventNotes(eventType) : undefined,
          eventData: this.generateEventData(eventType),
          duration: Math.floor(Math.random() * 90) + 30, // 30-120 minutes
          cost: Math.floor(Math.random() * 800) + 200, // $200-1000
          success: Math.random() > 0.15, // 85% success rate
          createdAt: eventDate.toISOString(),
          updatedAt: Math.random() > 0.5 ? new Date(eventDate.getTime() + Math.random() * 24 * 60 * 60 * 1000).toISOString() : undefined
        };
        
        this.events.push(event);
      }
    });
    
    // Sort events by date (newest first)
    this.events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
  
  private getRelevantEventTypes(sequenceNumber: number): ReproEvent['eventType'][] {
    // Return event types that make logical sense in a reproduction timeline
    const baseEvents: ReproEvent['eventType'][] = ['Ultrasound', 'Injection'];
    const procedureEvents: ReproEvent['eventType'][] = ['OPU', 'Flushing', 'Embryo Transfer', 'AI', 'Breeding'];
    const supplementaryEvents: ReproEvent['eventType'][] = ['Vaccination', 'Pregnancy Check', 'Semen Collection'];
    
    if (sequenceNumber < 5) {
      return [...baseEvents, ...supplementaryEvents];
    } else if (sequenceNumber < 15) {
      return [...baseEvents, ...procedureEvents, 'Pregnancy Check'];
    } else {
      return [...baseEvents, ...procedureEvents, ...supplementaryEvents];
    }
  }
  
  private getModuleForEventType(eventType: ReproEvent['eventType']): ReproEvent['module'] {
    const moduleMap: Record<ReproEvent['eventType'], ReproEvent['module']> = {
      'Ultrasound': 'ultrasound',
      'Injection': 'injection',
      'Breeding': 'breeding',
      'Flushing': 'flushing',
      'Embryo Transfer': 'embryo-transfer',
      'OPU': 'opu',
      'AI': 'ai',
      'Pregnancy Check': 'pregnancy-check',
      'Vaccination': 'vaccination',
      'ICSI': 'icsi',
      'Semen Collection': 'semen-management'
    };
    return moduleMap[eventType];
  }
  
  private generateRandomTime(): string {
    const hour = Math.floor(Math.random() * 10) + 8; // 8 AM to 6 PM
    const minute = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }
  
  private getEventStatus(daysAgo: number): ReproEvent['status'] {
    if (daysAgo > 0) {
      return Math.random() > 0.1 ? 'Completed' : 'Cancelled';
    } else if (daysAgo === 0) {
      return ['Completed', 'In Progress'][Math.floor(Math.random() * 2)] as ReproEvent['status'];
    } else {
      return 'Planned';
    }
  }
  
  private getEventPriority(): ReproEvent['priority'] {
    const priorities: ReproEvent['priority'][] = ['Low', 'Medium', 'High', 'Critical'];
    const weights = [0.3, 0.5, 0.15, 0.05]; // Most events are Low/Medium priority
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < priorities.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) {
        return priorities[i];
      }
    }
    
    return 'Medium';
  }
  
  private generateEventNotes(eventType: ReproEvent['eventType']): string {
    const notesMap: Record<ReproEvent['eventType'], string[]> = {
      'Ultrasound': [
        'Clear visualization of reproductive organs',
        'Multiple follicles detected on both ovaries',
        'Pregnancy confirmed at 35 days',
        'CL present on right ovary',
        'Endometrial thickness within normal range'
      ],
      'Injection': [
        'No adverse reactions observed',
        'Animal tolerated procedure well',
        'Injection site clean and dry',
        'Follow-up injection scheduled',
        'Monitor for any side effects'
      ],
      'Breeding': [
        'Natural breeding successful',
        'Sire performed well',
        'Optimal breeding conditions',
        'Post-breeding monitoring required',
        'Breeding behavior normal'
      ],
      'Flushing': [
        'Good embryo recovery rate',
        'Excellent embryo quality observed',
        'Procedure completed without complications',
        'Multiple transferable embryos obtained',
        'Donor responded well to treatment'
      ],
      'Embryo Transfer': [
        'Transfer completed successfully',
        'Recipient prepared optimally',
        'Embryo placement confirmed',
        'Post-transfer monitoring initiated',
        'Pregnancy check scheduled for day 30'
      ],
      'OPU': [
        'Excellent oocyte recovery',
        'High quality oocytes collected',
        'Donor tolerated procedure well',
        'All follicles successfully aspirated',
        'Oocytes sent for IVF processing'
      ],
      'AI': [
        'Artificial insemination completed',
        'Excellent semen quality used',
        'Optimal timing for insemination',
        'Cervix dilated appropriately',
        'Semen placed correctly'
      ],
      'Pregnancy Check': [
        'Pregnancy confirmed positive',
        'Fetal heartbeat detected',
        'Normal fetal development',
        'Twins detected on ultrasound',
        'Monitor for any complications'
      ],
      'Vaccination': [
        'Vaccination completed successfully',
        'No immediate adverse reactions',
        'Vaccine batch number recorded',
        'Next vaccination due in 6 months',
        'Animal health status good'
      ],
      'ICSI': [
        'Microinjection completed successfully',
        'High fertilization rate achieved',
        'Embryos developing normally',
        'Quality sperm used for injection',
        'Multiple viable embryos produced'
      ],
      'Semen Collection': [
        'Excellent semen quality parameters',
        'High motility percentage',
        'Good concentration achieved',
        'Sample processed and stored',
        'Multiple straws prepared'
      ]
    };
    
    const notes = notesMap[eventType] || ['Standard procedure completed'];
    return notes[Math.floor(Math.random() * notes.length)];
  }
  
  private generateEventData(eventType: ReproEvent['eventType']): ReproEvent['eventData'] {
    switch (eventType) {
      case 'Ultrasound':
        return {
          follicleCount: Math.floor(Math.random() * 15) + 2,
          clPresent: Math.random() > 0.4,
          pregnancyStatus: ['Pregnant', 'Open', 'Questionable'][Math.floor(Math.random() * 3)] as any,
          breedingReadiness: ['NOT_READY', 'MONITOR', 'READY', 'OPTIMAL'][Math.floor(Math.random() * 4)] as any
        };
        
      case 'Injection':
        return {
          medication: ['FSH', 'LH', 'GnRH', 'PGF2α', 'Estradiol'][Math.floor(Math.random() * 5)],
          dosage: `${(Math.random() * 5 + 1).toFixed(1)}ml`,
          route: ['IM', 'IV', 'SC'][Math.floor(Math.random() * 3)] as any
        };
        
      case 'Breeding':
        return {
          sireId: `SIRE-${Math.floor(Math.random() * 20) + 1}`,
          method: ['Natural', 'AI'][Math.floor(Math.random() * 2)] as any
        };
        
      case 'Flushing':
        return {
          embryosRecovered: Math.floor(Math.random() * 12) + 3,
          viableEmbryos: Math.floor(Math.random() * 8) + 2,
          qualityGrade: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)] as any
        };
        
      case 'Embryo Transfer':
        return {
          embryoId: `EMB-${Math.floor(Math.random() * 1000) + 1}`,
          embryoGrade: ['AA', 'AB', 'BA', 'BB', 'CC'][Math.floor(Math.random() * 5)],
          recipientId: `REC-${Math.floor(Math.random() * 100) + 1}`,
          transferMethod: ['Fresh', 'Frozen'][Math.floor(Math.random() * 2)] as any
        };
        
      case 'OPU':
        return {
          oocytesCollected: Math.floor(Math.random() * 25) + 5,
          qualityScore: Math.floor(Math.random() * 5) + 1
        };
        
      case 'Semen Collection':
        return {
          volume: Math.floor(Math.random() * 8) + 2,
          concentration: Math.floor(Math.random() * 100) + 50,
          motility: Math.floor(Math.random() * 40) + 60,
          morphology: Math.floor(Math.random() * 30) + 70
        };
        
      default:
        return {};
    }
  }
  
  // Public methods
  getAllEvents(): ReproEvent[] {
    return [...this.events];
  }
  
  getEventsByAnimalId(animalId: string): ReproEvent[] {
    return this.events.filter(event => event.animalId === animalId);
  }
  
  getEventsByInternalNumber(internalNumber: string): ReproEvent[] {
    return this.events.filter(event => event.internalNumber === internalNumber);
  }
  
  getEventsByDateRange(startDate: string, endDate: string): ReproEvent[] {
    return this.events.filter(event => 
      event.date >= startDate && event.date <= endDate
    );
  }
  
  getEventsByType(eventType: ReproEvent['eventType']): ReproEvent[] {
    return this.events.filter(event => event.eventType === eventType);
  }
  
  getEventsByEmployee(employeeId: string): ReproEvent[] {
    return this.events.filter(event => event.employeeId === employeeId);
  }
  
  getEventsByStatus(status: ReproEvent['status']): ReproEvent[] {
    return this.events.filter(event => event.status === status);
  }
  
  addEvent(event: Omit<ReproEvent, 'id' | 'createdAt'>): ReproEvent {
    const newEvent: ReproEvent = {
      ...event,
      id: `${event.internalNumber}-${event.eventType}-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    this.events.unshift(newEvent);
    return newEvent;
  }
  
  updateEvent(eventId: string, updates: Partial<ReproEvent>): ReproEvent | null {
    const eventIndex = this.events.findIndex(event => event.id === eventId);
    if (eventIndex === -1) return null;
    
    this.events[eventIndex] = {
      ...this.events[eventIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    return this.events[eventIndex];
  }
  
  deleteEvent(eventId: string): boolean {
    const eventIndex = this.events.findIndex(event => event.id === eventId);
    if (eventIndex === -1) return false;
    
    this.events.splice(eventIndex, 1);
    return true;
  }
}

// Singleton instance
const reproEventsDB = new ReproEventsDatabase();

// Export functions
export const getAllReproEvents = (): Promise<ReproEvent[]> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(reproEventsDB.getAllEvents()), 100);
  });
};

export const getReproEventsByAnimalId = (animalId: string): Promise<ReproEvent[]> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(reproEventsDB.getEventsByAnimalId(animalId)), 100);
  });
};

export const getReproEventsByInternalNumber = (internalNumber: string): Promise<ReproEvent[]> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(reproEventsDB.getEventsByInternalNumber(internalNumber)), 100);
  });
};

export const addReproEvent = (event: Omit<ReproEvent, 'id' | 'createdAt'>): Promise<ReproEvent> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(reproEventsDB.addEvent(event)), 100);
  });
};

export const updateReproEvent = (eventId: string, updates: Partial<ReproEvent>): Promise<ReproEvent | null> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(reproEventsDB.updateEvent(eventId, updates)), 100);
  });
};

export const deleteReproEvent = (eventId: string): Promise<boolean> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(reproEventsDB.deleteEvent(eventId)), 100);
  });
};

// Analytics functions
export const getEventStats = (): Promise<{
  totalEvents: number;
  eventsByType: Record<string, number>;
  eventsByStatus: Record<string, number>;
  successRate: number;
  recentEvents: ReproEvent[];
}> => {
  return new Promise(resolve => {
    setTimeout(() => {
      const allEvents = reproEventsDB.getAllEvents();
      
      const eventsByType = allEvents.reduce((acc, event) => {
        acc[event.eventType] = (acc[event.eventType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const eventsByStatus = allEvents.reduce((acc, event) => {
        acc[event.status] = (acc[event.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const successfulEvents = allEvents.filter(event => event.success).length;
      const successRate = allEvents.length > 0 ? (successfulEvents / allEvents.length) * 100 : 0;
      
      resolve({
        totalEvents: allEvents.length,
        eventsByType,
        eventsByStatus,
        successRate,
        recentEvents: allEvents.slice(0, 10)
      });
    }, 150);
  });
}; 