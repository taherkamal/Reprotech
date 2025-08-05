// BeadChip Database Type Definitions for Smart Import and Animal Data Integration

export interface BeadChipPanel {
  id: string;
  name: string;
  manufacturer: 'ILLUMINA' | 'AFFYMETRIX' | 'THERMO_FISHER' | 'CUSTOM';
  platform: string;
  version: string;
  species: ('BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'SWINE')[];
  snpCount: number;
  coverage: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA_HIGH';
  density: number; // SNPs per megabase
  
  // Panel characteristics
  qualityScore: number;
  callRateThreshold: number;
  mafThreshold: number;
  
  // Annotation information
  genomeAssembly: string;
  annotationVersion: string;
  functionalAnnotation: boolean;
  pathwayAnnotation: boolean;
  
  // File format specifications
  supportedFormats: ('VCF' | 'PLINK' | 'HAPMAP' | 'ILLUMINA' | 'AFFYMETRIX' | 'CUSTOM')[];
  standardFormat: string;
  
  // Metadata
  releaseDate: string;
  lastUpdated: string;
  isActive: boolean;
  cost: number;
  
  // Quality metrics
  validationStatus: 'VALIDATED' | 'EXPERIMENTAL' | 'DEPRECATED';
  accuracyScore: number;
  reproducibilityScore: number;
}

export interface BeadChipSample {
  id: string;
  animalId: string;
  animalName: string;
  animalInternalNumber: string;
  species: string;
  breed: string;
  sex: 'MALE' | 'FEMALE';
  
  // BeadChip information
  beadChipId: string;
  panelId: string;
  panelName: string;
  manufacturer: string;
  
  // Processing information
  processedDate: string;
  processedBy: string;
  processingLab: string;
  batchId: string;
  
  // Data quality metrics
  callRate: number;
  qualityScore: number;
  heterozygosity: number;
  inbreedingCoefficient: number;
  
  // File information
  originalFileName: string;
  fileSize: number;
  fileFormat: string;
  filePath: string;
  checksumMD5: string;
  
  // Processing status
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'ARCHIVED';
  processingErrors: string[];
  
  // Data integration
  isLinkedToAnimal: boolean;
  linkingConfidence: number;
  linkingMethod: 'AUTOMATIC' | 'MANUAL' | 'VALIDATED';
  
  // Analysis readiness
  isAnalysisReady: boolean;
  analysisFlags: string[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface BeadChipImport {
  id: string;
  importName: string;
  importType: 'BULK_UPLOAD' | 'SINGLE_FILE' | 'AUTOMATED_SCAN';
  
  // File information
  fileName: string;
  fileSize: number;
  fileFormat: string;
  uploadDate: string;
  uploadedBy: string;
  
  // Processing configuration
  panelId: string;
  species: string[];
  processingOptions: {
    autoLinkAnimals: boolean;
    qualityControlEnabled: boolean;
    duplicateDetection: boolean;
    referenceGenome: string;
    minCallRate: number;
    minQualityScore: number;
  };
  
  // Import status
  status: 'UPLOADED' | 'PARSING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  
  // Results
  totalSamples: number;
  processedSamples: number;
  successfulSamples: number;
  failedSamples: number;
  duplicateSamples: number;
  
  // Animal linking results
  autoLinkedAnimals: number;
  manualLinkingRequired: number;
  unlinkedSamples: number;
  
  // Quality control results
  qcPassed: number;
  qcFailed: number;
  qcWarnings: string[];
  
  // Error tracking
  errors: ImportError[];
  warnings: ImportWarning[];
  
  // Processing metadata
  startTime: string;
  endTime?: string;
  processingDuration?: number;
  
  // Results summary
  summary: ImportSummary;
}

export interface ImportError {
  id: string;
  type: 'PARSING_ERROR' | 'VALIDATION_ERROR' | 'PROCESSING_ERROR' | 'LINKING_ERROR';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  details: string;
  sampleId?: string;
  lineNumber?: number;
  timestamp: string;
}

export interface ImportWarning {
  id: string;
  type: 'QUALITY_WARNING' | 'LINKING_WARNING' | 'DATA_WARNING';
  message: string;
  sampleId?: string;
  affectedField?: string;
  suggestion?: string;
  timestamp: string;
}

export interface ImportSummary {
  totalProcessingTime: number;
  averageCallRate: number;
  averageQualityScore: number;
  speciesDistribution: { [species: string]: number };
  panelUsage: { [panelId: string]: number };
  qualityDistribution: {
    excellent: number;
    good: number;
    fair: number;
    poor: number;
  };
  linkingSuccess: {
    automatic: number;
    manual: number;
    failed: number;
  };
}

export interface SmartImportConfig {
  // Animal linking configuration
  animalLinking: {
    enabled: boolean;
    method: 'ID_MATCHING' | 'NAME_MATCHING' | 'FUZZY_MATCHING' | 'BARCODE_MATCHING';
    confidenceThreshold: number;
    allowManualReview: boolean;
  };
  
  // Quality control settings
  qualityControl: {
    enabled: boolean;
    minCallRate: number;
    minQualityScore: number;
    maxMissingRate: number;
    duplicateDetection: boolean;
    outlierDetection: boolean;
  };
  
  // Data processing options
  processing: {
    autoAnnotation: boolean;
    populationStructureAnalysis: boolean;
    kinshipMatrixGeneration: boolean;
    parentageVerification: boolean;
    breedingValueCalculation: boolean;
  };
  
  // Notification settings
  notifications: {
    emailNotifications: boolean;
    slackNotifications: boolean;
    processingUpdates: boolean;
    errorAlerts: boolean;
  };
}

export interface BeadChipDatabase {
  id: string;
  name: string;
  description: string;
  
  // Database metrics
  totalSamples: number;
  totalAnimals: number;
  totalPanels: number;
  totalSNPs: number;
  
  // Species distribution
  speciesBreakdown: {
    species: string;
    count: number;
    percentage: number;
  }[];
  
  // Panel usage statistics
  panelUsage: {
    panelId: string;
    panelName: string;
    sampleCount: number;
    averageQuality: number;
    lastUsed: string;
  }[];
  
  // Quality metrics
  overallQuality: {
    averageCallRate: number;
    averageQualityScore: number;
    dataCompleteness: number;
    validationScore: number;
  };
  
  // Recent activity
  recentImports: BeadChipImport[];
  recentSamples: BeadChipSample[];
  
  // Database status
  status: 'ACTIVE' | 'MAINTENANCE' | 'READONLY' | 'OFFLINE';
  lastUpdated: string;
  version: string;
  
  // Storage information
  storageStats: {
    totalSize: number;
    availableSpace: number;
    compressionRatio: number;
    indexSize: number;
  };
}

export interface AnimalGenomicLinkage {
  id: string;
  animalId: string;
  beadChipSampleId: string;
  linkingMethod: 'AUTOMATIC' | 'MANUAL' | 'VALIDATED';
  confidence: number;
  
  // Linkage validation
  validationStatus: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'REQUIRES_REVIEW';
  validatedBy?: string;
  validationDate?: string;
  validationNotes?: string;
  
  // Conflict resolution
  conflictFlags: string[];
  conflictResolution?: {
    method: 'AUTOMATIC' | 'MANUAL';
    resolvedBy: string;
    resolution: string;
    timestamp: string;
  };
  
  // Quality metrics
  linkingScore: number;
  consistencyScore: number;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

export interface BeadChipAnalysisJob {
  id: string;
  name: string;
  type: 'QUALITY_CONTROL' | 'POPULATION_STRUCTURE' | 'KINSHIP_MATRIX' | 'PARENTAGE_VERIFICATION' | 'BREEDING_VALUE';
  
  // Job configuration
  sampleIds: string[];
  panelIds: string[];
  species: string[];
  parameters: { [key: string]: any };
  
  // Processing status
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress: number;
  
  // Results
  results?: {
    outputFiles: string[];
    summary: { [key: string]: any };
    visualizations: string[];
  };
  
  // Performance metrics
  startTime: string;
  endTime?: string;
  processingTime?: number;
  resourceUsage?: {
    cpu: number;
    memory: number;
    storage: number;
  };
  
  // Error handling
  errors: string[];
  warnings: string[];
  
  // Metadata
  createdBy: string;
  createdAt: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export interface BeadChipExportOptions {
  format: 'VCF' | 'PLINK' | 'HAPMAP' | 'CSV' | 'EXCEL' | 'JSON';
  sampleIds?: string[];
  panelIds?: string[];
  species?: string[];
  qualityThreshold?: number;
  includeMetadata: boolean;
  compression: 'NONE' | 'GZIP' | 'ZIP';
  
  // Export filters
  filters: {
    callRateMin?: number;
    qualityScoreMin?: number;
    dateRange?: {
      start: string;
      end: string;
    };
  };
}

export interface BeadChipSearchFilters {
  species?: string[];
  panels?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  qualityRange?: {
    min: number;
    max: number;
  };
  callRateRange?: {
    min: number;
    max: number;
  };
  status?: string[];
  linkingStatus?: string[];
  processingLab?: string[];
  
  // Advanced filters
  hasGenomicData?: boolean;
  hasParentageData?: boolean;
  isReferenceAnimal?: boolean;
  breedingValueRange?: {
    min: number;
    max: number;
  };
}

export interface BeadChipValidationResult {
  sampleId: string;
  isValid: boolean;
  
  // Validation checks
  checks: {
    formatValidation: boolean;
    qualityValidation: boolean;
    consistencyValidation: boolean;
    completenessValidation: boolean;
    duplicateCheck: boolean;
  };
  
  // Quality metrics
  callRate: number;
  qualityScore: number;
  heterozygosity: number;
  missingRate: number;
  
  // Issues found
  issues: ValidationIssue[];
  warnings: ValidationWarning[];
  
  // Recommendations
  recommendations: string[];
  
  // Validation metadata
  validatedAt: string;
  validationVersion: string;
}

export interface ValidationIssue {
  type: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'FORMAT' | 'QUALITY' | 'CONSISTENCY' | 'COMPLETENESS' | 'DUPLICATE';
  message: string;
  details: string;
  suggestion?: string;
  affectedSNPs?: string[];
}

export interface ValidationWarning {
  category: 'QUALITY' | 'CONSISTENCY' | 'COMPLETENESS';
  message: string;
  details: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation?: string;
}

// Constants and defaults
export const DEFAULT_BEADCHIP_CONFIG: SmartImportConfig = {
  animalLinking: {
    enabled: true,
    method: 'ID_MATCHING',
    confidenceThreshold: 0.8,
    allowManualReview: true
  },
  qualityControl: {
    enabled: true,
    minCallRate: 0.9,
    minQualityScore: 7.0,
    maxMissingRate: 0.1,
    duplicateDetection: true,
    outlierDetection: true
  },
  processing: {
    autoAnnotation: true,
    populationStructureAnalysis: false,
    kinshipMatrixGeneration: false,
    parentageVerification: false,
    breedingValueCalculation: false
  },
  notifications: {
    emailNotifications: true,
    slackNotifications: false,
    processingUpdates: true,
    errorAlerts: true
  }
};

export const BEADCHIP_QUALITY_THRESHOLDS = {
  EXCELLENT: { callRate: 0.95, qualityScore: 8.5 },
  GOOD: { callRate: 0.9, qualityScore: 7.0 },
  FAIR: { callRate: 0.85, qualityScore: 6.0 },
  POOR: { callRate: 0.8, qualityScore: 5.0 }
};

export const SUPPORTED_BEADCHIP_FORMATS = [
  'VCF',
  'PLINK',
  'HAPMAP',
  'ILLUMINA',
  'AFFYMETRIX',
  'CUSTOM'
] as const;

export const BEADCHIP_MANUFACTURERS = [
  'ILLUMINA',
  'AFFYMETRIX',
  'THERMO_FISHER',
  'CUSTOM'
] as const; 