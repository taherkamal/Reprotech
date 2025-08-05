// Genomic Diversity Dashboard Types
// Step 3.28: Genomic Diversity Dashboard

export interface GenomicDiversityAnalysis {
  id: string;
  name: string;
  description: string;
  datasetId: string;
  snpPanelId: string;
  species: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  createdBy: string;
  results?: GenomicDiversityResults;
  configuration: DiversityConfiguration;
}

export interface DiversityConfiguration {
  includeInbreedingAnalysis: boolean;
  includePCAAnalysis: boolean;
  clusteringMethod: 'kmeans' | 'dbscan' | 'hierarchical' | 'none';
  numberOfClusters: number;
  inbreedingThreshold: number;
  outbredThreshold: number;
  minMAF: number;
  maxMissingRate: number;
  filterBySpecies: boolean;
  filterByFarm: boolean;
  colorBy: 'species' | 'farm' | 'cluster' | 'inbreeding' | 'generation';
}

export interface GenomicDiversityResults {
  overallMetrics: OverallDiversityMetrics;
  animalMetrics: AnimalDiversityMetric[];
  populationStructure: PopulationStructure;
  inbreedingAnalysis: InbreedingAnalysis;
  alleleFrequencyData: AlleleFrequencyData;
  diversityTrends: DiversityTrend[];
  aiInsights: AIDiversityInsights;
  riskAssessment: RiskAssessment;
  recommendations: DiversityRecommendation[];
}

export interface OverallDiversityMetrics {
  observedHeterozygosity: number;
  expectedHeterozygosity: number;
  polymorphicSNPRate: number;
  averageInbreedingCoefficient: number;
  effectivePopulationSize: number;
  geneticDiversityIndex: number;
  allelesPerLocus: number;
  totalAnimals: number;
  totalSNPs: number;
  qualityScore: number;
}

export interface AnimalDiversityMetric {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  farm: string;
  sex: string;
  generation: number;
  observedHeterozygosity: number;
  inbreedingCoefficient: number;
  genomicInbreedingCoefficient: number;
  callRate: number;
  cluster?: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'critical';
  pcaCoordinates: {
    pc1: number;
    pc2: number;
    pc3: number;
  };
  flags: string[];
}

export interface PopulationStructure {
  pcaResults: PCAResults;
  clusters: PopulationCluster[];
  fsStatistics: FSStatistics;
  populationDifferentiation: PopulationDifferentiation[];
  admixture?: AdmixtureResults;
}

export interface PCAResults {
  eigenvalues: number[];
  varianceExplained: number[];
  loadings: number[][];
  coordinates: Array<{
    animalId: string;
    pc1: number;
    pc2: number;
    pc3: number;
    pc4: number;
    pc5: number;
  }>;
  cumulativeVariance: number[];
}

export interface PopulationCluster {
  clusterId: number;
  name: string;
  animalIds: string[];
  centroid: number[];
  diversity: {
    ho: number;
    he: number;
    fis: number;
    privateAlleles: number;
  };
  characteristics: string[];
}

export interface FSStatistics {
  fis: number; // Inbreeding coefficient within populations
  fit: number; // Total inbreeding coefficient
  fst: number; // Population differentiation
  interpretation: {
    fis_interpretation: string;
    fit_interpretation: string;
    fst_interpretation: string;
  };
}

export interface PopulationDifferentiation {
  population1: string;
  population2: string;
  fst: number;
  geneticDistance: number;
  significance: number;
  migrationRate: number;
}

export interface AdmixtureResults {
  k: number;
  ancestry: Array<{
    animalId: string;
    proportions: number[];
  }>;
  crossValidationError: number;
}

export interface InbreedingAnalysis {
  distribution: InbreedingDistribution;
  riskCategories: InbreedingRiskCategory[];
  trends: InbreedingTrend[];
  pedigreeVsGenomic: InbreedingComparison[];
  recommendations: InbreedingRecommendation[];
}

export interface InbreedingDistribution {
  bins: number[];
  counts: number[];
  mean: number;
  median: number;
  standardDeviation: number;
  skewness: number;
  kurtosis: number;
}

export interface InbreedingRiskCategory {
  category: 'outbred' | 'normal' | 'moderate' | 'high' | 'critical';
  threshold: [number, number];
  count: number;
  percentage: number;
  animalIds: string[];
  description: string;
  recommendations: string[];
}

export interface InbreedingTrend {
  generation: number;
  averageInbreeding: number;
  standardError: number;
  animalCount: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface InbreedingComparison {
  animalId: string;
  pedigreeInbreeding: number;
  genomicInbreeding: number;
  difference: number;
  reliability: 'high' | 'medium' | 'low';
}

export interface InbreedingRecommendation {
  type: 'breeding' | 'culling' | 'monitoring' | 'outcrossing';
  priority: 'high' | 'medium' | 'low';
  animalIds: string[];
  description: string;
  expectedImpact: string;
  timeframe: string;
}

export interface AlleleFrequencyData {
  mafSpectrum: MAFSpectrum;
  alleleFrequencyDistribution: AlleleFrequencyDistribution;
  rareAlleles: RareAlleleInfo[];
  fixedLoci: FixedLociInfo[];
  diversityLoci: DiversityLociInfo[];
}

export interface MAFSpectrum {
  bins: string[];
  counts: number[];
  percentages: number[];
  cumulativePercentage: number[];
}

export interface AlleleFrequencyDistribution {
  frequencies: number[];
  counts: number[];
  expectedCounts: number[];
  chiSquare: number;
  pValue: number;
}

export interface RareAlleleInfo {
  snpId: string;
  chromosome: string;
  position: number;
  allele: string;
  frequency: number;
  carriersCount: number;
  carriers: string[];
  functionalAnnotation?: string;
}

export interface FixedLociInfo {
  snpId: string;
  chromosome: string;
  position: number;
  fixedAllele: string;
  populationFrequency: number;
  subpopulationVariation: boolean;
}

export interface DiversityLociInfo {
  snpId: string;
  chromosome: string;
  position: number;
  expectedHeterozygosity: number;
  observedHeterozygosity: number;
  fis: number;
  picValue: number; // Polymorphic Information Content
}

export interface DiversityTrend {
  timepoint: string;
  observedHeterozygosity: number;
  expectedHeterozygosity: number;
  inbreedingCoefficient: number;
  effectivePopulationSize: number;
  animalCount: number;
  trend: 'improving' | 'declining' | 'stable';
}

export interface AIDiversityInsights {
  overallAssessment: {
    diversityStatus: 'excellent' | 'good' | 'concerning' | 'critical';
    confidence: number;
    summary: string;
    keyFindings: string[];
  };
  bottleneckDetection: {
    detected: boolean;
    evidence: string[];
    severity: 'mild' | 'moderate' | 'severe';
    timeframe: string;
    affectedPopulations: string[];
  };
  breedingRecommendations: {
    primaryStrategy: string;
    specificActions: string[];
    matingsToAvoid: string[];
    matingsToEncourage: string[];
    timeframe: string;
  };
  riskMitigation: {
    immediateActions: string[];
    longTermStrategy: string[];
    monitoringPoints: string[];
    successMetrics: string[];
  };
  comparisonToStandards: {
    industryBenchmark: string;
    speciesNorms: string;
    performanceRating: string;
    improvementPotential: string;
  };
}

export interface RiskAssessment {
  overallRisk: 'low' | 'moderate' | 'high' | 'critical';
  riskFactors: RiskFactor[];
  mitigationStrategies: MitigationStrategy[];
  monitoringPlan: MonitoringPlan;
  emergencyProtocols: EmergencyProtocol[];
}

export interface RiskFactor {
  factor: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  affectedAnimals: number;
  description: string;
  evidence: string[];
  timeframe: string;
}

export interface MitigationStrategy {
  strategy: string;
  priority: 'high' | 'medium' | 'low';
  targetAnimals: string[];
  expectedOutcome: string;
  timeframe: string;
  resources: string[];
  successMetrics: string[];
}

export interface MonitoringPlan {
  frequency: string;
  metrics: string[];
  thresholds: { [key: string]: number };
  alertConditions: string[];
  reportingSchedule: string;
}

export interface EmergencyProtocol {
  trigger: string;
  threshold: number;
  actions: string[];
  responsibilities: string[];
  timeline: string;
  escalation: string;
}

export interface DiversityRecommendation {
  type: 'outcrossing' | 'line_management' | 'selection_strategy' | 'monitoring';
  priority: 'immediate' | 'short_term' | 'long_term';
  title: string;
  description: string;
  targetAnimals: string[];
  expectedBenefit: string;
  implementation: string;
  cost: 'low' | 'medium' | 'high';
  timeline: string;
}

// Visualization Types
export interface DiversityVisualization {
  type: 'pca_plot' | 'inbreeding_histogram' | 'maf_spectrum' | 'diversity_trends' | 'population_structure';
  data: any[];
  config: VisualizationConfig;
  title: string;
  description: string;
  insights: string[];
}

export interface VisualizationConfig {
  xAxis: string;
  yAxis: string;
  colorBy: string;
  sizeBy?: string;
  colorScale: string[];
  showLegend: boolean;
  showTooltips: boolean;
  interactivity: boolean;
  annotations?: AnnotationConfig[];
}

export interface AnnotationConfig {
  type: 'line' | 'region' | 'point' | 'text';
  value: number | [number, number];
  label: string;
  color: string;
  style: 'solid' | 'dashed' | 'dotted';
}

// Export Types
export interface DiversityExportOptions {
  format: 'csv' | 'pdf' | 'png' | 'json' | 'xlsx';
  includeMetrics: boolean;
  includeVisualization: boolean;
  includeRecommendations: boolean;
  includeAIInsights: boolean;
  customFields: string[];
}

export interface DiversityReport {
  analysisId: string;
  species: string[];
  summary: {
    diversityStatus: string;
    keyMetrics: { [key: string]: number };
    riskLevel: string;
    recommendations: number;
  };
  methodology: {
    snpPanel: string;
    animalCount: number;
    analysisDate: Date;
    configuration: DiversityConfiguration;
  };
  results: GenomicDiversityResults;
  recommendations: DiversityRecommendation[];
  exportTimestamp: Date;
}

// Filter Types
export interface DiversityFilter {
  species: string[];
  farms: string[];
  clusters: number[];
  generations: number[];
  sexes: string[];
  inbreedingRange: [number, number];
  riskLevels: string[];
  dateRange: [Date, Date];
}

// Permission Types
export interface DiversityPermissions {
  canViewDashboard: boolean;
  canRunAnalysis: boolean;
  canExportData: boolean;
  canModifySettings: boolean;
  canViewAIInsights: boolean;
  canAccessRawData: boolean;
  canManageRecommendations: boolean;
  canViewAllFarms: boolean;
}

// Integration Types
export interface DiversityIntegration {
  grmData: {
    available: boolean;
    lastUpdated: Date;
    matrixSize: number;
  };
  pcaData: {
    available: boolean;
    components: number;
    varianceExplained: number;
  };
  familyTreeData: {
    available: boolean;
    generations: number;
    completeness: number;
  };
  reproductionData: {
    available: boolean;
    activeBreeding: number;
    plannedMatings: number;
  };
}

// Constants
export const DIVERSITY_THRESHOLDS = {
  INBREEDING: {
    OUTBRED: -0.05,
    NORMAL: 0.125,
    MODERATE: 0.25,
    HIGH: 0.375,
    CRITICAL: 0.5
  },
  HETEROZYGOSITY: {
    LOW: 0.25,
    MODERATE: 0.35,
    HIGH: 0.45,
    EXCELLENT: 0.55
  },
  EFFECTIVE_POPULATION: {
    CRITICAL: 50,
    CONCERNING: 100,
    ACCEPTABLE: 200,
    IDEAL: 500
  }
} as const;

export const DEFAULT_DIVERSITY_CONFIG: DiversityConfiguration = {
  includeInbreedingAnalysis: true,
  includePCAAnalysis: true,
  clusteringMethod: 'kmeans',
  numberOfClusters: 3,
  inbreedingThreshold: 0.25,
  outbredThreshold: -0.05,
  minMAF: 0.01,
  maxMissingRate: 0.1,
  filterBySpecies: true,
  filterByFarm: false,
  colorBy: 'species'
};

// Utility Types
export type DiversityStatus = 'excellent' | 'good' | 'concerning' | 'critical';
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';
export type ClusteringMethod = 'kmeans' | 'dbscan' | 'hierarchical' | 'none';
export type ColorByOption = 'species' | 'farm' | 'cluster' | 'inbreeding' | 'generation';
export type ExportFormat = 'csv' | 'pdf' | 'png' | 'json' | 'xlsx';

// Metric Display Types
export interface MetricCard {
  title: string;
  value: number | string;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  status?: DiversityStatus;
  description: string;
  benchmark?: number;
  tooltip: string;
}

export interface DiversityChartData {
  chartType: 'scatter' | 'histogram' | 'line' | 'bar' | 'heatmap';
  data: any[];
  xAxis: string;
  yAxis: string;
  title: string;
  color?: string;
  size?: string;
  annotations?: any[];
} 