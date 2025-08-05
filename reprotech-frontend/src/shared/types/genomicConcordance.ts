// Genomic-Phenotypic Concordance Analysis Type Definitions

export interface ConcordanceAnalysis {
  analysisId: string;
  analysisName: string;
  traitName: string;
  traitType: 'Continuous' | 'Categorical' | 'Binary' | 'Ordinal';
  genomicIndexId: string;
  genomicIndexName: string;
  phenotypeDatasetId: string;
  phenotypeDatasetName: string;
  
  // Analysis configuration
  analysisSettings: {
    includedAnimals: string[];
    filters: ConcordanceFilters;
    statisticalMethod: 'Pearson' | 'Spearman' | 'Kendall' | 'REML' | 'Bayesian';
    heritabilityMethod: 'REML' | 'Genomic_REML' | 'Sib_Analysis' | 'Parent_Offspring';
    outlierDetection: boolean;
    outlierThreshold: number;
    crossValidation: boolean;
    crossValidationFolds: number;
  };
  
  // Statistical results
  statisticalResults: ConcordanceStatistics;
  
  // Visualization data
  visualizations: ConcordanceVisualization[];
  
  // AI insights
  aiInsights: ConcordanceInsight[];
  
  // SNP feedback
  snpFeedback: SNPPanelFeedback;
  
  // Model improvement suggestions
  modelSuggestions: ModelImprovementSuggestion[];
  
  // Analysis metadata
  createdAt: string;
  createdBy: string;
  lastUpdated: string;
  analysisVersion: string;
  status: 'Running' | 'Completed' | 'Failed' | 'Cancelled';
  progress: number; // 0-100
  
  // Quality metrics
  dataQuality: {
    genomicDataCompleteness: number;
    phenotypeDataCompleteness: number;
    sampleSize: number;
    outlierCount: number;
    missingDataPoints: number;
    dataQualityScore: number;
  };
}

export interface ConcordanceFilters {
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
  generationRange?: {
    min: number;
    max: number;
  };
  environmentalFactors?: {
    season?: string[];
    location?: string[];
    management?: string[];
    diet?: string[];
  };
  genomicQualityThreshold?: number;
  phenotypeQualityThreshold?: number;
  excludeOutliers?: boolean;
  includeRelatives?: boolean;
  minimumRecords?: number;
}

export interface ConcordanceStatistics {
  // Correlation measures
  correlationCoefficient: number;
  correlationPValue: number;
  correlationConfidenceInterval: {
    lower: number;
    upper: number;
    confidence: number;
  };
  
  // Variance measures
  rSquared: number;
  adjustedRSquared: number;
  explainedVariance: number;
  residualVariance: number;
  
  // Concordance measures (for categorical traits)
  concordanceRate?: number;
  kappaStatistic?: number;
  accuracy?: number;
  sensitivity?: number;
  specificity?: number;
  
  // Heritability estimates
  heritability: {
    estimate: number;
    standardError: number;
    confidenceInterval: {
      lower: number;
      upper: number;
    };
    method: string;
    geneticVariance: number;
    phenotypicVariance: number;
    environmentalVariance: number;
  };
  
  // Model performance
  modelPerformance: {
    rmse: number;
    mae: number;
    bias: number;
    slope: number;
    intercept: number;
    pearsonR: number;
    spearmanRho: number;
  };
  
  // Cross-validation results
  crossValidation?: {
    cvCorrelation: number;
    cvR2: number;
    cvRMSE: number;
    foldResults: {
      fold: number;
      correlation: number;
      r2: number;
      rmse: number;
    }[];
  };
  
  // Sample statistics
  sampleStatistics: {
    sampleSize: number;
    genomicMean: number;
    genomicStd: number;
    genomicMin: number;
    genomicMax: number;
    phenotypeMean: number;
    phenotypeStd: number;
    phenotypeMin: number;
    phenotypeMax: number;
    outlierCount: number;
    outliersRemoved: number;
  };
}

export interface ConcordanceVisualization {
  visualizationId: string;
  type: 'Scatter_Plot' | 'Bland_Altman' | 'SNP_Heatmap' | 'Heritability_Bar' | 'Residual_Plot' | 'QQ_Plot' | 'Histogram' | 'Box_Plot';
  title: string;
  description: string;
  
  // Chart data and configuration
  chartData: {
    data: any;
    config: {
      xAxis: {
        label: string;
        scale: 'linear' | 'log' | 'categorical';
        min?: number;
        max?: number;
      };
      yAxis: {
        label: string;
        scale: 'linear' | 'log' | 'categorical';
        min?: number;
        max?: number;
      };
      colors: string[];
      legend: boolean;
      grid: boolean;
      trendline: boolean;
      annotations?: {
        type: 'line' | 'text' | 'point';
        x?: number;
        y?: number;
        text?: string;
        color?: string;
      }[];
    };
  };
  
  // Statistical overlays
  statisticalOverlays: {
    regressionLine: boolean;
    confidenceInterval: boolean;
    predictionInterval: boolean;
    outliers: boolean;
    densityContours: boolean;
  };
  
  // Interactive features
  interactive: {
    zoom: boolean;
    pan: boolean;
    hover: boolean;
    select: boolean;
    brush: boolean;
  };
  
  // Export options
  exportFormats: ('PNG' | 'SVG' | 'PDF' | 'HTML')[];
  resolution: 'Low' | 'Medium' | 'High' | 'Print';
}

export interface ConcordanceInsight {
  insightId: string;
  type: 'High_Concordance' | 'Low_Concordance' | 'Outlier_Detection' | 'Model_Improvement' | 'Environmental_Effect' | 'Heritability_Assessment';
  priority: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  confidence: number;
  
  // Insight content
  title: string;
  summary: string;
  detailedExplanation: string;
  biologicalInterpretation: string;
  
  // AI-generated content
  aiGenerated: boolean;
  aiModel: string;
  aiConfidence: number;
  
  // Supporting evidence
  statisticalEvidence: {
    metric: string;
    value: number;
    threshold: number;
    significance: number;
    context: string;
  }[];
  
  // Recommendations
  recommendations: {
    action: string;
    rationale: string;
    expectedOutcome: string;
    timeline: string;
    difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
    resources: string[];
    relatedInsights: string[];
  }[];
  
  // Affected entities
  affectedAnimals: string[];
  affectedSNPs: string[];
  affectedTraits: string[];
  
  // Follow-up actions
  followUpActions: {
    actionType: 'Investigate_Animals' | 'Update_SNP_Panel' | 'Collect_More_Data' | 'Environmental_Analysis' | 'Model_Refinement';
    description: string;
    automated: boolean;
    priority: number;
  }[];
}

export interface SNPPanelFeedback {
  panelId: string;
  panelName: string;
  
  // SNP contribution analysis
  snpContributions: {
    snpId: string;
    rsId: string;
    chromosome: string;
    position: number;
    geneSymbol?: string;
    
    // Performance metrics
    individualR2: number;
    partialCorrelation: number;
    effectSize: number;
    significance: number;
    
    // Contribution classification
    contribution: 'High' | 'Medium' | 'Low' | 'Negligible' | 'Negative';
    recommendation: 'Keep' | 'Optimize_Weight' | 'Consider_Removal' | 'Priority_Keep' | 'Investigate';
    
    // Quality metrics
    callRate: number;
    minorAlleleFrequency: number;
    hardyWeinbergP: number;
    linkageDisequilibrium: number;
  }[];
  
  // Panel optimization suggestions
  optimizationSuggestions: {
    currentMarkerCount: number;
    recommendedMarkerCount: number;
    markersToRemove: string[];
    markersToAdd: {
      snpId: string;
      reason: string;
      expectedImprovement: number;
    }[];
    weightAdjustments: {
      snpId: string;
      currentWeight: number;
      suggestedWeight: number;
      reason: string;
    }[];
  };
  
  // Performance predictions
  performancePredictions: {
    currentAccuracy: number;
    projectedAccuracy: number;
    improvementPotential: number;
    costBenefitRatio: number;
    implementationDifficulty: 'Low' | 'Medium' | 'High';
  };
  
  // Version tracking
  version: string;
  parentVersion?: string;
  changeLog: {
    change: string;
    reason: string;
    impact: string;
    timestamp: string;
  }[];
}

export interface ModelImprovementSuggestion {
  suggestionId: string;
  type: 'Weight_Adjustment' | 'Marker_Addition' | 'Marker_Removal' | 'Algorithm_Change' | 'Data_Collection' | 'Environmental_Correction';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  
  // Suggestion details
  title: string;
  description: string;
  rationale: string;
  implementationSteps: string[];
  
  // Impact assessment
  expectedImpact: {
    accuracyImprovement: number;
    heritabilityImprovement: number;
    correlationImprovement: number;
    biasReduction: number;
    varianceReduction: number;
  };
  
  // Implementation details
  implementation: {
    difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
    timeRequired: string;
    resourcesNeeded: string[];
    prerequisites: string[];
    risks: string[];
    alternatives: string[];
  };
  
  // Validation plan
  validationPlan: {
    validationMethod: string;
    successCriteria: string[];
    testDataset: string;
    expectedOutcome: string;
    rollbackPlan: string;
  };
  
  // Tracking
  status: 'Pending' | 'In_Progress' | 'Implemented' | 'Rejected' | 'Deferred';
  implementedBy?: string;
  implementedAt?: string;
  results?: {
    actualImprovement: number;
    unexpectedEffects: string[];
    lessonsLearned: string[];
  };
}

export interface PhenotypeDataset {
  datasetId: string;
  datasetName: string;
  description: string;
  
  // Dataset metadata
  traitType: 'Continuous' | 'Categorical' | 'Binary' | 'Ordinal';
  measurementUnit?: string;
  measurementMethod: string;
  measurementAccuracy: number;
  
  // Data structure
  records: PhenotypeRecord[];
  totalRecords: number;
  completenessRate: number;
  
  // Quality metrics
  dataQuality: {
    accuracy: number;
    precision: number;
    completeness: number;
    consistency: number;
    timeliness: number;
    validity: number;
  };
  
  // Temporal information
  collectionPeriod: {
    startDate: string;
    endDate: string;
    frequency: string;
  };
  
  // Environmental context
  environmentalFactors: {
    season: string[];
    location: string[];
    management: string[];
    diet: string[];
    weather: string[];
  };
  
  // Dataset provenance
  source: string;
  collectedBy: string;
  validatedBy: string;
  lastUpdated: string;
  version: string;
  
  // Usage tracking
  analysisCount: number;
  lastUsed: string;
  popularityScore: number;
}

export interface PhenotypeRecord {
  recordId: string;
  animalId: string;
  traitValue: number | string | boolean;
  measurementDate: string;
  
  // Quality indicators
  reliability: number;
  accuracy: number;
  outlierFlag: boolean;
  validationStatus: 'Valid' | 'Suspect' | 'Invalid' | 'Pending';
  
  // Measurement context
  measurementConditions: {
    temperature?: number;
    humidity?: number;
    time?: string;
    location?: string;
    equipment?: string;
    technician?: string;
  };
  
  // Environmental context
  environmentalFactors?: {
    season: string;
    feedType: string;
    managementSystem: string;
    healthStatus: string;
    stress: string;
  };
  
  // Additional metadata
  notes?: string;
  correctedValue?: number | string | boolean;
  correctionReason?: string;
  verifiedBy?: string;
  verificationDate?: string;
}

export interface ConcordanceComparison {
  comparisonId: string;
  comparisonName: string;
  
  // Comparison configuration
  analyses: string[]; // Analysis IDs
  comparisonType: 'Trait_Comparison' | 'Model_Comparison' | 'Time_Comparison' | 'Population_Comparison';
  
  // Comparison results
  results: {
    analysisId: string;
    analysisName: string;
    correlationCoefficient: number;
    rSquared: number;
    heritability: number;
    accuracy: number;
    bias: number;
    rank: number;
  }[];
  
  // Statistical comparisons
  statisticalTests: {
    testType: string;
    hypothesis: string;
    pValue: number;
    significance: boolean;
    effectSize: number;
    conclusion: string;
  }[];
  
  // Visualization
  comparisonCharts: ConcordanceVisualization[];
  
  // Insights
  comparisonInsights: {
    insight: string;
    significance: 'High' | 'Medium' | 'Low';
    recommendation: string;
  }[];
  
  // Metadata
  createdAt: string;
  createdBy: string;
}

export interface ConcordanceExportOptions {
  format: 'PDF' | 'CSV' | 'Excel' | 'Word' | 'PowerPoint' | 'JSON' | 'HTML';
  
  // Content selection
  includeStatistics: boolean;
  includeVisualizations: boolean;
  includeInsights: boolean;
  includeSNPFeedback: boolean;
  includeModelSuggestions: boolean;
  includeRawData: boolean;
  
  // Report customization
  reportTitle?: string;
  reportSubtitle?: string;
  executiveSummary: boolean;
  detailedResults: boolean;
  methodologySection: boolean;
  recommendationsSection: boolean;
  appendices: boolean;
  
  // Visual customization
  includeCharts: boolean;
  chartResolution: 'Low' | 'Medium' | 'High' | 'Print';
  colorScheme: 'Default' | 'Grayscale' | 'Colorblind_Friendly' | 'Corporate';
  
  // Data selection
  analysisIds?: string[];
  animalIds?: string[];
  traitNames?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  
  // Security and privacy
  anonymizeData: boolean;
  removeIdentifiers: boolean;
  confidentialityLevel: 'Public' | 'Internal' | 'Confidential' | 'Restricted';
  watermark?: string;
  
  // Export metadata
  requestedBy: string;
  requestedAt: string;
  purpose: string;
  estimatedSize: number;
}

export interface ConcordanceEvents {
  onAnalysisStart: (analysisId: string) => void;
  onAnalysisComplete: (analysis: ConcordanceAnalysis) => void;
  onAnalysisError: (analysisId: string, error: string) => void;
  onInsightGenerated: (insight: ConcordanceInsight) => void;
  onSNPFeedbackGenerated: (feedback: SNPPanelFeedback) => void;
  onModelSuggestionGenerated: (suggestion: ModelImprovementSuggestion) => void;
  onVisualizationCreated: (visualization: ConcordanceVisualization) => void;
  onDatasetUpload: (dataset: PhenotypeDataset) => void;
  onExportRequest: (options: ConcordanceExportOptions) => void;
  onComparisonCreated: (comparison: ConcordanceComparison) => void;
}

export interface ConcordanceValidation {
  validationId: string;
  analysisId: string;
  
  // Validation checks
  dataValidation: {
    genomicDataIntegrity: boolean;
    phenotypeDataIntegrity: boolean;
    dataAlignment: boolean;
    missingDataAcceptable: boolean;
    outlierDetection: boolean;
  };
  
  // Statistical validation
  statisticalValidation: {
    distributionNormality: boolean;
    homoscedasticity: boolean;
    independence: boolean;
    linearityAssumption: boolean;
    multicollinearity: boolean;
  };
  
  // Model validation
  modelValidation: {
    crossValidationPassed: boolean;
    bootstrapValidation: boolean;
    permutationTest: boolean;
    robustnessCheck: boolean;
  };
  
  // Quality assessment
  qualityAssessment: {
    dataQualityScore: number;
    statisticalPowerScore: number;
    reliabilityScore: number;
    validityScore: number;
    overallScore: number;
  };
  
  // Warnings and recommendations
  warnings: {
    level: 'Info' | 'Warning' | 'Error' | 'Critical';
    message: string;
    recommendation: string;
  }[];
  
  // Validation results
  validationPassed: boolean;
  confidenceLevel: number;
  limitations: string[];
  assumptions: string[];
} 