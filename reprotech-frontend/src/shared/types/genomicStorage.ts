// Genomic Storage System Types - Persistent Data Storage with Incremental Processing

export interface GenomicDataRecord {
  id: string;
  animalId: string;
  animalName: string;
  species: string;
  
  // Data source information
  dataSource: 'BEADCHIP' | 'SEQUENCING' | 'IMPORTED' | 'COMPUTED';
  sourceId: string; // BeadChip ID, sequencing run ID, etc.
  
  // Processing metadata
  processedAt: string;
  processedBy: string;
  processingVersion: string;
  
  // Data quality metrics
  qualityScore: number;
  callRate: number;
  completeness: number;
  
  // Genomic data storage
  genomicData: {
    // SNP data reference
    snpDataPath: string;
    snpCount: number;
    
    // Processed analysis results
    breedingValues?: BreedingValue[];
    kinshipData?: KinshipData;
    parentageData?: ParentageData;
    qualityControlResults?: QualityControlResults;
    
    // Cached analysis results
    cachedAnalyses: CachedAnalysis[];
  };
  
  // Storage metadata
  storageMetadata: {
    dataSize: number;
    compressionType: 'GZIP' | 'LZ4' | 'NONE';
    checksumMD5: string;
    storageLocation: string;
    backupLocations: string[];
  };
  
  // Processing status
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'ARCHIVED';
  
  // Version control
  version: number;
  previousVersions: string[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  lastAccessedAt: string;
  accessCount: number;
}

export interface BreedingValue {
  traitName: string;
  value: number;
  reliability: number;
  percentileRank: number;
  calculatedAt: string;
  method: 'GBLUP' | 'SSBLUP' | 'BAYSIAN' | 'TRADITIONAL';
}

export interface KinshipData {
  relationshipMatrix: { [animalId: string]: number };
  inbreedingCoefficient: number;
  averageRelationship: number;
  closeRelatives: {
    animalId: string;
    relationship: number;
    relationshipType: 'PARENT' | 'OFFSPRING' | 'SIBLING' | 'HALF_SIBLING' | 'COUSIN' | 'UNRELATED';
  }[];
  calculatedAt: string;
}

export interface ParentageData {
  candidateParents: {
    animalId: string;
    parentType: 'SIRE' | 'DAM';
    probability: number;
    confidence: 'HIGH' | 'MEDIUM' | 'LOW';
    conflictingMarkers: number;
  }[];
  assignedParents: {
    sireId?: string;
    damId?: string;
    sireConfidence?: number;
    damConfidence?: number;
  };
  verificationStatus: 'VERIFIED' | 'PENDING' | 'FAILED';
  calculatedAt: string;
}

export interface QualityControlResults {
  overallQuality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  metrics: {
    callRate: number;
    heterozygosity: number;
    inbreedingCoefficient: number;
    missingDataRate: number;
    duplicateRate: number;
  };
  flags: QualityFlag[];
  recommendations: string[];
  calculatedAt: string;
}

export interface QualityFlag {
  type: 'ERROR' | 'WARNING' | 'INFO';
  category: 'SAMPLE_QUALITY' | 'DATA_INTEGRITY' | 'PROCESSING' | 'ANNOTATION';
  message: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  affectedSNPs?: string[];
  recommendation?: string;
}

export interface CachedAnalysis {
  analysisType: 'GWAS' | 'PCA' | 'POPULATION_STRUCTURE' | 'DIVERSITY' | 'TRAIT_PREDICTION';
  analysisId: string;
  parameters: { [key: string]: any };
  results: any;
  calculatedAt: string;
  expiresAt: string;
  accessCount: number;
  resultSize: number;
}

export interface GenomicStorageIndex {
  id: string;
  
  // Index metadata
  indexType: 'ANIMAL' | 'SPECIES' | 'PANEL' | 'TRAIT' | 'QUALITY';
  indexVersion: string;
  
  // Index data
  entries: GenomicIndexEntry[];
  
  // Index statistics
  statistics: {
    totalEntries: number;
    totalDataSize: number;
    averageQuality: number;
    speciesDistribution: { [species: string]: number };
    lastUpdated: string;
  };
  
  // Performance metrics
  performanceMetrics: {
    averageQueryTime: number;
    cacheHitRate: number;
    indexSize: number;
    compressionRatio: number;
  };
}

export interface GenomicIndexEntry {
  animalId: string;
  species: string;
  dataRecordId: string;
  qualityScore: number;
  lastUpdated: string;
  availableAnalyses: string[];
  tags: string[];
}

export interface GenomicStorageConfig {
  // Storage settings
  storage: {
    basePath: string;
    maxFileSize: number;
    compressionEnabled: boolean;
    compressionType: 'GZIP' | 'LZ4';
    backupEnabled: boolean;
    backupRetentionDays: number;
  };
  
  // Caching settings
  caching: {
    enabled: boolean;
    maxCacheSize: number;
    defaultTTL: number;
    analysisResultTTL: number;
    priorityLevels: {
      [level: string]: number;
    };
  };
  
  // Performance settings
  performance: {
    maxConcurrentProcessing: number;
    batchSize: number;
    indexingInterval: number;
    cleanupInterval: number;
  };
  
  // Security settings
  security: {
    encryptionEnabled: boolean;
    accessLogging: boolean;
    auditTrail: boolean;
    userPermissions: boolean;
  };
}

export interface GenomicStorageStats {
  // Overall statistics
  totalRecords: number;
  totalDataSize: number;
  totalAnimals: number;
  
  // Quality distribution
  qualityDistribution: {
    excellent: number;
    good: number;
    fair: number;
    poor: number;
  };
  
  // Species distribution
  speciesDistribution: { [species: string]: number };
  
  // Storage utilization
  storageUtilization: {
    used: number;
    available: number;
    total: number;
    utilizationPercentage: number;
  };
  
  // Performance metrics
  performanceMetrics: {
    averageProcessingTime: number;
    cacheHitRate: number;
    queryResponseTime: number;
    indexingEfficiency: number;
  };
  
  // Recent activity
  recentActivity: {
    newRecords: number;
    updatedRecords: number;
    queriesProcessed: number;
    analysesCompleted: number;
    period: string;
  };
}

export interface IncrementalProcessingJob {
  id: string;
  name: string;
  type: 'NEW_ANIMAL' | 'UPDATE_EXISTING' | 'REPROCESS_BATCH' | 'INDEX_REBUILD';
  
  // Job configuration
  animalIds: string[];
  processingSteps: ProcessingStep[];
  dependencies: string[];
  
  // Processing status
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress: number;
  currentStep: string;
  
  // Results tracking
  results: {
    processedAnimals: number;
    failedAnimals: number;
    newAnalyses: number;
    updatedAnalyses: number;
    errors: ProcessingError[];
  };
  
  // Performance tracking
  startTime: string;
  endTime?: string;
  processingTime?: number;
  resourceUsage: {
    cpu: number;
    memory: number;
    storage: number;
  };
  
  // Metadata
  createdBy: string;
  createdAt: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export interface ProcessingStep {
  id: string;
  name: string;
  description: string;
  type: 'DATA_VALIDATION' | 'QUALITY_CONTROL' | 'ANALYSIS' | 'STORAGE' | 'INDEXING';
  
  // Step configuration
  parameters: { [key: string]: any };
  dependencies: string[];
  
  // Execution settings
  timeout: number;
  retryCount: number;
  priority: number;
  
  // Status tracking
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';
  startTime?: string;
  endTime?: string;
  duration?: number;
  
  // Results
  results?: any;
  errors?: ProcessingError[];
  warnings?: string[];
}

export interface ProcessingError {
  id: string;
  type: 'VALIDATION_ERROR' | 'PROCESSING_ERROR' | 'STORAGE_ERROR' | 'ANALYSIS_ERROR';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  details: string;
  animalId?: string;
  step?: string;
  timestamp: string;
  
  // Resolution information
  resolved: boolean;
  resolution?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface GenomicStorageQuery {
  // Query parameters
  animalIds?: string[];
  species?: string[];
  qualityRange?: { min: number; max: number };
  dateRange?: { start: string; end: string };
  
  // Data requirements
  includeGenomicData?: boolean;
  includeAnalysisResults?: boolean;
  includeCachedAnalyses?: boolean;
  
  // Analysis filters
  requiredAnalyses?: string[];
  excludeAnalyses?: string[];
  
  // Quality filters
  minQuality?: number;
  minCallRate?: number;
  maxMissingRate?: number;
  
  // Performance settings
  maxResults?: number;
  orderBy?: 'QUALITY' | 'DATE' | 'SPECIES' | 'ANIMAL_ID';
  orderDirection?: 'ASC' | 'DESC';
  
  // Caching preferences
  useCache?: boolean;
  cacheResults?: boolean;
  cacheTTL?: number;
}

export interface GenomicStorageResult {
  // Query metadata
  queryId: string;
  executionTime: number;
  cacheHit: boolean;
  totalResults: number;
  
  // Results
  records: GenomicDataRecord[];
  
  // Performance metrics
  performanceMetrics: {
    queryTime: number;
    dataRetrievalTime: number;
    indexSeekTime: number;
    compressionTime: number;
  };
  
  // Metadata
  executedAt: string;
  expiresAt?: string;
}

export interface GenomicBackupConfig {
  // Backup settings
  enabled: boolean;
  schedule: string; // Cron expression
  retentionDays: number;
  compressionEnabled: boolean;
  
  // Backup targets
  targets: {
    local: boolean;
    remote: boolean;
    cloud: boolean;
  };
  
  // Backup locations
  locations: {
    local?: string;
    remote?: string;
    cloud?: {
      provider: 'AWS' | 'GCP' | 'AZURE';
      bucket: string;
      region: string;
    };
  };
  
  // Backup validation
  validation: {
    checksumValidation: boolean;
    integrityCheck: boolean;
    restoreTest: boolean;
  };
}

export interface GenomicBackupRecord {
  id: string;
  backupType: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
  
  // Backup metadata
  startTime: string;
  endTime: string;
  duration: number;
  
  // Backup content
  recordCount: number;
  dataSize: number;
  compressedSize: number;
  compressionRatio: number;
  
  // Backup locations
  locations: string[];
  checksums: { [location: string]: string };
  
  // Validation results
  validationStatus: 'PASSED' | 'FAILED' | 'PARTIAL';
  validationErrors?: string[];
  
  // Metadata
  createdBy: string;
  status: 'COMPLETED' | 'FAILED' | 'PARTIAL';
}

// Constants and defaults
export const DEFAULT_GENOMIC_STORAGE_CONFIG: GenomicStorageConfig = {
  storage: {
    basePath: '/data/genomic-storage',
    maxFileSize: 1024 * 1024 * 1024, // 1GB
    compressionEnabled: true,
    compressionType: 'GZIP',
    backupEnabled: true,
    backupRetentionDays: 30
  },
  caching: {
    enabled: true,
    maxCacheSize: 10 * 1024 * 1024 * 1024, // 10GB
    defaultTTL: 24 * 60 * 60 * 1000, // 24 hours
    analysisResultTTL: 7 * 24 * 60 * 60 * 1000, // 7 days
    priorityLevels: {
      'CRITICAL': 7 * 24 * 60 * 60 * 1000,
      'HIGH': 3 * 24 * 60 * 60 * 1000,
      'MEDIUM': 24 * 60 * 60 * 1000,
      'LOW': 6 * 60 * 60 * 1000
    }
  },
  performance: {
    maxConcurrentProcessing: 4,
    batchSize: 100,
    indexingInterval: 60 * 60 * 1000, // 1 hour
    cleanupInterval: 24 * 60 * 60 * 1000 // 24 hours
  },
  security: {
    encryptionEnabled: true,
    accessLogging: true,
    auditTrail: true,
    userPermissions: true
  }
};

export const GENOMIC_STORAGE_QUALITY_THRESHOLDS = {
  EXCELLENT: { qualityScore: 8.5, callRate: 0.95, completeness: 0.98 },
  GOOD: { qualityScore: 7.0, callRate: 0.90, completeness: 0.95 },
  FAIR: { qualityScore: 6.0, callRate: 0.85, completeness: 0.90 },
  POOR: { qualityScore: 5.0, callRate: 0.80, completeness: 0.85 }
};

export const PROCESSING_STEP_TYPES = [
  'DATA_VALIDATION',
  'QUALITY_CONTROL',
  'ANALYSIS',
  'STORAGE',
  'INDEXING'
] as const;

export const INCREMENTAL_PROCESSING_PRIORITIES = {
  URGENT: 1,
  HIGH: 2,
  MEDIUM: 3,
  LOW: 4
} as const; 