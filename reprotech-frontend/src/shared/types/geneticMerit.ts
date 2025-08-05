// Genetic Merit and Health Index Type Definitions

export interface GeneticMeritIndex {
  indexId: string;
  indexName: string;
  traitCategory: 'Fertility' | 'Milk_Production' | 'Growth' | 'Disease_Resistance' | 'Heat_Tolerance' | 'Feed_Efficiency' | 'Longevity' | 'Reproduction' | 'Conformation' | 'Custom';
  description: string;
  
  // Index configuration
  scoringModel: 'Additive' | 'Dominant' | 'Recessive' | 'Heterosis' | 'Epistatic' | 'Custom_Formula';
  normalizationMethod: 'Linear' | 'Z_Score' | 'Percentile' | 'Log_Transform' | 'Min_Max';
  scoreRange: {
    min: number;
    max: number;
  };
  
  // SNP markers and weights
  snpMarkers: SNPMarker[];
  totalMarkers: number;
  weightSum: number;
  
  // Validation and performance
  validationMetrics: {
    heritability: number;
    accuracy: number;
    reliability: number;
    correlationWithPhenotype: number;
    crossValidationR2: number;
  };
  
  // Population statistics
  populationStats: {
    meanScore: number;
    standardDeviation: number;
    minScore: number;
    maxScore: number;
    distribution: ScoreDistribution[];
  };
  
  // Index metadata
  version: string;
  createdBy: string;
  createdAt: string;
  lastUpdated: string;
  isPublic: boolean;
  isActive: boolean;
  
  // Usage tracking
  usage: {
    timesApplied: number;
    animalsScored: number;
    lastUsed: string;
  };
  
  // References and validation
  references: string[];
  validationStudies: ValidationStudy[];
  notes?: string;
}

export interface SNPMarker {
  snpId: string;
  rsId?: string;
  chromosome: string;
  position: number;
  geneSymbol?: string;
  geneId?: string;
  
  // Marker weight and direction
  weight: number; // -10 to +10 scale
  impactDirection: 'Positive' | 'Negative' | 'Neutral';
  effectSize: number;
  
  // Allele information
  favorableAllele: string;
  unfavorableAllele: string;
  alleleFrequency: number;
  
  // Statistical significance
  pValue: number;
  confidence: number;
  evidenceLevel: 'Strong' | 'Moderate' | 'Weak' | 'Preliminary';
  
  // Dominance and interaction effects
  dominanceEffect?: number;
  additiveEffect: number;
  interactionEffects?: {
    snpId: string;
    effect: number;
  }[];
  
  // Quality metrics
  callRate: number;
  hardyWeinbergP: number;
  minorAlleleFrequency: number;
  
  // Functional annotation
  functionalClass: 'Coding' | 'Regulatory' | 'Intronic' | 'Intergenic' | 'UTR' | 'Splice_Site';
  predictedEffect?: string;
  pathwayAssociation?: string[];
  
  // Population context
  breedSpecific: boolean;
  populationFrequencies: {
    population: string;
    frequency: number;
  }[];
}

export interface AnimalMeritScore {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed?: string;
  sex: 'Male' | 'Female';
  birthDate: string;
  age: number;
  
  // Index scores
  indexScores: {
    indexId: string;
    indexName: string;
    score: number;
    percentile: number;
    reliability: number;
    confidence: number;
  }[];
  
  // Overall merit
  overallMeritScore: number;
  overallPercentile: number;
  meritRank: number;
  totalAnimalsCompared: number;
  
  // Score components
  scoreBreakdown: {
    indexId: string;
    contributingMarkers: {
      snpId: string;
      genotype: string;
      contribution: number;
      weight: number;
    }[];
    rawScore: number;
    normalizedScore: number;
  }[];
  
  // Genetic quality metrics
  genotypeQuality: {
    callRate: number;
    averageDepth: number;
    averageQuality: number;
    missingMarkers: number;
    lowQualityMarkers: number;
  };
  
  // Family and breeding context
  familyContext: {
    sireId?: string;
    sireMeritScore?: number;
    damId?: string;
    damMeritScore?: number;
    familyRank?: number;
    siblingCount?: number;
    averageSiblingScore?: number;
  };
  
  // Breeding recommendations
  breedingRecommendations: {
    strengths: string[];
    weaknesses: string[];
    idealMateCharacteristics: string[];
    avoidMateCharacteristics: string[];
    expectedProgenyPerformance: {
      trait: string;
      expectedImprovement: number;
      confidence: number;
    }[];
  };
  
  // Score history and trends
  scoreHistory: {
    date: string;
    scores: { [indexId: string]: number };
    dataVersion: string;
  }[];
  
  // Validation and accuracy
  scoreAccuracy: {
    phenotypeCorrelation?: number;
    parentAverageCorrelation?: number;
    predictiveAccuracy?: number;
    validationDataPoints?: number;
  };
  
  // Computation metadata
  computedAt: string;
  computedBy: string;
  dataVersion: string;
  algorithmVersion: string;
}

export interface ScoreDistribution {
  scoreRange: {
    min: number;
    max: number;
  };
  count: number;
  percentage: number;
  animals: string[];
}

export interface ValidationStudy {
  studyId: string;
  studyName: string;
  population: string;
  sampleSize: number;
  methodology: string;
  accuracy: number;
  correlation: number;
  publishedDate: string;
  reference: string;
}

export interface MeritIndexTemplate {
  templateId: string;
  templateName: string;
  description: string;
  category: string;
  
  // Template configuration
  indexConfiguration: Partial<GeneticMeritIndex>;
  defaultWeights: { [snpId: string]: number };
  
  // Template metadata
  source: 'International' | 'Regional' | 'Research' | 'Custom' | 'Industry_Standard';
  validatedPopulations: string[];
  recommendedSpecies: string[];
  
  // Performance data
  expectedAccuracy: number;
  usageCount: number;
  userRating: number;
  
  // Template versioning
  version: string;
  parentTemplate?: string;
  childTemplates?: string[];
  
  // Access and sharing
  isPublic: boolean;
  createdBy: string;
  sharedWith: string[];
  downloadCount: number;
}

export interface MeritComparison {
  comparisonId: string;
  comparisonName: string;
  animals: string[];
  indices: string[];
  
  // Comparison results
  results: {
    animalId: string;
    scores: { [indexId: string]: number };
    rank: { [indexId: string]: number };
    overallRank: number;
  }[];
  
  // Statistical analysis
  statistics: {
    indexId: string;
    mean: number;
    median: number;
    standardDeviation: number;
    coefficient: number;
    range: { min: number; max: number };
  }[];
  
  // Visualization data
  chartData: {
    type: 'Radar' | 'Bar' | 'Scatter' | 'Box_Plot' | 'Heatmap';
    data: any;
    config: any;
  }[];
  
  // Insights and recommendations
  insights: MeritInsight[];
  
  // Comparison metadata
  createdAt: string;
  createdBy: string;
  lastUpdated: string;
}

export interface MeritInsight {
  insightId: string;
  type: 'Strength' | 'Weakness' | 'Opportunity' | 'Risk' | 'Recommendation';
  priority: 'High' | 'Medium' | 'Low';
  
  // Insight content
  title: string;
  description: string;
  explanation: string;
  
  // AI-generated content
  aiGenerated: boolean;
  confidence: number;
  supportingData: {
    metric: string;
    value: number;
    context: string;
  }[];
  
  // Actionable recommendations
  recommendations: {
    action: string;
    timeline: string;
    expectedImpact: string;
    resources: string[];
  }[];
  
  // Related entities
  affectedAnimals: string[];
  relevantIndices: string[];
  relatedInsights: string[];
}

export interface PopulationMeritAnalysis {
  analysisId: string;
  populationId: string;
  populationName: string;
  
  // Population composition
  totalAnimals: number;
  composition: {
    males: number;
    females: number;
    breeds: { [breed: string]: number };
    ageGroups: { [group: string]: number };
  };
  
  // Merit distribution by index
  indexDistributions: {
    indexId: string;
    indexName: string;
    statistics: {
      mean: number;
      median: number;
      mode: number;
      standardDeviation: number;
      skewness: number;
      kurtosis: number;
    };
    percentiles: { [percentile: string]: number };
    topPerformers: {
      animalId: string;
      score: number;
      percentile: number;
    }[];
  }[];
  
  // Genetic trends
  geneticTrends: {
    indexId: string;
    yearlyMeans: {
      year: number;
      mean: number;
      count: number;
      improvement: number;
    }[];
    generationalTrends: {
      generation: number;
      mean: number;
      count: number;
      improvement: number;
    }[];
    trendDirection: 'Improving' | 'Stable' | 'Declining';
    improvementRate: number;
  }[];
  
  // Selection differentials
  selectionDifferentials: {
    indexId: string;
    selectedAnimals: number;
    selectionIntensity: number;
    meanSelected: number;
    meanPopulation: number;
    differential: number;
    expectedResponse: number;
  }[];
  
  // Correlations between indices
  indexCorrelations: {
    index1: string;
    index2: string;
    correlation: number;
    significance: number;
    sampleSize: number;
  }[];
  
  // Breeding recommendations
  populationRecommendations: {
    priority: 'High' | 'Medium' | 'Low';
    category: 'Selection' | 'Mating' | 'Culling' | 'Testing' | 'Management';
    recommendation: string;
    rationale: string;
    expectedImpact: string;
    timeline: string;
    resources: string[];
  }[];
  
  // Quality and reliability
  dataQuality: {
    genotypeCompleteness: number;
    averageCallRate: number;
    missingDataPercentage: number;
    qualityScore: number;
  };
  
  // Analysis metadata
  analysisDate: string;
  analysisBy: string;
  dataVersion: string;
  algorithmVersion: string;
}

export interface MeritIndexBuilder {
  // Builder configuration
  builderId: string;
  builderName: string;
  targetTrait: string;
  
  // SNP selection and weighting
  candidateMarkers: SNPMarker[];
  selectedMarkers: string[];
  markerWeights: { [snpId: string]: number };
  
  // Model configuration
  modelType: 'Linear_Additive' | 'Nonlinear' | 'Machine_Learning' | 'Bayesian' | 'Mixed_Model';
  transformations: {
    snpId: string;
    transformation: 'None' | 'Log' | 'Square' | 'Sqrt' | 'Inverse';
  }[];
  
  // Validation setup
  validationMethod: 'Cross_Validation' | 'Train_Test_Split' | 'Bootstrap' | 'Leave_One_Out';
  validationFolds: number;
  testSetSize: number;
  
  // Optimization criteria
  optimizationTarget: 'Accuracy' | 'Heritability' | 'Genetic_Gain' | 'Reliability' | 'Balanced';
  penaltyTerms: {
    type: 'L1' | 'L2' | 'Elastic_Net';
    strength: number;
  }[];
  
  // Building progress
  buildingStatus: 'Not_Started' | 'In_Progress' | 'Completed' | 'Failed' | 'Cancelled';
  progress: {
    currentStep: string;
    stepsCompleted: number;
    totalSteps: number;
    estimatedTimeRemaining: number;
  };
  
  // Results
  buildResults?: {
    finalAccuracy: number;
    crossValidationAccuracy: number;
    selectedMarkerCount: number;
    finalWeights: { [snpId: string]: number };
    performanceMetrics: {
      mse: number;
      mae: number;
      r2: number;
      correlation: number;
    };
    featureImportance: {
      snpId: string;
      importance: number;
      rank: number;
    }[];
  };
  
  // Error handling
  errors: {
    code: string;
    message: string;
    timestamp: string;
  }[];
  
  // Metadata
  createdAt: string;
  createdBy: string;
  lastModified: string;
}

export interface MeritExportOptions {
  format: 'PDF' | 'CSV' | 'Excel' | 'JSON' | 'XML' | 'Image';
  
  // Content selection
  includeAnimalScores: boolean;
  includeIndexDetails: boolean;
  includeComparisons: boolean;
  includeVisualizations: boolean;
  includeRecommendations: boolean;
  includeStatistics: boolean;
  
  // Filtering options
  animalIds?: string[];
  indexIds?: string[];
  scoreThresholds?: {
    indexId: string;
    minScore: number;
    maxScore: number;
  }[];
  
  // Visualization options
  chartTypes: ('Radar' | 'Bar' | 'Scatter' | 'Heatmap' | 'Box_Plot')[];
  chartResolution: 'Low' | 'Medium' | 'High' | 'Print';
  includeInteractiveCharts: boolean;
  
  // Report customization
  reportTitle?: string;
  reportSubtitle?: string;
  includeHeader: boolean;
  includeFooter: boolean;
  includeMetadata: boolean;
  includeDisclaimer: boolean;
  
  // Formatting options
  orientation: 'Portrait' | 'Landscape';
  pageSize: 'A4' | 'Letter' | 'Legal' | 'A3';
  fontSize: number;
  includeColorCoding: boolean;
  
  // Security and privacy
  anonymizeData: boolean;
  removeIdentifiers: boolean;
  passwordProtect: boolean;
  password?: string;
  watermark?: string;
  
  // Export metadata
  requestedBy: string;
  requestedAt: string;
  estimatedSize: number;
  estimatedTime: number;
}

export interface MeritFilters {
  // Animal filters
  animalIds?: string[];
  species?: string[];
  breeds?: string[];
  sexes?: ('Male' | 'Female')[];
  ageRange?: {
    min: number;
    max: number;
  };
  birthDateRange?: {
    start: string;
    end: string;
  };
  
  // Score filters
  indexIds?: string[];
  scoreRanges?: {
    indexId: string;
    min: number;
    max: number;
  }[];
  percentileRanges?: {
    indexId: string;
    min: number;
    max: number;
  }[];
  overallMeritRange?: {
    min: number;
    max: number;
  };
  
  // Quality filters
  minGenotypeQuality?: number;
  minCallRate?: number;
  maxMissingMarkers?: number;
  minReliability?: number;
  
  // Family filters
  sireIds?: string[];
  damIds?: string[];
  familyIds?: string[];
  includeFullSibs?: boolean;
  includeHalfSibs?: boolean;
  
  // Statistical filters
  minSampleSize?: number;
  minAccuracy?: number;
  significanceLevel?: number;
  
  // Temporal filters
  scoringDateRange?: {
    start: string;
    end: string;
  };
  
  // Text search
  searchTerm?: string;
  searchFields?: ('animalName' | 'internalNumber' | 'indexName' | 'breed')[];
}

export interface MeritEvents {
  onAnimalSelect: (animalId: string) => void;
  onIndexSelect: (indexId: string) => void;
  onScoreCalculation: (animalId: string, indexId: string) => void;
  onIndexCreate: (index: Partial<GeneticMeritIndex>) => void;
  onIndexUpdate: (indexId: string, updates: Partial<GeneticMeritIndex>) => void;
  onIndexDelete: (indexId: string) => void;
  onComparison: (animalIds: string[], indexIds: string[]) => void;
  onExport: (options: MeritExportOptions) => void;
  onFilterChange: (filters: MeritFilters) => void;
  onInsightGeneration: (animalIds: string[], indexIds: string[]) => void;
  onTemplateImport: (template: MeritIndexTemplate) => void;
  onValidationRun: (indexId: string) => void;
} 