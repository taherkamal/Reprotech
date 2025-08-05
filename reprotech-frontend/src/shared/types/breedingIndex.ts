// Genomic Breeding Index Dashboard Types

export interface BreedingIndexScore {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  sex: 'Male' | 'Female';
  overallIndex: number; // 0-100
  breedingRole: BreedingRole;
  lastUpdated: string;
  
  // Component scores
  genomicPredictionScore: number;
  phenotypeScore: number;
  kinshipDiversityScore: number;
  reproductivePerformanceScore: number;
  
  // Detailed breakdown
  traitMeritBreakdown: TraitMeritScore[];
  inbreedingCoefficient: number;
  genomicAccuracy: number;
  
  // AI insights
  aiRecommendation: AIBreedingRecommendation;
  riskFactors: string[];
  strengths: string[];
  
  // Status and flags
  isActive: boolean;
  hasGenotype: boolean;
  breedingStatus: 'Available' | 'In_Use' | 'Retired' | 'Health_Hold';
  priorityLevel: 'Elite' | 'High' | 'Medium' | 'Low' | 'Avoid';
}

export interface TraitMeritScore {
  traitId: string;
  traitName: string;
  category: 'Production' | 'Health' | 'Fertility' | 'Conformation' | 'Behavior';
  score: number; // 0-100
  reliability: number; // 0-1
  economicWeight: number;
  geneticValue: number;
  expectedProgenyDifference: number;
  percentile: number; // Population percentile
}

export interface BreedingRole {
  role: 'Elite_Breeder' | 'Moderate_Potential' | 'Risk_Inbreeding' | 'Carrier_Only' | 'Genetic_Diversity' | 'Research_Only';
  confidence: number; // 0-1
  explanation: string;
  aiReasoning: string[];
  manualOverride?: {
    originalRole: string;
    overrideRole: string;
    justification: string;
    overriddenBy: string;
    overriddenAt: string;
  };
}

export interface AIBreedingRecommendation {
  recommendation: 'Promote' | 'Use_Moderately' | 'Use_Cautiously' | 'Avoid_Breeding' | 'Monitor_Only';
  confidence: number;
  reasoning: string[];
  expectedOutcomes: string[];
  risks: string[];
  opportunities: string[];
  timeHorizon: '6_months' | '1_year' | '2_years' | 'Long_term';
  
  // Breeding strategy
  recommendedMates: string[];
  avoidedMates: string[];
  optimalTimingMonths: number[];
  maxOffspringRecommended: number;
}

export interface BreedingPairAnalysis {
  sireId: string;
  damId: string;
  sireName: string;
  damName: string;
  compatibilityScore: number; // 0-100
  
  // Predicted offspring metrics
  expectedBreedingValue: number;
  inbreedingRisk: number;
  geneticDiversityGain: number;
  traitComplementarity: number;
  
  // Predicted traits
  predictedTraits: {
    [traitId: string]: {
      expectedValue: number;
      variance: number;
      confidence: number;
      improvementOverParents: number;
    };
  };
  
  // Risk assessment
  riskFactors: string[];
  opportunities: string[];
  aiRecommendation: 'Highly_Recommended' | 'Recommended' | 'Acceptable' | 'Cautionary' | 'Not_Recommended';
  reasoningPoints: string[];
  
  // Economic projection
  economicMerit: number;
  projectedROI: number;
  marketAdvantages: string[];
}

export interface GeneticOptimizationPlan {
  planId: string;
  planName: string;
  timeframe: '6_months' | '1_year' | '2_years';
  createdAt: string;
  createdBy: string;
  
  // Strategic recommendations
  breedingGoals: string[];
  keyMetrics: {
    targetGeneration: number;
    expectedGeneticGain: number;
    diversityMaintenance: number;
    inbreedingControl: number;
  };
  
  // Animal recommendations
  promotedAnimals: {
    animalId: string;
    reason: string;
    priority: number;
    recommendedMates: number;
  }[];
  
  retiredAnimals: {
    animalId: string;
    reason: string;
    alternativesAvailable: boolean;
  }[];
  
  watchListAnimals: {
    animalId: string;
    concerns: string[];
    monitoringPlan: string;
  }[];
  
  // Breeding pairs
  recommendedPairings: BreedingPairAnalysis[];
  avoidedPairings: {
    sireId: string;
    damId: string;
    reason: string;
    risk: 'High' | 'Medium' | 'Low';
  }[];
  
  // Bottleneck management
  identifiedBottlenecks: {
    type: 'Genetic' | 'Reproductive' | 'Health' | 'Management';
    description: string;
    impact: 'Critical' | 'High' | 'Medium' | 'Low';
    mitigation: string[];
  }[];
  
  // Success metrics
  expectedOutcomes: {
    metric: string;
    baseline: number;
    target: number;
    timeframe: string;
  }[];
}

export interface BreedingIndexConfiguration {
  weightings: {
    genomicPrediction: number;
    phenotype: number;
    kinshipDiversity: number;
    reproductivePerformance: number;
  };
  
  traitPriorities: {
    [traitId: string]: {
      weight: number;
      importance: 'Critical' | 'High' | 'Medium' | 'Low';
      threshold: number;
    };
  };
  
  roleThresholds: {
    eliteBreeder: number;
    moderatePotential: number;
    riskInbreeding: number;
    carrierOnly: number;
  };
  
  inbreedingLimits: {
    maxCoefficient: number;
    warningLevel: number;
    criticalLevel: number;
  };
  
  economicWeights: {
    [traitId: string]: number;
  };
}

export interface BreedingIndexFilters {
  species?: string[];
  sex?: ('Male' | 'Female')[];
  breedingStatus?: string[];
  priorityLevel?: string[];
  breedingRole?: string[];
  hasGenotype?: boolean;
  minBreedingIndex?: number;
  maxInbreedingCoefficient?: number;
  aiRecommendation?: string[];
  ageRange?: {
    min: number;
    max: number;
  };
  searchQuery?: string;
}

export interface BreedingIndexMetrics {
  totalAnimals: number;
  genotypedAnimals: number;
  eliteBreedersCount: number;
  averageBreedingIndex: number;
  averageInbreedingCoefficient: number;
  geneticDiversityIndex: number;
  
  // Distribution metrics
  indexDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  
  roleDistribution: {
    role: string;
    count: number;
    percentage: number;
  }[];
  
  // Trend metrics
  geneticTrend: {
    period: string;
    averageIndex: number;
    improvement: number;
  }[];
  
  // Risk metrics
  inbreedingRisks: {
    level: 'Low' | 'Medium' | 'High' | 'Critical';
    count: number;
    animalIds: string[];
  }[];
}

export interface ExportOptions {
  format: 'PDF' | 'CSV' | 'Excel' | 'JSON';
  includeBreedingIndex: boolean;
  includeTraitBreakdown: boolean;
  includeAIRecommendations: boolean;
  includePairingMatrix: boolean;
  includeOptimizationPlan: boolean;
  includeCharts: boolean;
  
  // Filter export data
  filteredAnimals?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  
  customTitle?: string;
  includeLogo?: boolean;
  includeTimestamp?: boolean;
}

export interface DashboardState {
  selectedAnimals: string[];
  activeFilters: BreedingIndexFilters;
  sortBy: 'index' | 'name' | 'role' | 'inbreeding' | 'lastUpdated';
  sortOrder: 'asc' | 'desc';
  viewMode: 'cards' | 'table' | 'matrix';
  selectedPairs: BreedingPairAnalysis[];
  optimizationPlan: GeneticOptimizationPlan | null;
  configuration: BreedingIndexConfiguration;
}

export interface BreedingIndexValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  recommendations: string[];
  
  dataQuality: {
    genotypeCompleteness: number;
    phenotypeCompleteness: number;
    pedigreeCompleteness: number;
    recentDataAvailability: number;
  };
  
  consistencyChecks: {
    genomicPhenotypicCorrelation: number;
    parentOffspringConsistency: number;
    temporalStability: number;
  };
}

export interface BreedingDecisionSupport {
  animalId: string;
  decision: 'Breed' | 'Delay' | 'Avoid' | 'Monitor';
  confidence: number;
  
  supportingEvidence: {
    genomicEvidence: string[];
    phenotypicEvidence: string[];
    familyEvidence: string[];
    performanceEvidence: string[];
  };
  
  risks: {
    geneticRisks: string[];
    reproductiveRisks: string[];
    economicRisks: string[];
    managementRisks: string[];
  };
  
  opportunities: {
    geneticGains: string[];
    marketAdvantages: string[];
    diversityBenefits: string[];
  };
  
  timeframe: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  
  alternativeStrategies: {
    strategy: string;
    pros: string[];
    cons: string[];
    feasibility: number;
  }[];
}

export interface BreedingIndexEvents {
  onAnimalSelect: (animalId: string) => void;
  onPairAnalysis: (sireId: string, damId: string) => void;
  onRoleOverride: (animalId: string, newRole: string, justification: string) => void;
  onOptimizationPlanGenerate: () => void;
  onExportRequest: (options: ExportOptions) => void;
  onConfigurationUpdate: (config: BreedingIndexConfiguration) => void;
  onBreedingDecision: (animalId: string, decision: string) => void;
  onFilterChange: (filters: BreedingIndexFilters) => void;
} 