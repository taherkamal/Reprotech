// Phenotype Catalog Type Definitions
// Comprehensive system for managing phenotypic traits and GWAS analysis

export interface PhenotypeTrait {
  id: string;
  name: string;
  category: TraitCategory;
  subcategory: string;
  description: string;
  unit: string;
  dataType: TraitDataType;
  valueRange?: {
    min: number;
    max: number;
  };
  // Measurement specifications
  measurementMethod: string;
  measurementFrequency: MeasurementFrequency;
  measurementTiming: string[];
  ageAtMeasurement?: {
    min: number;
    max: number;
    unit: 'days' | 'weeks' | 'months' | 'years';
  };
  // Genetic parameters
  heritability?: number;
  geneticVariance?: number;
  environmentalVariance?: number;
  breedingValue?: number;
  // Data quality
  measurementPrecision: number;
  repeatability: number;
  reliability: number;
  // Classification
  traitImportance: TraitImportance;
  economicValue: number;
  breedingObjective: boolean;
  selectionIndex: number;
  // Metadata
  species: string[];
  breeds: string[];
  standardReference: string;
  lastUpdated: string;
  createdBy: string;
  validationStatus: ValidationStatus;
}

export enum TraitCategory {
  PRODUCTION = 'PRODUCTION',
  REPRODUCTION = 'REPRODUCTION',
  HEALTH = 'HEALTH',
  CONFORMATION = 'CONFORMATION',
  BEHAVIOR = 'BEHAVIOR',
  FEED_EFFICIENCY = 'FEED_EFFICIENCY',
  DISEASE_RESISTANCE = 'DISEASE_RESISTANCE',
  MILK_COMPOSITION = 'MILK_COMPOSITION',
  MEAT_QUALITY = 'MEAT_QUALITY',
  WOOL_FIBER = 'WOOL_FIBER',
  EGG_PRODUCTION = 'EGG_PRODUCTION',
  GROWTH = 'GROWTH',
  LONGEVITY = 'LONGEVITY',
  ENVIRONMENTAL_ADAPTATION = 'ENVIRONMENTAL_ADAPTATION'
}

export enum TraitDataType {
  CONTINUOUS = 'CONTINUOUS',
  CATEGORICAL = 'CATEGORICAL',
  BINARY = 'BINARY',
  ORDINAL = 'ORDINAL',
  COUNT = 'COUNT',
  RATIO = 'RATIO',
  SCORE = 'SCORE'
}

export enum MeasurementFrequency {
  ONCE = 'ONCE',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  SEASONAL = 'SEASONAL',
  YEARLY = 'YEARLY',
  AS_NEEDED = 'AS_NEEDED',
  LIFECYCLE = 'LIFECYCLE'
}

export enum TraitImportance {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  RESEARCH = 'RESEARCH'
}

export enum ValidationStatus {
  VALIDATED = 'VALIDATED',
  PENDING = 'PENDING',
  DRAFT = 'DRAFT',
  DEPRECATED = 'DEPRECATED'
}

// Phenotype Measurements
export interface PhenotypeMeasurement {
  id: string;
  animalId: string;
  traitId: string;
  value: number | string | boolean;
  measurementDate: string;
  ageAtMeasurement: number;
  ageUnit: 'days' | 'weeks' | 'months' | 'years';
  // Measurement context
  measurementConditions: {
    environment: string;
    season: string;
    temperature?: number;
    humidity?: number;
    feedingStatus?: string;
    lactationStage?: number;
    pregnancyStatus?: boolean;
  };
  // Data quality
  measurementAccuracy: number;
  measurementReliability: number;
  outlierFlag: boolean;
  validationNotes: string;
  // Personnel and equipment
  measuredBy: string;
  equipment: string;
  methodology: string;
  calibrationDate?: string;
  // Additional data
  rawValue?: number;
  adjustedValue?: number;
  adjustmentFactors?: Record<string, number>;
  notes: string;
  imageUrls?: string[];
  // Metadata
  createdAt: string;
  updatedAt: string;
  version: number;
}

// GWAS Analysis Types
export interface GWASAnalysis {
  id: string;
  name: string;
  description: string;
  traitId: string;
  traitName: string;
  // Analysis parameters
  analysisDate: string;
  software: string;
  version: string;
  model: GWASModel;
  covariates: string[];
  populationStructure: boolean;
  kinshipCorrection: boolean;
  // Data filtering
  sampleSize: number;
  snpCount: number;
  mafThreshold: number;
  callRateThreshold: number;
  hweThreshold: number;
  // Results
  significantAssociations: number;
  genomicInflationFactor: number;
  heritability: number;
  geneticVariance: number;
  // Quality metrics
  analysisQuality: AnalysisQuality;
  validationMethod: string;
  crossValidationR2: number;
  // Files and outputs
  resultsFile: string;
  manhattanPlot: string;
  qqPlot: string;
  summaryReport: string;
  // Status
  status: AnalysisStatus;
  completedAt?: string;
  errorMessage?: string;
}

export enum GWASModel {
  LINEAR_MIXED = 'LINEAR_MIXED',
  LOGISTIC_MIXED = 'LOGISTIC_MIXED',
  GAUSSIAN = 'GAUSSIAN',
  BINOMIAL = 'BINOMIAL',
  POISSON = 'POISSON',
  GEMMA = 'GEMMA',
  GCTA = 'GCTA',
  PLINK = 'PLINK'
}

export enum AnalysisQuality {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  ACCEPTABLE = 'ACCEPTABLE',
  POOR = 'POOR'
}

export enum AnalysisStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

// GWAS Results
export interface GWASResult {
  id: string;
  analysisId: string;
  chromosome: string;
  position: number;
  snpId: string;
  alleleA: string;
  alleleB: string;
  maf: number;
  beta: number;
  standardError: number;
  pValue: number;
  adjustedPValue: number;
  effectSize: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  // Additional statistics
  tStatistic: number;
  fStatistic?: number;
  chiSquare?: number;
  degreesOfFreedom: number;
  // Gene annotation
  geneId?: string;
  geneName?: string;
  geneDistance: number;
  geneFunction?: string;
  transcriptEffect?: string;
  aminoAcidChange?: string;
  // Functional prediction
  siftScore?: number;
  polyphenScore?: number;
  caddScore?: number;
  conservationScore?: number;
  // Population genetics
  fst?: number;
  tajimaDStatistic?: number;
  nucleotideDiversity?: number;
  // Quality metrics
  callRate: number;
  hweP: number;
  imputationQuality?: number;
}

// Trait Associations and Pathways
export interface TraitAssociation {
  id: string;
  trait1Id: string;
  trait2Id: string;
  correlationType: CorrelationType;
  correlation: number;
  pValue: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  sampleSize: number;
  adjustedPValue: number;
  effectSize: EffectSize;
  biologicalBasis: string;
  literature: LiteratureReference[];
}

export enum CorrelationType {
  GENETIC = 'GENETIC',
  PHENOTYPIC = 'PHENOTYPIC',
  ENVIRONMENTAL = 'ENVIRONMENTAL',
  RESIDUAL = 'RESIDUAL'
}

export enum EffectSize {
  NEGLIGIBLE = 'NEGLIGIBLE',
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
  VERY_LARGE = 'VERY_LARGE'
}

export interface LiteratureReference {
  id: string;
  title: string;
  authors: string[];
  journal: string;
  year: number;
  doi: string;
  pmid?: string;
  relevanceScore: number;
}

// Breeding Value Estimation
export interface BreedingValue {
  id: string;
  animalId: string;
  traitId: string;
  estimatedBreedingValue: number;
  accuracy: number;
  reliability: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  // Genomic information
  genomicBreedingValue?: number;
  genomicAccuracy?: number;
  snpEffects?: SNPEffect[];
  // Model information
  model: string;
  evaluationDate: string;
  dataPoints: number;
  relatives: number;
  // Rankings
  percentileRank: number;
  breed: string;
  contemporary: string;
  // Economic value
  economicValue: number;
  selectionIndex: number;
}

export interface SNPEffect {
  snpId: string;
  chromosome: string;
  position: number;
  effect: number;
  dominance: number;
  frequency: number;
  substitutionEffect: number;
}

// Phenotype Catalog Configuration
export interface PhenotypeCatalogConfig {
  // Data filtering
  qualityFilters: {
    minReliability: number;
    maxOutlierDistance: number;
    minMeasurements: number;
    requiredFields: string[];
  };
  // GWAS settings
  gwasDefaults: {
    mafThreshold: number;
    callRateThreshold: number;
    hweThreshold: number;
    kinshipThreshold: number;
    model: GWASModel;
    covariates: string[];
  };
  // Visualization
  visualizationSettings: {
    significanceThreshold: number;
    suggestiveThreshold: number;
    colorScheme: string;
    plotDimensions: {
      width: number;
      height: number;
    };
  };
  // Export formats
  exportFormats: ExportFormat[];
  // User permissions
  permissions: {
    viewData: boolean;
    editTraits: boolean;
    runAnalysis: boolean;
    exportResults: boolean;
    manageConfig: boolean;
  };
}

export enum ExportFormat {
  CSV = 'CSV',
  EXCEL = 'EXCEL',
  JSON = 'JSON',
  VCF = 'VCF',
  PLINK = 'PLINK',
  GEMMA = 'GEMMA',
  PDF_REPORT = 'PDF_REPORT'
}

// Search and Filter Types
export interface PhenotypeSearch {
  searchTerm: string;
  categories: TraitCategory[];
  species: string[];
  dataTypes: TraitDataType[];
  importance: TraitImportance[];
  heritabilityRange: {
    min: number;
    max: number;
  };
  measurementDateRange: {
    start: string;
    end: string;
  };
  hasGWASResults: boolean;
  minSampleSize: number;
}

export interface PhenotypeFilter {
  categories: TraitCategory[];
  species: string[];
  breeds: string[];
  validationStatus: ValidationStatus[];
  importanceLevel: TraitImportance[];
  hasBreedingValues: boolean;
  hasGWASData: boolean;
  measurementCount: {
    min: number;
    max: number;
  };
  lastMeasuredDays: number;
}

// Dashboard and Analytics Types
export interface PhenotypeDashboardData {
  // Summary statistics
  totalTraits: number;
  totalMeasurements: number;
  totalAnimals: number;
  completedGWAS: number;
  // Recent activity
  recentMeasurements: PhenotypeMeasurement[];
  recentAnalyses: GWASAnalysis[];
  pendingAnalyses: number;
  // Data quality
  dataQualityScore: number;
  measurementReliability: number;
  outlierPercentage: number;
  missingDataPercentage: number;
  // Trait distribution
  traitsByCategory: Record<TraitCategory, number>;
  measurementsBySpecies: Record<string, number>;
  // GWAS insights
  significantAssociations: number;
  averageHeritability: number;
  topAssociatedTraits: {
    traitId: string;
    traitName: string;
    associationCount: number;
  }[];
  // Trends
  monthlyMeasurements: {
    month: string;
    count: number;
  }[];
  qualityTrends: {
    month: string;
    reliability: number;
    accuracy: number;
  }[];
}

// Service Response Types
export interface PhenotypeServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  metadata?: {
    totalCount: number;
    pageCount: number;
    currentPage: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface GWASJobSubmission {
  traitId: string;
  analysisName: string;
  description: string;
  model: GWASModel;
  covariates: string[];
  filters: {
    mafThreshold: number;
    callRateThreshold: number;
    hweThreshold: number;
  };
  populationStructure: boolean;
  kinshipCorrection: boolean;
  priority: 'low' | 'normal' | 'high';
  notificationEmail?: string;
}

// Phenotype Catalog State Management
export interface PhenotypeCatalogState {
  // Data
  traits: PhenotypeTrait[];
  measurements: PhenotypeMeasurement[];
  gwasAnalyses: GWASAnalysis[];
  gwasResults: GWASResult[];
  breedingValues: BreedingValue[];
  // UI State
  selectedTrait: PhenotypeTrait | null;
  selectedAnalysis: GWASAnalysis | null;
  activeTab: 'traits' | 'measurements' | 'gwas' | 'breeding-values' | 'dashboard';
  // Filters and search
  searchQuery: string;
  activeFilters: PhenotypeFilter;
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  // Loading states
  loading: {
    traits: boolean;
    measurements: boolean;
    gwas: boolean;
    analysis: boolean;
  };
  // Error handling
  errors: {
    general: string | null;
    traits: string | null;
    measurements: string | null;
    gwas: string | null;
  };
  // Configuration
  config: PhenotypeCatalogConfig;
  dashboardData: PhenotypeDashboardData | null;
} 