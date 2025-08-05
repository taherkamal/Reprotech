// Genomic Insights and Smart Alerts Types
// Step 3.11: Genomic Insights Engine

export type InsightType = 
  | 'GENETIC_RISK'
  | 'BREEDING_POTENTIAL'
  | 'HEALTH_ALERT'
  | 'QUALITY_WARNING'
  | 'PERFORMANCE_INDICATOR'
  | 'COMPATIBILITY_SCORE'
  | 'LINEAGE_ANALYSIS'
  | 'TRAIT_PREDICTION';

export type InsightSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type InsightStatus = 'ACTIVE' | 'RESOLVED' | 'DISMISSED' | 'UNDER_REVIEW';

export interface InsightRecord {
  id: string;
  animalId: string;
  animalName: string;
  insightType: InsightType;
  severity: InsightSeverity;
  status: InsightStatus;
  message: string;
  detailedDescription: string;
  confidenceScore: number; // 0-100
  sourceModule: string;
  suggestedAction: string;
  triggerRule: string;
  dataSource: string;
  generatedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  reviewerNotes?: string;
  isAIGenerated: boolean;
  metadata: {
    [key: string]: any;
  };
}

export interface GenomicRule {
  id: string;
  name: string;
  description: string;
  ruleType: 'SNP_ANALYSIS' | 'QUALITY_CHECK' | 'BREEDING_COMPATIBILITY' | 'HEALTH_SCREENING' | 'PERFORMANCE_PREDICTION';
  species: string[]; // ['ALL'] or specific species
  breeds: string[]; // ['ALL'] or specific breeds
  isActive: boolean;
  priority: number; // 1-10, higher = more important
  conditions: RuleCondition[];
  actions: RuleAction[];
  contextRequirements: string[];
  createdBy: string;
  createdAt: Date;
  lastModified: Date;
}

export interface RuleCondition {
  id: string;
  field: string; // e.g., 'snp_rs12345', 'call_rate', 'heterozygosity'
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in_range' | 'pattern_match';
  value: any;
  logicalOperator?: 'AND' | 'OR';
  weight: number; // 0-1, for weighted scoring
}

export interface RuleAction {
  type: 'GENERATE_INSIGHT' | 'SET_FLAG' | 'TRIGGER_ALERT' | 'CALCULATE_SCORE' | 'SUGGEST_ACTION';
  insightType: InsightType;
  severity: InsightSeverity;
  messageTemplate: string;
  suggestedActionTemplate: string;
  confidenceModifier: number; // -20 to +20, adjusts base confidence
}

export interface AnimalInsightSummary {
  animalId: string;
  animalName: string;
  totalInsights: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  infoCount: number;
  topInsights: InsightRecord[];
  overallRiskScore: number; // 0-100
  breedingRecommendation: 'HIGHLY_RECOMMENDED' | 'RECOMMENDED' | 'CONDITIONAL' | 'NOT_RECOMMENDED' | 'EXCLUDED';
  lastAnalysisDate: Date;
}

export interface GenomicAISummary {
  animalId: string;
  summaryText: string;
  keyHighlights: string[];
  riskFactors: string[];
  opportunities: string[];
  recommendedActions: string[];
  confidenceScore: number;
  generatedAt: Date;
  model: string;
  tokensUsed: number;
  isApproved: boolean;
  reviewedBy?: string;
}

export interface InsightAnalysisContext {
  animalData: {
    id: string;
    name: string;
    species: string;
    breed: string;
    sex: string;
    age: number;
    parentage: {
      sireId?: string;
      damId?: string;
    };
  };
  genomicData: {
    snpData: { [snpId: string]: string };
    callRate: number;
    heterozygosity: number;
    qualityMetrics: { [metric: string]: number };
  };
  historicalData: {
    previousInsights: InsightRecord[];
    performanceMetrics: { [metric: string]: number };
    healthRecords: any[];
  };
  contextualData: {
    populationStats: { [metric: string]: number };
    breedAverages: { [metric: string]: number };
    currentProgram: string;
  };
}

export interface InsightGenerationResult {
  insights: InsightRecord[];
  summary: AnimalInsightSummary;
  processingTime: number;
  rulesProcessed: number;
  rulesTriggered: number;
  confidence: number;
  nextAnalysisRecommended: Date;
}

export interface InsightFilter {
  animalIds?: string[];
  insightTypes?: InsightType[];
  severities?: InsightSeverity[];
  statuses?: InsightStatus[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  confidenceRange?: {
    min: number;
    max: number;
  };
  sourceModules?: string[];
  searchQuery?: string;
}

export interface InsightBatch {
  id: string;
  name: string;
  description: string;
  animalIds: string[];
  rules: string[];
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  progress: number;
  startedAt?: Date;
  completedAt?: Date;
  results?: InsightGenerationResult[];
  errorMessage?: string;
}

export interface InsightConfiguration {
  enableAIGeneration: boolean;
  aiModel: string;
  autoAnalysisEnabled: boolean;
  analysisFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ON_DEMAND';
  confidenceThreshold: number;
  severityFilters: InsightSeverity[];
  notificationSettings: {
    emailAlerts: boolean;
    criticalAlerts: boolean;
    batchReports: boolean;
  };
  ruleOverrides: { [ruleId: string]: boolean };
}

export interface InsightAuditLog {
  id: string;
  action: 'INSIGHT_GENERATED' | 'INSIGHT_REVIEWED' | 'INSIGHT_RESOLVED' | 'INSIGHT_DISMISSED' | 'RULE_TRIGGERED' | 'AI_SUMMARY_GENERATED';
  userId: string;
  userName: string;
  timestamp: Date;
  details: string;
  targetId: string; // insight ID, animal ID, or rule ID
  previousValue?: any;
  newValue?: any;
  metadata: {
    [key: string]: any;
  };
}

// Predefined insight types configuration
export const INSIGHT_TYPE_CONFIG = {
  GENETIC_RISK: {
    label: 'Genetic Risk',
    icon: '⚠️',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-200',
    description: 'Potential genetic health risks or carrier status'
  },
  BREEDING_POTENTIAL: {
    label: 'Breeding Potential',
    icon: '🧬',
    color: 'blue',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    borderColor: 'border-blue-200',
    description: 'Breeding value and genetic merit indicators'
  },
  HEALTH_ALERT: {
    label: 'Health Alert',
    icon: '🏥',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-200',
    description: 'Health-related genomic findings requiring attention'
  },
  QUALITY_WARNING: {
    label: 'Quality Warning',
    icon: '🔍',
    color: 'orange',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-800',
    borderColor: 'border-orange-200',
    description: 'Data quality issues affecting analysis reliability'
  },
  PERFORMANCE_INDICATOR: {
    label: 'Performance',
    icon: '📊',
    color: 'green',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    borderColor: 'border-green-200',
    description: 'Production and performance trait predictions'
  },
  COMPATIBILITY_SCORE: {
    label: 'Compatibility',
    icon: '💕',
    color: 'purple',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-800',
    borderColor: 'border-purple-200',
    description: 'Breeding compatibility and mate selection insights'
  },
  LINEAGE_ANALYSIS: {
    label: 'Lineage',
    icon: '🌳',
    color: 'brown',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200',
    description: 'Pedigree and ancestry analysis findings'
  },
  TRAIT_PREDICTION: {
    label: 'Trait Prediction',
    icon: '🎯',
    color: 'indigo',
    bgColor: 'bg-indigo-100',
    textColor: 'text-indigo-800',
    borderColor: 'border-indigo-200',
    description: 'Predicted trait expressions and characteristics'
  }
};

export const SEVERITY_CONFIG = {
  CRITICAL: {
    label: 'Critical',
    icon: '🚨',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-200',
    priority: 5
  },
  HIGH: {
    label: 'High',
    icon: '⚡',
    color: 'orange',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-800',
    borderColor: 'border-orange-200',
    priority: 4
  },
  MEDIUM: {
    label: 'Medium',
    icon: '⚠️',
    color: 'yellow',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    borderColor: 'border-yellow-200',
    priority: 3
  },
  LOW: {
    label: 'Low',
    icon: '📋',
    color: 'blue',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    borderColor: 'border-blue-200',
    priority: 2
  },
  INFO: {
    label: 'Info',
    icon: 'ℹ️',
    color: 'gray',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-800',
    borderColor: 'border-gray-200',
    priority: 1
  }
};

export const STATUS_CONFIG = {
  ACTIVE: {
    label: 'Active',
    color: 'blue',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800'
  },
  RESOLVED: {
    label: 'Resolved',
    color: 'green',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800'
  },
  DISMISSED: {
    label: 'Dismissed',
    color: 'gray',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-800'
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    color: 'yellow',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800'
  }
};

// Permission levels for insights
export const INSIGHT_PERMISSIONS = {
  genomics_manager: {
    canView: true,
    canReview: true,
    canResolve: true,
    canDismiss: true,
    canCreateRules: true,
    canManageAI: true
  },
  admin: {
    canView: true,
    canReview: true,
    canResolve: true,
    canDismiss: true,
    canCreateRules: true,
    canManageAI: true
  },
  veterinarian: {
    canView: true,
    canReview: true,
    canResolve: true,
    canDismiss: true,
    canCreateRules: false,
    canManageAI: false
  },
  researcher: {
    canView: true,
    canReview: false,
    canResolve: false,
    canDismiss: false,
    canCreateRules: false,
    canManageAI: false
  },
  technician: {
    canView: true,
    canReview: false,
    canResolve: false,
    canDismiss: false,
    canCreateRules: false,
    canManageAI: false
  }
};

export type InsightPermissionRole = keyof typeof INSIGHT_PERMISSIONS; 