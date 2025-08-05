// QC Thresholds Data & Configuration
// Step 3.10: Genomic Data QC Dashboard

import { QCThresholds } from '../types/genomicQC';

// Default QC Thresholds
export const DEFAULT_QC_THRESHOLDS: QCThresholds = {
  callRateMin: 98, // 98% minimum call rate
  missingRateMax: 2, // 2% maximum missing rate
  heterozygosityMin: 25, // 25% minimum heterozygosity
  heterozygosityMax: 55, // 55% maximum heterozygosity
  allowMultiAllelic: false, // Do not allow multi-allelic loci
  allowDuplicates: false, // Do not allow duplicate SNPs
  minMAF: 0.01, // 1% minimum minor allele frequency
  maxProblematicLoci: 0 // No problematic loci allowed
};

// Species-specific QC Thresholds
export const SPECIES_QC_THRESHOLDS: Record<string, QCThresholds> = {
  BOVINE: {
    callRateMin: 98,
    missingRateMax: 2,
    heterozygosityMin: 30,
    heterozygosityMax: 50,
    allowMultiAllelic: false,
    allowDuplicates: false,
    minMAF: 0.01,
    maxProblematicLoci: 0
  },
  EQUINE: {
    callRateMin: 95,
    missingRateMax: 5,
    heterozygosityMin: 25,
    heterozygosityMax: 55,
    allowMultiAllelic: false,
    allowDuplicates: false,
    minMAF: 0.005,
    maxProblematicLoci: 5
  },
  OVINE: {
    callRateMin: 96,
    missingRateMax: 4,
    heterozygosityMin: 28,
    heterozygosityMax: 52,
    allowMultiAllelic: false,
    allowDuplicates: false,
    minMAF: 0.01,
    maxProblematicLoci: 2
  },
  CAPRINE: {
    callRateMin: 95,
    missingRateMax: 5,
    heterozygosityMin: 26,
    heterozygosityMax: 54,
    allowMultiAllelic: false,
    allowDuplicates: false,
    minMAF: 0.01,
    maxProblematicLoci: 3
  },
  CAMEL: {
    callRateMin: 92,
    missingRateMax: 8,
    heterozygosityMin: 20,
    heterozygosityMax: 60,
    allowMultiAllelic: true,
    allowDuplicates: false,
    minMAF: 0.005,
    maxProblematicLoci: 10
  }
};

// Threshold Validation Rules
export const THRESHOLD_VALIDATION = {
  callRateMin: {
    min: 80,
    max: 100,
    step: 0.1,
    default: 98,
    unit: '%',
    description: 'Minimum percentage of successfully called SNPs per animal'
  },
  missingRateMax: {
    min: 0,
    max: 20,
    step: 0.1,
    default: 2,
    unit: '%',
    description: 'Maximum percentage of missing SNPs per animal'
  },
  heterozygosityMin: {
    min: 0,
    max: 50,
    step: 0.5,
    default: 25,
    unit: '%',
    description: 'Minimum expected heterozygosity rate'
  },
  heterozygosityMax: {
    min: 20,
    max: 80,
    step: 0.5,
    default: 55,
    unit: '%',
    description: 'Maximum expected heterozygosity rate'
  },
  minMAF: {
    min: 0.001,
    max: 0.1,
    step: 0.001,
    default: 0.01,
    unit: 'frequency',
    description: 'Minimum minor allele frequency to retain SNP'
  },
  maxProblematicLoci: {
    min: 0,
    max: 100,
    step: 1,
    default: 0,
    unit: 'count',
    description: 'Maximum number of problematic loci allowed'
  }
};

// QC Warning Messages
export const QC_WARNINGS = {
  CALL_RATE_LOW: 'Call rate below threshold - potential genotyping issues',
  MISSING_RATE_HIGH: 'High missing rate - poor sample quality or technical issues',
  HETEROZYGOSITY_LOW: 'Low heterozygosity - potential inbreeding or population structure',
  HETEROZYGOSITY_HIGH: 'High heterozygosity - potential contamination or technical artifacts',
  MULTI_ALLELIC_DETECTED: 'Multi-allelic loci detected - may affect analysis accuracy',
  DUPLICATES_FOUND: 'Duplicate SNPs found - redundant markers detected',
  LOW_MAF_EXCESS: 'Excessive low MAF loci - may indicate population-specific variants',
  PROBLEMATIC_LOCI: 'Problematic loci detected - manual review recommended'
};

// QC Recommendations
export const QC_RECOMMENDATIONS = {
  EXCLUDE_ANIMAL: 'Exclude animal from downstream analysis',
  REVIEW_REQUIRED: 'Manual review required before proceeding',
  FILTER_SNPS: 'Filter low-quality SNPs before analysis',
  CHECK_CONTAMINATION: 'Check for sample contamination or mix-up',
  POPULATION_STRUCTURE: 'Consider population structure in analysis',
  TECHNICAL_REPEAT: 'Consider technical repeat of genotyping',
  QUALITY_IMPROVEMENT: 'Implement quality improvement measures'
};

// QC Severity Levels
export const QC_SEVERITY = {
  LOW: {
    label: 'Low',
    color: 'yellow',
    icon: '⚠️',
    action: 'Review recommended'
  },
  MEDIUM: {
    label: 'Medium',
    color: 'orange',
    icon: '🔶',
    action: 'Manual review required'
  },
  HIGH: {
    label: 'High',
    color: 'red',
    icon: '🔴',
    action: 'Exclude from analysis'
  },
  CRITICAL: {
    label: 'Critical',
    color: 'red',
    icon: '❌',
    action: 'Immediate attention required'
  }
};

// QC Report Templates
export const QC_REPORT_TEMPLATES = {
  SUMMARY: {
    name: 'QC Summary Report',
    sections: ['overview', 'statistics', 'failed_animals', 'recommendations'],
    format: 'PDF'
  },
  DETAILED: {
    name: 'Detailed QC Report',
    sections: ['overview', 'statistics', 'all_animals', 'thresholds', 'flags', 'audit_log'],
    format: 'PDF'
  },
  EXPORT_FAILED: {
    name: 'Failed Animals Export',
    sections: ['failed_animals', 'metrics', 'flags'],
    format: 'CSV'
  },
  EXPORT_ALL: {
    name: 'All Animals Export',
    sections: ['all_animals', 'metrics', 'flags'],
    format: 'EXCEL'
  }
};

// QC Processing Status Messages
export const QC_STATUS_MESSAGES = {
  PENDING: 'QC analysis queued for processing',
  RUNNING: 'QC analysis in progress...',
  COMPLETED: 'QC analysis completed successfully',
  FAILED: 'QC analysis failed - check logs for details'
};

// QC Metric Descriptions
export const QC_METRIC_DESCRIPTIONS = {
  totalSNPs: 'Total number of SNPs in the dataset',
  callRate: 'Percentage of successfully called genotypes',
  missingSNPs: 'Number of missing genotype calls',
  missingRate: 'Percentage of missing genotype calls',
  heterozygosity: 'Observed heterozygosity rate',
  duplicateSNPs: 'Number of duplicate SNP markers',
  multiAllelicLoci: 'Number of multi-allelic loci',
  problematicLoci: 'Number of problematic loci requiring review',
  lowMAFLoci: 'Number of loci with low minor allele frequency',
  qcStatus: 'Overall quality control status',
  processingTime: 'Time taken for QC analysis'
};

// Default QC Dashboard Configuration
export const DEFAULT_QC_CONFIG = {
  autoRefreshInterval: 30000, // 30 seconds
  maxHistoryEntries: 1000,
  exportTimeout: 300000, // 5 minutes
  analysisTimeout: 600000, // 10 minutes
  batchSize: 100, // Process 100 animals at a time
  enableRealTimeUpdates: true,
  showAdvancedMetrics: false,
  defaultView: 'table', // 'table' or 'cards'
  itemsPerPage: 50
};

// QC Color Schemes
export const QC_COLOR_SCHEMES = {
  status: {
    PASS: '#10b981', // green-500
    WARN: '#f59e0b', // amber-500
    FAIL: '#ef4444'  // red-500
  },
  metrics: {
    excellent: '#10b981', // green-500
    good: '#84cc16',      // lime-500
    fair: '#f59e0b',      // amber-500
    poor: '#f97316',      // orange-500
    critical: '#ef4444'   // red-500
  },
  gradients: {
    callRate: ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981'],
    heterozygosity: ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#f59e0b', '#f97316', '#ef4444']
  }
}; 