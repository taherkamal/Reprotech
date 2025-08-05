// Genomic Trait Explorer Types
// Step 3.29: Genomic Trait Explorer

export interface TraitExplorerAnalysis {
  id: string;
  name: string;
  description: string;
  selectedTraits: string[];
  analysisDate: Date;
  createdBy: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  results?: TraitExplorerResults;
  configuration: TraitExplorerConfiguration;
}

export interface TraitExplorerConfiguration {
  includeGWASData: boolean;
  includePhenotypeData: boolean;
  enableCrossTraitAnalysis: boolean;
  significanceThreshold: number;
  mafThreshold: number;
  maxSNPsPerTrait: number;
  populationFilter: string[];
  speciesFilter: string[];
  includeEffectSizes: boolean;
  enableLDAnalysis: boolean;
}

export interface TraitExplorerResults {
  traits: TraitInfo[];
  snpAssociations: SNPAssociation[];
  crossTraitCorrelations: CrossTraitCorrelation[];
  effectVisualizations: EffectVisualization[];
  aiInsights: AITraitInsights;
  researchRecommendations: ResearchRecommendation[];
  exportSummary: ExportSummary;
}

export interface TraitInfo {
  traitId: string;
  traitName: string;
  category: string;
  description: string;
  unit: string;
  dataType: 'continuous' | 'categorical' | 'binary';
  sampleSize: number;
  heritability?: number;
  heritabilityStandardError?: number;
  gwasStatus: 'available' | 'pending' | 'none';
  associatedSNPs: number;
  topSNP?: string;
  topSNPPValue?: number;
  phenotypeSource: 'database' | 'gwas' | 'manual';
  lastUpdated: Date;
  qualityScore: number;
  missingDataRate: number;
  outlierRate: number;
  distributionInfo: {
    mean?: number;
    median?: number;
    standardDeviation?: number;
    min?: number;
    max?: number;
    skewness?: number;
    kurtosis?: number;
  };
}

export interface SNPAssociation {
  snpId: string;
  traitId: string;
  traitName: string;
  chromosome: string;
  position: number;
  alleles: [string, string]; // [reference, alternative]
  effectAllele: string;
  otherAllele: string;
  effectSize: number;
  standardError: number;
  pValue: number;
  maf: number; // Minor Allele Frequency
  beta: number;
  oddsRatio?: number;
  confidenceInterval: [number, number];
  callRate: number;
  hwePValue: number;
  r2: number; // Imputation quality
  info: number; // Information score
  sampleSize: number;
  studyPopulation: string;
  analysisMethod: 'linear' | 'logistic' | 'mixed_model' | 'meta_analysis';
  adjustedPValue?: number;
  fdr?: number;
  bonferroni?: number;
  significance: 'genome_wide' | 'suggestive' | 'nominal' | 'ns';
  annotations: SNPAnnotation[];
  ldInfo?: LDInfo[];
  populationEffects?: PopulationEffect[];
  tags: string[];
  validated: boolean;
  functionalCategory: string;
  geneContext: GeneContext[];
}

export interface SNPAnnotation {
  type: 'intergenic' | 'intronic' | 'exonic' | 'utr5' | 'utr3' | 'promoter' | 'enhancer' | 'splice_site';
  consequence: string;
  impact: 'high' | 'moderate' | 'low' | 'modifier';
  gene?: string;
  geneId?: string;
  transcript?: string;
  proteinChange?: string;
  codingChange?: string;
  distanceToGene?: number;
  functionalPrediction?: {
    sift?: number;
    polyphen?: number;
    cadd?: number;
    gerp?: number;
  };
  conservation: number;
  regulatoryFeatures: string[];
  pathways: string[];
  goTerms: GOTerm[];
}

export interface GOTerm {
  id: string;
  name: string;
  namespace: 'biological_process' | 'molecular_function' | 'cellular_component';
  definition: string;
  evidence: string;
}

export interface LDInfo {
  targetSNP: string;
  r2: number;
  dPrime: number;
  distance: number;
  population: string;
  blockId?: string;
}

export interface PopulationEffect {
  population: string;
  sampleSize: number;
  effectSize: number;
  standardError: number;
  pValue: number;
  maf: number;
  heterogeneity: number;
  direction: 'same' | 'opposite' | 'no_effect';
}

export interface GeneContext {
  geneId: string;
  geneName: string;
  geneType: 'protein_coding' | 'lncRNA' | 'miRNA' | 'pseudogene' | 'other';
  distance: number;
  relation: 'within' | 'upstream' | 'downstream' | 'overlapping';
  function: string;
  expression: {
    tissue: string;
    level: 'high' | 'medium' | 'low';
    specificity: number;
  }[];
  pathways: string[];
  omimId?: string;
  description: string;
}

export interface CrossTraitCorrelation {
  trait1: string;
  trait2: string;
  geneticCorrelation: number;
  environmentalCorrelation: number;
  phenotypicCorrelation: number;
  sharedSNPs: number;
  sharedVariance: number;
  pValue: number;
  confidence: [number, number];
  method: 'ldsc' | 'gcta' | 'ldak';
  significance: boolean;
}

export interface EffectVisualization {
  snpId: string;
  traitId: string;
  visualizationType: 'boxplot' | 'forest_plot' | 'manhattan' | 'qq_plot' | 'scatter';
  data: VisualizationData[];
  statisticalTest: string;
  pValue: number;
  effectSizeCI: [number, number];
  sampleSizes: { [genotype: string]: number };
  heterogeneityTest?: {
    qStatistic: number;
    pValue: number;
    i2: number;
  };
}

export interface VisualizationData {
  category: string; // Genotype or population
  value: number;
  standardError?: number;
  sampleSize: number;
  confidenceInterval?: [number, number];
  outliers?: number[];
  label: string;
  color?: string;
}

export interface AITraitInsights {
  overallAssessment: {
    traitComplexity: 'simple' | 'moderate' | 'complex' | 'highly_complex';
    architectureType: 'monogenic' | 'oligogenic' | 'polygenic' | 'mixed';
    confidence: number;
    summary: string;
    keyFindings: string[];
  };
  biologicalInterpretation: {
    mechanismInsights: BiologicalMechanism[];
    pathwayAnalysis: PathwayEnrichment[];
    tissueExpression: TissueExpression[];
    evolutionaryContext: EvolutionaryInsight[];
  };
  translationalRelevance: {
    humanHomology: string[];
    modelOrganisms: ModelOrganismInfo[];
    therapeuticTargets: TherapeuticTarget[];
    biotechnologyApplications: string[];
  };
  breedingImplications: {
    selectionPotential: 'high' | 'moderate' | 'low' | 'complex';
    markerValidationPriority: 'immediate' | 'high' | 'medium' | 'low';
    implementationStrategy: string;
    predictedResponse: string;
    potentialChallenges: string[];
    recommendations: string[];
  };
  validationSuggestions: {
    experimentalDesigns: ExperimentalDesign[];
    populationStudies: PopulationStudy[];
    functionalAssays: FunctionalAssay[];
    replicationStudies: ReplicationStudy[];
  };
}

export interface BiologicalMechanism {
  pathway: string;
  mechanism: string;
  confidence: number;
  evidence: string[];
  relevantGenes: string[];
  molecularFunction: string;
  cellularProcess: string;
  tissuSpecificity: string[];
}

export interface PathwayEnrichment {
  pathwayId: string;
  pathwayName: string;
  enrichmentScore: number;
  pValue: number;
  adjustedPValue: number;
  geneCount: number;
  totalGenes: number;
  enrichedGenes: string[];
  database: 'KEGG' | 'GO' | 'Reactome' | 'WikiPathways';
}

export interface TissueExpression {
  tissue: string;
  expressionLevel: number;
  specificity: number;
  developmentalStage: string;
  relevanceScore: number;
  confidence: number;
}

export interface EvolutionaryInsight {
  species: string;
  homologyType: 'ortholog' | 'paralog' | 'syntenic';
  similarity: number;
  functionalConservation: number;
  phenotypicSimilarity: string;
  reference: string;
}

export interface ModelOrganismInfo {
  organism: string;
  geneSymbol: string;
  phenotype: string;
  modelQuality: 'excellent' | 'good' | 'moderate' | 'poor';
  relevance: string;
  studyReferences: string[];
}

export interface TherapeuticTarget {
  targetType: 'protein' | 'pathway' | 'metabolite' | 'regulatory';
  targetName: string;
  druggability: number;
  developmentStage: 'preclinical' | 'clinical' | 'approved' | 'concept';
  mechanism: string;
  indication: string;
}

export interface ExperimentalDesign {
  type: 'functional_assay' | 'knockout_study' | 'overexpression' | 'crispr_edit';
  description: string;
  priority: 'high' | 'medium' | 'low';
  feasibility: number;
  expectedOutcome: string;
  timeline: string;
  resources: string[];
}

export interface PopulationStudy {
  studyType: 'replication' | 'meta_analysis' | 'fine_mapping' | 'mendelian_randomization';
  population: string;
  sampleSize: number;
  power: number;
  expectedEffect: number;
  design: string;
  timeline: string;
}

export interface FunctionalAssay {
  assayType: string;
  cellType: string;
  readout: string;
  throughput: 'high' | 'medium' | 'low';
  cost: 'high' | 'medium' | 'low';
  timeline: string;
  expectedInformation: string;
}

export interface ReplicationStudy {
  population: string;
  designType: string;
  sampleSize: number;
  power: number;
  cost: string;
  timeline: string;
  feasibility: number;
}

export interface ResearchRecommendation {
  type: 'validation' | 'replication' | 'functional' | 'breeding' | 'panel_design';
  priority: 'immediate' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  targetSNPs: string[];
  targetTraits: string[];
  methodology: string;
  expectedOutcome: string;
  timeline: string;
  resources: ResourceRequirement[];
  successMetrics: string[];
  riskAssessment: string;
  nextSteps: string[];
}

export interface ResourceRequirement {
  type: 'personnel' | 'equipment' | 'materials' | 'funding' | 'data' | 'computational';
  description: string;
  quantity: string;
  cost: 'low' | 'medium' | 'high';
  availability: 'available' | 'obtainable' | 'challenging';
}

export interface ExportSummary {
  totalTraits: number;
  totalSNPs: number;
  significantAssociations: number;
  validatedMarkers: number;
  recommendedForValidation: number;
  crossTraitConnections: number;
  exportFormats: ExportFormat[];
  lastExport?: Date;
}

export interface ExportFormat {
  format: 'csv' | 'tsv' | 'excel' | 'json' | 'pdf' | 'vcf' | 'bed';
  description: string;
  includeFields: string[];
  fileSize: string;
  useCase: string;
}

// Filter and Search Types
export interface TraitExplorerFilter {
  traits: string[];
  chromosomes: string[];
  significanceThreshold: number;
  mafRange: [number, number];
  effectSizeRange: [number, number];
  populations: string[];
  species: string[];
  validationStatus: 'all' | 'validated' | 'unvalidated';
  functionalCategories: string[];
  geneCategories: string[];
  tags: string[];
}

export interface SNPSearchQuery {
  query: string;
  searchFields: ('snpId' | 'gene' | 'chromosome' | 'trait')[];
  exactMatch: boolean;
  caseSensitive: boolean;
  includeAnnotations: boolean;
}

// Visualization Types
export interface TraitExplorerVisualization {
  type: 'manhattan' | 'qq_plot' | 'forest_plot' | 'boxplot' | 'correlation_matrix' | 'pathway_network';
  data: any[];
  config: VisualizationConfig;
  title: string;
  description: string;
  interactivity: VisualizationInteractivity;
}

export interface VisualizationConfig {
  width: number;
  height: number;
  colorScheme: string[];
  showLegend: boolean;
  showTooltips: boolean;
  xAxis: AxisConfig;
  yAxis: AxisConfig;
  annotations: AnnotationConfig[];
  thresholds: ThresholdConfig[];
}

export interface AxisConfig {
  label: string;
  scale: 'linear' | 'log' | 'categorical';
  domain?: [number, number];
  tickFormat?: string;
}

export interface AnnotationConfig {
  type: 'line' | 'region' | 'point' | 'text';
  value: number | [number, number];
  label: string;
  color: string;
  style?: 'solid' | 'dashed' | 'dotted';
}

export interface ThresholdConfig {
  type: 'significance' | 'effect_size' | 'maf';
  value: number;
  label: string;
  color: string;
  style: 'line' | 'region';
}

export interface VisualizationInteractivity {
  enableZoom: boolean;
  enablePan: boolean;
  enableSelection: boolean;
  enableBrushing: boolean;
  clickEvents: string[];
  hoverEvents: string[];
}

// Integration Types
export interface TraitExplorerIntegration {
  gwasData: {
    available: boolean;
    lastUpdated: Date;
    traitCount: number;
    associationCount: number;
  };
  phenotypeData: {
    available: boolean;
    lastUpdated: Date;
    animalCount: number;
    traitCount: number;
  };
  snpPanels: {
    available: boolean;
    panelCount: number;
    snpCount: number;
  };
  genomicPrediction: {
    available: boolean;
    modelCount: number;
    traitCoverage: number;
  };
}

// Permission Types
export interface TraitExplorerPermissions {
  canViewTraits: boolean;
  canRunAnalysis: boolean;
  canExportData: boolean;
  canTagSNPs: boolean;
  canCreatePanels: boolean;
  canAccessAIInsights: boolean;
  canValidateMarkers: boolean;
  canViewRawData: boolean;
  canModifyConfiguration: boolean;
  canManageResearch: boolean;
}

// Research Management Types
export interface ResearchProject {
  id: string;
  name: string;
  description: string;
  targetTraits: string[];
  targetSNPs: string[];
  status: 'planning' | 'active' | 'completed' | 'paused' | 'cancelled';
  priority: 'high' | 'medium' | 'low';
  startDate: Date;
  expectedCompletion: Date;
  budget: number;
  resources: ResourceAllocation[];
  milestones: ProjectMilestone[];
  collaborators: string[];
  publications: string[];
  results?: ProjectResults;
}

export interface ResourceAllocation {
  resourceType: string;
  allocated: number;
  used: number;
  unit: string;
  cost: number;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
  deliverables: string[];
  dependencies: string[];
}

export interface ProjectResults {
  validatedSNPs: string[];
  publicationIds: string[];
  intellectualProperty: string[];
  implementationPlan: string;
  economicImpact: number;
  successMetrics: { [metric: string]: number };
}

// Constants and Defaults
export const SIGNIFICANCE_THRESHOLDS = {
  GENOME_WIDE: 5e-8,
  SUGGESTIVE: 1e-5,
  NOMINAL: 0.05,
  BONFERRONI: 0.05,
  FDR: 0.1
} as const;

export const MAF_THRESHOLDS = {
  RARE: 0.01,
  LOW_FREQUENCY: 0.05,
  COMMON: 0.05
} as const;

export const EFFECT_SIZE_CATEGORIES = {
  SMALL: 0.2,
  MEDIUM: 0.5,
  LARGE: 0.8
} as const;

export const DEFAULT_TRAIT_EXPLORER_CONFIG: TraitExplorerConfiguration = {
  includeGWASData: true,
  includePhenotypeData: true,
  enableCrossTraitAnalysis: true,
  significanceThreshold: SIGNIFICANCE_THRESHOLDS.SUGGESTIVE,
  mafThreshold: MAF_THRESHOLDS.LOW_FREQUENCY,
  maxSNPsPerTrait: 1000,
  populationFilter: [],
  speciesFilter: [],
  includeEffectSizes: true,
  enableLDAnalysis: true
};

export const FUNCTIONAL_CATEGORIES = [
  'coding_synonymous',
  'coding_nonsynonymous',
  'stop_gain',
  'stop_loss',
  'splice_site',
  'utr_3',
  'utr_5',
  'promoter',
  'enhancer',
  'intergenic',
  'intronic',
  'regulatory'
] as const;

export const TISSUE_TYPES = [
  'liver',
  'muscle',
  'adipose',
  'mammary',
  'reproductive',
  'brain',
  'heart',
  'kidney',
  'lung',
  'intestine',
  'bone',
  'immune'
] as const;

// Utility Types
export type TraitCategory = 'production' | 'reproduction' | 'health' | 'behavior' | 'morphology' | 'metabolism';
export type AnalysisStatus = 'pending' | 'running' | 'completed' | 'failed';
export type ValidationStatus = 'validated' | 'pending' | 'failed' | 'not_tested';
export type EffectDirection = 'positive' | 'negative' | 'neutral';
export type StudyDesign = 'gwas' | 'candidate_gene' | 'fine_mapping' | 'meta_analysis';

// API Response Types
export interface TraitExplorerAPIResponse {
  success: boolean;
  data?: any;
  error?: string;
  timestamp: Date;
  requestId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
} 