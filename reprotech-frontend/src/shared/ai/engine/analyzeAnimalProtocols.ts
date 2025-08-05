// Centralized AI Animal Protocols Analyzer - Replaces duplicated versions

export interface AnimalEvent {
  id: string;
  animalId: string;
  type: 'heat' | 'insemination' | 'pregnancy_check' | 'ultrasound' | 'flushing' | 'transfer' | 'birth' | 'medical' | 'vaccination';
  date: string;
  status: 'completed' | 'scheduled' | 'cancelled' | 'in_progress';
  details: {
    procedure?: string;
    result?: string;
    notes?: string;
    technician?: string;
    location?: string;
    medication?: string;
    dose?: string;
    outcome?: 'success' | 'partial' | 'failed';
    complications?: string[];
  };
  metadata: {
    cycleDay?: number;
    gestationDay?: number;
    temperature?: number;
    score?: number;
    confidence?: number;
    breedingValue?: number;
    geneticIndex?: number;
  };
}

export interface AnimalData {
  id: string;
  name: string;
  species: 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'SWINE';
  breed: string;
  age: number;
  sex: 'MALE' | 'FEMALE';
  reproductiveStatus: 'cycling' | 'pregnant' | 'lactating' | 'dry' | 'open';
  lastHeat?: string;
  lastInsemination?: string;
  expectedCalving?: string;
  breedingHistory: AnimalEvent[];
  healthStatus: 'healthy' | 'monitor' | 'treatment' | 'quarantine';
  currentMedications: string[];
  notes: string[];
}

export interface AIRecommendation {
  id: string;
  animalId: string;
  type: 'breeding' | 'health' | 'nutrition' | 'management' | 'timing' | 'protocol';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  reasoning: string;
  suggestedAction: string;
  suggestedDate?: string;
  confidence: number;
  expectedOutcome?: string;
  alternatives?: string[];
  contraindications?: string[];
  followUpRequired: boolean;
  estimatedCost?: number;
  expectedROI?: number;
  relatedAnimals?: string[];
  dependencies?: string[];
}

export interface ProtocolAnalysisResult {
  animalId: string;
  analysisDate: string;
  reproductiveStatus: {
    currentPhase: 'proestrus' | 'estrus' | 'metestrus' | 'diestrus' | 'pregnant' | 'postpartum';
    cycleDay: number;
    nextExpectedHeat?: string;
    breedingWindow?: {
      optimal: { start: string; end: string };
      acceptable: { start: string; end: string };
    };
    pregnancyProbability?: number;
    gestationDay?: number;
  };
  recommendations: AIRecommendation[];
  riskFactors: {
    level: 'low' | 'medium' | 'high' | 'critical';
    factors: string[];
    mitigationStrategies: string[];
  };
  performancePrediction: {
    expectedConceptionRate: number;
    expectedCalvingDate?: string;
    expectedMilkProduction?: number;
    breedingValueTrend: 'improving' | 'stable' | 'declining';
  };
  protocolSuggestions: {
    immediate: AIRecommendation[];
    shortTerm: AIRecommendation[];
    longTerm: AIRecommendation[];
  };
  qualityScore: number;
  confidence: number;
}

// Main analysis function
export async function analyzeAnimalProtocols(animals: AnimalData[]): Promise<ProtocolAnalysisResult[]> {
  try {
    const results: ProtocolAnalysisResult[] = [];
    
    for (const animal of animals) {
      const analysis = await analyzeIndividualAnimal(animal);
      results.push(analysis);
    }
    
    // Apply cross-animal insights
    const enhancedResults = await applyCrossAnimalAnalysis(results, animals);
    
    return enhancedResults;
  } catch (error) {
    console.error('Failed to analyze animal protocols:', error);
    throw new Error('Animal protocol analysis failed');
  }
}

// Individual animal analysis
async function analyzeIndividualAnimal(animal: AnimalData): Promise<ProtocolAnalysisResult> {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const reproductiveStatus = analyzeReproductiveStatus(animal);
  const recommendations = generateRecommendations(animal, reproductiveStatus);
  const riskFactors = assessRiskFactors(animal);
  const performancePrediction = predictPerformance(animal);
  const protocolSuggestions = categorizeRecommendations(recommendations);
  
  return {
    animalId: animal.id,
    analysisDate: new Date().toISOString(),
    reproductiveStatus,
    recommendations,
    riskFactors,
    performancePrediction,
    protocolSuggestions,
    qualityScore: calculateQualityScore(animal),
    confidence: calculateConfidence(animal)
  };
}

// Reproductive status analysis
function analyzeReproductiveStatus(animal: AnimalData) {
  const lastHeat = animal.lastHeat ? new Date(animal.lastHeat) : null;
  const lastInsemination = animal.lastInsemination ? new Date(animal.lastInsemination) : null;
  const now = new Date();
  
  let currentPhase: ProtocolAnalysisResult['reproductiveStatus']['currentPhase'] = 'diestrus';
  let cycleDay = 0;
  let nextExpectedHeat: string | undefined;
  let breedingWindow: ProtocolAnalysisResult['reproductiveStatus']['breedingWindow'] | undefined;
  let pregnancyProbability: number | undefined;
  let gestationDay: number | undefined;
  
  if (animal.reproductiveStatus === 'pregnant' && animal.expectedCalving) {
    currentPhase = 'pregnant';
    const calvingDate = new Date(animal.expectedCalving);
    gestationDay = Math.floor((now.getTime() - (lastInsemination?.getTime() || now.getTime())) / (24 * 60 * 60 * 1000));
  } else if (lastHeat) {
    const daysSinceHeat = Math.floor((now.getTime() - lastHeat.getTime()) / (24 * 60 * 60 * 1000));
    cycleDay = daysSinceHeat % 21; // Assume 21-day cycle
    
    if (cycleDay <= 1) {
      currentPhase = 'estrus';
      breedingWindow = {
        optimal: {
          start: new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString(), // 6 hours from now
          end: new Date(now.getTime() + 18 * 60 * 60 * 1000).toISOString()  // 18 hours from now
        },
        acceptable: {
          start: new Date(now.getTime()).toISOString(),
          end: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
        }
      };
    } else if (cycleDay <= 3) {
      currentPhase = 'metestrus';
    } else if (cycleDay <= 18) {
      currentPhase = 'diestrus';
    } else {
      currentPhase = 'proestrus';
    }
    
    // Calculate next expected heat
    const nextHeatDate = new Date(lastHeat.getTime() + 21 * 24 * 60 * 60 * 1000);
    nextExpectedHeat = nextHeatDate.toISOString();
    
    // Calculate pregnancy probability if inseminated
    if (lastInsemination && daysSinceHeat <= 3) {
      pregnancyProbability = calculatePregnancyProbability(animal, cycleDay);
    }
  }
  
  return {
    currentPhase,
    cycleDay,
    nextExpectedHeat,
    breedingWindow,
    pregnancyProbability,
    gestationDay
  };
}

// Generate AI recommendations
function generateRecommendations(animal: AnimalData, reproductiveStatus: any): AIRecommendation[] {
  const recommendations: AIRecommendation[] = [];
  
  // Breeding recommendations
  if (reproductiveStatus.currentPhase === 'proestrus') {
    recommendations.push({
      id: `rec_${animal.id}_heat_watch`,
      animalId: animal.id,
      type: 'breeding',
      priority: 'high',
      title: 'Heat Detection Watch',
      description: 'Animal is approaching estrus. Increase heat detection frequency.',
      reasoning: 'Current cycle day indicates approaching heat period within 1-3 days.',
      suggestedAction: 'Monitor for heat signs every 4-6 hours',
      suggestedDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      confidence: 0.85,
      expectedOutcome: 'Early detection of heat onset for optimal breeding timing',
      followUpRequired: true
    });
  }
  
  if (reproductiveStatus.currentPhase === 'estrus' && reproductiveStatus.breedingWindow) {
    recommendations.push({
      id: `rec_${animal.id}_breeding`,
      animalId: animal.id,
      type: 'breeding',
      priority: 'urgent',
      title: 'Optimal Breeding Window',
      description: 'Animal is in heat. Optimal breeding window is now available.',
      reasoning: 'Animal is in estrus with optimal breeding timing based on cycle analysis.',
      suggestedAction: 'Perform artificial insemination within optimal window',
      suggestedDate: reproductiveStatus.breedingWindow.optimal.start,
      confidence: 0.92,
      expectedOutcome: 'Higher conception rate due to optimal timing',
      followUpRequired: true,
      estimatedCost: 150,
      expectedROI: 800
    });
  }
  
  // Health recommendations
  if (animal.healthStatus === 'monitor') {
    recommendations.push({
      id: `rec_${animal.id}_health_check`,
      animalId: animal.id,
      type: 'health',
      priority: 'medium',
      title: 'Health Monitoring Required',
      description: 'Continue monitoring animal health status.',
      reasoning: 'Animal is flagged for health monitoring.',
      suggestedAction: 'Perform daily health assessment',
      confidence: 0.75,
      followUpRequired: true
    });
  }
  
  // Nutrition recommendations
  if (reproductiveStatus.currentPhase === 'pregnant' && reproductiveStatus.gestationDay) {
    if (reproductiveStatus.gestationDay > 200) {
      recommendations.push({
        id: `rec_${animal.id}_nutrition`,
        animalId: animal.id,
        type: 'nutrition',
        priority: 'medium',
        title: 'Late Pregnancy Nutrition',
        description: 'Adjust nutrition for late pregnancy requirements.',
        reasoning: 'Late pregnancy requires increased nutritional support for fetal development.',
        suggestedAction: 'Increase energy and protein in feed ration',
        confidence: 0.88,
        expectedOutcome: 'Improved calf birth weight and maternal condition',
        followUpRequired: true
      });
    }
  }
  
  // Management recommendations
  if (animal.breedingHistory.length > 3) {
    const recentFailures = animal.breedingHistory
      .filter(event => event.type === 'insemination' && event.details.outcome === 'failed')
      .length;
    
    if (recentFailures > 1) {
      recommendations.push({
        id: `rec_${animal.id}_management`,
        animalId: animal.id,
        type: 'management',
        priority: 'high',
        title: 'Breeding Efficiency Review',
        description: 'Multiple breeding failures detected. Review breeding protocols.',
        reasoning: 'Recent breeding history shows lower than expected success rate.',
        suggestedAction: 'Conduct reproductive examination and review breeding protocols',
        confidence: 0.80,
        followUpRequired: true,
        alternatives: ['Change breeding bull', 'Adjust timing protocols', 'Nutritional intervention']
      });
    }
  }
  
  return recommendations;
}

// Risk assessment
function assessRiskFactors(animal: AnimalData) {
  const riskFactors: string[] = [];
  let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
  
  // Age-related risks
  if (animal.age < 15) { // Less than 15 months for cattle
    riskFactors.push('Young age - first breeding considerations');
    riskLevel = 'medium';
  } else if (animal.age > 120) { // Over 10 years for cattle
    riskFactors.push('Advanced age - fertility concerns');
    riskLevel = 'medium';
  }
  
  // Health-related risks
  if (animal.healthStatus === 'treatment') {
    riskFactors.push('Currently under medical treatment');
    riskLevel = 'high';
  } else if (animal.healthStatus === 'quarantine') {
    riskFactors.push('Animal in quarantine');
    riskLevel = 'critical';
  }
  
  // Medication risks
  if (animal.currentMedications.length > 0) {
    riskFactors.push('Active medications may affect breeding');
    if (riskLevel === 'low') riskLevel = 'medium';
  }
  
  // Breeding history risks
  const recentEvents = animal.breedingHistory.filter(
    event => new Date(event.date) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
  );
  
  if (recentEvents.length === 0) {
    riskFactors.push('No recent breeding activity');
    if (riskLevel === 'low') riskLevel = 'medium';
  }
  
  const mitigationStrategies = generateMitigationStrategies(riskFactors);
  
  return {
    level: riskLevel,
    factors: riskFactors,
    mitigationStrategies
  };
}

// Performance prediction
function predictPerformance(animal: AnimalData) {
  const baseConceptionRate = getSpeciesBaseConceptionRate(animal.species);
  const ageAdjustment = getAgeAdjustment(animal.age);
  const healthAdjustment = getHealthAdjustment(animal.healthStatus);
  const historyAdjustment = getHistoryAdjustment(animal.breedingHistory);
  
  const expectedConceptionRate = Math.max(0.1, Math.min(0.95, 
    baseConceptionRate + ageAdjustment + healthAdjustment + historyAdjustment
  ));
  
  let expectedCalvingDate: string | undefined;
  if (animal.lastInsemination) {
    const inseminationDate = new Date(animal.lastInsemination);
    const calvingDate = new Date(inseminationDate.getTime() + 280 * 24 * 60 * 60 * 1000); // 280 days gestation
    expectedCalvingDate = calvingDate.toISOString();
  }
  
  const expectedMilkProduction = predictMilkProduction(animal);
  const breedingValueTrend = assessBreedingValueTrend(animal);
  
  return {
    expectedConceptionRate,
    expectedCalvingDate,
    expectedMilkProduction,
    breedingValueTrend
  };
}

// Categorize recommendations by timing
function categorizeRecommendations(recommendations: AIRecommendation[]) {
  const immediate = recommendations.filter(rec => 
    rec.priority === 'urgent' || (rec.suggestedDate && new Date(rec.suggestedDate) <= new Date(Date.now() + 24 * 60 * 60 * 1000))
  );
  
  const shortTerm = recommendations.filter(rec => 
    rec.priority === 'high' && !immediate.includes(rec) ||
    (rec.suggestedDate && new Date(rec.suggestedDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
  );
  
  const longTerm = recommendations.filter(rec => 
    !immediate.includes(rec) && !shortTerm.includes(rec)
  );
  
  return {
    immediate,
    shortTerm,
    longTerm
  };
}

// Cross-animal analysis for herd insights
async function applyCrossAnimalAnalysis(results: ProtocolAnalysisResult[], animals: AnimalData[]): Promise<ProtocolAnalysisResult[]> {
  // Simulate processing
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Add herd-level insights to individual results
  return results.map(result => {
    const animal = animals.find(a => a.id === result.animalId);
    if (!animal) return result;
    
    // Find related animals (same breed, similar age)
    const relatedAnimals = animals.filter(a => 
      a.id !== animal.id && 
      a.breed === animal.breed && 
      Math.abs(a.age - animal.age) <= 12
    );
    
    // Add herd insights to recommendations
    const enhancedRecommendations = result.recommendations.map(rec => ({
      ...rec,
      relatedAnimals: relatedAnimals.map(a => a.id).slice(0, 3)
    }));
    
    return {
      ...result,
      recommendations: enhancedRecommendations
    };
  });
}

// Helper functions
function calculatePregnancyProbability(animal: AnimalData, cycleDay: number): number {
  const baseRate = 0.65; // Base conception rate
  const timingAdjustment = cycleDay <= 1 ? 0.15 : cycleDay <= 2 ? 0.05 : -0.10;
  const healthAdjustment = animal.healthStatus === 'healthy' ? 0.05 : -0.05;
  
  return Math.max(0.1, Math.min(0.95, baseRate + timingAdjustment + healthAdjustment));
}

function calculateQualityScore(animal: AnimalData): number {
  let score = 70; // Base score
  
  // Health status impact
  if (animal.healthStatus === 'healthy') score += 20;
  else if (animal.healthStatus === 'monitor') score += 5;
  else score -= 10;
  
  // Age impact
  if (animal.age >= 24 && animal.age <= 84) score += 10; // Prime age
  else if (animal.age < 18 || animal.age > 120) score -= 15;
  
  // Breeding history impact
  if (animal.breedingHistory.length > 0) {
    const successRate = animal.breedingHistory.filter(e => e.details.outcome === 'success').length / animal.breedingHistory.length;
    score += Math.floor(successRate * 20);
  }
  
  return Math.max(0, Math.min(100, score));
}

function calculateConfidence(animal: AnimalData): number {
  let confidence = 0.5; // Base confidence
  
  // More data = higher confidence
  if (animal.breedingHistory.length > 5) confidence += 0.2;
  else if (animal.breedingHistory.length > 2) confidence += 0.1;
  
  // Health status affects confidence
  if (animal.healthStatus === 'healthy') confidence += 0.15;
  else if (animal.healthStatus !== 'healthy' as any) confidence -= 0.1;
  
  // Recent data improves confidence
  const recentEvents = animal.breedingHistory.filter(
    event => new Date(event.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );
  if (recentEvents.length > 0) confidence += 0.1;
  
  return Math.max(0.3, Math.min(0.98, confidence));
}

function getSpeciesBaseConceptionRate(species: string): number {
  const rates = {
    'BOVINE': 0.65,
    'EQUINE': 0.60,
    'CAMEL': 0.70,
    'OVINE': 0.75,
    'CAPRINE': 0.80,
    'SWINE': 0.85
  };
  return rates[species as keyof typeof rates] || 0.65;
}

function getAgeAdjustment(age: number): number {
  if (age < 18) return -0.10; // Too young
  if (age >= 24 && age <= 84) return 0.05; // Prime age
  if (age > 120) return -0.15; // Too old
  return 0;
}

function getHealthAdjustment(healthStatus: string): number {
  const adjustments = {
    'healthy': 0.05,
    'monitor': 0,
    'treatment': -0.10,
    'quarantine': -0.20
  };
  return adjustments[healthStatus as keyof typeof adjustments] || 0;
}

function getHistoryAdjustment(breedingHistory: AnimalEvent[]): number {
  if (breedingHistory.length === 0) return -0.05;
  
  const recentEvents = breedingHistory.filter(
    event => new Date(event.date) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
  );
  
  const successRate = recentEvents.filter(e => e.details.outcome === 'success').length / Math.max(1, recentEvents.length);
  
  if (successRate > 0.8) return 0.10;
  if (successRate > 0.6) return 0.05;
  if (successRate < 0.4) return -0.10;
  return 0;
}

function predictMilkProduction(animal: AnimalData): number | undefined {
  if (animal.species !== 'BOVINE') return undefined;
  
  const baseProd = 25; // Base daily production in liters
  const ageMultiplier = animal.age >= 24 && animal.age <= 84 ? 1.2 : 1.0;
  const healthMultiplier = animal.healthStatus === 'healthy' ? 1.1 : 0.9;
  
  return Math.round(baseProd * ageMultiplier * healthMultiplier * 100) / 100;
}

function assessBreedingValueTrend(animal: AnimalData): 'improving' | 'stable' | 'declining' {
  const recentEvents = animal.breedingHistory
    .filter(event => new Date(event.date) > new Date(Date.now() - 180 * 24 * 60 * 60 * 1000))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  if (recentEvents.length < 2) return 'stable';
  
  const recentSuccess = recentEvents.slice(0, 2).filter(e => e.details.outcome === 'success').length;
  const olderSuccess = recentEvents.slice(2, 4).filter(e => e.details.outcome === 'success').length;
  
  if (recentSuccess > olderSuccess) return 'improving';
  if (recentSuccess < olderSuccess) return 'declining';
  return 'stable';
}

function generateMitigationStrategies(riskFactors: string[]): string[] {
  const strategies: string[] = [];
  
  if (riskFactors.some(factor => factor.includes('age'))) {
    strategies.push('Adjust breeding protocols for age-appropriate management');
  }
  
  if (riskFactors.some(factor => factor.includes('treatment'))) {
    strategies.push('Coordinate with veterinarian for treatment-breeding timeline');
  }
  
  if (riskFactors.some(factor => factor.includes('medication'))) {
    strategies.push('Review medication withdrawal periods before breeding');
  }
  
  if (riskFactors.some(factor => factor.includes('quarantine'))) {
    strategies.push('Complete quarantine protocols before breeding activities');
  }
  
  if (strategies.length === 0) {
    strategies.push('Continue standard monitoring protocols');
  }
  
  return strategies;
}

// Mock data generator for testing
export function getMockAnimalEvents(animalId: string, count: number = 10): AnimalEvent[] {
  const events: AnimalEvent[] = [];
  const eventTypes: AnimalEvent['type'][] = ['heat', 'insemination', 'pregnancy_check', 'ultrasound', 'medical'];
  
  for (let i = 0; i < count; i++) {
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const date = new Date(Date.now() - (i * 7 + Math.random() * 7) * 24 * 60 * 60 * 1000);
    
    events.push({
      id: `event_${animalId}_${i}`,
      animalId,
      type,
      date: date.toISOString(),
      status: ['completed', 'scheduled'][Math.floor(Math.random() * 2)] as any,
      details: {
        procedure: `${type} procedure`,
        result: Math.random() > 0.3 ? 'success' : 'partial',
        notes: `Mock ${type} event`,
        technician: ['Dr. Smith', 'Dr. Johnson'][Math.floor(Math.random() * 2)],
        outcome: Math.random() > 0.2 ? 'success' : 'failed'
      },
      metadata: {
        cycleDay: type === 'heat' ? Math.floor(Math.random() * 21) : undefined,
        score: Math.floor(Math.random() * 5) + 1,
        confidence: Math.random() * 0.3 + 0.7
      }
    });
  }
  
  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
} 
