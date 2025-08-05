// Animal trait prediction types and interfaces

export interface TraitSNP {
  snpId: string;
  snpName: string;
  chromosome: string;
  position: number;
  referenceAllele: string;
  alternateAllele: string;
  traitEffect: string;
  genotypeTraitMap: GenotypeTraitMapping[];
  effectSize: number;
  pValue?: number;
  literature?: string[];
}

export interface GenotypeTraitMapping {
  genotype: string; // e.g., "AA", "AG", "GG"
  traitValue: string | number;
  traitCategory: string; // e.g., "High", "Medium", "Low"
  description: string;
  dominance: 'dominant' | 'recessive' | 'codominant' | 'additive';
}

export interface TraitPanel {
  id: string;
  name: string;
  description: string;
  category: TraitCategory;
  species: string[];
  version: string;
  snps: TraitSNP[];
  totalSNPs: number;
  createdDate: string;
  updatedDate: string;
  validationStatus: 'validated' | 'experimental' | 'research';
  accuracy: number; // percentage
  references: string[];
  costPerPrediction?: number;
}

export type TraitCategory = 
  | 'production' 
  | 'reproduction' 
  | 'health' 
  | 'appearance' 
  | 'behavior' 
  | 'disease_resistance'
  | 'nutritional'
  | 'meat_quality';

export interface TraitPrediction {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  panelId: string;
  panelName: string;
  traitName: string;
  predictedValue: string | number;
  traitCategory: string;
  confidenceScore: number; // 0-100
  predictionDate: string;
  genotypesUsed: AnimalGenotype[];
  modelVersion?: string;
  predictionMethod: 'rule_based' | 'ml_model' | 'hybrid';
  validationScore?: number;
  notes?: string;
  reviewedBy?: string;
  reviewDate?: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'superseded';
}

export interface AnimalGenotype {
  snpId: string;
  snpName: string;
  genotype: string;
  callRate: number;
  qualityScore: number;
  platform: string;
}

export interface PredictionResult {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  sex: 'Male' | 'Female';
  predictions: TraitPrediction[];
  overallScore: number;
  matchedSNPs: number;
  totalPanelSNPs: number;
  coverage: number; // percentage
  lastPredictionDate: string;
  predictionHistory: TraitPrediction[];
}

export interface TraitHistory {
  animalId: string;
  predictions: TraitPrediction[];
  summary: {
    totalPredictions: number;
    panels: string[];
    traits: string[];
    averageConfidence: number;
    lastUpdated: string;
  };
}

export interface PredictionFilter {
  panelId?: string;
  traitCategory?: TraitCategory;
  species?: string;
  confidenceMin?: number;
  confidenceMax?: number;
  animalIds?: string[];
  predictionDateFrom?: string;
  predictionDateTo?: string;
  status?: TraitPrediction['status'];
}

export interface PredictionExport {
  format: 'csv' | 'excel' | 'pdf' | 'json';
  filters: PredictionFilter;
  includeGenotypes: boolean;
  includeHistory: boolean;
  groupBy: 'animal' | 'trait' | 'panel';
  timestamp: string;
  exportedBy: string;
}

export interface MLModelConfig {
  modelId: string;
  modelName: string;
  version: string;
  traitTypes: string[];
  requiredSNPs: string[];
  accuracy: number;
  trainingData: {
    animalCount: number;
    traitCount: number;
    validationDate: string;
  };
  inputFeatures: ModelInputFeature[];
  outputFormat: ModelOutputFormat;
  lastUpdated: string;
  status: 'active' | 'deprecated' | 'training' | 'validation';
}

export interface ModelInputFeature {
  name: string;
  type: 'snp' | 'phenotype' | 'environment' | 'pedigree';
  required: boolean;
  weight: number;
  description: string;
}

export interface ModelOutputFormat {
  traitName: string;
  valueType: 'categorical' | 'continuous' | 'probability';
  categories?: string[];
  range?: { min: number; max: number };
  units?: string;
  confidenceType: 'percentage' | 'standard_error' | 'interval';
}

export interface TraitValidation {
  predictionId: string;
  actualValue?: string | number;
  validatedBy: string;
  validationDate: string;
  accuracy: number;
  notes?: string;
  method: 'phenotype_comparison' | 'progeny_test' | 'molecular_validation';
}

export interface PredictionAnalytics {
  panelId: string;
  panelName: string;
  totalPredictions: number;
  accuracy: number;
  confidence: {
    average: number;
    distribution: {
      high: number; // >80%
      medium: number; // 50-80%
      low: number; // <50%
    };
  };
  traitDistribution: {
    [traitName: string]: {
      count: number;
      categories: {
        [category: string]: number;
      };
    };
  };
  speciesBreakdown: {
    [species: string]: number;
  };
  monthlyTrends: {
    month: string;
    predictions: number;
    averageConfidence: number;
  }[];
}

export interface TraitCorrelation {
  trait1: string;
  trait2: string;
  correlation: number;
  significance: number;
  animalCount: number;
  method: 'pearson' | 'spearman' | 'kendall';
}

export interface AnimalTraitProfile {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  currentTraits: {
    production: TraitPrediction[];
    reproduction: TraitPrediction[];
    health: TraitPrediction[];
    appearance: TraitPrediction[];
    behavior: TraitPrediction[];
    disease_resistance: TraitPrediction[];
  };
  traitSummary: {
    totalTraits: number;
    averageConfidence: number;
    lastUpdated: string;
    panelsUsed: string[];
  };
  riskFactors: {
    trait: string;
    risk: 'low' | 'medium' | 'high' | 'critical';
    probability: number;
    recommendation: string;
  }[];
  breedingRecommendations: {
    idealTraits: string[];
    avoidTraits: string[];
    notes: string;
  };
}

export interface TraitPredictionSettings {
  defaultConfidenceThreshold: number;
  autoUpdatePredictions: boolean;
  enableMLModels: boolean;
  notificationSettings: {
    lowConfidence: boolean;
    newPredictions: boolean;
    modelUpdates: boolean;
  };
  exportSettings: {
    defaultFormat: PredictionExport['format'];
    includeGenotypes: boolean;
    includeHistory: boolean;
  };
  validationSettings: {
    requireReview: boolean;
    autoValidation: boolean;
    reviewerRoles: string[];
  };
}

// Utility types for API responses
export interface TraitPredictionResponse {
  success: boolean;
  data: PredictionResult[];
  analytics: PredictionAnalytics;
  timestamp: string;
  requestId: string;
}

export interface TraitPanelResponse {
  success: boolean;
  panels: TraitPanel[];
  total: number;
  page: number;
  limit: number;
}

export interface TraitHistoryResponse {
  success: boolean;
  history: TraitHistory[];
  summary: {
    totalAnimals: number;
    totalPredictions: number;
    panelsUsed: number;
    dateRange: {
      from: string;
      to: string;
    };
  };
}

// Constants
export const TRAIT_CATEGORIES: { [key in TraitCategory]: string } = {
  production: 'Production Traits',
  reproduction: 'Reproductive Traits',
  health: 'Health Traits',
  appearance: 'Physical Appearance',
  behavior: 'Behavioral Traits',
  disease_resistance: 'Disease Resistance',
  nutritional: 'Nutritional Traits',
  meat_quality: 'Meat Quality'
};

export const CONFIDENCE_LEVELS = {
  HIGH: { min: 80, max: 100, label: 'High Confidence', color: 'green' },
  MEDIUM: { min: 50, max: 79, label: 'Medium Confidence', color: 'yellow' },
  LOW: { min: 0, max: 49, label: 'Low Confidence', color: 'red' }
};

export const TRAIT_ICONS: { [key in TraitCategory]: string } = {
  production: '📈',
  reproduction: '🤱',
  health: '❤️',
  appearance: '🎨',
  behavior: '🧠',
  disease_resistance: '🛡️',
  nutritional: '🌾',
  meat_quality: '🥩'
}; 