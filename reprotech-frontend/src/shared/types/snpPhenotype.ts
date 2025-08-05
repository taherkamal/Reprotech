// SNP-Phenotype Correlation Type Definitions

export interface SNPPhenotypeCorrelation {
  correlationId: string;
  snpId: string;
  rsId?: string;
  chromosome: string;
  position: number;
  phenotypeId: string;
  phenotypeName: string;
  
  // Correlation statistics
  correlationCoefficient: number; // Pearson correlation
  pValue: number;
  adjustedPValue: number;
  effectSize: number; // Beta coefficient
  standardError: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  
  // Sample information
  sampleSize: number;
  validObservations: number;
  missingRate: number;
  
  // Allele information
  referenceAllele: string;
  alternativeAllele: string;
  minorAllele: string;
  minorAlleleFrequency: number;
  heterozygosity: number;
  
  // Genotype-phenotype breakdown
  genotypeEffects: {
    genotype: string; // AA, AB, BB
    count: number;
    phenotypeMean: number;
    phenotypeStdDev: number;
    phenotypeMin: number;
    phenotypeMax: number;
  }[];
  
  // Functional annotation
  geneContext?: {
    geneId: string;
    geneSymbol: string;
    geneFunction: string;
    distanceToGene: number;
    geneRegion: 'Promoter' | 'Exon' | 'Intron' | 'UTR_5' | 'UTR_3' | 'Intergenic';
  };
  
  // Quality metrics
  callRate: number;
  hardyWeinbergPValue: number;
  isSignificant: boolean;
  significance: 'Highly_significant' | 'Significant' | 'Suggestive' | 'Non_significant';
  
  // Analysis metadata
  analysisDate: string;
  analysisMethod: string;
  covariatesUsed: string[];
  populationStructureAdjusted: boolean;
}

export interface PhenotypeProfile {
  phenotypeId: string;
  phenotypeName: string;
  description: string;
  category: 'Production' | 'Health' | 'Fertility' | 'Conformation' | 'Behavior' | 'Disease_Resistance' | 'Metabolic' | 'Growth';
  unit: string;
  dataType: 'Continuous' | 'Binary' | 'Ordinal' | 'Count';
  
  // Descriptive statistics
  sampleSize: number;
  mean?: number;
  median?: number;
  standardDeviation?: number;
  variance?: number;
  skewness?: number;
  kurtosis?: number;
  min?: number;
  max?: number;
  
  // For categorical traits
  categories?: {
    category: string;
    count: number;
    percentage: number;
  }[];
  
  // Genetic parameters
  heritability?: number;
  heritabilityStandardError?: number;
  geneticVariance?: number;
  environmentalVariance?: number;
  
  // Associated SNPs summary
  totalTestedSNPs: number;
  significantSNPs: number;
  suggestiveSNPs: number;
  topSNPs: string[]; // Top 10 SNP IDs
  
  // Related traits
  correlatedPhenotypes: {
    phenotypeId: string;
    phenotypeName: string;
    correlation: number;
    pValue: number;
  }[];
  
  // Collection metadata
  collectionMethod: string;
  measurementProtocol: string;
  qualityControlPassed: boolean;
  lastUpdated: string;
}

export interface CorrelationMatrix {
  phenotypeIds: string[];
  correlationMatrix: number[][];
  pValueMatrix: number[][];
  sampleSizeMatrix: number[][];
  
  // Hierarchical clustering results
  dendrogramData?: {
    phenotypeId: string;
    clusterId: string;
    height: number;
    children?: string[];
  }[];
  
  // Principal component analysis
  pcaResults?: {
    component: number;
    varianceExplained: number;
    eigenvalue: number;
    loadings: {
      phenotypeId: string;
      loading: number;
    }[];
  }[];
}

export interface SNPEffect {
  snpId: string;
  phenotypeId: string;
  
  // Main effect
  additiveEffect: number;
  dominanceEffect?: number;
  
  // Interaction effects
  epistasisEffects?: {
    interactingSNP: string;
    interactionEffect: number;
    pValue: number;
  }[];
  
  // Environmental interactions
  environmentalInteractions?: {
    environmentalFactor: string;
    interactionEffect: number;
    pValue: number;
  }[];
  
  // Age/sex specific effects
  sexSpecificEffects?: {
    sex: 'Male' | 'Female';
    effect: number;
    pValue: number;
  }[];
  
  ageSpecificEffects?: {
    ageGroup: string;
    effect: number;
    pValue: number;
  }[];
}

export interface CorrelationAnalysisConfig {
  phenotypeIds: string[];
  snpIds?: string[];
  
  // Analysis parameters
  correlationMethod: 'Pearson' | 'Spearman' | 'Kendall';
  multipleTestingCorrection: 'Bonferroni' | 'FDR' | 'Holm' | 'None';
  significanceThreshold: number;
  
  // Quality filters
  minSampleSize: number;
  maxMissingRate: number;
  minMAF: number;
  minHWEPValue: number;
  
  // Population controls
  adjustForPopulationStructure: boolean;
  includeKinshipMatrix: boolean;
  principalComponents: number;
  
  // Covariates
  covariates: string[];
  
  // Analysis scope
  chromosomes?: string[];
  geneRegions?: string[];
  functionalCategories?: string[];
}

export interface PhenotypeClustering {
  clusteringId: string;
  phenotypeIds: string[];
  
  // Clustering method
  method: 'Hierarchical' | 'K_means' | 'DBSCAN' | 'Gaussian_mixture';
  numberOfClusters?: number;
  
  // Clustering results
  clusters: {
    clusterId: string;
    phenotypeIds: string[];
    centroid?: number[];
    variance?: number;
    silhouetteScore?: number;
  }[];
  
  // Quality metrics
  totalWithinSS: number;
  betweenSS: number;
  silhouetteScore: number;
  
  // Dendrogram (for hierarchical clustering)
  dendrogram?: {
    nodeId: string;
    height: number;
    children: string[];
    isLeaf: boolean;
  }[];
}

export interface TraitAssociationNetwork {
  networkId: string;
  
  // Nodes (phenotypes)
  nodes: {
    phenotypeId: string;
    phenotypeName: string;
    category: string;
    centrality: number;
    degree: number;
    x?: number;
    y?: number;
  }[];
  
  // Edges (correlations)
  edges: {
    source: string;
    target: string;
    correlation: number;
    pValue: number;
    weight: number;
    significance: 'Strong' | 'Moderate' | 'Weak';
  }[];
  
  // Network metrics
  networkMetrics: {
    totalNodes: number;
    totalEdges: number;
    density: number;
    averageClustering: number;
    averagePathLength: number;
    modularity: number;
  };
  
  // Community detection
  communities: {
    communityId: string;
    phenotypeIds: string[];
    modularity: number;
    internalDensity: number;
  }[];
}

export interface PolygeneticScore {
  scoreId: string;
  phenotypeId: string;
  scoreName: string;
  description: string;
  
  // SNP weights
  snpWeights: {
    snpId: string;
    weight: number;
    pValue: number;
    effectSize: number;
  }[];
  
  // Validation metrics
  validationR2: number;
  predictiveAccuracy: number;
  auc?: number; // For binary traits
  
  // Score distribution
  scoreDistribution: {
    animalId: string;
    score: number;
    percentile: number;
    category: 'High' | 'Medium' | 'Low';
  }[];
  
  // Performance across populations
  populationPerformance: {
    populationId: string;
    r2: number;
    bias: number;
    calibrationSlope: number;
  }[];
}

export interface CorrelationExportOptions {
  format: 'CSV' | 'TSV' | 'Excel' | 'JSON' | 'R_data';
  
  // Data inclusion
  includeCorrelations: boolean;
  includePValues: boolean;
  includeSampleSizes: boolean;
  includeConfidenceIntervals: boolean;
  includeEffectSizes: boolean;
  includeAnnotations: boolean;
  
  // Filtering
  significanceThreshold: number;
  correlationThreshold: number;
  phenotypeCategories: string[];
  snpCategories: string[];
  
  // Formatting
  includeHeaders: boolean;
  decimalPlaces: number;
  scientificNotation: boolean;
}

export interface CorrelationVisualizationData {
  // Heatmap data
  heatmapData: {
    x: string;
    y: string;
    value: number;
    pValue: number;
    significant: boolean;
  }[];
  
  // Scatter plot data
  scatterData: {
    x: number;
    y: number;
    snpId: string;
    phenotypeId: string;
    genotype: string;
    animalId: string;
  }[];
  
  // Box plot data
  boxPlotData: {
    genotype: string;
    values: number[];
    median: number;
    q1: number;
    q3: number;
    outliers: number[];
  }[];
  
  // Network data
  networkData: {
    nodes: Array<{
      id: string;
      label: string;
      category: string;
      size: number;
      color: string;
    }>;
    edges: Array<{
      source: string;
      target: string;
      weight: number;
      color: string;
    }>;
  };
}

export interface CorrelationValidation {
  validationId: string;
  originalAnalysisId: string;
  
  // Cross-validation results
  crossValidationFolds: number;
  averageCorrelation: number;
  correlationStdDev: number;
  minCorrelation: number;
  maxCorrelation: number;
  
  // Bootstrap results
  bootstrapSamples: number;
  bootstrapMean: number;
  bootstrapCI: {
    lower: number;
    upper: number;
  };
  
  // Permutation test
  permutationPValue: number;
  permutationSamples: number;
  
  // Stability metrics
  rankStability: number;
  effectSizeStability: number;
}

export interface CorrelationFilters {
  phenotypeCategories?: string[];
  snpCategories?: string[];
  chromosomes?: string[];
  
  // Statistical filters
  minCorrelation?: number;
  maxPValue?: number;
  minSampleSize?: number;
  minMAF?: number;
  
  // Functional filters
  geneRegions?: string[];
  functionalCategories?: string[];
  pathways?: string[];
  
  // Population filters
  populations?: string[];
  breeds?: string[];
  sexes?: string[];
  ageRanges?: string[];
}

export interface CorrelationEvents {
  onSNPSelect: (snpId: string) => void;
  onPhenotypeSelect: (phenotypeId: string) => void;
  onCorrelationSelect: (snpId: string, phenotypeId: string) => void;
  onFilterChange: (filters: CorrelationFilters) => void;
  onExportRequest: (options: CorrelationExportOptions) => void;
  onAnalysisRun: (config: CorrelationAnalysisConfig) => void;
  onVisualizationChange: (type: string, config: any) => void;
  onClusteringRun: (phenotypeIds: string[], method: string) => void;
} 