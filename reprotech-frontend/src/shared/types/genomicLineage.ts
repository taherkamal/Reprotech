// Genomic Lineage & Evolution Tracker Types
// Step 3.13: Genomic Lineage & Evolution Tracker

export type MutationStatus = 'CLEAR' | 'CARRIER' | 'AFFECTED' | 'UNKNOWN';
export type LineageNodeType = 'FOUNDER' | 'BREEDING_MALE' | 'BREEDING_FEMALE' | 'OFFSPRING' | 'TERMINATING';
export type DivergenceMetric = 'FST' | 'ALLELE_FREQUENCY' | 'GENETIC_DISTANCE' | 'INBREEDING_COEFFICIENT';
export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
export type PropagationPattern = 'INCREASING' | 'DECREASING' | 'STABLE' | 'SPORADIC';

export interface SelectedTrait {
  id: string;
  variantId: string;
  geneSymbol: string;
  traitName: string;
  mutationType: 'SNP' | 'INDEL' | 'CNV' | 'STRUCTURAL';
  functionalImpact: 'HIGH' | 'MODERATE' | 'LOW';
  phenotypeCategory: 'FERTILITY' | 'PRODUCTION' | 'HEALTH' | 'APPEARANCE' | 'BEHAVIOR';
  dominancePattern: 'DOMINANT' | 'RECESSIVE' | 'CODOMINANT' | 'X_LINKED';
  prevalenceInPopulation: number;
  selected: boolean;
}

export interface TraitPanel {
  id: string;
  name: string;
  description: string;
  category: 'FERTILITY' | 'HEALTH' | 'PRODUCTION' | 'SHOW_TRAITS' | 'DISEASE_RESISTANCE' | 'CUSTOM';
  traits: SelectedTrait[];
  createdBy: string;
  createdDate: Date;
  isPublic: boolean;
  usageCount: number;
}

export interface LineageAnimal {
  id: string;
  animalId: string;
  name: string;
  internalNumber: string;
  species: string;
  breed: string;
  sex: 'MALE' | 'FEMALE';
  birthDate: Date;
  generation: number;
  inbreedingCoefficient: number;
  isActive: boolean;
  isDead: boolean;
  deathDate?: Date;
  
  // Genetic Information
  genotypes: { [variantId: string]: MutationStatus };
  traitScores: { [traitId: string]: number };
  parentIds: string[]; // sire, dam
  offspringIds: string[];
  
  // Breeding Information
  breedingEvents: BreedingEvent[];
  reproductiveStatus: 'ACTIVE' | 'RETIRED' | 'DECEASED';
  totalOffspring: number;
  successfulBreedings: number;
  
  // Lineage Metrics
  geneticValue: number;
  diversityScore: number;
  riskFactors: string[];
  notes: string;
}

export interface BreedingEvent {
  id: string;
  sireId: string;
  damId: string;
  matingDate: Date;
  offspringIds: string[];
  isSuccessful: boolean;
  inbreedingCoefficient: number;
  geneticRiskScore: number;
  notes: string;
}

export interface PedigreeNode {
  id: string;
  animal: LineageAnimal;
  x: number;
  y: number;
  level: number; // generation level
  nodeType: LineageNodeType;
  
  // Visual Properties
  size: number;
  color: string;
  borderColor: string;
  opacity: number;
  
  // Relationships
  parents: string[]; // parent node IDs
  children: string[]; // child node IDs
  connections: PedigreeConnection[];
  
  // Trait Status
  mutationStatuses: { [variantId: string]: MutationStatus };
  riskIndicators: RiskIndicator[];
  
  // Display Info
  displayInfo: {
    primaryLabel: string;
    secondaryLabel: string;
    tooltipData: PedigreeTooltipData;
  };
}

export interface PedigreeConnection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  connectionType: 'PARENT_CHILD' | 'SIBLING' | 'MATE';
  strength: number; // genetic contribution strength
  riskLevel: RiskLevel;
  warningMessages: string[];
}

export interface PedigreeTooltipData {
  animalInfo: {
    name: string;
    internalNumber: string;
    breed: string;
    generation: number;
    birthDate: string;
    status: string;
  };
  geneticInfo: {
    inbreedingCoefficient: number;
    geneticValue: number;
    diversityScore: number;
    totalOffspring: number;
  };
  traitStatuses: {
    variantId: string;
    traitName: string;
    status: MutationStatus;
    riskLevel: RiskLevel;
  }[];
  riskFactors: string[];
  breedingRecommendations: string[];
}

export interface DivergenceDataPoint {
  generation: number;
  year: number;
  metric: DivergenceMetric;
  value: number;
  populationSize: number;
  effectivePopulationSize: number;
  lineageId: string;
  lineageName: string;
  confidenceInterval: [number, number];
  notes: string;
}

export interface DivergenceTimeline {
  id: string;
  baselineLineage: string;
  comparisonLineages: string[];
  timeRange: {
    startGeneration: number;
    endGeneration: number;
    startYear: number;
    endYear: number;
  };
  metrics: DivergenceMetric[];
  dataPoints: DivergenceDataPoint[];
  trends: DivergenceTrend[];
  bottleneckEvents: BottleneckEvent[];
  significantEvents: LineageEvent[];
}

export interface DivergenceTrend {
  metric: DivergenceMetric;
  lineageId: string;
  trend: 'INCREASING' | 'DECREASING' | 'STABLE' | 'OSCILLATING';
  rate: number; // change per generation
  significance: number; // p-value or confidence
  startGeneration: number;
  endGeneration: number;
  description: string;
}

export interface BottleneckEvent {
  id: string;
  generation: number;
  year: number;
  cause: 'DISEASE' | 'SELECTION' | 'FOUNDER_EFFECT' | 'NATURAL_DISASTER' | 'MANAGEMENT';
  severityScore: number; // 0-100
  populationBefore: number;
  populationAfter: number;
  geneticImpact: {
    diversityLoss: number;
    alleleFrequencyChanges: { [variantId: string]: { before: number; after: number } };
    inbreedingIncrease: number;
  };
  recoveryGeneration?: number;
  recoveryComplete: boolean;
  description: string;
}

export interface LineageEvent {
  id: string;
  type: 'INTRODUCTION' | 'FOUNDER_ADDITION' | 'OUTCROSSING' | 'SELECTION_PROGRAM' | 'TRAIT_EMERGENCE';
  generation: number;
  year: number;
  animalIds: string[];
  traitIds: string[];
  impact: {
    geneticDiversity: number;
    alleleFrequencies: { [variantId: string]: number };
    phenotypeChanges: string[];
  };
  description: string;
  significance: 'LOW' | 'MODERATE' | 'HIGH' | 'REVOLUTIONARY';
}

export interface MutationPropagation {
  variantId: string;
  traitName: string;
  originAnimal: LineageAnimal;
  discoveryGeneration: number;
  
  propagationPath: PropagationStep[];
  generationSummary: GenerationSummary[];
  
  currentStatus: {
    totalCarriers: number;
    totalAffected: number;
    currentFrequency: number;
    riskLevel: RiskLevel;
    penetrance: number; // 0-1
    expressivity: 'COMPLETE' | 'INCOMPLETE' | 'VARIABLE';
  };
  
  propagationPattern: PropagationPattern;
  projectedFuture: FutureProjection[];
  
  riskAssessment: {
    inbreedingRisk: RiskLevel;
    populationRisk: RiskLevel;
    traitLossRisk: RiskLevel;
    recommendations: string[];
  };
}

export interface PropagationStep {
  generation: number;
  fromAnimalId: string;
  toAnimalIds: string[];
  transmissionType: 'VERTICAL' | 'HORIZONTAL';
  transmissionRate: number;
  carrierCount: number;
  affectedCount: number;
  newCarriers: number;
  lostCarriers: number;
}

export interface GenerationSummary {
  generation: number;
  year: number;
  totalAnimals: number;
  carrierCount: number;
  affectedCount: number;
  clearCount: number;
  carrierFrequency: number;
  affectedFrequency: number;
  inbreedingCoefficient: number;
  effectivePopulationSize: number;
  breedingDecisions: {
    planned: number;
    risky: number;
    preventive: number;
  };
}

export interface FutureProjection {
  generation: number;
  projectedYear: number;
  scenario: 'CURRENT_TREND' | 'SELECTIVE_BREEDING' | 'OUTCROSSING' | 'NO_INTERVENTION';
  
  projectedCounts: {
    carriers: number;
    affected: number;
    clear: number;
    total: number;
  };
  
  projectedFrequencies: {
    carrier: number;
    affected: number;
    allele: number;
  };
  
  riskMetrics: {
    inbreedingCoefficient: number;
    diversityScore: number;
    extinctionRisk: number;
  };
  
  confidence: number;
  assumptions: string[];
}

export interface RiskIndicator {
  type: 'INBREEDING' | 'RECESSIVE_CARRIER' | 'TRAIT_REGRESSION' | 'GENETIC_ISOLATION' | 'BOTTLENECK';
  severity: RiskLevel;
  variantIds: string[];
  affectedAnimals: string[];
  description: string;
  recommendation: string;
  timeframe: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM';
  actionRequired: boolean;
}

export interface BreedingRiskAssessment {
  id: string;
  assessmentDate: Date;
  assessedBy: string;
  
  riskIndicators: RiskIndicator[];
  overallRiskLevel: RiskLevel;
  
  inbreedingAnalysis: {
    currentLevel: number;
    trend: 'INCREASING' | 'DECREASING' | 'STABLE';
    projectedLevel: number;
    riskThreshold: number;
    timeToThreshold: number;
  };
  
  traitAnalysis: {
    recessiveRisks: {
      variantId: string;
      carrierPairs: { sireId: string; damId: string }[];
      riskLevel: RiskLevel;
    }[];
    traitRegression: {
      traitId: string;
      generationsTrending: number;
      regressionRate: number;
      significanceLevel: number;
    }[];
    newRiskMutations: {
      variantId: string;
      emergenceGeneration: number;
      currentFrequency: number;
      riskLevel: RiskLevel;
    }[];
  };
  
  populationAnalysis: {
    effectivePopulationSize: number;
    geneticDiversity: number;
    foundersContribution: { [founderId: string]: number };
    bottleneckRisk: RiskLevel;
  };
  
  recommendations: BreedingRecommendation[];
  urgentActions: UrgentAction[];
}

export interface BreedingRecommendation {
  id: string;
  type: 'OUTCROSSING' | 'SELECTIVE_EXCLUSION' | 'GENETIC_TESTING' | 'BREEDING_PAUSE' | 'FOUNDER_INTRODUCTION';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  
  targetAnimals: string[];
  targetTraits: string[];
  
  description: string;
  rationale: string;
  expectedOutcome: string;
  implementation: {
    timeframe: string;
    resources: string[];
    prerequisites: string[];
    monitoringPlan: string;
  };
  
  riskMitigation: {
    addressedRisks: string[];
    residualRisks: string[];
    contingencyPlan: string;
  };
}

export interface UrgentAction {
  id: string;
  type: 'STOP_BREEDING' | 'EMERGENCY_TESTING' | 'IMMEDIATE_OUTCROSSING' | 'QUARANTINE' | 'VETERINARY_INTERVENTION';
  severity: 'HIGH' | 'CRITICAL';
  
  affectedAnimals: string[];
  description: string;
  justification: string;
  deadline: Date;
  
  implementation: {
    steps: string[];
    resources: string[];
    responsible: string;
    reportingRequirements: string[];
  };
  
  monitoringCriteria: {
    successMetrics: string[];
    warningSignals: string[];
    reviewDate: Date;
  };
}

export interface LineageFilter {
  species?: string[];
  breeds?: string[];
  generationRange?: {
    min: number;
    max: number;
  };
  dateRange?: {
    start: Date;
    end: Date;
  };
  
  traitFilters?: {
    hasAnyOf?: string[]; // variant IDs
    hasAllOf?: string[]; // variant IDs
    hasNoneOf?: string[]; // variant IDs
    mutationStatus?: MutationStatus[];
  };
  
  riskFilters?: {
    riskLevel?: RiskLevel[];
    hasRiskIndicators?: boolean;
    inbreedingThreshold?: number;
  };
  
  breedingFilters?: {
    isActive?: boolean;
    hasOffspring?: boolean;
    reproductiveStatus?: string[];
  };
  
  lineageFilters?: {
    founderLines?: string[];
    excludeTerminated?: boolean;
    minOffspringCount?: number;
  };
}

export interface LineageSearchResult {
  animals: LineageAnimal[];
  pedigreeData: PedigreeNode[];
  connections: PedigreeConnection[];
  
  statistics: {
    totalAnimals: number;
    activeLines: number;
    generations: number;
    averageInbreeding: number;
    geneticDiversity: number;
  };
  
  riskSummary: {
    totalRisks: number;
    criticalRisks: number;
    affectedAnimals: number;
    urgentActions: number;
  };
  
  searchTime: number;
}

export interface LineageExportOptions {
  format: 'PDF' | 'CSV' | 'EXCEL' | 'GEDCOM' | 'JSON';
  
  includeData: {
    pedigreeTree: boolean;
    mutationTracking: boolean;
    riskAssessment: boolean;
    breedingRecommendations: boolean;
    divergenceAnalysis: boolean;
    images: boolean;
  };
  
  filterOptions: LineageFilter;
  
  reportSettings: {
    includeGraphics: boolean;
    detailLevel: 'SUMMARY' | 'DETAILED' | 'COMPREHENSIVE';
    pageOrientation: 'PORTRAIT' | 'LANDSCAPE';
    includeConfidential: boolean;
  };
  
  customSections: {
    executiveSummary: boolean;
    technicalDetails: boolean;
    breedingProtocol: boolean;
    riskManagement: boolean;
    appendices: boolean;
  };
}

export interface LineageConfiguration {
  displaySettings: {
    maxGenerations: number;
    nodeSize: 'SMALL' | 'MEDIUM' | 'LARGE';
    colorScheme: 'MUTATION_STATUS' | 'RISK_LEVEL' | 'GENERATION' | 'BREED';
    showInbreeding: boolean;
    showRiskIndicators: boolean;
    showConnections: boolean;
  };
  
  analysisSettings: {
    inbreedingThreshold: number;
    riskThresholds: {
      moderate: number;
      high: number;
      critical: number;
    };
    projectionGenerations: number;
    confidenceLevel: number;
  };
  
  alertSettings: {
    enableRealTimeAlerts: boolean;
    notificationThresholds: {
      newRiskMutation: number;
      inbreedingIncrease: number;
      populationDecline: number;
    };
    alertRecipients: string[];
  };
  
  integrationSettings: {
    syncWithBreedingModule: boolean;
    syncWithGeneticTesting: boolean;
    autoUpdatePedigrees: boolean;
    validateBreedingDecisions: boolean;
  };
}

// Predefined trait panels
export const PREDEFINED_TRAIT_PANELS: TraitPanel[] = [
  {
    id: 'fertility-panel',
    name: 'Fertility & Reproduction Panel',
    description: 'Key genetic variants affecting reproductive success and fertility',
    category: 'FERTILITY',
    traits: [],
    createdBy: 'system',
    createdDate: new Date('2024-01-01'),
    isPublic: true,
    usageCount: 0
  },
  {
    id: 'health-panel',
    name: 'Health & Disease Resistance Panel',
    description: 'Variants associated with disease susceptibility and health traits',
    category: 'HEALTH',
    traits: [],
    createdBy: 'system',
    createdDate: new Date('2024-01-01'),
    isPublic: true,
    usageCount: 0
  },
  {
    id: 'production-panel',
    name: 'Production Traits Panel',
    description: 'Genetic variants affecting milk, meat, or other production traits',
    category: 'PRODUCTION',
    traits: [],
    createdBy: 'system',
    createdDate: new Date('2024-01-01'),
    isPublic: true,
    usageCount: 0
  },
  {
    id: 'show-traits-panel',
    name: 'Show & Conformation Panel',
    description: 'Variants affecting appearance, conformation, and show traits',
    category: 'SHOW_TRAITS',
    traits: [],
    createdBy: 'system',
    createdDate: new Date('2024-01-01'),
    isPublic: true,
    usageCount: 0
  }
];

// Color schemes for visualization
export const MUTATION_STATUS_COLORS = {
  CLEAR: '#10B981', // green
  CARRIER: '#F59E0B', // amber
  AFFECTED: '#EF4444', // red
  UNKNOWN: '#6B7280' // gray
};

export const RISK_LEVEL_COLORS = {
  LOW: '#10B981', // green
  MODERATE: '#F59E0B', // amber
  HIGH: '#F97316', // orange
  CRITICAL: '#EF4444' // red
};

export const LINEAGE_NODE_COLORS = {
  FOUNDER: '#8B5CF6', // purple
  BREEDING_MALE: '#3B82F6', // blue
  BREEDING_FEMALE: '#EC4899', // pink
  OFFSPRING: '#10B981', // green
  TERMINATING: '#6B7280' // gray
};

// Default configuration
export const DEFAULT_LINEAGE_CONFIG: LineageConfiguration = {
  displaySettings: {
    maxGenerations: 10,
    nodeSize: 'MEDIUM',
    colorScheme: 'MUTATION_STATUS',
    showInbreeding: true,
    showRiskIndicators: true,
    showConnections: true
  },
  analysisSettings: {
    inbreedingThreshold: 0.1,
    riskThresholds: {
      moderate: 0.05,
      high: 0.1,
      critical: 0.2
    },
    projectionGenerations: 5,
    confidenceLevel: 0.95
  },
  alertSettings: {
    enableRealTimeAlerts: true,
    notificationThresholds: {
      newRiskMutation: 0.01,
      inbreedingIncrease: 0.02,
      populationDecline: 0.1
    },
    alertRecipients: []
  },
  integrationSettings: {
    syncWithBreedingModule: true,
    syncWithGeneticTesting: true,
    autoUpdatePedigrees: true,
    validateBreedingDecisions: true
  }
}; 