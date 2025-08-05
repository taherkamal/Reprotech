import { 
  Animal, 
  ReproEvent, 
  AISuggestion, 
  AIProtocolRule, 
  getApplicableRules, 
  protocolRules 
} from '../protocols/protocols';

export interface AnimalAnalysisResult {
  animalId: string;
  suggestions: AISuggestion[];
  nextRecommendedAction?: AISuggestion;
  ruleMatches: number;
  lastAnalyzed: Date;
}

export interface BulkAnalysisResult {
  totalAnimals: number;
  animalsWithSuggestions: number;
  totalSuggestions: number;
  highPrioritySuggestions: number;
  results: AnimalAnalysisResult[];
}

/**
 * Analyzes a single animal against all applicable protocol rules
 * @param animal - The animal to analyze
 * @param events - All reproduction events for this animal
 * @returns Analysis result with suggestions
 */
export const analyzeAnimalProtocols = (
  animal: Animal, 
  events: ReproEvent[]
): AnimalAnalysisResult => {
  const applicableRules = getApplicableRules(animal);
  const suggestions: AISuggestion[] = [];
  
  // Check each rule against the animal's events
  for (const rule of applicableRules) {
    try {
      // Check if rule condition is met
      if (rule.condition(events, animal)) {
        // Check cooldown period
        if (rule.cooldownHours && hasRecentSuggestionForRule(events, rule.id, rule.cooldownHours)) {
          continue; // Skip if within cooldown period
        }
        
        // Generate suggestion
        const suggestion = rule.suggestion(events, animal);
        
        // Add metadata
        suggestion.createdAt = new Date();
        if (!suggestion.expiresAt) {
          suggestion.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // Default 24 hours
        }
        
        suggestions.push(suggestion);
      }
    } catch (error) {
      console.error(`Error processing rule ${rule.id} for animal ${animal.id}:`, error);
    }
  }
  
  // Sort suggestions by priority and confidence
  suggestions.sort((a, b) => {
    const priorityOrder = { 'URGENT': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.confidence - a.confidence;
  });
  
  return {
    animalId: animal.id,
    suggestions,
    nextRecommendedAction: suggestions[0] || undefined,
    ruleMatches: suggestions.length,
    lastAnalyzed: new Date()
  };
};

/**
 * Analyzes multiple animals in bulk
 * @param animals - Array of animals to analyze
 * @param eventsByAnimal - Map of animal ID to their events
 * @returns Bulk analysis results
 */
export const analyzeBulkAnimals = (
  animals: Animal[], 
  eventsByAnimal: Map<string, ReproEvent[]>
): BulkAnalysisResult => {
  const results: AnimalAnalysisResult[] = [];
  let totalSuggestions = 0;
  let highPrioritySuggestions = 0;
  
  for (const animal of animals) {
    const events = eventsByAnimal.get(animal.id) || [];
    const analysis = analyzeAnimalProtocols(animal, events);
    
    results.push(analysis);
    totalSuggestions += analysis.suggestions.length;
    
    // Count high priority suggestions
    highPrioritySuggestions += analysis.suggestions.filter(s => 
      s.priority === 'HIGH' || s.priority === 'URGENT'
    ).length;
  }
  
  return {
    totalAnimals: animals.length,
    animalsWithSuggestions: results.filter(r => r.suggestions.length > 0).length,
    totalSuggestions,
    highPrioritySuggestions,
    results
  };
};

/**
 * Filters animals based on AI suggestion criteria
 * @param animals - Array of animals to filter
 * @param eventsByAnimal - Map of animal ID to their events
 * @param filters - Filter criteria
 * @returns Filtered animals with their analysis
 */
export const filterAnimalsWithSuggestions = (
  animals: Animal[],
  eventsByAnimal: Map<string, ReproEvent[]>,
  filters: {
    hasAISuggestions?: boolean;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    reproductionType?: 'Donor' | 'Recipient' | 'Breeding';
    actionType?: 'INJECTION' | 'ULTRASOUND' | 'FLUSHING' | 'TRANSFER' | 'BREEDING';
    minConfidence?: number;
  } = {}
): { animal: Animal; analysis: AnimalAnalysisResult }[] => {
  const results: { animal: Animal; analysis: AnimalAnalysisResult }[] = [];
  
  for (const animal of animals) {
    // Apply animal-level filters
    if (filters.reproductionType && animal.reproductionType !== filters.reproductionType) {
      continue;
    }
    
    const events = eventsByAnimal.get(animal.id) || [];
    const analysis = analyzeAnimalProtocols(animal, events);
    
    // Apply suggestion-level filters
    if (filters.hasAISuggestions && analysis.suggestions.length === 0) {
      continue;
    }
    
    if (filters.priority) {
      const hasMatchingPriority = analysis.suggestions.some(s => s.priority === filters.priority);
      if (!hasMatchingPriority) continue;
    }
    
    if (filters.actionType) {
      const hasMatchingAction = analysis.suggestions.some(s => s.recommendedAction === filters.actionType);
      if (!hasMatchingAction) continue;
    }
    
    if (filters.minConfidence) {
      const hasHighConfidence = analysis.suggestions.some(s => s.confidence >= filters.minConfidence!);
      if (!hasHighConfidence) continue;
    }
    
    results.push({ animal, analysis });
  }
  
  return results;
};

/**
 * Gets pending AI suggestions for an animal
 * @param events - Animal's reproduction events
 * @param includeExpired - Whether to include expired suggestions
 * @returns Active AI suggestions
 */
export const getPendingAISuggestions = (
  events: ReproEvent[], 
  includeExpired: boolean = false
): AISuggestion[] => {
  const aiSuggestions = events
    .filter(e => e.eventType === 'AI_SUGGESTION')
    .map(e => e.moduleData as AISuggestion)
    .filter(s => s && !s.veterinarianApproved);
  
  if (includeExpired) {
    return aiSuggestions;
  }
  
  const now = new Date();
  return aiSuggestions.filter(s => !s.expiresAt || new Date(s.expiresAt) > now);
};

/**
 * Checks if there's a recent suggestion for a specific rule
 * @param events - Animal's reproduction events
 * @param ruleId - Rule ID to check
 * @param cooldownHours - Cooldown period in hours
 * @returns Whether there's a recent suggestion
 */
export const hasRecentSuggestionForRule = (
  events: ReproEvent[],
  ruleId: string,
  cooldownHours: number
): boolean => {
  const now = new Date();
  const cooldownMs = cooldownHours * 60 * 60 * 1000;
  
  return events.some(e => 
    e.eventType === 'AI_SUGGESTION' &&
    e.moduleData?.ruleId === ruleId &&
    (now.getTime() - new Date(e.eventDate).getTime()) < cooldownMs
  );
};

/**
 * Generates summary statistics for AI suggestions
 * @param suggestions - Array of AI suggestions
 * @returns Summary statistics
 */
export const generateSuggestionStats = (suggestions: AISuggestion[]) => {
  const stats = {
    total: suggestions.length,
    byPriority: {
      URGENT: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0
    },
    byAction: {
      INJECTION: 0,
      ULTRASOUND: 0,
      FLUSHING: 0,
      TRANSFER: 0,
      BREEDING: 0,
      WAIT: 0
    },
    averageConfidence: 0,
    expired: 0,
    approved: 0
  };
  
  if (suggestions.length === 0) return stats;
  
  let totalConfidence = 0;
  const now = new Date();
  
  suggestions.forEach(suggestion => {
    stats.byPriority[suggestion.priority]++;
    stats.byAction[suggestion.recommendedAction]++;
    totalConfidence += suggestion.confidence;
    
    if (suggestion.expiresAt && new Date(suggestion.expiresAt) < now) {
      stats.expired++;
    }
    
    if (suggestion.veterinarianApproved) {
      stats.approved++;
    }
  });
  
  stats.averageConfidence = totalConfidence / suggestions.length;
  
  return stats;
};

/**
 * Mock function to simulate getting animal reproduction events
 * In a real implementation, this would fetch from the actual ReproEvents API
 */
export const getMockAnimalEvents = (animalId: string): ReproEvent[] => {
  const mockEvents: ReproEvent[] = [
    {
      id: `event-${animalId}-1`,
      animalId,
      eventType: 'ULTRASOUND',
      eventDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      moduleData: {
        examType: 'Follicle Check',
        duration: 15,
        cost: 75
      },
      technicianId: 'tech-1',
      source: 'ULTRASOUND',
      priority: 'MEDIUM',
      findings: {
        follicleSize: 14,
        uterusStatus: 'Good',
        clPresence: false,
        quality: 8
      }
    },
    {
      id: `event-${animalId}-2`,
      animalId,
      eventType: 'INJECTION',
      eventDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      moduleData: {
        medication: 'GnRH',
        dosage: '2ml',
        route: 'IM'
      },
      technicianId: 'tech-2',
      source: 'INJECTION',
      priority: 'HIGH'
    }
  ];
  
  return mockEvents;
};

/**
 * Mock function to simulate getting multiple animals
 * In a real implementation, this would fetch from the actual Animals API
 */
export const getMockAnimals = (): Animal[] => {
  return [
    {
      id: 'animal-1',
      name: 'Bella',
      internalNumber: 'RT-D-001234',
      reproductionType: 'Recipient',
      species: 'Bovine',
      age: 4,
      breed: 'Holstein',
      currentStatus: 'Ready for Sync'
    },
    {
      id: 'animal-2',
      name: 'Luna',
      internalNumber: 'RT-D-001235',
      reproductionType: 'Donor',
      species: 'Camel',
      age: 6,
      breed: 'Dromedary',
      currentStatus: 'Superovulation'
    },
    {
      id: 'animal-3',
      name: 'Star',
      internalNumber: 'RT-B-001236',
      reproductionType: 'Breeding',
      species: 'Bovine',
      age: 3,
      breed: 'Angus',
      currentStatus: 'Breeding Ready'
    }
  ];
}; 