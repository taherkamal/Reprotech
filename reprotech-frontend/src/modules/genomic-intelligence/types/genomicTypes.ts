// Genomic Intelligence Module - Core Type Definitions
export interface SNPMarker {
  id: string;
  snpId: string;
  chromosome: string;
  position: number;
  alleleA: string;
  alleleB: string;
  maf: number; // Minor Allele Frequency
  callRate: number;
  hardyWeinbergP: number;
  functionalAnnotation: string;
  geneSymbol?: string;
  geneLocation: 'INTRON' | 'EXON' | 'UTR5' | 'UTR3' | 'INTERGENIC' | 'PROMOTER' | 'SPLICE_SITE';
  imputed: boolean;
  qualityScore: number;
  validated: boolean;
  associatedTraits: string[];
}

export interface SNPPanelDefinition {
  id: string;
  name: string;
  version: string;
  description: string;
  species: string;
  manufacturer: string;
  platform: 'ILLUMINA' | 'AFFYMETRIX' | 'CUSTOM' | 'SEQUENCING';
  totalMarkers: number;
  autosomalMarkers: number;
  sexLinkedMarkers: number;
  mitochondrialMarkers: number;
  coverage: 'LOW' | 'MEDIUM' | 'HIGH' | 'WHOLE_GENOME';
  averageSpacing: number; // in base pairs
  markers: SNPMarker[];
  qualityMetrics: PanelQualityMetrics;
  validationStatus: 'DRAFT' | 'VALIDATED' | 'DEPRECATED' | 'RETIRED';
  createdAt: string;
  lastUpdated: string;
}

export interface PanelQualityMetrics {
  overallQuality: number;
  markerCallRate: number;
  averageMAF: number;
  hwePassed: number;
  duplicateRate: number;
  mendelianErrorRate: number;
  genderConcordance: number;
  ethnicityDetectionAccuracy: number;
  relatednessDetectionAccuracy: number;
}

export interface GenotypeCall {
  animalId: string;
  snpId: string;
  genotype: string; // 'AA', 'AB', 'BB', 'NN' (no call)
  confidence: number;
  quality: number;
  depth: number;
  alleleFrequency: number;
  callMethod: 'DIRECT' | 'IMPUTED' | 'INFERRED';
  validationStatus: 'PASS' | 'FAIL' | 'WARNING' | 'NOT_TESTED';
  technicalReplicate: boolean;
  sequencingRun: string;
  callDate: string;
}

export interface GenomicProfile {
  id: string;
  animalId: string;
  panelId: string;
  genotypeCallCount: number;
  callRate: number;
  heterozygosity: number;
  inbreedingCoefficient: number;
  genomicRelatedness: GenomicRelatedness[];
  parentageVerification: ParentageVerification;
  breedComposition: BreedComposition[];
  carrierStatus: GeneticCarrierStatus[];
  diseaseRisk: DiseaseRiskAssessment[];
  traitPredictions: GenomicPrediction[];
  qualityControl: GenotypeQualityControl;
  analysisHistory: AnalysisRecord[];
  lastAnalyzed: string;
  createdAt: string;
}

export interface GenomicRelatedness {
  relatedAnimalId: string;
  relationshipType: 'PARENT' | 'OFFSPRING' | 'SIBLING' | 'HALF_SIBLING' | 'GRANDPARENT' | 'COUSIN' | 'UNRELATED';
  kinshipCoefficient: number;
  sharedAlleles: number;
  ibd0: number; // Identity by descent - 0 alleles
  ibd1: number; // Identity by descent - 1 allele
  ibd2: number; // Identity by descent - 2 alleles
  confidence: number;
  method: 'SNP_BASED' | 'IBD_ANALYSIS' | 'KINSHIP_MATRIX' | 'PEDIGREE_COMPARISON';
  lastCalculated: string;
}

export interface ParentageVerification {
  paternityConfirmed: boolean;
  paternityConfidence: number;
  maternityConfirmed: boolean;
  maternityConfidence: number;
  excludedSires: string[];
  excludedDams: string[];
  candidateParents: ParentageCandidate[];
  analysisMethod: 'EXCLUSION' | 'LIKELIHOOD' | 'BAYESIAN' | 'MACHINE_LEARNING';
  markerCount: number;
  errorRate: number;
  lastAnalyzed: string;
}

export interface ParentageCandidate {
  animalId: string;
  relationship: 'SIRE' | 'DAM';
  likelihood: number;
  confidence: number;
  matchingMarkers: number;
  contradictingMarkers: number;
  missingMarkers: number;
  logOddsRatio: number;
  priorProbability: number;
}

export interface BreedComposition {
  breed: string;
  proportion: number;
  confidence: number;
  method: 'ADMIXTURE' | 'STRUCTURE' | 'PCA' | 'SUPERVISED_LEARNING';
  referencePopulation: string;
  analysisDate: string;
}

export interface GeneticCarrierStatus {
  traitId: string;
  traitName: string;
  geneSymbol: string;
  status: 'CLEAR' | 'CARRIER' | 'AFFECTED' | 'RISK' | 'UNKNOWN';
  genotype: string;
  testType: 'DIRECT' | 'LINKAGE' | 'HAPLOTYPE' | 'GENOMIC_PREDICTION';
  confidence: number;
  inheritance: 'AUTOSOMAL_RECESSIVE' | 'AUTOSOMAL_DOMINANT' | 'X_LINKED' | 'POLYGENIC';
  penetrance: number;
  prevalence: number;
  clinicalSignificance: 'PATHOGENIC' | 'LIKELY_PATHOGENIC' | 'UNCERTAIN' | 'LIKELY_BENIGN' | 'BENIGN';
  breedingRecommendation: string;
  testLaboratory: string;
  testDate: string;
  certificateNumber: string;
}

export interface DiseaseRiskAssessment {
  diseaseId: string;
  diseaseName: string;
  category: 'GENETIC' | 'COMPLEX' | 'INFECTIOUS' | 'METABOLIC' | 'REPRODUCTIVE' | 'DEVELOPMENTAL';
  riskScore: number;
  riskCategory: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';
  lifetime_risk: number;
  population_risk: number;
  relativeRisk: number;
  contributingFactors: RiskFactor[];
  protectiveFactors: ProtectiveFactor[];
  recommendations: string[];
  monitoringProtocol: string;
  lastAssessed: string;
}

export interface RiskFactor {
  type: 'GENETIC' | 'ENVIRONMENTAL' | 'LIFESTYLE' | 'AGE' | 'SEX';
  factor: string;
  impact: 'MINOR' | 'MODERATE' | 'MAJOR';
  confidence: number;
  oddsRatio: number;
  pValue: number;
  evidenceLevel: 'STRONG' | 'MODERATE' | 'WEAK' | 'INSUFFICIENT';
}

export interface ProtectiveFactor {
  factor: string;
  protectionLevel: number;
  confidence: number;
  mechanismKnown: boolean;
  recommendations: string[];
}

export interface GenomicPrediction {
  traitId: string;
  traitName: string;
  category: 'PRODUCTION' | 'REPRODUCTION' | 'HEALTH' | 'CONFORMATION' | 'LONGEVITY' | 'BEHAVIOR';
  predictedValue: number;
  unit: string;
  accuracy: number;
  reliability: number;
  heritability: number;
  modelType: 'GBLUP' | 'BAYESIAN' | 'MACHINE_LEARNING' | 'ENSEMBLE';
  modelVersion: string;
  trainingSize: number;
  validationR2: number;
  phenotypicCorrelation: number;
  genomicContribution: number;
  environmentalContribution: number;
  breedingValue: number;
  percentile: number;
  confidenceInterval: { lower: number; upper: number };
  lastUpdated: string;
}

export interface GenotypeQualityControl {
  sampleQuality: number;
  dnaQuality: number;
  callRate: number;
  heterozygosityRate: number;
  mendelianErrors: number;
  duplicateConcordance: number;
  sexCheck: 'PASS' | 'FAIL' | 'WARNING';
  ethnicityCheck: 'PASS' | 'FAIL' | 'WARNING';
  relatednessCheck: 'PASS' | 'FAIL' | 'WARNING';
  contaminationCheck: 'PASS' | 'FAIL' | 'WARNING';
  overallStatus: 'PASS' | 'CONDITIONAL_PASS' | 'FAIL';
  flags: QualityFlag[];
  recommendations: string[];
  qcDate: string;
  qcVersion: string;
}

export interface QualityFlag {
  type: 'TECHNICAL' | 'BIOLOGICAL' | 'STATISTICAL';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  affectedMarkers: number;
  recommendation: string;
  autoResolvable: boolean;
}

export interface AnalysisRecord {
  id: string;
  analysisType: 'QC' | 'KINSHIP' | 'PARENTAGE' | 'GWAS' | 'GENOMIC_PREDICTION' | 'BREED_COMPOSITION';
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  parameters: { [key: string]: any };
  results: { [key: string]: any };
  warnings: string[];
  errors: string[];
  startTime: string;
  endTime?: string;
  duration?: number;
  computeResources: string;
  performedBy: string;
  software: string;
  version: string;
}

export interface KinshipMatrix {
  populationId: string;
  animalIds: string[];
  matrix: number[][];
  method: 'VAN_RADEN' | 'YANG' | 'ENDELMAN' | 'ASTLE_BALDING';
  markersUsed: number;
  averageKinship: number;
  maxKinship: number;
  minKinship: number;
  effectivePopulationSize: number;
  inbreedingDistribution: { [range: string]: number };
  computationTime: number;
  lastCalculated: string;
}

export interface GWASResult {
  id: string;
  studyName: string;
  traitName: string;
  phenotypeCount: number;
  markerCount: number;
  model: 'LINEAR' | 'LOGISTIC' | 'MIXED_MODEL' | 'BAYESIAN';
  covariates: string[];
  corrections: string[];
  significanceThreshold: number;
  suggestiveThreshold: number;
  inflation: number;
  heritability: number;
  associations: GeneticAssociation[];
  manhattanPlot: string;
  qqPlot: string;
  regionPlots: string[];
  topMarkers: TopMarker[];
  geneAnnotations: GeneAnnotation[];
  analysisDate: string;
}

export interface GeneticAssociation {
  snpId: string;
  chromosome: string;
  position: number;
  allele: string;
  frequency: number;
  effect: number;
  standardError: number;
  pValue: number;
  adjustedPValue: number;
  oddsRatio?: number;
  confidence95: { lower: number; upper: number };
  heterogeneity: number;
  direction: string;
  sampleSize: number;
}

export interface TopMarker {
  rank: number;
  snpId: string;
  pValue: number;
  effect: number;
  nearestGene: string;
  distance: number;
  functionalClass: string;
  previousAssociations: string[];
  biologicalSignificance: string;
}

export interface GeneAnnotation {
  geneSymbol: string;
  geneId: string;
  chromosome: string;
  startPosition: number;
  endPosition: number;
  strand: '+' | '-';
  biotype: string;
  description: string;
  pathways: string[];
  goTerms: string[];
  expressions: TissueExpression[];
  diseaseAssociations: string[];
  drugTargets: string[];
}

export interface TissueExpression {
  tissue: string;
  expressionLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  specificity: number;
  developmental: boolean;
  condition: string;
}

export interface PCAResult {
  id: string;
  analysisName: string;
  sampleCount: number;
  markerCount: number;
  components: PCAComponent[];
  explainedVariance: number[];
  cumulativeVariance: number[];
  eigenvalues: number[];
  loadings: number[][];
  scores: { [animalId: string]: number[] };
  clusters: PopulationCluster[];
  outliers: string[];
  plotData: string;
  analysisDate: string;
}

export interface PCAComponent {
  componentNumber: number;
  varianceExplained: number;
  eigenvalue: number;
  topContributors: {
    snpId: string;
    loading: number;
    chromosome: string;
    position: number;
  }[];
}

export interface PopulationCluster {
  clusterId: string;
  name: string;
  animalIds: string[];
  centroid: number[];
  variance: number;
  separation: number;
  characteristics: string[];
}

export interface BreedingValue {
  traitId: string;
  estimatedBreedingValue: number;
  accuracy: number;
  reliability: number;
  rank: number;
  percentile: number;
  deregression: number;
  parentAverage: number;
  mendelianSampling: number;
  genomicContribution: number;
  method: 'PEDIGREE' | 'GENOMIC' | 'COMBINED';
  evaluationDate: string;
  evaluationSystem: string;
}

export interface GenomicSelection {
  selectionCriteria: SelectionCriterion[];
  candidates: SelectionCandidate[];
  selectionIntensity: number;
  expectedGeneticGain: { [traitId: string]: number };
  inbreedingConstraint: number;
  diversityMaintenance: number;
  economicWeights: { [traitId: string]: number };
  timeframe: string;
  recommendations: SelectionRecommendation[];
  alternativeScenarios: SelectionScenario[];
}

export interface SelectionCriterion {
  traitId: string;
  weight: number;
  direction: 'MAXIMIZE' | 'MINIMIZE' | 'STABILIZE';
  threshold?: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface SelectionCandidate {
  animalId: string;
  selectionIndex: number;
  rank: number;
  traitValues: { [traitId: string]: number };
  inbreedingRisk: number;
  breeding_recommendation: 'SELECT' | 'CONSIDER' | 'EXCLUDE';
  reasoning: string[];
}

export interface SelectionRecommendation {
  type: 'INDIVIDUAL' | 'STRATEGY' | 'WARNING';
  message: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  impact: string;
  implementation: string;
}

export interface SelectionScenario {
  scenarioName: string;
  description: string;
  criteria: SelectionCriterion[];
  expectedOutcome: { [traitId: string]: number };
  feasibility: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface GenomicDiversity {
  populationId: string;
  effectivePopulationSize: number;
  geneticDiversity: number;
  allelicRichness: number;
  expectedHeterozygosity: number;
  observedHeterozygosity: number;
  inbreedingCoefficient: number;
  fixationIndex: number;
  migrationRate: number;
  bottleneckDetection: boolean;
  founderEquivalents: number;
  diversityTrends: DiversityTrend[];
  conservationStatus: 'CRITICAL' | 'ENDANGERED' | 'VULNERABLE' | 'STABLE' | 'SECURE';
  recommendations: string[];
  lastAssessed: string;
}

export interface DiversityTrend {
  year: number;
  diversity: number;
  populationSize: number;
  inbreeding: number;
  change: number;
  significance: number;
}

// Export types for external use
export type GenotypeStatus = 'PASS' | 'FAIL' | 'WARNING' | 'PENDING';
export type AnalysisStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
export type RelationshipType = 'PARENT' | 'OFFSPRING' | 'SIBLING' | 'HALF_SIBLING' | 'GRANDPARENT' | 'COUSIN' | 'UNRELATED';
export type CarrierStatus = 'CLEAR' | 'CARRIER' | 'AFFECTED' | 'RISK' | 'UNKNOWN';
export type RiskLevel = 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';
export type TraitCategory = 'PRODUCTION' | 'REPRODUCTION' | 'HEALTH' | 'CONFORMATION' | 'LONGEVITY' | 'BEHAVIOR';
export type QualityStatus = 'PASS' | 'CONDITIONAL_PASS' | 'FAIL';
export type BreedingDecision = 'SELECT' | 'CONSIDER' | 'EXCLUDE';

// Utility types for form validations and API responses
export interface GenomicValidationRule {
  field: string;
  rule: 'REQUIRED' | 'MIN_VALUE' | 'MAX_VALUE' | 'RANGE' | 'ENUM' | 'PATTERN';
  value: any;
  message: string;
}

export interface GenomicAPIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  warnings?: string[];
  metadata?: {
    total: number;
    page: number;
    limit: number;
    processingTime: number;
  };
}

export interface GenomicFilterOptions {
  species?: string;
  breed?: string;
  panel?: string;
  qualityThreshold?: number;
  dateRange?: { start: string; end: string };
  analysisStatus?: AnalysisStatus[];
  carrierStatus?: CarrierStatus[];
  riskLevel?: RiskLevel[];
}

export interface GenomicSortOptions {
  field: string;
  direction: 'ASC' | 'DESC';
  priority: number;
}

// Constants for validation and defaults
export const GENOMIC_CONSTANTS = {
  MIN_CALL_RATE: 0.90,
  MIN_QUALITY_SCORE: 7.0,
  MAX_INBREEDING: 0.25,
  MIN_MARKERS_PARENTAGE: 100,
  MIN_ACCURACY_PREDICTION: 0.30,
  SIGNIFICANCE_THRESHOLD: 5e-8,
  SUGGESTIVE_THRESHOLD: 1e-5,
  DEFAULT_CACHE_TTL: 3600000, // 1 hour
} as const; 