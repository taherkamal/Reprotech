import { 
  PlannedReproAction, 
  CreatePlannedActionRequest, 
  UpdatePlannedActionRequest, 
  CompletePlannedActionRequest,
  TreatmentCalendarEvent,
  TreatmentCalendarFilters,
  TreatmentPlanSummary,
  ConflictInfo,
  DailySchedule,
  WeeklySchedule,
  MonthlySchedule,
  CalendarSlot
} from '../shared/types/reproduction/PlannedReproAction';

// Mock data storage
let plannedActions: PlannedReproAction[] = [
  {
    id: 'PA-2025-001',
    animalId: 'AN-2024-001',
    source: 'AI',
    title: 'Follicle Check - Superovulation Protocol',
    description: 'Monitor follicle development for superovulation cycle day 3',
    assignedBy: 'AI-System',
    plannedDate: new Date('2025-01-15T09:00:00'),
    timeSlot: '09:00-09:30',
    priority: 'High',
    targetModule: 'Ultrasound',
    confirmed: false,
    notes: 'AI suggested based on current hormone protocol',
    linkedAISuggestionId: 'AIS-2025-001',
    status: 'Pending',
    createdAt: new Date('2025-01-12T14:30:00'),
    updatedAt: new Date('2025-01-12T14:30:00'),
    estimatedDuration: 30,
    location: 'Ultrasound Room A',
    equipment: ['Ultrasound Machine', 'Probe Cover'],
    prerequisites: ['Animal must be fasted 2 hours']
  },
  {
    id: 'PA-2025-002',
    animalId: 'AN-2024-002',
    source: 'Manual',
    title: 'FSH Injection - Day 4',
    description: 'Fourth FSH injection for superovulation protocol',
    assignedBy: 'dr.johnson',
    plannedDate: new Date('2025-01-15T16:00:00'),
    timeSlot: '16:00-16:15',
    priority: 'Medium',
    targetModule: 'Injection',
    confirmed: true,
    notes: 'Reduce dose if follicles >15mm',
    status: 'Pending',
    createdAt: new Date('2025-01-10T08:00:00'),
    updatedAt: new Date('2025-01-12T10:15:00'),
    estimatedDuration: 15,
    location: 'Treatment Room B',
    equipment: ['Syringe', 'FSH Vial'],
    prerequisites: ['Check follicle size first']
  },
  {
    id: 'PA-2025-003',
    animalId: 'AN-2024-003',
    source: 'Protocol',
    title: 'Embryo Flushing Procedure',
    description: 'Non-surgical embryo collection from superovulated donor',
    assignedBy: 'dr.smith',
    plannedDate: new Date('2025-01-16T14:00:00'),
    timeSlot: '14:00-15:30',
    priority: 'Urgent',
    targetModule: 'Flushing',
    confirmed: true,
    status: 'Pending',
    createdAt: new Date('2025-01-08T16:20:00'),
    updatedAt: new Date('2025-01-13T09:45:00'),
    estimatedDuration: 90,
    location: 'Surgical Suite',
    equipment: ['Catheter', 'Flushing Medium', 'Collection Dish'],
    prerequisites: ['Animal must ovulate within 24-48 hours']
  },
  {
    id: 'PA-2025-004',
    animalId: 'AN-2024-004',
    source: 'AI',
    title: 'Breeding - Optimal Window',
    description: 'Natural breeding during estrus peak',
    assignedBy: 'AI-System',
    plannedDate: new Date('2025-01-14T11:00:00'),
    timeSlot: '11:00-11:30',
    priority: 'High',
    targetModule: 'Breeding',
    confirmed: false,
    notes: 'AI detected optimal breeding window based on hormone levels',
    linkedAISuggestionId: 'AIS-2025-002',
    status: 'Pending',
    createdAt: new Date('2025-01-13T07:15:00'),
    updatedAt: new Date('2025-01-13T07:15:00'),
    estimatedDuration: 30,
    location: 'Breeding Pen 3',
    equipment: ['Bull Selection Required'],
    prerequisites: ['Confirm estrus behavior']
  },
  {
    id: 'PA-2025-005',
    animalId: 'AN-2024-005',
    source: 'Manual',
    title: 'Embryo Transfer - Fresh',
    description: 'Transfer fresh embryo to synchronized recipient',
    assignedBy: 'dr.wilson',
    plannedDate: new Date('2025-01-17T10:00:00'),
    timeSlot: '10:00-10:45',
    priority: 'High',
    targetModule: 'Transfer',
    confirmed: true,
    status: 'Pending',
    createdAt: new Date('2025-01-12T13:00:00'),
    updatedAt: new Date('2025-01-13T11:30:00'),
    estimatedDuration: 45,
    location: 'Transfer Room',
    equipment: ['Transfer Gun', 'Embryo', 'Speculum'],
    prerequisites: ['Recipient must be synchronized', 'Embryo quality >Grade 6']
  },
  {
    id: 'PA-2025-006',
    animalId: 'AN-2024-001',
    source: 'AI',
    title: 'Pregnancy Check - Day 30',
    description: 'Ultrasound pregnancy confirmation at 30 days post-transfer',
    assignedBy: 'AI-System',
    plannedDate: new Date('2025-02-16T09:30:00'),
    timeSlot: '09:30-10:00',
    priority: 'Medium',
    targetModule: 'Ultrasound',
    confirmed: false,
    notes: 'Automated follow-up scheduled by AI system',
    linkedAISuggestionId: 'AIS-2025-003',
    status: 'Pending',
    createdAt: new Date('2025-01-17T15:00:00'),
    updatedAt: new Date('2025-01-17T15:00:00'),
    estimatedDuration: 30,
    location: 'Ultrasound Room A',
    equipment: ['Ultrasound Machine', 'Pregnancy Probe'],
    prerequisites: ['Animal must be 30±2 days post-transfer']
  }
];

// Mock animal data for calendar events
const mockAnimals = [
  {
    id: 'AN-2024-001',
    name: 'Bella',
    internalNumber: 'D-2024-001',
    species: 'Bovine',
    reproductionType: 'Donor' as const
  },
  {
    id: 'AN-2024-002',
    name: 'Luna',
    internalNumber: 'D-2024-002',
    species: 'Bovine',
    reproductionType: 'Donor' as const
  },
  {
    id: 'AN-2024-003',
    name: 'Sophie',
    internalNumber: 'D-2024-003',
    species: 'Bovine',
    reproductionType: 'Donor' as const
  },
  {
    id: 'AN-2024-004',
    name: 'Maya',
    internalNumber: 'R-2024-001',
    species: 'Bovine',
    reproductionType: 'Recipient' as const
  },
  {
    id: 'AN-2024-005',
    name: 'Zara',
    internalNumber: 'R-2024-002',
    species: 'Bovine',
    reproductionType: 'Recipient' as const
  }
];

class PlannedReproActionService {
  // CRUD Operations
  async getAllPlannedActions(): Promise<PlannedReproAction[]> {
    await this.simulateDelay();
    return [...plannedActions];
  }

  async getPlannedActionById(id: string): Promise<PlannedReproAction | null> {
    await this.simulateDelay();
    return plannedActions.find(action => action.id === id) || null;
  }

  async getPlannedActionsByAnimal(animalId: string): Promise<PlannedReproAction[]> {
    await this.simulateDelay();
    return plannedActions.filter(action => action.animalId === animalId);
  }

  async getPlannedActionsByDateRange(startDate: Date, endDate: Date): Promise<PlannedReproAction[]> {
    await this.simulateDelay();
    return plannedActions.filter(action => 
      action.plannedDate >= startDate && action.plannedDate <= endDate
    );
  }

  async createPlannedAction(request: CreatePlannedActionRequest): Promise<PlannedReproAction> {
    await this.simulateDelay();
    
    const newAction: PlannedReproAction = {
      id: `PA-${new Date().getFullYear()}-${String(plannedActions.length + 1).padStart(3, '0')}`,
      ...request,
      confirmed: false,
      status: 'Pending',
      assignedBy: 'current_user', // TODO: Get from auth context
      createdAt: new Date(),
      updatedAt: new Date()
    };

    plannedActions.push(newAction);
    return newAction;
  }

  async updatePlannedAction(request: UpdatePlannedActionRequest): Promise<PlannedReproAction | null> {
    await this.simulateDelay();
    
    const actionIndex = plannedActions.findIndex(action => action.id === request.id);
    if (actionIndex === -1) return null;

    const currentAction = plannedActions[actionIndex];
    
    // Track reschedule history if date changed
    const rescheduleHistory = [...(currentAction.rescheduleHistory || [])];
    if (request.plannedDate && request.plannedDate.getTime() !== currentAction.plannedDate.getTime()) {
      rescheduleHistory.push({
        id: `RS-${Date.now()}`,
        previousDate: currentAction.plannedDate,
        newDate: request.plannedDate,
        reason: 'Manual reschedule',
        rescheduledBy: 'user', // In real app, get from auth context
        rescheduledAt: new Date()
      });
    }

    const updatedAction: PlannedReproAction = {
      ...currentAction,
      ...request,
      rescheduleHistory,
      updatedAt: new Date()
    };

    plannedActions[actionIndex] = updatedAction;
    return updatedAction;
  }

  async completePlannedAction(request: CompletePlannedActionRequest): Promise<PlannedReproAction | null> {
    await this.simulateDelay();
    
    const actionIndex = plannedActions.findIndex(action => action.id === request.id);
    if (actionIndex === -1) return null;

    const completedAction: PlannedReproAction = {
      ...plannedActions[actionIndex],
      status: 'Completed',
      completedAt: new Date(),
      completedBy: request.completedBy,
      notes: plannedActions[actionIndex].notes 
        ? `${plannedActions[actionIndex].notes}\n\nCompletion: ${request.completionNotes || 'No additional notes'}`
        : request.completionNotes || 'Completed successfully',
      updatedAt: new Date()
    };

    plannedActions[actionIndex] = completedAction;
    return completedAction;
  }

  async deletePlannedAction(id: string): Promise<boolean> {
    await this.simulateDelay();
    
    const actionIndex = plannedActions.findIndex(action => action.id === id);
    if (actionIndex === -1) return false;

    plannedActions.splice(actionIndex, 1);
    return true;
  }

  // Calendar-specific methods
  async getTreatmentCalendarEvents(
    startDate: Date, 
    endDate: Date, 
    filters?: Partial<TreatmentCalendarFilters>
  ): Promise<TreatmentCalendarEvent[]> {
    await this.simulateDelay();
    
    let filteredActions = plannedActions.filter(action => 
      action.plannedDate >= startDate && action.plannedDate <= endDate
    );

    // Apply filters
    if (filters) {
      if (filters.modules && filters.modules.length > 0) {
        filteredActions = filteredActions.filter(action => 
          filters.modules!.includes(action.targetModule)
        );
      }
      
      if (filters.priorities && filters.priorities.length > 0) {
        filteredActions = filteredActions.filter(action => 
          filters.priorities!.includes(action.priority)
        );
      }
      
      if (filters.sources && filters.sources.length > 0) {
        filteredActions = filteredActions.filter(action => 
          filters.sources!.includes(action.source)
        );
      }
      
      if (filters.statuses && filters.statuses.length > 0) {
        filteredActions = filteredActions.filter(action => 
          filters.statuses!.includes(action.status)
        );
      }
      
      if (filters.confirmed !== null && filters.confirmed !== undefined) {
        filteredActions = filteredActions.filter(action => 
          action.confirmed === filters.confirmed
        );
      }
    }

    // Convert to calendar events with animal data
    const events: TreatmentCalendarEvent[] = filteredActions.map(action => {
      const animal = mockAnimals.find(a => a.id === action.animalId);
      if (!animal) {
        console.warn(`Animal not found for action ${action.id}`);
      }

      // Detect conflicts
      const conflicts = this.detectConflicts(action, filteredActions);

      return {
        id: action.id,
        action,
        animal: animal || {
          id: action.animalId,
          name: 'Unknown',
          internalNumber: 'N/A',
          species: 'Unknown',
          reproductionType: 'Donor'
        },
        conflicts: conflicts.length > 0 ? conflicts : undefined
      };
    });

    return events;
  }

  async getTreatmentPlanSummary(animalId: string): Promise<TreatmentPlanSummary> {
    await this.simulateDelay();
    
    const animalActions = plannedActions.filter(action => action.animalId === animalId);
    
    const pendingActions = animalActions.filter(action => action.status === 'Pending');
    const completedActions = animalActions.filter(action => action.status === 'Completed');
    const cancelledActions = animalActions.filter(action => action.status === 'Cancelled');
    const upcomingUrgent = pendingActions.filter(action => 
      action.priority === 'Urgent' && action.plannedDate > new Date()
    );
    
    const futureActions = pendingActions.filter(action => action.plannedDate > new Date());
    const nextActionDate = futureActions.length > 0 
      ? new Date(Math.min(...futureActions.map(a => a.plannedDate.getTime())))
      : undefined;
    
    const lastCompletedAction = completedActions
      .filter(action => action.completedAt)
      .sort((a, b) => (b.completedAt!.getTime() - a.completedAt!.getTime()))[0];

    return {
      animalId,
      totalActions: animalActions.length,
      pendingActions: pendingActions.length,
      completedActions: completedActions.length,
      cancelledActions: cancelledActions.length,
      upcomingUrgent: upcomingUrgent.length,
      nextActionDate,
      lastCompletedDate: lastCompletedAction?.completedAt
    };
  }

  async getDailySchedule(date: Date): Promise<DailySchedule> {
    await this.simulateDelay();
    
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    const dayActions = plannedActions.filter(action => 
      action.plannedDate >= dayStart && action.plannedDate <= dayEnd
    );
    
    const completedActions = dayActions.filter(action => action.status === 'Completed');
    const pendingActions = dayActions.filter(action => action.status === 'Pending');
    
    // Generate time slots (8 AM to 6 PM, 30-minute slots)
    const slots: CalendarSlot[] = [];
    for (let hour = 8; hour < 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const slotTime = new Date(date);
        slotTime.setHours(hour, minute, 0, 0);
        
        const slotActions = dayActions.filter(action => {
          const actionHour = action.plannedDate.getHours();
          const actionMinute = action.plannedDate.getMinutes();
          return actionHour === hour && Math.abs(actionMinute - minute) < 30;
        });
        
        slots.push({
          datetime: slotTime,
          duration: 30,
          available: slotActions.length < 2, // Max 2 concurrent actions
          conflicts: slotActions.length > 1 ? [{
            type: 'TimeOverlap',
            description: 'Multiple actions scheduled',
            conflictingActionId: slotActions[1]?.id || '',
            severity: 'Warning'
          }] : [],
          capacity: 2,
          currentBookings: slotActions.length
        });
      }
    }
    
    return {
      date,
      slots,
      totalActions: dayActions.length,
      completedActions: completedActions.length,
      pendingActions: pendingActions.length,
      conflicts: slots.filter(slot => slot.conflicts.length > 0).length,
      utilization: Math.round((dayActions.length / slots.length) * 100)
    };
  }

  // Conflict detection
  private detectConflicts(action: PlannedReproAction, allActions: PlannedReproAction[]): ConflictInfo[] {
    const conflicts: ConflictInfo[] = [];
    
    // Check for time overlaps
    const actionStart = action.plannedDate;
    const actionEnd = new Date(actionStart.getTime() + (action.estimatedDuration || 30) * 60000);
    
    allActions.forEach(otherAction => {
      if (otherAction.id === action.id) return;
      
      const otherStart = otherAction.plannedDate;
      const otherEnd = new Date(otherStart.getTime() + (otherAction.estimatedDuration || 30) * 60000);
      
      // Check time overlap
      if (actionStart < otherEnd && actionEnd > otherStart) {
        conflicts.push({
          type: 'TimeOverlap',
          description: `Overlaps with ${otherAction.title}`,
          conflictingActionId: otherAction.id,
          severity: 'Warning'
        });
      }
      
      // Check same animal scheduling conflict
      if (otherAction.animalId === action.animalId && 
          Math.abs(actionStart.getTime() - otherStart.getTime()) < 2 * 60 * 60 * 1000) { // 2 hours
        conflicts.push({
          type: 'AnimalUnavailable',
          description: `Same animal has another procedure within 2 hours`,
          conflictingActionId: otherAction.id,
          severity: 'Error'
        });
      }
    });
    
    return conflicts;
  }

  // Utility methods
  private async simulateDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 300));
  }

  // Generate AI-linked planned action from AI suggestion
  async createFromAISuggestion(
    aiSuggestionId: string,
    animalId: string,
    title: string,
    targetModule: 'Ultrasound' | 'Injection' | 'Flushing' | 'Transfer' | 'Breeding',
    plannedDate: Date,
    priority: 'Low' | 'Medium' | 'High' | 'Urgent' = 'Medium'
  ): Promise<PlannedReproAction> {
    const request: CreatePlannedActionRequest = {
      animalId,
      source: 'AI',
      title,
      description: `Auto-generated from AI suggestion ${aiSuggestionId}`,
      plannedDate,
      priority,
      targetModule,
      linkedAISuggestionId: aiSuggestionId,
      estimatedDuration: this.getEstimatedDuration(targetModule)
    };

    return this.createPlannedAction(request);
  }

  private getEstimatedDuration(module: string): number {
    const durations = {
      'Ultrasound': 30,
      'Injection': 15,
      'Flushing': 90,
      'Transfer': 45,
      'Breeding': 30
    };
    return durations[module as keyof typeof durations] || 30;
  }
}

export const plannedReproActionService = new PlannedReproActionService();
export default plannedReproActionService; 
