// Marker Effect Simulator Types
// Step 3.30: Marker Effect Simulator

export interface MarkerEffectSimulation {
  id: string;
  name: string;
  description: string;
  selectedMarkers: SelectedMarker[];
  genotypeScenarios: GenotypeScenario[];
  simulationSettings: SimulationSettings;
  results?: SimulationResults;
  createdBy: string;
  createdAt: Date;
  lastModified: Date;
  status: 'draft' | 'running' | 'completed' | 'error';
  tags: string[];
}

export interface SelectedMarker {
  snpId: string;
  snpName: string;
  chromosome: string;
  position: number;
  traitAffected: string;
  originalEffectSize: number;
  customEffectSize?: number;
  useCustomEffect: boolean;
  alleles: [string, string]; // [reference, alternative]
  effectAllele: string;
  maf: number;
  pValue: number;
  confidenceInterval: [number, number];
  dominanceCoefficient: number;
  additiveMode: boolean;
  dominanceMode: boolean;
  annotations: MarkerAnnotation[];
  source: 'database' | 'user_input' | 'tagged_list';
  validated: boolean;
  lastUpdated: Date;
}

export interface MarkerAnnotation {
  type: 'gene' | 'pathway' | 'qtl' | 'functional';
  value: string;
  description: string;
  confidence: number;
}

export interface GenotypeScenario {
  id: string;
  name: string;
  description: string;
  animals: SimulatedAnimal[];
  baselineTraitValue: number;
  environmentalVariance: number;
  heritability: number;
  populationMean: number;
  populationSD: number;
  createdAt: Date;
}

export interface SimulatedAnimal {
  id: string;
  name: string;
  animalType: 'real' | 'virtual' | 'offspring';
  realAnimalId?: string; // If based on real animal
  parentIds?: [string, string]; // If offspring from virtual mating
  genotypes: { [snpId: string]: GenotypeCall };
  predictedTraitValues: { [trait: string]: PredictedValue };
  totalGeneticValue: number;
  phenotypicValue: number;
  breedingValue: number;
  dominanceDeviation: number;
  additiveEffect: number;
  reliability: number;
  inbreedingCoefficient?: number;
  generation: number;
  sex: 'male' | 'female' | 'unknown';
  tags: string[];
}

export interface GenotypeCall {
  genotype: 'AA' | 'AB' | 'BB' | 'missing';
  alleleDosage: number; // 0, 1, or 2 for effect allele
  callConfidence: number;
  imputed: boolean;
  heterozygosity: number;
  additiveContribution: number;
  dominanceContribution: number;
  phenotypicContribution: number;
}

export interface PredictedValue {
  value: number;
  reliability: number;
  standardError: number;
  confidenceInterval: [number, number];
  components: ValueComponent[];
}

export interface ValueComponent {
  type: 'additive' | 'dominance' | 'epistatic' | 'environmental' | 'residual';
  contribution: number;
  proportion: number;
  markers: string[];
  description: string;
}

export interface SimulationSettings {
  model: SimulationModel;
  includeEnvironmentalNoise: boolean;
  environmentalVariance: number;
  includeEpistasis: boolean;
  epistasisModel: 'additive_by_additive' | 'additive_by_dominance' | 'dominance_by_dominance';
  randomSeed?: number;
  numberOfReplications: number;
  confidenceLevel: number;
  populationParameters: PopulationParameters;
  validationSettings: ValidationSettings;
}

export interface SimulationModel {
  type: 'additive' | 'dominance' | 'additive_dominance' | 'custom';
  customFunction?: string; // JavaScript function for custom models
  parameters: ModelParameters;
  assumptions: ModelAssumption[];
}

export interface ModelParameters {
  additiveVariance: number;
  dominanceVariance: number;
  epistaticVariance: number;
  environmentalVariance: number;
  genotypeByEnvironmentVariance: number;
  maternalEffectVariance: number;
  permanentEnvironmentalVariance: number;
}

export interface ModelAssumption {
  assumption: string;
  description: string;
  violated: boolean;
  impact: 'low' | 'medium' | 'high';
  mitigation?: string;
}

export interface PopulationParameters {
  meanTraitValue: number;
  phenotypicVariance: number;
  geneticVariance: number;
  heritability: number;
  alleleFrequencies: { [snpId: string]: number };
  linkageDisequilibrium: LinkagePattern[];
  inbreedingLevel: number;
  effectivePopulationSize: number;
}

export interface LinkagePattern {
  snp1: string;
  snp2: string;
  r2: number;
  dPrime: number;
  distance: number;
  recombinationFraction: number;
}

export interface ValidationSettings {
  crossValidationFolds: number;
  validationMethod: 'holdout' | 'k_fold' | 'leave_one_out' | 'bootstrap';
  validationProportion: number;
  performanceMetrics: PerformanceMetric[];
  penalizeOverfitting: boolean;
}

export interface PerformanceMetric {
  metric: 'correlation' | 'mse' | 'mae' | 'r_squared' | 'bias' | 'slope';
  value: number;
  standardError: number;
  confidenceInterval: [number, number];
  acceptable: boolean;
  threshold: number;
}

export interface SimulationResults {
  summary: SimulationSummary;
  animalResults: AnimalSimulationResult[];
  matingResults?: MatingSimulationResult[];
  distributionAnalysis: DistributionAnalysis;
  effectContributions: EffectContribution[];
  modelValidation: ModelValidationResult;
  aiInsights: AISimulationInsights;
  visualizations: SimulationVisualization[];
  exportOptions: ExportOption[];
}

export interface SimulationSummary {
  totalAnimals: number;
  meanPredictedValue: number;
  standardDeviation: number;
  minValue: number;
  maxValue: number;
  variance: number;
  heritability: number;
  geneticVariance: number;
  environmentalVariance: number;
  dominanceVariance: number;
  topPerformers: string[];
  bottomPerformers: string[];
  outliers: string[];
  convergence: boolean;
  iterations: number;
  computationTime: number;
}

export interface AnimalSimulationResult {
  animalId: string;
  animalName: string;
  predictedValue: number;
  reliability: number;
  rank: number;
  percentile: number;
  geneticMerit: number;
  breedingValue: number;
  dominanceValue: number;
  additiveEffects: { [snpId: string]: number };
  dominanceEffects: { [snpId: string]: number };
  totalGeneticVariance: number;
  expectedProgenyDifference: number;
  accuracyEstimate: number;
  confidenceInterval: [number, number];
  contributingMarkers: ContributingMarker[];
  riskFactors: RiskFactor[];
}

export interface ContributingMarker {
  snpId: string;
  effect: number;
  contribution: number;
  significance: 'major' | 'moderate' | 'minor';
  alleles: string;
  favorableGenotype: boolean;
}

export interface RiskFactor {
  type: 'inbreeding' | 'epistasis' | 'linkage' | 'pleiotropy';
  severity: 'low' | 'medium' | 'high';
  description: string;
  mitigation: string;
  affectedTraits: string[];
}

export interface MatingSimulationResult {
  matingId: string;
  parent1Id: string;
  parent2Id: string;
  expectedOffspringCount: number;
  offspringDistribution: OffspringDistribution;
  parentalCompatibility: number;
  inbreedingCoefficient: number;
  complementarity: number;
  expectedGeneticGain: number;
  riskAssessment: MatingRiskAssessment;
  recommendedMating: boolean;
  confidenceScore: number;
}

export interface OffspringDistribution {
  meanValue: number;
  variance: number;
  standardDeviation: number;
  range: [number, number];
  genotypeFrequencies: { [genotypeCombination: string]: number };
  phenotypeDistribution: PhenotypeDistributionPoint[];
  topPercentileThreshold: number;
  selectionIntensity: number;
}

export interface PhenotypeDistributionPoint {
  value: number;
  frequency: number;
  cumulativeFrequency: number;
  density: number;
}

export interface MatingRiskAssessment {
  inbreedingRisk: 'low' | 'medium' | 'high';
  complementarityScore: number;
  geneticDiversityScore: number;
  lethalAlleleCombinations: string[];
  unfavorableInteractions: string[];
  recommendations: string[];
  warnings: string[];
}

export interface DistributionAnalysis {
  distributionType: 'normal' | 'skewed' | 'bimodal' | 'uniform' | 'heavy_tailed';
  normality: NormalityTest;
  descriptiveStats: DescriptiveStatistics;
  outlierAnalysis: OutlierAnalysis;
  segregationAnalysis: SegregationAnalysis;
  heritabilityEstimate: HeritabilityEstimate;
}

export interface NormalityTest {
  shapiroWilkP: number;
  andersonDarlingP: number;
  kolmogorovSmirnovP: number;
  jarqueBeraP: number;
  isNormal: boolean;
  transformationSuggested?: string;
}

export interface DescriptiveStatistics {
  mean: number;
  median: number;
  mode: number;
  variance: number;
  standardDeviation: number;
  skewness: number;
  kurtosis: number;
  range: number;
  interquartileRange: number;
  coefficientOfVariation: number;
}

export interface OutlierAnalysis {
  outlierMethod: 'iqr' | 'z_score' | 'modified_z_score' | 'isolation_forest';
  outlierCount: number;
  outlierIds: string[];
  outlierThreshold: number;
  outlierImpact: 'minimal' | 'moderate' | 'significant';
  removalRecommended: boolean;
}

export interface SegregationAnalysis {
  expectedRatios: { [genotype: string]: number };
  observedRatios: { [genotype: string]: number };
  chiSquareTest: ChiSquareTest;
  linkageDetection: LinkageDetection[];
  mendelianInheritance: boolean;
  deviationCauses: string[];
}

export interface ChiSquareTest {
  statistic: number;
  pValue: number;
  degreesOfFreedom: number;
  critical: number;
  significant: boolean;
}

export interface LinkageDetection {
  marker1: string;
  marker2: string;
  recombinationFraction: number;
  lodScore: number;
  linkedProbable: boolean;
  mapDistance: number;
}

export interface HeritabilityEstimate {
  method: 'parent_offspring' | 'full_sibs' | 'half_sibs' | 'twin_study' | 'genomic';
  heritability: number;
  standardError: number;
  confidenceInterval: [number, number];
  reliability: 'low' | 'medium' | 'high';
  components: VarianceComponent[];
}

export interface VarianceComponent {
  component: 'additive' | 'dominance' | 'epistatic' | 'maternal' | 'common_environment' | 'residual';
  variance: number;
  proportion: number;
  standardError: number;
  significance: boolean;
}

export interface EffectContribution {
  snpId: string;
  snpName: string;
  totalContribution: number;
  additiveContribution: number;
  dominanceContribution: number;
  epistaticContribution: number;
  proportionOfVariance: number;
  rankImportance: number;
  effectDirection: 'positive' | 'negative' | 'complex';
  consistency: number;
  interactionEffects: InteractionEffect[];
}

export interface InteractionEffect {
  interactingSnp: string;
  interactionType: 'additive_by_additive' | 'additive_by_dominance' | 'dominance_by_dominance';
  interactionStrength: number;
  synergistic: boolean;
  antagonistic: boolean;
  contextDependent: boolean;
}

export interface ModelValidationResult {
  crossValidationAccuracy: number;
  predictionAccuracy: number;
  bias: number;
  slope: number;
  intercept: number;
  r2: number;
  adjustedR2: number;
  rootMeanSquaredError: number;
  meanAbsoluteError: number;
  correlationCoefficient: number;
  overfittingDetected: boolean;
  modelStability: 'stable' | 'moderate' | 'unstable';
  robustnessScore: number;
  validationWarnings: string[];
  improvementSuggestions: string[];
}

export interface AISimulationInsights {
  overallAssessment: {
    simulationQuality: 'excellent' | 'good' | 'fair' | 'poor';
    confidenceLevel: number;
    keyFindings: string[];
    majorConcerns: string[];
    reliability: number;
  };
  markerAnalysis: {
    topContributingMarkers: TopMarker[];
    redundantMarkers: string[];
    missingMarkers: string[];
    markerInteractions: MarkerInteraction[];
    validationPriority: ValidationPriority[];
  };
  breedingRecommendations: {
    optimalMatings: OptimalMating[];
    avoidedMatings: AvoidedMating[];
    selectionStrategies: SelectionStrategy[];
    diversityMaintenance: string[];
    generationPlan: GenerationPlan[];
  };
  riskAssessment: {
    inbreedingRisks: InbreedingRisk[];
    pleiotrophicEffects: PleiotrophicEffect[];
    epistasisWarnings: EpistasisWarning[];
    environmentalSensitivity: EnvironmentalSensitivity[];
    economicImplications: EconomicImplication[];
  };
  methodologyInsights: {
    modelAppropriateness: number;
    assumptionViolations: AssumptionViolation[];
    alternativeModels: AlternativeModel[];
    dataQualityIssues: DataQualityIssue[];
    improvementRecommendations: string[];
  };
}

export interface TopMarker {
  snpId: string;
  importance: number;
  effect: number;
  confidence: number;
  biologicalRelevance: string;
  validationStatus: 'validated' | 'promising' | 'uncertain';
  recommendedAction: string;
}

export interface MarkerInteraction {
  marker1: string;
  marker2: string;
  interactionType: string;
  strength: number;
  direction: 'synergistic' | 'antagonistic' | 'complex';
  biologicalBasis: string;
  validationRecommended: boolean;
}

export interface ValidationPriority {
  snpId: string;
  priority: 'immediate' | 'high' | 'medium' | 'low';
  rationale: string;
  validationMethod: string;
  expectedCost: number;
  expectedBenefit: number;
  timeline: string;
}

export interface OptimalMating {
  parent1: string;
  parent2: string;
  expectedGain: number;
  complementarity: number;
  riskLevel: 'low' | 'medium' | 'high';
  rationale: string;
  priority: number;
}

export interface AvoidedMating {
  parent1: string;
  parent2: string;
  riskFactors: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  consequences: string[];
  alternatives: string[];
}

export interface SelectionStrategy {
  strategy: 'mass_selection' | 'family_selection' | 'within_family' | 'genomic_selection';
  intensity: number;
  expectedGain: number;
  timeframe: string;
  considerations: string[];
  implementation: string;
}

export interface GenerationPlan {
  generation: number;
  selectionGoals: string[];
  breedingObjectives: string[];
  expectedProgress: number;
  challenges: string[];
  milestones: string[];
}

export interface InbreedingRisk {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  affectedAnimals: string[];
  consequences: string[];
  mitigation: string[];
  monitoring: string[];
}

export interface PleiotrophicEffect {
  marker: string;
  affectedTraits: string[];
  tradeOffs: TradeOff[];
  severity: 'beneficial' | 'neutral' | 'detrimental' | 'complex';
  management: string[];
}

export interface TradeOff {
  trait1: string;
  trait2: string;
  correlation: number;
  magnitude: 'small' | 'medium' | 'large';
  economicImpact: number;
}

export interface EpistasisWarning {
  interactingMarkers: string[];
  warningType: 'unexpected_effect' | 'masking' | 'enhancement' | 'context_dependent';
  severity: 'minor' | 'moderate' | 'major';
  implications: string[];
  investigation: string[];
}

export interface EnvironmentalSensitivity {
  marker: string;
  environmentalFactors: string[];
  sensitivityLevel: 'low' | 'medium' | 'high';
  variabilityRange: [number, number];
  managementStrategy: string[];
}

export interface EconomicImplication {
  marker: string;
  economicValue: number;
  roi: number;
  paybackPeriod: number;
  riskAdjustedValue: number;
  marketConsiderations: string[];
}

export interface AssumptionViolation {
  assumption: string;
  violation: 'minor' | 'moderate' | 'severe';
  impact: string;
  detection: string;
  correction: string;
}

export interface AlternativeModel {
  modelName: string;
  advantages: string[];
  disadvantages: string[];
  applicability: number;
  complexity: 'low' | 'medium' | 'high';
  recommendation: string;
}

export interface DataQualityIssue {
  issue: 'missing_data' | 'outliers' | 'low_maf' | 'linkage_disequilibrium' | 'population_stratification';
  severity: 'minor' | 'moderate' | 'severe';
  affectedMarkers: string[];
  impact: string;
  resolution: string[];
}

export interface SimulationVisualization {
  type: 'histogram' | 'box_plot' | 'scatter_plot' | 'manhattan_plot' | 'pca_plot' | 'heatmap' | 'network';
  title: string;
  description: string;
  data: any[];
  config: VisualizationConfig;
  interactive: boolean;
  exportFormats: string[];
}

export interface VisualizationConfig {
  width: number;
  height: number;
  colors: string[];
  labels: AxisLabel[];
  legends: LegendConfig[];
  annotations: AnnotationConfig[];
  styling: StyleConfig;
}

export interface AxisLabel {
  axis: 'x' | 'y' | 'z';
  label: string;
  unit?: string;
  scale: 'linear' | 'log' | 'categorical';
}

export interface LegendConfig {
  position: 'top' | 'bottom' | 'left' | 'right';
  title: string;
  items: LegendItem[];
}

export interface LegendItem {
  label: string;
  color: string;
  symbol?: string;
}

export interface AnnotationConfig {
  type: 'line' | 'region' | 'point' | 'text';
  position: [number, number];
  label: string;
  color: string;
  style?: 'solid' | 'dashed' | 'dotted';
}

export interface StyleConfig {
  theme: 'light' | 'dark';
  fontFamily: string;
  fontSize: number;
  gridLines: boolean;
  transparency: number;
}

export interface ExportOption {
  format: 'csv' | 'excel' | 'json' | 'pdf' | 'png' | 'svg' | 'plink' | 'vcf';
  description: string;
  includeData: string[];
  useCase: string;
  fileSize: string;
}

// Virtual Mating Types
export interface VirtualMating {
  id: string;
  name: string;
  parent1: AnimalParent;
  parent2: AnimalParent;
  matingType: 'single_cross' | 'reciprocal_cross' | 'test_cross' | 'back_cross';
  expectedOffspring: number;
  simulationParameters: MatingParameters;
  results?: VirtualMatingResults;
  createdAt: Date;
}

export interface AnimalParent {
  animalId: string;
  animalName: string;
  species: string;
  sex: 'male' | 'female';
  genotypes: { [snpId: string]: GenotypeCall };
  phenotypes: { [trait: string]: number };
  breedingValue: number;
  inbreedingCoefficient: number;
  generation: number;
  pedigreeInformation?: PedigreeInfo;
}

export interface PedigreeInfo {
  sireId?: string;
  damId?: string;
  grandparents: string[];
  commonAncestors: CommonAncestor[];
  kinshipCoefficient: number;
}

export interface CommonAncestor {
  ancestorId: string;
  pathLength: number;
  contribution: number;
  inbreedingContribution: number;
}

export interface MatingParameters {
  mendelianInheritance: boolean;
  recombinationRates: { [chromosome: string]: number };
  mutationRates: { [snpId: string]: number };
  selectionPressure: number;
  environmentalEffects: boolean;
  maternalEffects: boolean;
  genomicSelection: boolean;
}

export interface VirtualMatingResults {
  offspringGenotypes: OffspringGenotype[];
  segregationRatios: { [genotype: string]: number };
  expectedPhenotypes: PhenotypeExpectation[];
  geneticParameters: GeneticParameters;
  selectionResponse: SelectionResponse;
  diversityMetrics: DiversityMetrics;
}

export interface OffspringGenotype {
  id: string;
  genotypes: { [snpId: string]: GenotypeCall };
  probability: number;
  expectedPhenotype: number;
  breedingValue: number;
  heterozygosity: number;
  novelCombinations: string[];
}

export interface PhenotypeExpectation {
  trait: string;
  mean: number;
  variance: number;
  range: [number, number];
  distribution: PhenotypeDistributionPoint[];
  heritability: number;
}

export interface GeneticParameters {
  meanBreedingValue: number;
  geneticVariance: number;
  additiveVariance: number;
  dominanceVariance: number;
  epistaticVariance: number;
  segregationVariance: number;
  expectedHeterozygosity: number;
  inbreedingDepression: number;
}

export interface SelectionResponse {
  selectionIntensity: number;
  heritability: number;
  phenotypicStandardDeviation: number;
  expectedResponse: number;
  realizedResponse: number;
  generationInterval: number;
  geneticGainPerYear: number;
}

export interface DiversityMetrics {
  alleleFrequencies: { [snpId: string]: { [allele: string]: number } };
  observedHeterozygosity: number;
  expectedHeterozygosity: number;
  inbreedingCoefficient: number;
  geneticDiversity: number;
  effectivePopulationSize: number;
  bottleneckDetected: boolean;
}

// Search and Filter Types
export interface MarkerSearchCriteria {
  searchTerm: string;
  searchFields: ('snpId' | 'gene' | 'trait' | 'chromosome' | 'annotation')[];
  chromosomeFilter: string[];
  traitFilter: string[];
  effectSizeRange: [number, number];
  pValueThreshold: number;
  mafRange: [number, number];
  validationStatus: 'all' | 'validated' | 'unvalidated';
  source: 'all' | 'database' | 'user_input' | 'tagged_list';
  tags: string[];
}

export interface SimulationFilter {
  simulationStatus: ('draft' | 'running' | 'completed' | 'error')[];
  createdBy: string[];
  dateRange: [Date, Date];
  tags: string[];
  markerCount: [number, number];
  animalCount: [number, number];
}

// Permission Types
export interface MarkerSimulatorPermissions {
  canCreateSimulations: boolean;
  canModifySimulations: boolean;
  canDeleteSimulations: boolean;
  canViewResults: boolean;
  canRunAnalysis: boolean;
  canExportData: boolean;
  canAccessAIInsights: boolean;
  canPerformVirtualMating: boolean;
  canOverrideEffects: boolean;
  canSelectParents: boolean;
  canManageScenarios: boolean;
  canIntegrateModules: boolean;
}

// Constants and Defaults
export const SIMULATION_MODELS = {
  ADDITIVE: 'additive',
  DOMINANCE: 'dominance',
  ADDITIVE_DOMINANCE: 'additive_dominance',
  CUSTOM: 'custom'
} as const;

export const GENOTYPE_CODES = {
  HOMOZYGOUS_REF: 'AA',
  HETEROZYGOUS: 'AB', 
  HOMOZYGOUS_ALT: 'BB',
  MISSING: 'missing'
} as const;

export const MATING_TYPES = {
  SINGLE_CROSS: 'single_cross',
  RECIPROCAL_CROSS: 'reciprocal_cross',
  TEST_CROSS: 'test_cross',
  BACK_CROSS: 'back_cross'
} as const;

export const DEFAULT_SIMULATION_SETTINGS: SimulationSettings = {
  model: {
    type: 'additive',
    parameters: {
      additiveVariance: 1.0,
      dominanceVariance: 0.25,
      epistaticVariance: 0.1,
      environmentalVariance: 1.0,
      genotypeByEnvironmentVariance: 0.05,
      maternalEffectVariance: 0.1,
      permanentEnvironmentalVariance: 0.2
    },
    assumptions: []
  },
  includeEnvironmentalNoise: true,
  environmentalVariance: 1.0,
  includeEpistasis: false,
  epistasisModel: 'additive_by_additive',
  numberOfReplications: 1000,
  confidenceLevel: 0.95,
  populationParameters: {
    meanTraitValue: 0,
    phenotypicVariance: 2.0,
    geneticVariance: 1.0,
    heritability: 0.5,
    alleleFrequencies: {},
    linkageDisequilibrium: [],
    inbreedingLevel: 0.05,
    effectivePopulationSize: 200
  },
  validationSettings: {
    crossValidationFolds: 5,
    validationMethod: 'k_fold',
    validationProportion: 0.2,
    performanceMetrics: [],
    penalizeOverfitting: true
  }
};

// Utility Types
export type SimulationStatus = 'draft' | 'running' | 'completed' | 'error';
export type EffectMode = 'additive' | 'dominance' | 'additive_dominance';
export type AnimalType = 'real' | 'virtual' | 'offspring';
export type ValidationStatus = 'validated' | 'promising' | 'uncertain';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

// API Response Types
export interface MarkerSimulatorAPIResponse {
  success: boolean;
  data?: any;
  error?: string;
  timestamp: Date;
  requestId: string;
}

export interface PaginatedMarkerResponse {
  markers: SelectedMarker[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
} 