// Genomic Quality Control Types
// Step 3.10: Genomic Data QC Dashboard

export interface GenomicQCMetrics {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  datasetId: string;
  datasetName: string;
  totalSNPs: number;
  callRate: number; // Percentage 0-100
  missingSNPs: number;
  missingRate: number; // Percentage 0-100
  heterozygosity: number; // Percentage 0-100
  duplicateSNPs: number;
  multiAllelicLoci: number;
  problematicLoci: number;
  lowMAFLoci: number; // Minor Allele Frequency < 0.01
  qcStatus: 'PASS' | 'WARN' | 'FAIL';
  qcReasons: string[];
  lastQCRun: Date;
  processingTime: number; // milliseconds
}

export interface QCThresholds {
  callRateMin: number; // Default: 98%
  missingRateMax: number; // Default: 2%
  heterozygosityMin: number; // Default: 25%
  heterozygosityMax: number; // Default: 55%
  allowMultiAllelic: boolean; // Default: false
  allowDuplicates: boolean; // Default: false
  minMAF: number; // Default: 0.01
  maxProblematicLoci: number; // Default: 0
}

export interface QCFlag {
  id: string;
  animalId: string;
  flagType: 'EXCLUDE_FROM_ANALYSIS' | 'NEEDS_REVIEW' | 'MANUAL_OVERRIDE';
  reason: string;
  flaggedBy: string;
  flaggedDate: Date;
  resolved: boolean;
  resolvedBy?: string;
  resolvedDate?: Date;
  notes?: string;
}

export interface QCAnalysisResult {
  animalId: string;
  passed: boolean;
  failedCategories: string[];
  score: number; // 0-100
  recommendations: string[];
  autoFlags: QCFlag[];
}

export interface QCDataset {
  id: string;
  name: string;
  species: string;
  totalAnimals: number;
  processedAnimals: number;
  passedAnimals: number;
  failedAnimals: number;
  warnedAnimals: number;
  lastQCRun: Date;
  qcVersion: string;
  thresholds: QCThresholds;
  processingStatus: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
}

export interface QCSummaryStats {
  totalAnimals: number;
  passedAnimals: number;
  failedAnimals: number;
  warnedAnimals: number;
  passRate: number;
  avgCallRate: number;
  avgHeterozygosity: number;
  totalMultiAllelicSNPs: number;
  totalProblematicLoci: number;
  avgProcessingTime: number;
}

export interface QCHistogramData {
  callRate: { bins: number[]; counts: number[] };
  heterozygosity: { bins: number[]; counts: number[] };
  missingRate: { bins: number[]; counts: number[] };
}

export interface QCExportOptions {
  format: 'CSV' | 'EXCEL' | 'JSON' | 'PDF';
  includePassedAnimals: boolean;
  includeFailedAnimals: boolean;
  includeWarnedAnimals: boolean;
  includeMetrics: boolean;
  includeFlags: boolean;
  includeRecommendations: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface QCAuditLog {
  id: string;
  action: 'THRESHOLD_CHANGE' | 'QC_RUN' | 'FLAG_ADDED' | 'FLAG_RESOLVED' | 'EXPORT';
  userId: string;
  userName: string;
  timestamp: Date;
  details: string;
  previousValue?: any;
  newValue?: any;
  affectedAnimals?: string[];
}

export interface QCContext {
  datasets: QCDataset[];
  currentDataset: QCDataset | null;
  metrics: GenomicQCMetrics[];
  flags: QCFlag[];
  thresholds: QCThresholds;
  summaryStats: QCSummaryStats;
  histogramData: QCHistogramData;
  auditLog: QCAuditLog[];
  isRunning: boolean;
  lastUpdate: Date;
}

// QC Status Configuration
export const QC_STATUS_CONFIG = {
  PASS: {
    color: 'green',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    icon: '✅',
    label: 'PASS'
  },
  WARN: {
    color: 'yellow',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    icon: '⚠️',
    label: 'WARN'
  },
  FAIL: {
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    icon: '❌',
    label: 'FAIL'
  }
};

// QC Categories for Analysis
export const QC_CATEGORIES = {
  CALL_RATE: 'Call Rate',
  MISSING_RATE: 'Missing Rate',
  HETEROZYGOSITY: 'Heterozygosity',
  MULTI_ALLELIC: 'Multi-allelic Loci',
  DUPLICATES: 'Duplicate SNPs',
  LOW_MAF: 'Low MAF Loci',
  PROBLEMATIC_LOCI: 'Problematic Loci'
};

// User Roles for QC Access Control
export const QC_PERMISSIONS = {
  genomics_manager: {
    canRunQC: true,
    canChangeThresholds: true,
    canExport: true,
    canFlag: true,
    canView: true
  },
  admin: {
    canRunQC: true,
    canChangeThresholds: true,
    canExport: true,
    canFlag: true,
    canView: true
  },
  researcher: {
    canRunQC: false,
    canChangeThresholds: false,
    canExport: true,
    canFlag: false,
    canView: true
  },
  technician: {
    canRunQC: false,
    canChangeThresholds: false,
    canExport: false,
    canFlag: false,
    canView: true
  }
};

export type QCPermissionRole = keyof typeof QC_PERMISSIONS; 