// Quality Control Dashboard Type Definitions

export interface QualityControlAnalysis {
  analysisId: string;
  analysisName: string;
  description: string;
  
  // Input data
  inputData: QCInputData;
  
  // QC Results
  sampleQC: SampleQCResults;
  snpQC: SNPQCResults;
  validationSummary: ValidationSummary;
  
  // AI insights
  aiCommentary: QCAICommentary;
  
  // Metadata
  createdAt: string;
  createdBy: string;
  lastUpdated: string;
  status: 'Processing' | 'Completed' | 'Failed' | 'Cached';
  
  // Performance metrics
  analysisMetrics: {
    samplesProcessed: number;
    snpsProcessed: number;
    computeTime: number;
    memoryUsage: number;
    dataQuality: number;
  };
}

export interface QCInputData {
  datasetId: string;
  datasetName: string;
  source: 'PLINK' | 'GenomeStudio' | 'VCF' | 'Custom' | 'BeadChip';
  
  // Data dimensions
  totalSamples: number;
  totalSNPs: number;
  chromosomes: string[];
  
  // File information
  fileInfo: {
    fileName: string;
    fileSize: number;
    uploadedAt: string;
    checksum: string;
  };
  
  // Species and population info
  populationInfo: {
    species: string;
    breeds: string[];
    populationStructure: 'Outbred' | 'Inbred' | 'Mixed' | 'Unknown';
  };
  
  // Data format details
  formatDetails: {
    encoding: 'Binary' | 'Numeric' | 'ATCG' | 'AB';
    missingCode: string[];
    referenceGenome: string;
    arrayType?: string;
  };
}

export interface SampleQCResults {
  sampleMetrics: SampleQCMetrics[];
  overallStats: SampleOverallStats;
  flaggedSamples: FlaggedSample[];
  filters: SampleFilters;
  plots: SampleQCPlots;
}

export interface SampleQCMetrics {
  sampleId: string;
  animalInfo: {
    name: string;
    internalNumber: string;
    species: string;
    breed: string;
    reportedSex: 'Male' | 'Female' | 'Unknown';
  };
  
  // Core QC metrics
  callRate: number; // Proportion of successfully genotyped SNPs
  heterozygosityRate: number; // Observed heterozygosity
  inbreedingCoefficient: number; // F coefficient
  
  // Sex check
  sexCheck: {
    inferredSex: 'Male' | 'Female' | 'Ambiguous';
    xHeterozygosity: number;
    yCallRate: number;
    sexCheckPass: boolean;
    confidence: number;
  };
  
  // Relationship check
  relationshipCheck: {
    maxPiHat: number; // Maximum PI_HAT with any other sample
    closestRelative?: string;
    duplicateFlag: boolean;
    relatedSamples: string[];
  };
  
  // Quality flags
  qualityFlags: {
    lowCallRate: boolean;
    extremeHeterozygosity: boolean;
    sexMismatch: boolean;
    duplicateDetected: boolean;
    outlierSample: boolean;
  };
  
  // Overall assessment
  overallQuality: 'Pass' | 'Warn' | 'Fail';
  qcScore: number; // 0-100 composite quality score
  recommendations: string[];
}

export interface SampleOverallStats {
  totalSamples: number;
  passingSamples: number;
  warningSamples: number;
  failingSamples: number;
  
  // Summary statistics
  callRateStats: {
    mean: number;
    median: number;
    stdDev: number;
    min: number;
    max: number;
    quartiles: [number, number, number];
  };
  
  heterozygosityStats: {
    mean: number;
    median: number;
    stdDev: number;
    expectedRange: [number, number];
  };
  
  sexCheckStats: {
    totalChecked: number;
    passingSexCheck: number;
    sexMismatches: number;
    ambiguousSex: number;
  };
  
  relationshipStats: {
    duplicatePairs: number;
    relatedPairs: number;
    averageRelatedness: number;
  };
}

export interface FlaggedSample {
  sampleId: string;
  flagType: 'Low_Call_Rate' | 'Extreme_Heterozygosity' | 'Sex_Mismatch' | 'Duplicate' | 'Outlier';
  severity: 'High' | 'Medium' | 'Low';
  description: string;
  value: number;
  threshold: number;
  recommendation: string;
  autoExclude: boolean;
}

export interface SampleFilters {
  minCallRate: number;
  maxCallRate: number;
  minHeterozygosity: number;
  maxHeterozygosity: number;
  maxPiHat: number; // For duplicate detection
  requireSexCheck: boolean;
  excludeOutliers: boolean;
  customFilters: CustomSampleFilter[];
}

export interface CustomSampleFilter {
  filterId: string;
  name: string;
  metric: string;
  operator: 'greater_than' | 'less_than' | 'between' | 'equals';
  value: number | [number, number];
  enabled: boolean;
}

export interface SampleQCPlots {
  callRateDistribution: HistogramData;
  heterozygosityDistribution: HistogramData;
  callRateVsHeterozygosity: ScatterPlotData;
  sexCheckPlot: ScatterPlotData;
  relationshipHeatmap: HeatmapData;
  pcaPlot: PCAPlotData;
}

export interface SNPQCResults {
  snpMetrics: SNPQCMetrics[];
  overallStats: SNPOverallStats;
  flaggedSNPs: FlaggedSNP[];
  filters: SNPFilters;
  plots: SNPQCPlots;
}

export interface SNPQCMetrics {
  snpId: string;
  chromosome: string;
  position: number;
  alleles: [string, string]; // [A1, A2]
  
  // Core QC metrics
  callRate: number; // Proportion of samples with valid genotype
  minorAlleleFrequency: number; // MAF
  majorAlleleFrequency: number; // 1 - MAF
  
  // Hardy-Weinberg Equilibrium
  hwe: {
    pValue: number;
    observed: [number, number, number]; // [AA, AB, BB] counts
    expected: [number, number, number]; // Expected under HWE
    chisquare: number;
    deviationFromHWE: boolean;
  };
  
  // Linkage Disequilibrium (if calculated)
  ld?: {
    nearbySnps: {
      snpId: string;
      distance: number;
      rSquared: number;
      dPrime: number;
    }[];
    maxLD: number;
  };
  
  // Differential missingness between cases/controls (if applicable)
  differentialMissingness?: {
    caseCallRate: number;
    controlCallRate: number;
    pValue: number;
    significant: boolean;
  };
  
  // Quality flags
  qualityFlags: {
    lowMAF: boolean;
    lowCallRate: boolean;
    hweDeviation: boolean;
    highLD: boolean;
    differentialMissing: boolean;
  };
  
  // Overall assessment
  overallQuality: 'Pass' | 'Warn' | 'Fail';
  qcScore: number; // 0-100 composite quality score
}

export interface SNPOverallStats {
  totalSNPs: number;
  passingSNPs: number;
  warningSNPs: number;
  failingSNPs: number;
  
  // Summary statistics
  callRateStats: {
    mean: number;
    median: number;
    stdDev: number;
    min: number;
    max: number;
  };
  
  mafStats: {
    mean: number;
    median: number;
    lowMAFCount: number; // < 0.01
    commonVariants: number; // MAF > 0.05
    rareVariants: number; // MAF < 0.05
  };
  
  hweStats: {
    significantDeviations: number;
    meanPValue: number;
    severeDeviations: number; // p < 0.001
  };
  
  chromosomeStats: {
    chromosome: string;
    snpCount: number;
    passingCount: number;
    averageMAF: number;
  }[];
}

export interface FlaggedSNP {
  snpId: string;
  chromosome: string;
  position: number;
  flagType: 'Low_MAF' | 'Low_Call_Rate' | 'HWE_Deviation' | 'High_LD' | 'Differential_Missing';
  severity: 'High' | 'Medium' | 'Low';
  description: string;
  value: number;
  threshold: number;
  recommendation: string;
  autoExclude: boolean;
}

export interface SNPFilters {
  minMAF: number;
  maxMAF: number;
  minCallRate: number;
  hwePValueThreshold: number;
  maxLDThreshold: number;
  excludeXLinked: boolean;
  excludeYLinked: boolean;
  excludeMitochondrial: boolean;
  chromosomesToInclude: string[];
  customFilters: CustomSNPFilter[];
}

export interface CustomSNPFilter {
  filterId: string;
  name: string;
  metric: string;
  operator: 'greater_than' | 'less_than' | 'between' | 'equals';
  value: number | [number, number];
  enabled: boolean;
}

export interface SNPQCPlots {
  mafDistribution: HistogramData;
  callRateDistribution: HistogramData;
  hwePValueDistribution: HistogramData;
  mafVsCallRate: ScatterPlotData;
  chromosomePlot: ChromosomePlotData;
  ldHeatmap: HeatmapData;
  missingnessByPosition: LinePlotData;
}

export interface ValidationSummary {
  filteringSteps: FilteringStep[];
  beforeAfterComparison: BeforeAfterStats;
  qualityImprovement: QualityImprovement;
  recommendations: QCRecommendation[];
  exportOptions: QCExportOptions;
}

export interface FilteringStep {
  stepId: string;
  stepName: string;
  description: string;
  order: number;
  
  // Filter parameters
  filterType: 'Sample' | 'SNP';
  criterion: string;
  threshold: number | string;
  
  // Results
  beforeCount: number;
  removedCount: number;
  afterCount: number;
  percentRemoved: number;
  
  // Impact assessment
  impact: {
    dataQualityImprovement: number;
    powerLoss: number;
    recommendedAction: 'Apply' | 'Review' | 'Skip';
  };
}

export interface BeforeAfterStats {
  samples: {
    before: number;
    after: number;
    removed: number;
    percentKept: number;
  };
  
  snps: {
    before: number;
    after: number;
    removed: number;
    percentKept: number;
  };
  
  dataPoints: {
    before: number;
    after: number;
    percentKept: number;
  };
  
  qualityMetrics: {
    before: QualityMetrics;
    after: QualityMetrics;
    improvement: QualityMetrics;
  };
}

export interface QualityMetrics {
  averageCallRate: number;
  averageMAF: number;
  hweViolations: number;
  duplicateSamples: number;
  overallQualityScore: number;
}

export interface QualityImprovement {
  callRateImprovement: number;
  mafImprovement: number;
  hweImprovement: number;
  overallImprovement: number;
  confidenceIncrease: number;
  powerIncrease: number;
}

export interface QCRecommendation {
  recommendationId: string;
  category: 'Sample_QC' | 'SNP_QC' | 'Analysis_Ready' | 'Further_Investigation';
  priority: 'High' | 'Medium' | 'Low';
  
  title: string;
  description: string;
  rationale: string;
  
  // Specific actions
  actions: {
    immediate: string[];
    beforeAnalysis: string[];
    forNextDataset: string[];
  };
  
  // Expected outcomes
  expectedOutcome: {
    qualityImprovement: number;
    powerImpact: number;
    confidenceIncrease: number;
  };
  
  // Implementation
  implementation: {
    difficulty: 'Easy' | 'Medium' | 'Complex';
    timeRequired: string;
    resources: string[];
  };
}

export interface QCExportOptions {
  availableFormats: ExportFormat[];
  filteredDatasets: FilteredDataset[];
  reportOptions: ReportOption[];
}

export interface ExportFormat {
  format: 'PLINK' | 'VCF' | 'R_Matrix' | 'Custom';
  description: string;
  fileExtensions: string[];
  sizeEstimate: string;
  recommendedUse: string;
}

export interface FilteredDataset {
  datasetId: string;
  name: string;
  description: string;
  samples: number;
  snps: number;
  qualityScore: number;
  recommendedFor: string[];
}

export interface ReportOption {
  reportType: 'Summary' | 'Detailed' | 'Technical' | 'Executive';
  format: 'PDF' | 'HTML' | 'Word';
  includeGraphs: boolean;
  includeTechnicalDetails: boolean;
  audience: string;
}

export interface QCAICommentary {
  commentaryId: string;
  generatedAt: string;
  
  // Overall assessment
  overallAssessment: {
    dataQuality: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
    readinessForAnalysis: 'Ready' | 'Needs_Filtering' | 'Major_Issues' | 'Not_Suitable';
    confidence: number;
    summary: string;
  };
  
  // Detailed insights
  insights: {
    sampleQualityInsights: string;
    snpQualityInsights: string;
    populationStructureInsights: string;
    technicalQualityInsights: string;
  };
  
  // AI recommendations
  aiRecommendations: {
    filteringStrategy: string;
    thresholdSuggestions: ThresholdSuggestion[];
    analysisReadiness: string;
    nextSteps: string[];
  };
  
  // Risk assessment
  riskAssessment: {
    immediateRisks: QCRisk[];
    analysisRisks: QCRisk[];
    mitigationStrategies: string[];
  };
  
  // Technical commentary
  technicalDetails: {
    algorithmicConcerns: string[];
    statisticalValidation: string;
    computationalNotes: string;
    reproducibilityNotes: string;
  };
  
  // Confidence metrics
  confidence: {
    assessmentQuality: number;
    recommendationStrength: number;
    dataCompleteness: number;
    algorithmicCertainty: number;
  };
}

export interface ThresholdSuggestion {
  metric: string;
  currentThreshold: number;
  suggestedThreshold: number;
  rationale: string;
  expectedImpact: string;
  confidence: number;
}

export interface QCRisk {
  riskId: string;
  riskType: 'False_Positives' | 'Power_Loss' | 'Bias_Introduction' | 'Technical_Issues';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  
  description: string;
  probability: number;
  impact: string;
  
  indicators: string[];
  mitigation: string[];
  monitoring: string[];
}

// Visualization data types

export interface HistogramData {
  bins: number[];
  counts: number[];
  binWidth: number;
  xLabel: string;
  yLabel: string;
  title: string;
  statistics: {
    mean: number;
    median: number;
    stdDev: number;
    outliers: number[];
  };
}

export interface ScatterPlotData {
  points: {
    x: number;
    y: number;
    id: string;
    color?: string;
    size?: number;
    label?: string;
  }[];
  xLabel: string;
  yLabel: string;
  title: string;
  trendLine?: {
    slope: number;
    intercept: number;
    rSquared: number;
  };
}

export interface HeatmapData {
  matrix: number[][];
  rowLabels: string[];
  columnLabels: string[];
  colorScale: {
    min: number;
    max: number;
    colorScheme: string;
  };
  title: string;
}

export interface PCAPlotData {
  points: {
    pc1: number;
    pc2: number;
    pc3?: number;
    id: string;
    group?: string;
    color?: string;
  }[];
  varianceExplained: number[];
  loadings?: {
    pc1: number[];
    pc2: number[];
    variables: string[];
  };
}

export interface ChromosomePlotData {
  chromosomes: {
    chromosome: string;
    snps: {
      position: number;
      value: number;
      snpId: string;
      significant?: boolean;
    }[];
  }[];
  yLabel: string;
  title: string;
  significanceThreshold?: number;
}

export interface LinePlotData {
  series: {
    name: string;
    data: {
      x: number;
      y: number;
      label?: string;
    }[];
    color: string;
  }[];
  xLabel: string;
  yLabel: string;
  title: string;
}

// Configuration and settings

export interface QCConfiguration {
  analysisName: string;
  description: string;
  
  // Input settings
  inputSettings: {
    dataSource: string;
    fileFormat: string;
    species: string;
    populationType: string;
  };
  
  // Sample QC settings
  sampleQCSettings: {
    filters: SampleFilters;
    thresholds: SampleThresholds;
    enableSexCheck: boolean;
    enableRelationshipCheck: boolean;
    enableOutlierDetection: boolean;
  };
  
  // SNP QC settings
  snpQCSettings: {
    filters: SNPFilters;
    thresholds: SNPThresholds;
    enableHWETest: boolean;
    enableLDPruning: boolean;
    enableDifferentialMissingness: boolean;
  };
  
  // Analysis settings
  analysisSettings: {
    generatePlots: boolean;
    plotResolution: 'Standard' | 'High' | 'Publication';
    includeAICommentary: boolean;
    verboseOutput: boolean;
  };
  
  // Export settings
  exportSettings: {
    autoExportFiltered: boolean;
    exportFormats: string[];
    includeReports: boolean;
    reportFormats: string[];
  };
}

export interface SampleThresholds {
  minCallRate: number;
  maxCallRate: number;
  minHeterozygosity: number;
  maxHeterozygosity: number;
  maxInbreeding: number;
  maxPiHat: number;
  sexCheckThreshold: number;
}

export interface SNPThresholds {
  minMAF: number;
  maxMAF: number;
  minCallRate: number;
  hwePValueThreshold: number;
  maxLDThreshold: number;
  differentialMissingPValue: number;
}

// Events and callbacks

export interface QCAnalysisEvents {
  onAnalysisStart: (analysisId: string) => void;
  onAnalysisProgress: (progress: number, stage: string) => void;
  onAnalysisComplete: (analysis: QualityControlAnalysis) => void;
  onAnalysisError: (error: string) => void;
  onFilterUpdate: (filterType: 'Sample' | 'SNP', results: any) => void;
  onPlotGenerated: (plotType: string, plotData: any) => void;
  onExportComplete: (format: string, file: Blob) => void;
  onThresholdChange: (metric: string, newThreshold: number) => void;
}

// Dashboard settings

export interface QCDashboardSettings {
  // View preferences
  defaultView: 'Overview' | 'Sample_QC' | 'SNP_QC' | 'Validation' | 'AI_Commentary';
  plotPreferences: {
    colorScheme: string;
    showStatistics: boolean;
    interactiveMode: boolean;
  };
  
  // Filter preferences
  defaultThresholds: {
    sample: SampleThresholds;
    snp: SNPThresholds;
  };
  savedConfigurations: {
    name: string;
    config: QCConfiguration;
  }[];
  
  // Performance preferences
  autoRefresh: boolean;
  refreshInterval: number;
  enableRealTimeUpdates: boolean;
  
  // Privacy preferences
  showSampleNames: boolean;
  anonymousMode: boolean;
  maskSensitiveInfo: boolean;
}

// Permissions and access control

export interface QCPermissions {
  userId: string;
  role: 'Admin' | 'Researcher' | 'Viewer';
  
  permissions: {
    viewQCResults: boolean;
    modifyThresholds: boolean;
    exportData: boolean;
    deleteAnalyses: boolean;
    manageConfigurations: boolean;
    accessRawData: boolean;
  };
  
  restrictions: {
    datasetAccess: string[];
    featureRestrictions: string[];
    exportLimitations: string[];
  };
}

// Integration interfaces

export interface QCIntegration {
  // Links to other modules
  linkedModules: {
    snpPanelBuilder: {
      exportFilteredPanel: boolean;
      autoSync: boolean;
    };
    kinshipAnalysis: {
      useQCFilteredSamples: boolean;
      excludePoorQuality: boolean;
    };
    genomicPrediction: {
      qualityWeighting: boolean;
      minimumQualityThreshold: number;
    };
  };
  
  // Data flow
  dataFlow: {
    inputSources: string[];
    outputTargets: string[];
    automaticUpdates: boolean;
  };
  
  // API connections
  apiConnections: {
    externalQCTools: string[];
    cloudProcessing: boolean;
    realTimeSync: boolean;
  };
} 