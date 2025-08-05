// Mock Schedule Service for Scheduled Event Engine
// Provides all backend functionality for event management and workflow scheduling

import { 
  ScheduledEvent, 
  WorkflowTemplate, 
  WorkflowStep,
  ScheduleAssignment,
  TechnicianSchedule,
  AnimalScheduleTimeline,
  ScheduleDashboardStats,
  EventFilter,
  ScheduleApiService,
  WorkflowExecution,
  ScheduleNotification
} from '@/shared/types/scheduledEvents';

// Mock data storage
class MockScheduleData {
  private events: ScheduledEvent[] = [];
  private workflowTemplates: WorkflowTemplate[] = [];
  private scheduleAssignments: ScheduleAssignment[] = [];
  private workflowExecutions: WorkflowExecution[] = [];
  private notifications: ScheduleNotification[] = [];

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize workflow templates
    this.workflowTemplates = [
      {
        id: 'wf-cidr-sync',
        name: 'CIDR Synchronization Protocol',
        description: 'Standard 7-day CIDR synchronization for recipient preparation',
        category: 'Synchronization',
        species: 'Bovine',
        steps: [
          {
            id: 'step-1',
            name: 'CIDR Insertion',
            description: 'Insert CIDR device for synchronization',
            module: 'breeding',
            dayOffset: 0,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'CIDR Insertion',
              description: 'Insert CIDR device using sterile technique',
              estimatedDuration: 15,
              priority: 'High',
              metadata: {
                equipment: ['CIDR device', 'Sterile gloves', 'Lubricant'],
                specialInstructions: 'Ensure proper insertion depth'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-2',
            name: 'GnRH Injection',
            description: 'Administer GnRH injection',
            module: 'injection',
            dayOffset: 0,
            timeOfDay: '08:30',
            dependsOnSteps: ['step-1'],
            eventTemplate: {
              title: 'GnRH Injection',
              description: 'Administer 100μg GnRH intramuscularly',
              estimatedDuration: 10,
              priority: 'High',
              metadata: {
                medication: 'GnRH',
                dosage: '100μg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-3',
            name: 'Ultrasound Check',
            description: 'Monitor follicular development',
            module: 'ultrasound',
            dayOffset: 6,
            timeOfDay: '09:00',
            eventTemplate: {
              title: 'Follicular Development Check',
              description: 'Assess follicle development and CL presence',
              estimatedDuration: 20,
              priority: 'Normal',
              metadata: {
                purpose: 'Follicle Monitoring',
                equipment: ['Ultrasound machine', 'Probe', 'Gel']
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: false
          },
          {
            id: 'step-4',
            name: 'CIDR Removal',
            description: 'Remove CIDR device',
            module: 'breeding',
            dayOffset: 7,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'CIDR Removal',
              description: 'Remove CIDR device and assess for complications',
              estimatedDuration: 10,
              priority: 'High',
              metadata: {
                equipment: ['Sterile gloves'],
                specialInstructions: 'Check for device integrity'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-5',
            name: 'PGF2α Injection',
            description: 'Administer PGF2α injection',
            module: 'injection',
            dayOffset: 7,
            timeOfDay: '08:30',
            dependsOnSteps: ['step-4'],
            eventTemplate: {
              title: 'PGF2α Injection',
              description: 'Administer 25mg PGF2α intramuscularly',
              estimatedDuration: 10,
              priority: 'High',
              metadata: {
                medication: 'PGF2α',
                dosage: '25mg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          }
        ],
        estimatedDuration: 9,
        successRate: 87,
        timesUsed: 45,
        isActive: true,
        createdBy: 'Dr. Sarah Ahmed',
        createdAt: '2024-01-15T08:00:00Z',
        updatedAt: '2024-01-20T10:30:00Z'
      },
      {
        id: 'wf-superovulation',
        name: 'Superovulation Protocol',
        description: 'FSH-based superovulation for multiple embryo recovery',
        category: 'Superovulation',
        species: 'Bovine',
        steps: [
          {
            id: 'step-1',
            name: 'FSH Day 1',
            description: 'First FSH injection',
            module: 'injection',
            dayOffset: 0,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'FSH Injection Day 1',
              description: 'Administer FSH injection - Day 1',
              estimatedDuration: 10,
              priority: 'Critical',
              metadata: {
                medication: 'FSH',
                dosage: '40mg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-2',
            name: 'FSH Day 2',
            description: 'Second FSH injection',
            module: 'injection',
            dayOffset: 1,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'FSH Injection Day 2',
              description: 'Administer FSH injection - Day 2',
              estimatedDuration: 10,
              priority: 'Critical',
              metadata: {
                medication: 'FSH',
                dosage: '32mg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-3',
            name: 'FSH Day 3',
            description: 'Third FSH injection',
            module: 'injection',
            dayOffset: 2,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'FSH Injection Day 3',
              description: 'Administer FSH injection - Day 3',
              estimatedDuration: 10,
              priority: 'Critical',
              metadata: {
                medication: 'FSH',
                dosage: '24mg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-4',
            name: 'FSH Day 4',
            description: 'Fourth FSH injection',
            module: 'injection',
            dayOffset: 3,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'FSH Injection Day 4',
              description: 'Administer FSH injection - Day 4',
              estimatedDuration: 10,
              priority: 'Critical',
              metadata: {
                medication: 'FSH',
                dosage: '16mg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-5',
            name: 'PGF2α Injection',
            description: 'Administer PGF2α with final FSH',
            module: 'injection',
            dayOffset: 4,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'PGF2α + FSH Injection',
              description: 'Administer PGF2α and final FSH injection',
              estimatedDuration: 15,
              priority: 'Critical',
              metadata: {
                medication: 'PGF2α + FSH',
                dosage: '25mg + 8mg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-6',
            name: 'GnRH Injection',
            description: 'Administer GnRH for ovulation induction',
            module: 'injection',
            dayOffset: 5,
            timeOfDay: '08:00',
            eventTemplate: {
              title: 'GnRH Injection',
              description: 'Administer GnRH for ovulation induction',
              estimatedDuration: 10,
              priority: 'Critical',
              metadata: {
                medication: 'GnRH',
                dosage: '100μg',
                route: 'IM'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-7',
            name: 'Embryo Flush',
            description: 'Perform embryo recovery flush',
            module: 'flushing',
            dayOffset: 7,
            timeOfDay: '09:00',
            eventTemplate: {
              title: 'Embryo Recovery Flush',
              description: 'Perform non-surgical embryo recovery',
              estimatedDuration: 45,
              priority: 'Critical',
              metadata: {
                equipment: ['Flush catheter', 'Flush medium', 'Collection filters'],
                specialInstructions: 'Ensure complete recovery'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          }
        ],
        estimatedDuration: 8,
        successRate: 78,
        timesUsed: 23,
        isActive: true,
        createdBy: 'Dr. Mohammed Hassan',
        createdAt: '2024-01-10T09:00:00Z',
        updatedAt: '2024-01-18T14:15:00Z'
      },
      {
        id: 'wf-ai-protocol',
        name: 'AI Protocol Standard',
        description: 'Standard artificial insemination protocol',
        category: 'AI Protocol',
        species: 'All',
        steps: [
          {
            id: 'step-1',
            name: 'Estrus Detection',
            description: 'Detect estrus behavior and signs',
            module: 'breeding',
            dayOffset: 0,
            timeOfDay: '07:00',
            eventTemplate: {
              title: 'Estrus Detection',
              description: 'Assess estrus signs and behavior',
              estimatedDuration: 15,
              priority: 'Normal',
              metadata: {
                specialInstructions: 'Check for standing heat, vulvar discharge'
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-2',
            name: 'Artificial Insemination',
            description: 'Perform artificial insemination',
            module: 'breeding',
            dayOffset: 0,
            timeOfDay: '14:00',
            dependsOnSteps: ['step-1'],
            eventTemplate: {
              title: 'Artificial Insemination',
              description: 'Perform AI using selected semen',
              estimatedDuration: 20,
              priority: 'High',
              metadata: {
                serviceType: 'AI',
                equipment: ['AI gun', 'Semen straw', 'Lubricant', 'Gloves']
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: true
          },
          {
            id: 'step-3',
            name: 'Pregnancy Check',
            description: 'Ultrasound pregnancy diagnosis',
            module: 'ultrasound',
            dayOffset: 35,
            timeOfDay: '09:00',
            eventTemplate: {
              title: 'Pregnancy Diagnosis',
              description: 'Ultrasound examination for pregnancy confirmation',
              estimatedDuration: 15,
              priority: 'Normal',
              metadata: {
                purpose: 'Pregnancy Check',
                equipment: ['Ultrasound machine', 'Rectal probe']
              }
            },
            isOptional: false,
            canSkip: false,
            requiresConfirmation: false
          }
        ],
        estimatedDuration: 36,
        successRate: 65,
        timesUsed: 156,
        isActive: true,
        createdBy: 'Dr. Fatima Al-Zahra',
        createdAt: '2024-01-05T10:00:00Z',
        updatedAt: '2024-01-22T16:45:00Z'
      }
    ];

    // Initialize sample events
    this.generateSampleEvents();
  }

  private generateSampleEvents() {
    const animals = [
      { id: 'animal-1', name: 'Bella', internalNumber: 'C-001' },
      { id: 'animal-2', name: 'Luna', internalNumber: 'C-002' },
      { id: 'animal-3', name: 'Nala', internalNumber: 'B-001' },
      { id: 'animal-4', name: 'Zara', internalNumber: 'B-002' },
      { id: 'animal-5', name: 'Amira', internalNumber: 'C-003' }
    ];

    const technicians = [
      { id: 'tech-1', name: 'Dr. Sarah Ahmed' },
      { id: 'tech-2', name: 'Dr. Mohammed Hassan' },
      { id: 'tech-3', name: 'Tech. Layla Omar' },
      { id: 'tech-4', name: 'Dr. Fatima Al-Zahra' }
    ];

    const modules: ScheduledEvent['module'][] = ['ultrasound', 'injection', 'breeding', 'flushing', 'transfer'];
    const statuses: ScheduledEvent['status'][] = ['Scheduled', 'Completed', 'In Progress', 'Missed'];
    const priorities: ScheduledEvent['priority'][] = ['Low', 'Normal', 'High', 'Critical'];

    // Generate events for the next 14 days
    for (let dayOffset = -3; dayOffset <= 14; dayOffset++) {
      const date = new Date();
      date.setDate(date.getDate() + dayOffset);
      const dateStr = date.toISOString().split('T')[0];

      // Generate 2-5 events per day
      const eventsPerDay = Math.floor(Math.random() * 4) + 2;
      for (let i = 0; i < eventsPerDay; i++) {
        const animal = animals[Math.floor(Math.random() * animals.length)];
        const technician = technicians[Math.floor(Math.random() * technicians.length)];
        const module = modules[Math.floor(Math.random() * modules.length)];
        const priority = priorities[Math.floor(Math.random() * priorities.length)];
        
        let status: ScheduledEvent['status'] = 'Scheduled';
        if (dayOffset < 0) {
          status = Math.random() > 0.2 ? 'Completed' : 'Missed';
        } else if (dayOffset === 0) {
          status = Math.random() > 0.7 ? 'In Progress' : 'Scheduled';
        }

        const event: ScheduledEvent = {
          id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          internalNumber: animal.internalNumber,
          animalId: animal.id,
          animalName: animal.name,
          module,
          title: this.generateEventTitle(module),
          description: this.generateEventDescription(module),
          scheduledDate: dateStr,
          scheduledTime: this.generateRandomTime(),
          estimatedDuration: Math.floor(Math.random() * 30) + 10,
          createdBy: technician.id,
          assignedTo: technician.id,
          assignedToName: technician.name,
          status,
          priority,
          metadata: this.generateEventMetadata(module),
          sendReminder: Math.random() > 0.5,
          reminderMinutes: Math.floor(Math.random() * 60) + 15,
          isOverdue: status === 'Scheduled' && dayOffset < 0,
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
        };

        if (status === 'Completed') {
          event.completedAt = new Date(date.getTime() + Math.random() * 8 * 60 * 60 * 1000).toISOString();
          event.completedBy = technician.id;
          event.completionNotes = 'Completed successfully';
          event.actualDuration = event.estimatedDuration + Math.floor(Math.random() * 10) - 5;
        }

        this.events.push(event);
      }
    }
  }

  private generateEventTitle(module: ScheduledEvent['module']): string {
    const titles: Record<ScheduledEvent['module'], string[]> = {
      ultrasound: ['Pregnancy Check', 'Follicle Monitoring', 'Routine Ultrasound', 'Post-AI Check'],
      injection: ['GnRH Injection', 'PGF2α Injection', 'FSH Injection', 'Vitamin Injection'],
      breeding: ['Artificial Insemination', 'Natural Breeding', 'Estrus Detection', 'CIDR Insertion'],
      flushing: ['Embryo Recovery', 'Uterine Flush', 'Post-Flush Check'],
      transfer: ['Embryo Transfer', 'Fresh Transfer', 'Frozen Transfer'],
      notes: ['Behavioral Observation', 'Health Check', 'Weight Measurement'],
      opu: ['OPU Session', 'Follicle Aspiration', 'Oocyte Collection'],
      vaccinations: ['Annual Vaccination', 'Booster Shot', 'Disease Prevention']
    };

    const modulesTitles = titles[module];
    return modulesTitles[Math.floor(Math.random() * modulesTitles.length)];
  }

  private generateEventDescription(module: ScheduledEvent['module']): string {
    const descriptions: Record<ScheduledEvent['module'], string[]> = {
      ultrasound: ['Perform ultrasound examination', 'Check reproductive status', 'Monitor follicular development'],
      injection: ['Administer medication', 'Hormone injection', 'Therapeutic injection'],
      breeding: ['Perform breeding procedure', 'Artificial insemination', 'Natural service'],
      flushing: ['Embryo recovery procedure', 'Uterine flushing', 'Collection procedure'],
      transfer: ['Embryo transfer procedure', 'Fresh embryo transfer', 'Frozen embryo transfer'],
      notes: ['Record observations', 'Update notes', 'Behavioral assessment'],
      opu: ['Ovum pickup procedure', 'Follicle aspiration', 'Oocyte collection'],
      vaccinations: ['Vaccination procedure', 'Preventive vaccination', 'Health protection']
    };

    const moduleDescriptions = descriptions[module];
    return moduleDescriptions[Math.floor(Math.random() * moduleDescriptions.length)];
  }

  private generateEventMetadata(module: ScheduledEvent['module']): ScheduledEvent['metadata'] {
    const metadata: ScheduledEvent['metadata'] = {};

    switch (module) {
      case 'injection':
        metadata.medication = ['GnRH', 'PGF2α', 'FSH', 'Estradiol'][Math.floor(Math.random() * 4)];
        metadata.dosage = `${Math.floor(Math.random() * 5) + 1}ml`;
        metadata.route = ['IM', 'IV', 'SC'][Math.floor(Math.random() * 3)] as 'IM' | 'IV' | 'SC';
        break;
      case 'ultrasound':
        metadata.purpose = ['Routine', 'Pregnancy Check', 'Follicle Monitoring', 'Post Procedure'][Math.floor(Math.random() * 4)] as any;
        metadata.equipment = ['Ultrasound machine', 'Rectal probe', 'Gel'];
        break;
      case 'breeding':
        metadata.serviceType = ['AI', 'Natural', 'ET'][Math.floor(Math.random() * 3)] as 'AI' | 'Natural' | 'ET';
        metadata.equipment = ['AI gun', 'Semen straw', 'Gloves'];
        break;
      case 'flushing':
        metadata.equipment = ['Flush catheter', 'Flush medium', 'Collection filters'];
        metadata.specialInstructions = 'Ensure complete recovery';
        break;
      case 'transfer':
        metadata.equipment = ['Transfer catheter', 'Transfer medium', 'Warming plate'];
        metadata.specialInstructions = 'Handle embryos carefully';
        break;
    }

    metadata.location = ['Barn A', 'Barn B', 'Treatment Room', 'Laboratory'][Math.floor(Math.random() * 4)];
    metadata.yard = ['Yard 1', 'Yard 2', 'Yard 3', 'Isolation'][Math.floor(Math.random() * 4)];

    return metadata;
  }

  private generateRandomTime(): string {
    const hours = Math.floor(Math.random() * 10) + 7; // 7 AM to 5 PM
    const minutes = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  // Data access methods
  getEvents(): ScheduledEvent[] { return this.events; }
  getWorkflowTemplates(): WorkflowTemplate[] { return this.workflowTemplates; }
  getScheduleAssignments(): ScheduleAssignment[] { return this.scheduleAssignments; }
  getWorkflowExecutions(): WorkflowExecution[] { return this.workflowExecutions; }
  getNotifications(): ScheduleNotification[] { return this.notifications; }

  // Data manipulation methods
  addEvent(event: ScheduledEvent): void { this.events.push(event); }
  updateEvent(id: string, updates: Partial<ScheduledEvent>): void {
    const index = this.events.findIndex(e => e.id === id);
    if (index !== -1) {
      this.events[index] = { ...this.events[index], ...updates, updatedAt: new Date().toISOString() };
    }
  }
  deleteEvent(id: string): void {
    this.events = this.events.filter(e => e.id !== id);
  }

  addWorkflowTemplate(template: WorkflowTemplate): void { this.workflowTemplates.push(template); }
  updateWorkflowTemplate(id: string, updates: Partial<WorkflowTemplate>): void {
    const index = this.workflowTemplates.findIndex(t => t.id === id);
    if (index !== -1) {
      this.workflowTemplates[index] = { ...this.workflowTemplates[index], ...updates, updatedAt: new Date().toISOString() };
    }
  }

  addScheduleAssignment(assignment: ScheduleAssignment): void { this.scheduleAssignments.push(assignment); }
}

// Singleton instance
const mockData = new MockScheduleData();

// Mock API Service Implementation
class MockScheduleService implements ScheduleApiService {
  // Event management
  async getEvents(filter?: EventFilter): Promise<ScheduledEvent[]> {
    await this.delay(300);
    
    let events = mockData.getEvents();
    
    if (filter) {
      events = events.filter(event => {
        if (filter.startDate && event.scheduledDate < filter.startDate) return false;
        if (filter.endDate && event.scheduledDate > filter.endDate) return false;
        if (filter.status && event.status !== filter.status) return false;
        if (filter.priority && event.priority !== filter.priority) return false;
        if (filter.module && event.module !== filter.module) return false;
        if (filter.technicianId && event.assignedTo !== filter.technicianId) return false;
        if (filter.animalId && event.animalId !== filter.animalId) return false;
        if (filter.workflowId && event.metadata?.workflowId !== filter.workflowId) return false;
        return true;
      });
    }
    
    return events.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
  }

  async createEvent(eventData: Omit<ScheduledEvent, 'id' | 'createdAt'>): Promise<ScheduledEvent> {
    await this.delay(500);
    
    const event: ScheduledEvent = {
      ...eventData,
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    
    mockData.addEvent(event);
    return event;
  }

  async updateEvent(id: string, updates: Partial<ScheduledEvent>): Promise<ScheduledEvent> {
    await this.delay(400);
    
    mockData.updateEvent(id, updates);
    const updatedEvent = mockData.getEvents().find(e => e.id === id);
    
    if (!updatedEvent) {
      throw new Error(`Event with id ${id} not found`);
    }
    
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<void> {
    await this.delay(300);
    mockData.deleteEvent(id);
  }

  // Workflow templates
  async getWorkflowTemplates(): Promise<WorkflowTemplate[]> {
    await this.delay(200);
    return mockData.getWorkflowTemplates();
  }

  async createWorkflowTemplate(templateData: Omit<WorkflowTemplate, 'id' | 'createdAt'>): Promise<WorkflowTemplate> {
    await this.delay(600);
    
    const template: WorkflowTemplate = {
      ...templateData,
      id: `wf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    
    mockData.addWorkflowTemplate(template);
    return template;
  }

  async updateWorkflowTemplate(id: string, updates: Partial<WorkflowTemplate>): Promise<WorkflowTemplate> {
    await this.delay(500);
    
    mockData.updateWorkflowTemplate(id, updates);
    const updatedTemplate = mockData.getWorkflowTemplates().find(t => t.id === id);
    
    if (!updatedTemplate) {
      throw new Error(`Workflow template with id ${id} not found`);
    }
    
    return updatedTemplate;
  }

  // Schedule assignments
  async assignWorkflow(assignmentData: Omit<ScheduleAssignment, 'id' | 'createdAt' | 'generatedEvents'>): Promise<ScheduleAssignment> {
    await this.delay(800);
    
    const assignment: ScheduleAssignment = {
      ...assignmentData,
      id: `assignment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      generatedEvents: [],
      createdAt: new Date().toISOString()
    };
    
    // Generate events from workflow template
    if (assignment.workflowTemplateId) {
      const template = mockData.getWorkflowTemplates().find(t => t.id === assignment.workflowTemplateId);
      if (template) {
        const startDate = new Date(assignment.startDate);
        const generatedEvents: string[] = [];
        
        for (const step of template.steps) {
          const eventDate = new Date(startDate);
          eventDate.setDate(eventDate.getDate() + step.dayOffset);
          
          const event: ScheduledEvent = {
            id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            internalNumber: assignment.internalNumber,
            animalId: assignment.animalId,
            animalName: assignment.animalName,
            module: step.module,
            title: step.eventTemplate.title,
            description: step.eventTemplate.description,
            scheduledDate: eventDate.toISOString().split('T')[0],
            scheduledTime: step.timeOfDay,
            estimatedDuration: step.eventTemplate.estimatedDuration,
            createdBy: assignment.assignedBy,
            assignedTo: assignment.assignedTo,
            status: 'Scheduled',
            priority: step.eventTemplate.priority,
            metadata: {
              ...step.eventTemplate.metadata,
              workflowId: assignment.id,
              workflowStepId: step.id
            },
            sendReminder: true,
            reminderMinutes: 30,
            createdAt: new Date().toISOString()
          };
          
          mockData.addEvent(event);
          generatedEvents.push(event.id);
        }
        
        assignment.generatedEvents = generatedEvents;
      }
    }
    
    mockData.addScheduleAssignment(assignment);
    return assignment;
  }

  async assignCustomEvents(events: Partial<ScheduledEvent>[], assignmentDetails: any): Promise<ScheduleAssignment> {
    await this.delay(600);
    
    const assignment: ScheduleAssignment = {
      id: `assignment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      animalId: assignmentDetails.animalId,
      animalName: assignmentDetails.animalName,
      internalNumber: assignmentDetails.internalNumber,
      assignedBy: assignmentDetails.assignedBy,
      assignedTo: assignmentDetails.assignedTo,
      startDate: assignmentDetails.startDate,
      status: 'Active',
      progress: 0,
      generatedEvents: [],
      createdAt: new Date().toISOString()
    };
    
    const generatedEvents: string[] = [];
    
    for (const eventData of events) {
      const event: ScheduledEvent = {
        id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        internalNumber: assignment.internalNumber,
        animalId: assignment.animalId,
        animalName: assignment.animalName,
        module: eventData.module!,
        title: eventData.title!,
        description: eventData.description,
        scheduledDate: eventData.scheduledDate!,
        scheduledTime: eventData.scheduledTime,
        estimatedDuration: eventData.estimatedDuration || 30,
        createdBy: assignment.assignedBy,
        assignedTo: assignment.assignedTo,
        status: 'Scheduled',
        priority: eventData.priority || 'Normal',
        metadata: eventData.metadata,
        sendReminder: true,
        reminderMinutes: 30,
        createdAt: new Date().toISOString()
      };
      
      mockData.addEvent(event);
      generatedEvents.push(event.id);
    }
    
    assignment.generatedEvents = generatedEvents;
    mockData.addScheduleAssignment(assignment);
    return assignment;
  }

  // Technician schedules
  async getTechnicianSchedule(technicianId: string, date: string): Promise<TechnicianSchedule> {
    await this.delay(400);
    
    const events = mockData.getEvents().filter(e => 
      e.assignedTo === technicianId && e.scheduledDate === date
    );
    
    const technicians = [
      { id: 'tech-1', name: 'Dr. Sarah Ahmed' },
      { id: 'tech-2', name: 'Dr. Mohammed Hassan' },
      { id: 'tech-3', name: 'Tech. Layla Omar' },
      { id: 'tech-4', name: 'Dr. Fatima Al-Zahra' }
    ];
    
    const technician = technicians.find(t => t.id === technicianId);
    
    const totalDuration = events.reduce((sum, e) => sum + (e.estimatedDuration || 0), 0);
    const completedEvents = events.filter(e => e.status === 'Completed').length;
    const overdueEvents = events.filter(e => e.isOverdue).length;
    const highPriorityEvents = events.filter(e => e.priority === 'High' || e.priority === 'Critical').length;
    
    return {
      technicianId,
      technicianName: technician?.name || 'Unknown',
      date,
      scheduledEvents: events,
      workload: {
        totalEvents: events.length,
        totalDuration,
        highPriorityEvents,
        overdueEvents
      },
      isAvailable: events.length < 8, // Assume max 8 events per day
      completionRate: events.length > 0 ? (completedEvents / events.length) * 100 : 0,
      avgDelayMinutes: Math.floor(Math.random() * 15), // Mock delay
      alerts: [
        ...(overdueEvents > 0 ? [{
          type: 'Overdue' as const,
          message: `${overdueEvents} overdue event(s)`,
          severity: 'High' as const
        }] : []),
        ...(totalDuration > 480 ? [{
          type: 'Heavy Workload' as const,
          message: 'Heavy workload today',
          severity: 'Medium' as const
        }] : [])
      ]
    };
  }

  async getTechnicianWorkload(technicianId: string, startDate: string, endDate: string): Promise<any> {
    await this.delay(500);
    
    const events = mockData.getEvents().filter(e => 
      e.assignedTo === technicianId && 
      e.scheduledDate >= startDate && 
      e.scheduledDate <= endDate
    );
    
    // Group by date
    const workloadByDate: Record<string, any> = {};
    
    events.forEach(event => {
      if (!workloadByDate[event.scheduledDate]) {
        workloadByDate[event.scheduledDate] = {
          date: event.scheduledDate,
          events: [],
          totalDuration: 0,
          eventCount: 0
        };
      }
      
      workloadByDate[event.scheduledDate].events.push(event);
      workloadByDate[event.scheduledDate].totalDuration += event.estimatedDuration || 0;
      workloadByDate[event.scheduledDate].eventCount++;
    });
    
    return {
      technicianId,
      startDate,
      endDate,
      dailyWorkload: Object.values(workloadByDate),
      summary: {
        totalEvents: events.length,
        totalDuration: events.reduce((sum, e) => sum + (e.estimatedDuration || 0), 0),
        avgEventsPerDay: events.length / 7, // Assuming 7 days
        completionRate: events.filter(e => e.status === 'Completed').length / events.length * 100
      }
    };
  }

  // Animal timelines
  async getAnimalTimeline(animalId: string): Promise<AnimalScheduleTimeline> {
    await this.delay(400);
    
    const events = mockData.getEvents().filter(e => e.animalId === animalId);
    const assignments = mockData.getScheduleAssignments().filter(a => a.animalId === animalId);
    
    const animal = {
      id: animalId,
      name: events[0]?.animalName || 'Unknown',
      internalNumber: events[0]?.internalNumber || 'Unknown'
    };
    
    const activeWorkflows = assignments
      .filter(a => a.status === 'Active')
      .map(a => ({
        id: a.id,
        name: a.workflowTemplateName || 'Custom Workflow',
        progress: a.progress,
        currentStep: 'Step 1', // Mock current step
        nextEvent: events.find(e => e.metadata?.workflowId === a.id && e.status === 'Scheduled')
      }));
    
    const completedEvents = events.filter(e => e.status === 'Completed').length;
    const upcomingEvents = events.filter(e => e.status === 'Scheduled' && new Date(e.scheduledDate) > new Date()).length;
    const overdueEvents = events.filter(e => e.isOverdue).length;
    
    const nextCriticalEvent = events
      .filter(e => e.priority === 'Critical' && e.status === 'Scheduled')
      .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())[0];
    
    const recentActivity = events
      .filter(e => e.status === 'Completed' || e.status === 'Missed')
      .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
      .slice(0, 5)
      .map(e => ({
        date: e.scheduledDate,
        event: e.title,
        technician: e.assignedToName || 'Unknown',
        status: e.status as 'Completed' | 'Missed' | 'Cancelled'
      }));
    
    return {
      animalId,
      animalName: animal.name,
      internalNumber: animal.internalNumber,
      events: events.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()),
      activeWorkflows,
      totalEvents: events.length,
      completedEvents,
      upcomingEvents,
      overdueEvents,
      nextCriticalEvent,
      recentActivity
    };
  }

  // Dashboard and reports
  async getDashboardStats(date?: string): Promise<ScheduleDashboardStats> {
    await this.delay(300);
    
    const targetDate = date || new Date().toISOString().split('T')[0];
    const todayEvents = mockData.getEvents().filter(e => e.scheduledDate === targetDate);
    const allEvents = mockData.getEvents();
    
    const completedToday = todayEvents.filter(e => e.status === 'Completed').length;
    const pendingToday = todayEvents.filter(e => e.status === 'Scheduled').length;
    const overdueToday = todayEvents.filter(e => e.isOverdue).length;
    const criticalToday = todayEvents.filter(e => e.priority === 'Critical').length;
    
    const uniqueTechnicians = [...new Set(allEvents.map(e => e.assignedTo))];
    const uniqueAnimals = [...new Set(allEvents.map(e => e.animalId))];
    const activeWorkflows = mockData.getScheduleAssignments().filter(a => a.status === 'Active').length;
    
    return {
      today: {
        totalEvents: todayEvents.length,
        completedEvents: completedToday,
        pendingEvents: pendingToday,
        overdueEvents: overdueToday,
        criticalEvents: criticalToday
      },
      technicians: {
        totalTechnicians: uniqueTechnicians.length,
        availableTechnicians: Math.floor(uniqueTechnicians.length * 0.8),
        overloadedTechnicians: Math.floor(uniqueTechnicians.length * 0.2),
        avgWorkload: todayEvents.length / uniqueTechnicians.length
      },
      animals: {
        totalAnimals: uniqueAnimals.length,
        animalsWithSchedule: Math.floor(uniqueAnimals.length * 0.9),
        activeWorkflows,
        completionRate: allEvents.length > 0 ? (allEvents.filter(e => e.status === 'Completed').length / allEvents.length) * 100 : 0
      },
      alerts: {
        equipmentIssues: Math.floor(Math.random() * 3),
        scheduleConflicts: Math.floor(Math.random() * 2),
        overdueEvents: overdueToday,
        highPriorityEvents: todayEvents.filter(e => e.priority === 'High' || e.priority === 'Critical').length
      }
    };
  }

  async generateReport(type: string, params: any): Promise<any> {
    await this.delay(1000);
    
    switch (type) {
      case 'technician-performance':
        return {
          type: 'technician-performance',
          generatedAt: new Date().toISOString(),
          data: 'Mock technician performance report data'
        };
      case 'animal-schedule':
        return {
          type: 'animal-schedule',
          generatedAt: new Date().toISOString(),
          data: 'Mock animal schedule report data'
        };
      case 'workflow-efficiency':
        return {
          type: 'workflow-efficiency',
          generatedAt: new Date().toISOString(),
          data: 'Mock workflow efficiency report data'
        };
      default:
        throw new Error(`Unknown report type: ${type}`);
    }
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const mockScheduleService = new MockScheduleService();
export default mockScheduleService; 