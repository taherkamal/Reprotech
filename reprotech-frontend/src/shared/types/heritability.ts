// Heritability Estimator Types
// Step 3.27: SNP-Based Heritability Estimator

export interface HeritabilityAnalysis {
  id: string;
  name: string;
  description: string;
  traitName: string;
  phenotypeDatasetId: string;
  snpPanelId: string;
  grmId: string;
  covariates: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  createdBy: string;
  results?: HeritabilityResults;
  configuration: HeritabilityConfiguration;
}

export interface HeritabilityConfiguration {
  method: 'REML' | 'ML' | 'GCTA' | 'LDAK';
  maxIterations: number;
  convergenceThreshold: number;
  includeFixedEffects: boolean;
  transformTrait: boolean;
  transformMethod?: 'log' | 'sqrt' | 'boxcox';
  removeOutliers: boolean;
  outlierThreshold: number;
  minSamples: number;
  minSNPs: number;
  filterMAF: boolean;
  minMAF: number;
  filterMissing: boolean;
  maxMissing: number;
}

export interface HeritabilityResults {
  heritabilityEstimate: number;
  standardError: number;
  confidenceInterval: [number, number];
  pValue: number;
  logLikelihood: number;
  geneticVariance: number;
  residualVariance: number;
  phenotypicVariance: number;
  sampleSize: number;
  effectiveSNPs: number;
  convergenceStatus: 'converged' | 'max_iterations' | 'failed';
  iterations: number;
  modelFit: ModelFitStatistics;
  varianceComponents: VarianceComponent[];
  fixedEffects: FixedEffect[];
  diagnostics: HeritabilityDiagnostics;
}

export interface VarianceComponent {
  component: string;
  variance: number;
  standardError: number;
  proportion: number;
  pValue: number;
  zScore: number;
}

export interface FixedEffect {
  effect: string;
  estimate: number;
  standardError: number;
  tValue: number;
  pValue: number;
  significance: string;
}

export interface ModelFitStatistics {
  aic: number;
  bic: number;
  logLikelihood: number;
  devianceResidual: number;
  r2: number;
  adjustedR2: number;
  residualPlots: ResidualPlotData[];
}

export interface ResidualPlotData {
  plotType: 'qq' | 'residual_fitted' | 'histogram';
  data: Array<{
    x: number;
    y: number;
    label?: string;
  }>;
  statistics: {
    mean: number;
    variance: number;
    skewness: number;
    kurtosis: number;
    shapiroP?: number;
  };
}

export interface HeritabilityDiagnostics {
  warnings: string[];
  errors: string[];
  dataQuality: DataQualityMetrics;
  modelAssumptions: ModelAssumptionTests;
  recommendations: string[];
}

export interface DataQualityMetrics {
  phenotypeMissing: number;
  genotypeMissing: number;
  outliers: number;
  duplicates: number;
  relatedness: {
    mean: number;
    max: number;
    min: number;
    highly_related_pairs: number;
  };
  populationStructure: {
    pc1_variance: number;
    pc2_variance: number;
    effective_population_size: number;
  };
}

export interface ModelAssumptionTests {
  normalityTest: {
    statistic: number;
    pValue: number;
    passed: boolean;
  };
  homoscedasticityTest: {
    statistic: number;
    pValue: number;
    passed: boolean;
  };
  independenceTest: {
    statistic: number;
    pValue: number;
    passed: boolean;
  };
  linearityTest: {
    statistic: number;
    pValue: number;
    passed: boolean;
  };
}

export interface HeritabilityComparison {
  trait: string;
  h2_estimate: number;
  standard_error: number;
  sample_size: number;
  snp_count: number;
  classification: 'low' | 'moderate' | 'high';
  confidence_level: 'low' | 'medium' | 'high';
  breeding_potential: 'poor' | 'moderate' | 'excellent';
}

export interface HeritabilityVisualization {
  type: 'bar_chart' | 'forest_plot' | 'comparison_table' | 'diagnostic_plot';
  data: any[];
  config: {
    xAxis: string;
    yAxis: string;
    colorScale: string[];
    showCI: boolean;
    showPValue: boolean;
    groupBy?: string;
  };
  title: string;
  description: string;
}

export interface HeritabilityExportOptions {
  format: 'csv' | 'json' | 'pdf' | 'xlsx';
  includeRawData: boolean;
  includeDiagnostics: boolean;
  includeVisualization: boolean;
  customFields: string[];
}

export interface HeritabilityReport {
  analysisId: string;
  trait: string;
  summary: {
    h2: number;
    se: number;
    pValue: number;
    classification: string;
    interpretation: string;
  };
  methodology: {
    method: string;
    samples: number;
    snps: number;
    covariates: string[];
  };
  results: HeritabilityResults;
  recommendations: string[];
  exportTimestamp: Date;
}

// AI Commentary Types
export interface AIHeritabilityCommentary {
  analysisId: string;
  traitName: string;
  commentary: {
    overview: string;
    heritabilityInterpretation: string;
    breedingImplications: string;
    dataQualityAssessment: string;
    methodologyNotes: string;
    recommendations: string[];
    warnings: string[];
  };
  confidence: 'low' | 'medium' | 'high';
  keyInsights: string[];
  comparisonWithLiterature: {
    literatureRange: [number, number];
    ourEstimate: number;
    agreement: 'consistent' | 'higher' | 'lower';
    explanation: string;
  };
  nextSteps: string[];
  generatedAt: Date;
}

// Integration Types
export interface HeritabilityIntegration {
  genomicPrediction: {
    weighted_by_h2: boolean;
    trait_priorities: Array<{
      trait: string;
      h2: number;
      weight: number;
    }>;
  };
  breedingOptimization: {
    trait_selection: string[];
    expected_response: number;
    generation_interval: number;
  };
  phenotypeCatalog: {
    trait_categories: string[];
    measurement_reliability: number;
    data_completeness: number;
  };
}

// Batch Analysis Types
export interface BatchHeritabilityAnalysis {
  id: string;
  name: string;
  traits: string[];
  phenotypeDatasetId: string;
  snpPanelId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  results: HeritabilityComparison[];
  summary: {
    total_traits: number;
    high_h2_traits: number;
    moderate_h2_traits: number;
    low_h2_traits: number;
    failed_analyses: number;
  };
  createdAt: Date;
  completedAt?: Date;
}

// Permission Types
export interface HeritabilityPermissions {
  canCreateAnalysis: boolean;
  canViewResults: boolean;
  canExportData: boolean;
  canConfigureModels: boolean;
  canDeleteAnalysis: boolean;
  canAccessRawData: boolean;
  canGenerateReports: boolean;
  canUseBatchAnalysis: boolean;
}

// API Response Types
export interface HeritabilityAPIResponse {
  success: boolean;
  data?: any;
  message?: string;
  errors?: string[];
  warnings?: string[];
  metadata?: {
    analysisTime: number;
    memoryUsage: number;
    cpuUsage: number;
    version: string;
  };
}

// Form Types
export interface HeritabilityFormData {
  analysisName: string;
  description: string;
  traitName: string;
  phenotypeDatasetId: string;
  snpPanelId: string;
  covariates: string[];
  configuration: HeritabilityConfiguration;
}

export interface HeritabilityFormErrors {
  analysisName?: string;
  traitName?: string;
  phenotypeDatasetId?: string;
  snpPanelId?: string;
  covariates?: string;
  configuration?: Partial<HeritabilityConfiguration>;
}

// Utility Types
export type HeritabilityClassification = 'low' | 'moderate' | 'high';
export type AnalysisStatus = 'pending' | 'running' | 'completed' | 'failed';
export type ExportFormat = 'csv' | 'json' | 'pdf' | 'xlsx';
export type HeritabilityMethod = 'REML' | 'ML' | 'GCTA' | 'LDAK';

// Constants
export const HERITABILITY_THRESHOLDS = {
  LOW: 0.2,
  MODERATE: 0.4,
  HIGH: 0.6
} as const;

export const DEFAULT_HERITABILITY_CONFIG: HeritabilityConfiguration = {
  method: 'REML',
  maxIterations: 1000,
  convergenceThreshold: 1e-6,
  includeFixedEffects: true,
  transformTrait: false,
  removeOutliers: true,
  outlierThreshold: 3.0,
  minSamples: 50,
  minSNPs: 1000,
  filterMAF: true,
  minMAF: 0.01,
  filterMissing: true,
  maxMissing: 0.1
};

export const HERITABILITY_METHODS = [
  { value: 'REML', label: 'REML (Restricted Maximum Likelihood)' },
  { value: 'ML', label: 'Maximum Likelihood' },
  { value: 'GCTA', label: 'GCTA Method' },
  { value: 'LDAK', label: 'LDAK Method' }
] as const; 