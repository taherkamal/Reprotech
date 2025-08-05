// Trait Discovery via GWAS & SNP Clustering Types
// Step 3.14: Trait Discovery via GWAS & SNP Clustering

export type AnalysisType = 'GWAS' | 'SNP_CLUSTERING' | 'COMBINED';
export type RegressionType = 'LINEAR' | 'LOGISTIC' | 'MIXED_MODEL';
export type ClusteringMethod = 'PCA' | 'TSNE' | 'UMAP' | 'KMEANS' | 'HIERARCHICAL';
export type PhenotypeType = 'CONTINUOUS' | 'BINARY' | 'CATEGORICAL' | 'ORDINAL';
export type CorrectionMethod = 'BONFERRONI' | 'FDR' | 'HOLM' | 'BENJAMINI_HOCHBERG';
export type ConfidenceLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';
export type InsightType = 'GENE_ASSOCIATION' | 'PATHWAY_ENRICHMENT' | 'LITERATURE_LINK' | 'NOVEL_DISCOVERY';

export interface PhenotypeTarget {
  id: string;
  name: string;
  description: string;
  type: PhenotypeType;
  unit?: string;
  category: 'PRODUCTION' | 'HEALTH' | 'REPRODUCTION' | 'BEHAVIOR' | 'CONFORMATION' | 'CUSTOM';
  dataSource: 'INTERNAL' | 'UPLOADED' | 'EXTERNAL';
  recordCount: number;
  
  // Statistical properties
  statisticalSummary: {
    mean?: number;
    median?: number;
    standardDeviation?: number;
    min: number;
    max: number;
    distribution: 'NORMAL' | 'SKEWED' | 'BIMODAL' | 'UNIFORM';
    outlierCount: number;
    missingValues: number;
  };
  
  // Data validation
  qualityMetrics: {
    completeness: number; // 0-1
    consistency: number; // 0-1
    accuracy: number; // 0-1
    reliability: number; // 0-1
  };
  
  // Associated animals
  animalIds: string[];
  
  // File information for uploaded data
  uploadInfo?: {
    filename: string;
    uploadDate: Date;
    fileSize: number;
    uploadedBy: string;
    format: 'CSV' | 'EXCEL' | 'JSON';
  };
}

export interface CovariateVariable {
  id: string;
  name: string;
  type: 'CONTINUOUS' | 'CATEGORICAL' | 'BINARY';
  values: string[] | number[];
  description: string;
  isRequired: boolean;
  defaultValue?: string | number;
}

export interface AnalysisFilter {
  species?: string[];
  breeds?: string[];
  generationRange?: {
    min: number;
    max: number;
  };
  sexFilter?: 'MALE' | 'FEMALE' | 'BOTH';
  ageRange?: {
    min: number;
    max: number;
  };
  geographicRegions?: string[];
  
  // Genetic filters
  callRateThreshold?: number; // minimum SNP call rate
  mafThreshold?: number; // minor allele frequency threshold
  hwePValue?: number; // Hardy-Weinberg equilibrium p-value
  
  // Sample filters
  sampleQualityThreshold?: number;
  removeOutliers?: boolean;
  minAnimalsPerBreed?: number;
  
  // Custom filters
  customFilters?: {
    field: string;
    operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'IN_RANGE';
    value: any;
  }[];
}

export interface GWASConfiguration {
  regressionType: RegressionType;
  covariates: CovariateVariable[];
  correctionMethod: CorrectionMethod;
  significanceThreshold: number; // p-value threshold
  
  // Advanced options
  includeKinshipMatrix: boolean;
  populationStructureCorrection: boolean;
  permutationCount: number;
  bootstrapIterations: number;
  
  // Quality control
  qualityControl: {
    enableGenotypeQC: boolean;
    enableSampleQC: boolean;
    enableMarkerQC: boolean;
    excludeLowQualitySNPs: boolean;
    excludeRelatedIndividuals: boolean;
    relatednessThreshold: number;
  };
  
  // Computational settings
  computational: {
    useParallelProcessing: boolean;
    maxThreads: number;
    memoryLimit: number; // in GB
    useGPUAcceleration: boolean;
  };
}

export interface ClusteringConfiguration {
  method: ClusteringMethod;
  numberOfClusters?: number; // for k-means
  perplexity?: number; // for t-SNE
  nComponents?: number; // for PCA/UMAP
  minClusterSize?: number; // for hierarchical
  
  // Feature selection
  featureSelection: {
    useTopSNPs: boolean;
    topSNPCount: number;
    usePCAComponents: boolean;
    varianceThreshold: number;
    removeCorrelatedFeatures: boolean;
    correlationThreshold: number;
  };
  
  // Clustering parameters
  clusteringParams: {
    linkageCriterion?: 'WARD' | 'COMPLETE' | 'AVERAGE' | 'SINGLE'; // for hierarchical
    distanceMetric: 'EUCLIDEAN' | 'MANHATTAN' | 'COSINE' | 'HAMMING';
    randomSeed: number;
    maxIterations: number;
    tolerance: number;
  };
  
  // Visualization
  visualization: {
    enableInteractivePlots: boolean;
    showClusterCentroids: boolean;
    showPhenotypeLegend: boolean;
    colorScheme: 'VIRIDIS' | 'PLASMA' | 'INFERNO' | 'MAGMA' | 'RAINBOW';
  };
}

export interface GWASResult {
  id: string;
  analysisDate: Date;
  phenotypeTarget: PhenotypeTarget;
  configuration: GWASConfiguration;
  
  // Statistical results
  totalSNPs: number;
  significantSNPs: number;
  genomicInflation: number; // lambda value
  
  // SNP associations
  snpAssociations: SNPAssociation[];
  
  // Plot data
  manhattanPlotData: ManhattanPlotPoint[];
  qqPlotData: QQPlotPoint[];
  
  // Summary statistics
  summaryStats: {
    topSNPs: SNPAssociation[];
    significantRegions: GenomicRegion[];
    heritabilityEstimate: number;
    varianceExplained: number;
    effectSizeDistribution: {
      small: number;
      medium: number;
      large: number;
    };
  };
  
  // Model performance
  modelMetrics: {
    rSquared: number;
    adjustedRSquared: number;
    aic: number; // Akaike Information Criterion
    bic: number; // Bayesian Information Criterion
    logLikelihood: number;
    pValueDistribution: number[];
  };
  
  // Execution info
  executionInfo: {
    duration: number; // milliseconds
    memoryUsed: number; // MB
    threadsUsed: number;
    warnings: string[];
    errors: string[];
  };
}

export interface SNPAssociation {
  snpId: string;
  chromosome: string;
  position: number;
  alleles: [string, string]; // [reference, alternative]
  
  // Statistical results
  pValue: number;
  adjustedPValue: number;
  beta: number; // effect size
  standardError: number;
  oddsRatio?: number; // for logistic regression
  confidenceInterval: [number, number];
  
  // Allele information
  alleleFrequencies: {
    reference: number;
    alternative: number;
    maf: number; // minor allele frequency
  };
  
  // Quality metrics
  qualityMetrics: {
    callRate: number;
    hweP: number; // Hardy-Weinberg equilibrium p-value
    infoScore: number; // imputation quality
  };
  
  // Annotation
  annotation?: {
    geneSymbol?: string;
    geneId?: string;
    functionalConsequence: string;
    proteinChange?: string;
    transcript?: string;
    regulatoryFeatures?: string[];
  };
  
  // Context
  nearbyGenes: {
    symbol: string;
    distance: number;
    description: string;
  }[];
}

export interface ManhattanPlotPoint {
  snpId: string;
  chromosome: string;
  position: number;
  pValue: number;
  negLogPValue: number;
  isSignificant: boolean;
  annotation?: string;
}

export interface QQPlotPoint {
  expectedPValue: number;
  observedPValue: number;
  snpId: string;
  isOutlier: boolean;
}

export interface GenomicRegion {
  id: string;
  chromosome: string;
  startPosition: number;
  endPosition: number;
  length: number;
  
  // Associated SNPs
  leadSNP: SNPAssociation;
  associatedSNPs: SNPAssociation[];
  snpCount: number;
  
  // Statistical properties
  regionPValue: number; // combined p-value for region
  linkageDisequilibrium: number;
  recombinationRate: number;
  
  // Biological annotation
  genes: {
    symbol: string;
    id: string;
    type: 'PROTEIN_CODING' | 'NONCODING' | 'PSEUDOGENE' | 'REGULATORY';
    description: string;
    knownFunction?: string;
  }[];
  
  // Functional elements
  functionalElements: {
    type: 'ENHANCER' | 'PROMOTER' | 'SILENCER' | 'INSULATOR' | 'TFBS';
    position: number;
    tissue?: string;
    evidence: string;
  }[];
}

export interface ClusteringResult {
  id: string;
  analysisDate: Date;
  configuration: ClusteringConfiguration;
  
  // Clustering results
  clusters: AnimalCluster[];
  totalAnimals: number;
  optimalClusterCount: number;
  
  // Dimensionality reduction
  dimensionalityReduction: {
    method: ClusteringMethod;
    components: DimensionalityComponent[];
    explainedVariance: number[];
    cumulativeVariance: number[];
  };
  
  // Plot data
  scatterPlotData: ClusterScatterPoint[];
  
  // Cluster validation metrics
  validationMetrics: {
    silhouetteScore: number;
    daviesBouldinIndex: number;
    calinskiHarabaszIndex: number;
    inertia: number;
    separationScore: number;
  };
  
  // Phenotype association
  phenotypeAssociation: {
    phenotypeId: string;
    clusterPhenotypeDistribution: {
      clusterId: string;
      phenotypeMeans: { [trait: string]: number };
      phenotypeFrequencies: { [category: string]: number };
      statisticalSignificance: number;
    }[];
    
    // ANOVA results for continuous traits
    anovaResults?: {
      fStatistic: number;
      pValue: number;
      betweenGroupVariance: number;
      withinGroupVariance: number;
    };
    
    // Chi-square results for categorical traits
    chiSquareResults?: {
      chiSquareStatistic: number;
      pValue: number;
      degreesOfFreedom: number;
      cramersV: number;
    };
  };
  
  // Execution info
  executionInfo: {
    duration: number;
    convergenceIterations: number;
    warnings: string[];
  };
}

export interface AnimalCluster {
  id: string;
  name: string;
  animalIds: string[];
  animalCount: number;
  
  // Cluster properties
  centroid: number[];
  radius: number;
  density: number;
  
  // Phenotype characteristics
  phenotypeProfile: {
    dominantTraits: string[];
    averageValues: { [trait: string]: number };
    traitVariability: { [trait: string]: number };
    distinctiveFeatures: string[];
  };
  
  // Genetic characteristics
  geneticProfile: {
    characteristicSNPs: string[];
    alleleFrequencies: { [snpId: string]: number };
    geneticDiversity: number;
    inbreedingLevel: number;
  };
  
  // Cluster statistics
  statistics: {
    cohesion: number; // within-cluster similarity
    separation: number; // between-cluster distance
    stability: number; // cluster stability score
    purity: number; // phenotype purity
  };
  
  // Breeding recommendations
  breedingRecommendations: {
    recommendedCrosses: string[];
    avoidCrosses: string[];
    selectionPriority: 'HIGH' | 'MEDIUM' | 'LOW';
    notes: string;
  };
}

export interface DimensionalityComponent {
  componentId: string;
  eigenvalue: number;
  explainedVariance: number;
  cumulativeVariance: number;
  loadings: { [feature: string]: number };
  topFeatures: {
    feature: string;
    loading: number;
    contribution: number;
  }[];
}

export interface ClusterScatterPoint {
  animalId: string;
  clusterId: string;
  x: number;
  y: number;
  z?: number; // for 3D plots
  
  // Animal properties
  animalName: string;
  breed: string;
  sex: 'MALE' | 'FEMALE';
  phenotypeValues: { [trait: string]: any };
  
  // Visual properties
  color: string;
  size: number;
  opacity: number;
  
  // Interactive properties
  isSelected: boolean;
  isHighlighted: boolean;
  tooltip: string;
}

export interface AIInsight {
  id: string;
  type: InsightType;
  confidence: ConfidenceLevel;
  title: string;
  description: string;
  
  // Source information
  sourceData: {
    associatedSNPs: string[];
    genomicRegions: string[];
    phenotypes: string[];
    clusters?: string[];
  };
  
  // Gene associations
  geneAssociations: {
    geneSymbol: string;
    geneId: string;
    associationType: 'DIRECT' | 'REGULATORY' | 'PATHWAY' | 'COEXPRESSION';
    evidenceScore: number;
    description: string;
    
    // Literature support
    literatureReferences: {
      pmid?: string;
      title: string;
      authors: string;
      journal: string;
      year: number;
      relevanceScore: number;
      summary: string;
    }[];
    
    // Functional annotation
    functionalAnnotation: {
      goTerms: string[];
      pathways: string[];
      proteinDomains: string[];
      tissueExpression: string[];
      diseaseAssociations: string[];
    };
  }[];
  
  // Pathway enrichment
  pathwayEnrichment?: {
    pathwayId: string;
    pathwayName: string;
    pValue: number;
    adjustedPValue: number;
    enrichmentScore: number;
    geneCount: number;
    backgroundGeneCount: number;
    enrichedGenes: string[];
  }[];
  
  // Novel discoveries
  novelDiscoveries?: {
    discoveryType: 'NEW_GENE_ASSOCIATION' | 'NEW_PATHWAY' | 'NEW_INTERACTION' | 'NEW_MECHANISM';
    confidence: ConfidenceLevel;
    supportingEvidence: string[];
    potentialImpact: string;
    followUpSuggestions: string[];
  }[];
  
  // AI interpretation
  aiInterpretation: {
    model: string;
    version: string;
    analysisDate: Date;
    prompt: string;
    rawResponse: string;
    processedInsights: string[];
    uncertaintyMetrics: {
      confidence: number;
      reliability: number;
      novelty: number;
    };
  };
  
  // Validation status
  validationStatus: {
    isValidated: boolean;
    validatedBy?: string;
    validationDate?: Date;
    validationNotes?: string;
    expertRating?: 1 | 2 | 3 | 4 | 5;
  };
}

export interface SNPPanelDraft {
  id: string;
  name: string;
  description: string;
  version: string;
  
  // Panel metadata
  metadata: {
    createdBy: string;
    createdDate: Date;
    targetTrait: string;
    targetSpecies: string[];
    intendedUse: 'SELECTION' | 'DIAGNOSTICS' | 'RESEARCH' | 'BREEDING';
    expectedAccuracy: number;
    validationStatus: 'DRAFT' | 'TESTING' | 'VALIDATED' | 'PRODUCTION';
  };
  
  // Selected SNPs
  selectedSNPs: DraftSNP[];
  totalSNPs: number;
  
  // Selection criteria
  selectionCriteria: {
    minPValue: number;
    minEffectSize: number;
    maxMAF: number;
    minMAF: number;
    maxLinkageDisequilibrium: number;
    includeRegulatorySNPs: boolean;
    includeCodingSNPs: boolean;
    geographicValidation: boolean;
  };
  
  // Panel performance
  performanceMetrics: {
    estimatedAccuracy: number;
    genomicCoverage: number;
    traitVarianceExplained: number;
    crossValidationScore: number;
    independentValidationScore?: number;
    
    // Cost-benefit analysis
    costPerSample: number;
    costPerResult: number;
    throughputCapacity: number;
    
    // Technical specifications
    platformCompatibility: string[];
    requiredSampleQuality: string;
    turnaroundTime: string;
  };
  
  // Quality assessment
  qualityAssessment: {
    snpQualityScore: number;
    technicalReproducibility: number;
    biologicalReproducibility: number;
    crossPopulationPortability: number;
    temporalStability: number;
    
    // Limitations
    knownLimitations: string[];
    recommendedValidations: string[];
    updateFrequency: string;
  };
  
  // Commercial considerations
  commercialInfo?: {
    patentStatus: string;
    licensingRequirements: string;
    marketReadiness: 'RESEARCH' | 'PROTOTYPE' | 'COMMERCIAL';
    competitiveAdvantage: string;
    targetMarket: string[];
  };
}

export interface DraftSNP {
  snpId: string;
  chromosome: string;
  position: number;
  
  // Statistical properties from GWAS
  pValue: number;
  effectSize: number;
  alleleFrequency: number;
  
  // Selection rationale
  selectionReason: 'TOP_ASSOCIATION' | 'CLUSTER_MARKER' | 'REGULATORY_ELEMENT' | 'PATHWAY_GENE' | 'AI_SUGGESTED';
  selectionScore: number;
  
  // Technical properties
  technicalProperties: {
    designScore: number;
    amplifiability: number;
    multiplexCompatibility: boolean;
    costRank: number;
    throughputRank: number;
  };
  
  // Biological context
  biologicalContext: {
    nearestGene?: string;
    geneDistance: number;
    functionalPrediction: string;
    tissueSpecificity?: string[];
    conservationScore?: number;
  };
  
  // Validation status
  validationInfo: {
    isValidated: boolean;
    validationStudies: string[];
    replicationRate: number;
    crossPopulationValidation: boolean;
    recommendedForInclusion: boolean;
  };
  
  // Alternative SNPs
  alternatives: {
    snpId: string;
    reason: string;
    score: number;
  }[];
}

export interface ExportConfiguration {
  format: 'PDF' | 'CSV' | 'EXCEL' | 'JSON' | 'DOCX' | 'PPTX';
  
  includeData: {
    gwasResults: boolean;
    clusteringResults: boolean;
    aiInsights: boolean;
    snpPanelDrafts: boolean;
    rawData: boolean;
    plots: boolean;
    annotations: boolean;
    metadata: boolean;
  };
  
  reportSections: {
    executiveSummary: boolean;
    methodology: boolean;
    statisticalResults: boolean;
    biologicalInterpretation: boolean;
    aiAnalysis: boolean;
    recommendations: boolean;
    limitations: boolean;
    appendices: boolean;
  };
  
  visualizations: {
    manhattanPlots: boolean;
    qqPlots: boolean;
    clusterPlots: boolean;
    heatmaps: boolean;
    networkDiagrams: boolean;
    pathwayDiagrams: boolean;
    qualityControlPlots: boolean;
  };
  
  customization: {
    includeConfidential: boolean;
    anonymizeData: boolean;
    includeRawSequences: boolean;
    watermark: boolean;
    customHeader?: string;
    customFooter?: string;
    logoPath?: string;
  };
}

export interface TraitDiscoveryProject {
  id: string;
  name: string;
  description: string;
  projectManager: string;
  collaborators: string[];
  
  // Project timeline
  timeline: {
    startDate: Date;
    estimatedCompletionDate: Date;
    actualCompletionDate?: Date;
    milestones: {
      name: string;
      dueDate: Date;
      completedDate?: Date;
      status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED';
    }[];
  };
  
  // Analysis configuration
  phenotypeTargets: PhenotypeTarget[];
  snpPanelDatasets: string[];
  analysisFilters: AnalysisFilter;
  gwasConfiguration: GWASConfiguration;
  clusteringConfiguration: ClusteringConfiguration;
  
  // Results
  gwasResults: GWASResult[];
  clusteringResults: ClusteringResult[];
  aiInsights: AIInsight[];
  snpPanelDrafts: SNPPanelDraft[];
  
  // Project status
  status: 'PLANNING' | 'DATA_COLLECTION' | 'ANALYSIS' | 'INTERPRETATION' | 'VALIDATION' | 'COMPLETED' | 'ARCHIVED';
  progress: number; // 0-100
  
  // Quality metrics
  qualityMetrics: {
    dataQuality: number;
    analysisReproducibility: number;
    resultValidation: number;
    expertReview: number;
  };
  
  // Documentation
  documentation: {
    protocolDocument?: string;
    analysisPlan?: string;
    resultsSummary?: string;
    publicationDrafts?: string[];
    presentations?: string[];
  };
  
  // Integration
  integrationStatus: {
    snpPanelBuilderSync: boolean;
    phenotypeCatalogSync: boolean;
    breedingProgramSync: boolean;
    lastSyncDate?: Date;
  };
}

// Predefined configurations
export const DEFAULT_GWAS_CONFIG: GWASConfiguration = {
  regressionType: 'LINEAR',
  covariates: [],
  correctionMethod: 'FDR',
  significanceThreshold: 5e-8,
  includeKinshipMatrix: true,
  populationStructureCorrection: true,
  permutationCount: 1000,
  bootstrapIterations: 100,
  qualityControl: {
    enableGenotypeQC: true,
    enableSampleQC: true,
    enableMarkerQC: true,
    excludeLowQualitySNPs: true,
    excludeRelatedIndividuals: false,
    relatednessThreshold: 0.1
  },
  computational: {
    useParallelProcessing: true,
    maxThreads: 8,
    memoryLimit: 16,
    useGPUAcceleration: false
  }
};

export const DEFAULT_CLUSTERING_CONFIG: ClusteringConfiguration = {
  method: 'PCA',
  nComponents: 3,
  featureSelection: {
    useTopSNPs: true,
    topSNPCount: 1000,
    usePCAComponents: false,
    varianceThreshold: 0.01,
    removeCorrelatedFeatures: true,
    correlationThreshold: 0.9
  },
  clusteringParams: {
    distanceMetric: 'EUCLIDEAN',
    randomSeed: 42,
    maxIterations: 300,
    tolerance: 1e-4
  },
  visualization: {
    enableInteractivePlots: true,
    showClusterCentroids: true,
    showPhenotypeLegend: true,
    colorScheme: 'VIRIDIS'
  }
};

// Analysis templates
export const ANALYSIS_TEMPLATES = {
  PRODUCTION_TRAITS: {
    name: 'Production Traits Discovery',
    description: 'Discover genetic variants associated with production traits',
    phenotypeCategories: ['PRODUCTION'],
    gwasConfig: { ...DEFAULT_GWAS_CONFIG, regressionType: 'LINEAR' as RegressionType },
    clusteringConfig: { ...DEFAULT_CLUSTERING_CONFIG, method: 'PCA' as ClusteringMethod }
  },
  DISEASE_RESISTANCE: {
    name: 'Disease Resistance Discovery',
    description: 'Identify genetic markers for disease resistance',
    phenotypeCategories: ['HEALTH'],
    gwasConfig: { ...DEFAULT_GWAS_CONFIG, regressionType: 'LOGISTIC' as RegressionType },
    clusteringConfig: { ...DEFAULT_CLUSTERING_CONFIG, method: 'TSNE' as ClusteringMethod }
  },
  BEHAVIORAL_TRAITS: {
    name: 'Behavioral Traits Discovery',
    description: 'Explore genetic basis of behavioral traits',
    phenotypeCategories: ['BEHAVIOR'],
    gwasConfig: { ...DEFAULT_GWAS_CONFIG, regressionType: 'MIXED_MODEL' as RegressionType },
    clusteringConfig: { ...DEFAULT_CLUSTERING_CONFIG, method: 'UMAP' as ClusteringMethod }
  }
};

// Color schemes for visualizations
export const VISUALIZATION_COLORS = {
  CHROMOSOMES: [
    '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b',
    '#e377c2', '#7f7f7f', '#bcbd22', '#17becf', '#aec7e8', '#ffbb78',
    '#98df8a', '#ff9896', '#c5b0d5', '#c49c94', '#f7b6d3', '#c7c7c7',
    '#dbdb8d', '#9edae5', '#393b79', '#637939', '#8c6d31', '#843c39'
  ],
  CLUSTERS: [
    '#e41a1c', '#377eb8', '#4daf4a', '#984ea3', '#ff7f00', '#ffff33',
    '#a65628', '#f781bf', '#999999', '#66c2a5', '#fc8d62', '#8da0cb'
  ],
  SIGNIFICANCE: {
    VERY_HIGH: '#d73027',
    HIGH: '#fc8d59',
    MODERATE: '#fee08b',
    LOW: '#e0f3f8',
    NOT_SIGNIFICANT: '#91bfdb'
  }
}; 