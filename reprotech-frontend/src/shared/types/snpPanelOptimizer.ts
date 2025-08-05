// Dynamic SNP Panel Optimizer Type Definitions

export interface SNPPanelOptimizer {
  optimizerId: string;
  optimizerName: string;
  description: string;
  
  // Input configuration
  inputConfig: {
    traitOfInterest: string;
    traitType: 'Continuous' | 'Categorical' | 'Binary' | 'Ordinal';
    phenotypeDatasetId: string;
    phenotypeDatasetName: string;
    genomicModelId?: string;
    genomicModelName?: string;
    originalPanelId: string;
    originalPanelName: string;
    
    // Filtering options
    filters: OptimizerFilters;
    
    // Optimization settings
    optimizationSettings: OptimizationSettings;
  };
  
  // Analysis results
  snpImpactAnalysis: SNPImpactAnalysis;
  optimizationResults: OptimizationResults;
  
  // Comparison metrics
  panelComparison: PanelComparison;
  
  // AI insights and recommendations
  aiRecommendations: AIRecommendation[];
  
  // Versioning and changelog
  versionInfo: PanelVersionInfo;
  
  // Metadata
  createdAt: string;
  createdBy: string;
  lastUpdated: string;
  status: 'Running' | 'Completed' | 'Failed' | 'Cancelled';
  progress: number; // 0-100
  
  // Quality metrics
  qualityMetrics: {
    accuracyImprovement: number;
    costReduction: number;
    redundancyEliminated: number;
    validationScore: number;
    confidenceLevel: number;
  };
}

export interface OptimizerFilters {
  animalIds?: string[];
  species?: string[];
  breeds?: string[];
  sexes?: ('Male' | 'Female')[];
  ageRange?: {
    min: number;
    max: number;
  };
  generationRange?: {
    min: number;
    max: number;
  };
  environmentalFactors?: {
    season?: string[];
    location?: string[];
    management?: string[];
  };
  genomicQualityThreshold?: number;
  phenotypeQualityThreshold?: number;
  minimumRecords?: number;
  excludeRelatives?: boolean;
  includeValidationCohort?: boolean;
}

export interface OptimizationSettings {
  // Optimization strategy
  strategy: 'Maximize_Accuracy' | 'Minimize_Cost' | 'Balance_Both' | 'Custom';
  
  // Pruning settings
  pruning: {
    enabled: boolean;
    impactThreshold: number; // Minimum impact to keep SNP
    redundancyThreshold: number; // LD threshold for redundancy
    pValueThreshold: number; // Statistical significance threshold
    minorAlleleFrequencyMin: number; // Minimum MAF
    callRateMin: number; // Minimum call rate
  };
  
  // Addition settings
  additions: {
    enabled: boolean;
    maxAdditions: number;
    impactThreshold: number; // Minimum impact for new SNPs
    gwasIntegration: boolean;
    candidateGenesFocus: boolean;
    novelMarkersSearch: boolean;
  };
  
  // LD filtering
  linkageDisequilibrium: {
    enabled: boolean;
    r2Threshold: number; // LD threshold
    windowSize: number; // SNPs
    pruningStrategy: 'Remove_Lower_Impact' | 'Remove_Higher_MAF' | 'Remove_Random';
  };
  
  // Cost constraints
  costConstraints: {
    maxSNPs: number;
    targetCostReduction: number; // Percentage
    costPerSNP: number;
    budgetLimit?: number;
  };
  
  // Validation settings
  validation: {
    crossValidationFolds: number;
    holdoutPercentage: number;
    bootstrapIterations: number;
    permutationTests: boolean;
  };
  
  // Algorithm selection
  algorithms: {
    impactAssessment: 'Random_Forest' | 'LASSO' | 'Ridge' | 'Elastic_Net' | 'Gradient_Boosting' | 'SHAP';
    optimization: 'Greedy' | 'Genetic_Algorithm' | 'Simulated_Annealing' | 'Bayesian_Optimization';
    redundancyDetection: 'Correlation' | 'Mutual_Information' | 'Variance_Inflation';
  };
}

export interface SNPImpactAnalysis {
  analysisId: string;
  
  // Individual SNP metrics
  snpMetrics: SNPMetric[];
  
  // Overall panel statistics
  panelStatistics: {
    totalSNPs: number;
    highImpactSNPs: number;
    mediumImpactSNPs: number;
    lowImpactSNPs: number;
    redundantSNPs: number;
    failedQCSNPs: number;
    
    // Diversity metrics
    chromosomeDistribution: { [chromosome: string]: number };
    geneDistribution: { [gene: string]: number };
    functionalClassDistribution: { [functionalClass: string]: number };
  };
  
  // Trait-specific analysis
  traitAnalysis: {
    overallR2: number;
    adjustedR2: number;
    heritabilityExplained: number;
    topContributingSNPs: string[];
    bottomContributingSNPs: string[];
    functionalEnrichment: FunctionalEnrichment[];
  };
  
  // LD analysis
  linkageAnalysis: {
    ldBlocks: LDBlock[];
    redundantPairs: RedundantSNPPair[];
    independentSNPs: string[];
    averageLD: number;
    ldDistribution: { [range: string]: number };
  };
  
  // Quality control results
  qualityControl: {
    passedQC: string[];
    failedQC: FailedQCSNP[];
    summaryStats: QCSummaryStats;
  };
}

export interface SNPMetric {
  snpId: string;
  rsId: string;
  chromosome: string;
  position: number;
  alleles: [string, string];
  
  // Gene annotation
  geneSymbol?: string;
  geneId?: string;
  functionalClass: 'Intergenic' | 'Intronic' | 'Exonic' | 'UTR' | 'Promoter' | 'Splice_Site' | 'Regulatory';
  consequence: string;
  
  // Impact metrics
  impactScore: number;
  featureImportance: number;
  varianceExplained: number;
  effectSize: number;
  
  // Statistical measures
  pValue: number;
  adjustedPValue: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  
  // Quality metrics
  callRate: number;
  minorAlleleFrequency: number;
  hardyWeinbergP: number;
  
  // LD information
  averageLDWithOthers: number;
  maxLDWithOthers: number;
  ldPartners: string[];
  
  // Sensitivity analysis
  removalImpact: {
    accuracyChange: number;
    r2Change: number;
    significanceChange: number;
  };
  
  // Classification
  impactCategory: 'Critical' | 'High' | 'Medium' | 'Low' | 'Negligible';
  recommendation: 'Keep' | 'Remove' | 'Consider_Removal' | 'Priority_Keep' | 'Replace';
  
  // Cost-benefit
  costBenefitRatio: number;
  priorityScore: number;
}

export interface OptimizationResults {
  optimizationId: string;
  algorithm: string;
  
  // Optimization actions
  actions: {
    snpsRemoved: RemovedSNP[];
    snpsAdded: AddedSNP[];
    snpsReplaced: ReplacedSNP[];
    snpsRetained: string[];
  };
  
  // Performance predictions
  predictions: {
    originalAccuracy: number;
    optimizedAccuracy: number;
    accuracyImprovement: number;
    originalR2: number;
    optimizedR2: number;
    r2Improvement: number;
    
    // Cross-validation results
    cvResults: {
      originalCV: number;
      optimizedCV: number;
      cvImprovement: number;
      foldResults: {
        fold: number;
        originalScore: number;
        optimizedScore: number;
      }[];
    };
  };
  
  // Cost analysis
  costAnalysis: {
    originalCost: number;
    optimizedCost: number;
    costSavings: number;
    costSavingsPercentage: number;
    costPerAccuracyPoint: number;
  };
  
  // Diversity analysis
  diversityAnalysis: {
    chromosomeCoverage: {
      original: number;
      optimized: number;
      change: number;
    };
    geneCoverage: {
      original: number;
      optimized: number;
      change: number;
    };
    functionalClassBalance: {
      original: { [key: string]: number };
      optimized: { [key: string]: number };
    };
  };
  
  // Robustness testing
  robustnessTests: {
    bootstrapResults: BootstrapResult[];
    permutationTests: PermutationTest[];
    sensitivityAnalysis: SensitivityAnalysis;
  };
  
  // Algorithm performance
  algorithmMetrics: {
    convergenceIterations: number;
    executionTime: number;
    memoryUsage: number;
    optimizationScore: number;
  };
}

export interface PanelComparison {
  comparisonId: string;
  originalPanelId: string;
  optimizedPanelId: string;
  
  // Panel sizes
  panelSizes: {
    original: number;
    optimized: number;
    change: number;
    changePercentage: number;
  };
  
  // Performance comparison
  performance: {
    accuracy: {
      original: number;
      optimized: number;
      improvement: number;
      significanceTest: {
        pValue: number;
        significant: boolean;
        testType: string;
      };
    };
    
    correlation: {
      original: number;
      optimized: number;
      improvement: number;
    };
    
    heritability: {
      original: number;
      optimized: number;
      improvement: number;
    };
    
    bias: {
      original: number;
      optimized: number;
      improvement: number;
    };
  };
  
  // Cost comparison
  costs: {
    genotypingCost: {
      original: number;
      optimized: number;
      savings: number;
    };
    
    maintenanceCost: {
      original: number;
      optimized: number;
      savings: number;
    };
    
    totalCost: {
      original: number;
      optimized: number;
      savings: number;
    };
  };
  
  // SNP overlap analysis
  snpOverlap: {
    commonSNPs: string[];
    removedSNPs: string[];
    addedSNPs: string[];
    overlapPercentage: number;
  };
  
  // Visualization data
  visualizations: {
    accuracyComparison: any;
    costBenefitPlot: any;
    snpImpactBefore: any;
    snpImpactAfter: any;
    chromosomeDistribution: any;
  };
  
  // Validation results
  validationResults: {
    internalValidation: ValidationResult;
    externalValidation?: ValidationResult;
    crossPopulationValidation?: ValidationResult;
  };
}

export interface AIRecommendation {
  recommendationId: string;
  type: 'SNP_Removal' | 'SNP_Addition' | 'Strategy_Change' | 'Quality_Warning' | 'Performance_Alert' | 'Cost_Optimization';
  priority: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  confidence: number;
  
  // Recommendation content
  title: string;
  summary: string;
  detailedExplanation: string;
  biologicalRationale: string;
  
  // Supporting evidence
  evidence: {
    statisticalSupport: number;
    literatureSupport: string[];
    functionalEvidence: string[];
    populationEvidence: string[];
  };
  
  // Action items
  actionItems: {
    action: string;
    reasoning: string;
    expectedOutcome: string;
    implementation: string;
    risks: string[];
    alternatives: string[];
  }[];
  
  // Affected entities
  affectedSNPs: string[];
  affectedGenes: string[];
  affectedPathways: string[];
  
  // Implementation guidance
  implementation: {
    difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
    timeRequired: string;
    resourcesNeeded: string[];
    prerequisites: string[];
    validationSteps: string[];
  };
  
  // Follow-up
  followUp: {
    monitoring: string[];
    validationRequired: boolean;
    reviewTimeline: string;
    successMetrics: string[];
  };
}

export interface PanelVersionInfo {
  versionId: string;
  versionNumber: string;
  parentVersionId?: string;
  
  // Version metadata
  createdAt: string;
  createdBy: string;
  description: string;
  releaseNotes: string;
  
  // Changes from parent version
  changelog: VersionChange[];
  
  // Performance tracking
  performanceHistory: {
    version: string;
    accuracy: number;
    cost: number;
    snpCount: number;
    validationDate: string;
    fieldPerformance?: FieldPerformanceMetric[];
  }[];
  
  // Approval and validation
  approval: {
    status: 'Pending' | 'Approved' | 'Rejected' | 'Under_Review';
    approvedBy?: string;
    approvalDate?: string;
    validationResults?: ValidationSummary;
    reviewComments?: string[];
  };
  
  // Usage tracking
  usage: {
    analysisCount: number;
    animalsTested: number;
    lastUsed: string;
    popularityScore: number;
    userFeedback: UserFeedback[];
  };
  
  // Deployment status
  deployment: {
    status: 'Development' | 'Testing' | 'Production' | 'Deprecated';
    deploymentDate?: string;
    rollbackPlan?: string;
    migrationNotes?: string;
  };
}

export interface RemovedSNP {
  snpId: string;
  rsId: string;
  reason: 'Low_Impact' | 'Redundant' | 'Quality_Failure' | 'Cost_Optimization' | 'LD_Pruning';
  impactScore: number;
  costSavings: number;
  replacementSNP?: string;
  removalJustification: string;
}

export interface AddedSNP {
  snpId: string;
  rsId: string;
  source: 'GWAS_Catalog' | 'Literature' | 'Candidate_Gene' | 'Population_Analysis' | 'AI_Suggestion';
  reason: 'High_Impact_Predicted' | 'Coverage_Improvement' | 'Functional_Importance' | 'Population_Specific';
  expectedImpact: number;
  additionCost: number;
  validationStatus: 'Validated' | 'Pending' | 'Requires_Testing';
  additionJustification: string;
  supportingEvidence: string[];
}

export interface ReplacedSNP {
  originalSNP: string;
  replacementSNP: string;
  reason: string;
  impactImprovement: number;
  costChange: number;
  replacementJustification: string;
}

export interface FunctionalEnrichment {
  category: string;
  description: string;
  snpCount: number;
  enrichmentScore: number;
  pValue: number;
  pathways: string[];
}

export interface LDBlock {
  blockId: string;
  chromosome: string;
  startPosition: number;
  endPosition: number;
  snps: string[];
  averageLD: number;
  representativeSNP?: string;
}

export interface RedundantSNPPair {
  snp1: string;
  snp2: string;
  ldValue: number;
  correlation: number;
  recommendation: 'Remove_SNP1' | 'Remove_SNP2' | 'Keep_Both' | 'Replace_Both';
}

export interface FailedQCSNP {
  snpId: string;
  failures: string[];
  callRate: number;
  maf: number;
  hwePValue: number;
  recommendation: 'Remove' | 'Review' | 'Conditional_Keep';
}

export interface QCSummaryStats {
  totalSNPs: number;
  passedQC: number;
  failedQC: number;
  averageCallRate: number;
  averageMAF: number;
  averageHWE: number;
}

export interface BootstrapResult {
  iteration: number;
  accuracy: number;
  selectedSNPs: string[];
  convergenceScore: number;
}

export interface PermutationTest {
  testId: string;
  permutations: number;
  observedStatistic: number;
  permutedStatistics: number[];
  pValue: number;
  significant: boolean;
}

export interface SensitivityAnalysis {
  parameterSensitivity: {
    parameter: string;
    originalValue: number;
    testValues: number[];
    resultingAccuracy: number[];
    sensitivity: number;
  }[];
  
  robustnessScore: number;
  stableParameters: string[];
  sensitiveParameters: string[];
}

export interface ValidationResult {
  validationType: 'Internal' | 'External' | 'Cross_Population';
  sampleSize: number;
  accuracy: number;
  correlation: number;
  bias: number;
  slope: number;
  intercept: number;
  r2: number;
  validationDate: string;
}

export interface FieldPerformanceMetric {
  metricType: string;
  value: number;
  populationSize: number;
  measurementDate: string;
  location: string;
  notes?: string;
}

export interface ValidationSummary {
  overallScore: number;
  technicalValidation: boolean;
  biologicalValidation: boolean;
  statisticalValidation: boolean;
  populationValidation: boolean;
  validationReport: string;
}

export interface UserFeedback {
  userId: string;
  rating: number;
  comments: string;
  feedbackDate: string;
  category: string;
}

export interface VersionChange {
  changeId: string;
  changeType: 'SNP_Added' | 'SNP_Removed' | 'SNP_Replaced' | 'Algorithm_Updated' | 'Parameters_Changed';
  description: string;
  snpsAffected: string[];
  impactEstimate: number;
  reasoning: string;
  validationRequired: boolean;
}

export interface OptimizerExportOptions {
  format: 'CSV' | 'JSON' | 'Excel' | 'PDF' | 'Word' | 'VCF' | 'PLINK';
  
  // Content selection
  includeOriginalPanel: boolean;
  includeOptimizedPanel: boolean;
  includeRemovedSNPs: boolean;
  includeAddedSNPs: boolean;
  includeImpactAnalysis: boolean;
  includeComparison: boolean;
  includeRecommendations: boolean;
  includeVersionHistory: boolean;
  
  // SNP information detail level
  snpDetailLevel: 'Minimal' | 'Standard' | 'Comprehensive';
  includeQualityMetrics: boolean;
  includeFunctionalAnnotation: boolean;
  includeLDInformation: boolean;
  
  // Report customization
  reportTitle?: string;
  executiveSummary: boolean;
  technicalDetails: boolean;
  visualizations: boolean;
  recommendations: boolean;
  implementationGuide: boolean;
  
  // File options
  compression: boolean;
  fileNaming: string;
  outputDirectory?: string;
  
  // Security and privacy
  anonymizeData: boolean;
  includePopulationData: boolean;
  confidentialityLevel: 'Public' | 'Internal' | 'Confidential' | 'Restricted';
  
  // Export metadata
  requestedBy: string;
  requestedAt: string;
  purpose: string;
  expirationDate?: string;
}

export interface OptimizerFilters {
  // Population filters
  populations?: string[];
  species?: string[];
  breeds?: string[];
  
  // Quality filters
  minCallRate?: number;
  minMAF?: number;
  maxMissingRate?: number;
  hwePValueThreshold?: number;
  
  // Genomic filters
  chromosomes?: string[];
  genomicRegions?: {
    chromosome: string;
    start: number;
    end: number;
  }[];
  
  // Functional filters
  functionalClasses?: string[];
  geneRegions?: string[];
  pathways?: string[];
  
  // Performance filters
  minImpactScore?: number;
  maxRedundancy?: number;
  costConstraints?: {
    maxCostPerSNP?: number;
    totalBudget?: number;
  };
  
  // Temporal filters
  dateRange?: {
    start: string;
    end: string;
  };
  
  // Custom filters
  customCriteria?: {
    field: string;
    operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'contains' | 'in';
    value: any;
  }[];
}

export interface OptimizerEvents {
  onOptimizationStart: (optimizerId: string) => void;
  onOptimizationProgress: (optimizerId: string, progress: number) => void;
  onOptimizationComplete: (optimizer: SNPPanelOptimizer) => void;
  onOptimizationError: (optimizerId: string, error: string) => void;
  onSNPAnalysisComplete: (analysis: SNPImpactAnalysis) => void;
  onRecommendationGenerated: (recommendation: AIRecommendation) => void;
  onPanelVersionCreated: (versionInfo: PanelVersionInfo) => void;
  onExportRequest: (options: OptimizerExportOptions) => void;
  onValidationComplete: (validationResult: ValidationResult) => void;
  onDeploymentStatusChange: (versionId: string, status: string) => void;
} 