// Genetic Trend Dashboard Type Definitions

export interface GeneticTrendDashboard {
  dashboardId: string;
  dashboardName: string;
  description: string;
  
  // Configuration
  configuration: TrendConfiguration;
  
  // Analysis results
  trendAnalysis: TrendAnalysis;
  visualizations: TrendVisualization[];
  
  // AI insights
  aiCommentary: AICommentary;
  
  // Metadata
  createdAt: string;
  createdBy: string;
  lastUpdated: string;
  status: 'Active' | 'Cached' | 'Generating' | 'Error';
  
  // Performance metrics
  analysisMetrics: {
    dataPoints: number;
    timeRange: string;
    analysisDepth: 'Basic' | 'Comprehensive' | 'Advanced';
    computeTime: number;
    confidence: number;
  };
}

export interface TrendConfiguration {
  // Trait selection
  primaryTrait: string;
  traitType: 'EBV' | 'Genomic_Merit' | 'Phenotype' | 'Combined';
  secondaryTraits?: string[];
  
  // Genomic filters
  snpPanelVersion?: string;
  genomicModelId?: string;
  
  // Population filters
  populationFilters: PopulationFilters;
  
  // Time range
  timeRange: {
    startDate: string;
    endDate: string;
    granularity: 'Monthly' | 'Quarterly' | 'Yearly' | 'Generation';
  };
  
  // Analysis settings
  analysisSettings: AnalysisSettings;
  
  // Visualization preferences
  visualizationSettings: VisualizationSettings;
}

export interface PopulationFilters {
  species?: string[];
  breeds?: string[];
  sexes?: ('Male' | 'Female')[];
  animalTypes?: ('Donor' | 'Recipient' | 'Breeding_Male' | 'Breeding_Female')[];
  
  // Lineage filters
  sireLineages?: string[];
  damLineages?: string[];
  geneticLines?: string[];
  
  // Cohort filters
  birthYearRange?: {
    start: number;
    end: number;
  };
  generationRange?: {
    start: number;
    end: number;
  };
  
  // Quality filters
  minGenomicReliability?: number;
  minPhenotypeRecords?: number;
  excludeOutliers?: boolean;
  
  // Location and management
  locations?: string[];
  managementSystems?: string[];
  
  // Custom filters
  customCriteria?: {
    field: string;
    operator: 'equals' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in';
    value: any;
  }[];
}

export interface AnalysisSettings {
  // Trend calculation
  trendMethod: 'Linear_Regression' | 'Polynomial' | 'Moving_Average' | 'Smoothed_Spline';
  confidenceInterval: number; // 0.90, 0.95, 0.99
  
  // Genetic parameters
  includeHeritability: boolean;
  calculateGenericVariance: boolean;
  trackInbreeding: boolean;
  
  // Comparison settings
  benchmarkComparison: boolean;
  industryBenchmarks?: BenchmarkData[];
  previousPeriodComparison: boolean;
  
  // Statistical options
  outlierDetection: 'None' | 'IQR' | 'Z_Score' | 'Modified_Z_Score';
  significanceLevel: number;
  minimumSampleSize: number;
  
  // Advanced analytics
  decomposeTrends: boolean; // Separate genetic vs environmental trends
  predictFutureTrends: boolean;
  calculateAcceleration: boolean; // Rate of change in genetic gain
}

export interface VisualizationSettings {
  // Chart types to include
  chartTypes: ChartType[];
  
  // Styling
  colorScheme: 'Blue' | 'Green' | 'Purple' | 'Multi' | 'Grayscale';
  showDataPoints: boolean;
  showTrendLines: boolean;
  showConfidenceIntervals: boolean;
  
  // Grouping
  groupBy: 'None' | 'Sex' | 'Breed' | 'Lineage' | 'Generation' | 'Year';
  facetBy?: 'None' | 'Sex' | 'Breed' | 'Trait';
  
  // Interactive features
  enableZoom: boolean;
  enableTooltips: boolean;
  enableSelection: boolean;
  
  // Export settings
  exportResolution: 'Standard' | 'High' | 'Print';
  includeWatermark: boolean;
}

export type ChartType = 
  | 'Line_Trend'
  | 'Scatter_Individual' 
  | 'Box_Distribution'
  | 'Variance_Trend'
  | 'Heritability_Overlay'
  | 'Lineage_Matrix'
  | 'Generation_Comparison'
  | 'Benchmark_Comparison';

export interface TrendAnalysis {
  analysisId: string;
  traitName: string;
  
  // Overall trend statistics
  overallTrend: TrendStatistics;
  
  // Time period analysis
  periodAnalysis: PeriodAnalysis[];
  
  // Genetic parameters
  geneticParameters: GeneticParameters;
  
  // Population analysis
  populationAnalysis: PopulationAnalysis;
  
  // Lineage analysis
  lineageAnalysis: LineageAnalysis;
  
  // Variance components
  varianceComponents: VarianceComponents;
  
  // Prediction analysis
  predictionAnalysis?: PredictionAnalysis;
}

export interface TrendStatistics {
  // Basic statistics
  totalChange: number;
  percentChange: number;
  annualizedChange: number;
  
  // Trend characteristics
  trendDirection: 'Increasing' | 'Decreasing' | 'Stable' | 'Fluctuating';
  trendStrength: 'Strong' | 'Moderate' | 'Weak' | 'None';
  
  // Statistical measures
  regression: {
    slope: number;
    intercept: number;
    rSquared: number;
    pValue: number;
    standardError: number;
  };
  
  // Confidence intervals
  confidenceInterval: {
    lower: number;
    upper: number;
    level: number;
  };
  
  // Acceleration analysis
  acceleration: {
    currentRate: number;
    previousRate: number;
    acceleration: number;
    significantChange: boolean;
  };
}

export interface PeriodAnalysis {
  period: string;
  startDate: string;
  endDate: string;
  
  // Period statistics
  meanValue: number;
  standardDeviation: number;
  sampleSize: number;
  
  // Change from previous period
  changeFromPrevious: {
    absolute: number;
    percentage: number;
    significant: boolean;
  };
  
  // Distribution characteristics
  distribution: {
    minimum: number;
    maximum: number;
    median: number;
    quartiles: [number, number, number];
    skewness: number;
    kurtosis: number;
  };
  
  // Top performers
  topPerformers: AnimalPerformance[];
  bottomPerformers: AnimalPerformance[];
}

export interface GeneticParameters {
  // Heritability
  heritability: {
    estimate: number;
    standardError: number;
    confidenceInterval: [number, number];
    method: string;
  };
  
  // Genetic correlations
  geneticCorrelations: {
    trait: string;
    correlation: number;
    standardError: number;
  }[];
  
  // Inbreeding analysis
  inbreeding: {
    averageCoefficient: number;
    trend: 'Increasing' | 'Decreasing' | 'Stable';
    concernLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  };
  
  // Effective population size
  effectivePopulationSize: {
    current: number;
    trend: number[];
    minimumRecommended: number;
    status: 'Adequate' | 'Concern' | 'Critical';
  };
}

export interface PopulationAnalysis {
  // Overall population stats
  totalAnimals: number;
  generationsIncluded: number;
  
  // Sex distribution
  sexDistribution: {
    males: number;
    females: number;
    malePercentage: number;
    femalePercentage: number;
  };
  
  // Breed/line distribution
  breedDistribution: {
    breed: string;
    count: number;
    percentage: number;
    trendContribution: number;
  }[];
  
  // Generation analysis
  generationAnalysis: {
    generation: number;
    animalCount: number;
    averageValue: number;
    geneticGain: number;
    parentalContribution: ParentalContribution[];
  }[];
  
  // Quality metrics
  dataQuality: {
    genomicDataAvailable: number;
    phenotypeDataAvailable: number;
    completeRecords: number;
    qualityScore: number;
  };
}

export interface LineageAnalysis {
  // Sire line analysis
  sireLines: LineagePerformance[];
  
  // Dam line analysis
  damLines: LineagePerformance[];
  
  // Lineage combinations
  bestCombinations: LineageCombination[];
  
  // Lineage trends
  lineageTrends: {
    lineageId: string;
    lineageName: string;
    trendStatistics: TrendStatistics;
    contribution: number;
    significance: 'High' | 'Medium' | 'Low';
  }[];
  
  // Genetic diversity
  geneticDiversity: {
    totalLineages: number;
    activeSireLines: number;
    activeDamLines: number;
    diversityIndex: number;
    bottleneckRisk: 'Low' | 'Medium' | 'High';
  };
}

export interface VarianceComponents {
  // Total variance breakdown
  totalVariance: number;
  
  // Component breakdown
  components: {
    genetic: {
      additive: number;
      dominance?: number;
      epistatic?: number;
    };
    environmental: {
      permanent: number;
      temporary: number;
      management: number;
    };
    interaction: {
      genotypeEnvironment?: number;
    };
    residual: number;
  };
  
  // Variance trends over time
  varianceTrends: {
    period: string;
    totalVariance: number;
    geneticVariance: number;
    environmentalVariance: number;
  }[];
  
  // Phenotypic variance
  phenotypicVariance: {
    current: number;
    trend: 'Increasing' | 'Decreasing' | 'Stable';
    implication: string;
  };
}

export interface PredictionAnalysis {
  // Future projections
  projections: {
    timeHorizon: string; // "1 year", "5 years", etc.
    projectedValue: number;
    confidenceInterval: [number, number];
    assumptions: string[];
  }[];
  
  // Scenario analysis
  scenarios: {
    scenarioName: string;
    description: string;
    projectedOutcome: number;
    probability: number;
    requiredActions: string[];
  }[];
  
  // Breeding strategy recommendations
  recommendations: {
    strategy: string;
    expectedGain: number;
    timeToRealize: string;
    implementation: string[];
    risks: string[];
  }[];
}

export interface TrendVisualization {
  visualizationId: string;
  chartType: ChartType;
  title: string;
  description: string;
  
  // Chart data
  data: any; // Flexible structure for different chart types
  
  // Chart configuration
  configuration: {
    xAxis: AxisConfiguration;
    yAxis: AxisConfiguration;
    series: SeriesConfiguration[];
    styling: ChartStyling;
  };
  
  // Interactive features
  interactions: {
    zoomEnabled: boolean;
    selectionEnabled: boolean;
    tooltips: TooltipConfiguration;
    legends: LegendConfiguration;
  };
  
  // Export information
  exportInfo: {
    lastExported?: string;
    availableFormats: string[];
    resolution: string;
  };
}

export interface AICommentary {
  commentaryId: string;
  generatedAt: string;
  
  // Summary insights
  overallSummary: {
    keyFindings: string[];
    trendSummary: string;
    significantChanges: string[];
    concernAreas: string[];
  };
  
  // Detailed analysis
  detailedAnalysis: {
    geneticGainAnalysis: string;
    variabilityAnalysis: string;
    populationStructureAnalysis: string;
    lineageAnalysis: string;
  };
  
  // Alerts and warnings
  alerts: TrendAlert[];
  
  // Recommendations
  recommendations: TrendRecommendation[];
  
  // Future outlook
  futureOutlook: {
    shortTermProjection: string;
    longTermProjection: string;
    riskFactors: string[];
    opportunities: string[];
  };
  
  // Confidence scoring
  confidence: {
    overallConfidence: number;
    dataQualityScore: number;
    predictionReliability: number;
    recommendationStrength: number;
  };
}

export interface TrendAlert {
  alertId: string;
  type: 'Stagnation' | 'Decline' | 'Bottleneck' | 'Variance_Issue' | 'Data_Quality' | 'Population_Structure';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  
  // Alert specifics
  affectedMetrics: string[];
  thresholdValues: { [key: string]: number };
  currentValues: { [key: string]: number };
  
  // Timeline
  detectedAt: string;
  estimatedDuration: string;
  
  // Actions
  suggestedActions: string[];
  urgency: 'Monitor' | 'Plan_Action' | 'Immediate_Action' | 'Emergency';
}

export interface TrendRecommendation {
  recommendationId: string;
  category: 'Selection_Strategy' | 'Breeding_Plan' | 'Population_Management' | 'Data_Collection' | 'Infrastructure';
  priority: 'High' | 'Medium' | 'Low';
  
  // Recommendation details
  title: string;
  description: string;
  rationale: string;
  
  // Implementation
  implementation: {
    actions: string[];
    timeline: string;
    resources: string[];
    dependencies: string[];
  };
  
  // Expected outcomes
  expectedOutcomes: {
    shortTerm: string[];
    longTerm: string[];
    quantifiedBenefits: { [metric: string]: number };
  };
  
  // Risk assessment
  risks: {
    risk: string;
    probability: 'Low' | 'Medium' | 'High';
    impact: 'Low' | 'Medium' | 'High';
    mitigation: string;
  }[];
}

// Supporting interfaces

export interface AnimalPerformance {
  animalId: string;
  animalName: string;
  internalNumber: string;
  value: number;
  percentile: number;
  genomicReliability: number;
}

export interface ParentalContribution {
  parentId: string;
  parentName: string;
  parentType: 'Sire' | 'Dam';
  offspringCount: number;
  averageOffspringValue: number;
  contribution: number;
}

export interface LineagePerformance {
  lineageId: string;
  lineageName: string;
  animalCount: number;
  averageValue: number;
  geneticTrend: number;
  significance: number;
  topAnimals: AnimalPerformance[];
}

export interface LineageCombination {
  sireLine: string;
  damLine: string;
  offspringCount: number;
  averageValue: number;
  superiority: number;
  recommendation: 'Highly_Recommended' | 'Recommended' | 'Consider' | 'Avoid';
}

export interface BenchmarkData {
  benchmarkName: string;
  benchmarkValue: number;
  benchmarkSource: string;
  comparisonMetric: string;
}

export interface AxisConfiguration {
  label: string;
  type: 'Numeric' | 'Date' | 'Category';
  scale: 'Linear' | 'Log' | 'Time';
  range?: [number, number];
  format: string;
}

export interface SeriesConfiguration {
  seriesName: string;
  seriesType: 'Line' | 'Scatter' | 'Bar' | 'Box' | 'Area';
  color: string;
  style: any;
  data: any[];
}

export interface ChartStyling {
  theme: 'Light' | 'Dark' | 'Professional';
  colors: string[];
  fontSize: number;
  fontFamily: string;
  gridLines: boolean;
  animations: boolean;
}

export interface TooltipConfiguration {
  enabled: boolean;
  format: string;
  includeMetadata: boolean;
  customFields: string[];
}

export interface LegendConfiguration {
  position: 'Top' | 'Bottom' | 'Left' | 'Right' | 'None';
  style: 'Box' | 'Line' | 'Minimal';
  interactive: boolean;
}

export interface TrendExportOptions {
  format: 'PNG' | 'PDF' | 'SVG' | 'CSV' | 'Excel' | 'JSON' | 'Report';
  
  // Content selection
  includeVisualization: boolean;
  includeData: boolean;
  includeAnalysis: boolean;
  includeCommentary: boolean;
  includeRecommendations: boolean;
  
  // Format-specific options
  imageResolution?: 'Standard' | 'High' | 'Print';
  pdfLayout?: 'Portrait' | 'Landscape';
  csvOptions?: {
    includeHeaders: boolean;
    delimiter: string;
    encoding: string;
  };
  
  // Report options
  reportTemplate?: 'Executive' | 'Technical' | 'Comprehensive';
  includeCoverPage: boolean;
  includeAppendices: boolean;
  
  // Sharing options
  generateShareLink: boolean;
  sharePermissions?: 'View' | 'Comment' | 'Edit';
  expirationDate?: string;
  
  // Metadata
  requestedBy: string;
  requestedAt: string;
  purpose: string;
}

export interface TrendDashboardEvents {
  onConfigurationChange: (config: TrendConfiguration) => void;
  onAnalysisComplete: (analysis: TrendAnalysis) => void;
  onVisualizationUpdate: (visualization: TrendVisualization) => void;
  onAlertGenerated: (alert: TrendAlert) => void;
  onRecommendationAccepted: (recommendation: TrendRecommendation) => void;
  onExportRequest: (options: TrendExportOptions) => void;
  onShareDashboard: (shareOptions: any) => void;
  onBenchmarkComparison: (benchmark: BenchmarkData) => void;
} 