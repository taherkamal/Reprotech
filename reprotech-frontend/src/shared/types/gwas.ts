// GWAS (Genome-Wide Association Studies) Type Definitions

export interface GWASResult {
  snpId: string;
  rsId?: string;
  chromosome: string | number;
  position: number;
  traitId: string;
  traitName: string;
  pValue: number;
  negLog10PValue: number;
  effectSize: number; // Beta coefficient
  standardError: number;
  minorAllele: string;
  majorAllele: string;
  minorAlleleFrequency: number;
  sampleSize: number;
  r2?: number; // R-squared value
  fStatistic?: number;
  confidenceInterval?: {
    lower: number;
    upper: number;
  };
  
  // Functional annotation
  geneSymbol?: string;
  geneId?: string;
  genomicRegion: 'Intergenic' | 'Intronic' | 'Exonic' | 'UTR_5' | 'UTR_3' | 'Promoter' | 'Splice_site';
  functionalPrediction?: 'Benign' | 'Likely_benign' | 'Uncertain' | 'Likely_pathogenic' | 'Pathogenic';
  
  // Quality metrics
  callRate: number;
  hardyWeinbergPValue: number;
  isSignificant: boolean;
  isGenomeWideSignificant: boolean;
  isSuggestivelySignificant: boolean;
}

export interface ManhattanPlotData {
  snpId: string;
  chromosome: string | number;
  position: number;
  negLog10PValue: number;
  traitId: string;
  isSignificant: boolean;
  isGenomeWideSignificant: boolean;
  color?: string;
  highlighted?: boolean;
}

export interface QQPlotData {
  observedPValue: number;
  expectedPValue: number;
  negLog10Observed: number;
  negLog10Expected: number;
  snpId: string;
  traitId: string;
}

export interface GWASAnalysisConfig {
  traitIds: string[];
  populationIds?: string[];
  species: string;
  
  // Quality control filters
  minMAF: number; // Minimum Minor Allele Frequency
  maxMissingRate: number; // Maximum missing genotype rate
  minHWEPValue: number; // Minimum Hardy-Weinberg Equilibrium p-value
  minCallRate: number; // Minimum call rate
  
  // Analysis parameters
  covariates: string[]; // Age, sex, population structure, etc.
  analysisModel: 'Linear' | 'Logistic' | 'Mixed_Model';
  multipleTestingCorrection: 'Bonferroni' | 'FDR' | 'Permutation';
  
  // Significance thresholds
  genomeWideSignificanceThreshold: number; // Usually 5e-8
  suggestiveSignificanceThreshold: number; // Usually 1e-5
  
  // Linkage Disequilibrium
  ldPruning: boolean;
  ldR2Threshold: number;
  ldWindowSize: number;
  
  // Population stratification
  populationStratification: boolean;
  pcaComponents: number;
}

export interface GWASStudy {
  studyId: string;
  studyName: string;
  description: string;
  species: string;
  traitCategory: 'Production' | 'Health' | 'Fertility' | 'Conformation' | 'Behavior' | 'Disease_Resistance';
  
  // Study metadata
  sampleSize: number;
  snpCount: number;
  traitCount: number;
  publicationDate: string;
  analysisMethod: string;
  
  // Study participants
  breeds: string[];
  populations: string[];
  cohorts: GWASCohort[];
  
  // Results summary
  significantAssociations: number;
  suggestiveAssociations: number;
  heritability: { [traitId: string]: number };
  
  // Study quality metrics
  genomicInflation: number; // Lambda
  meanChiSquared: number;
  
  // Associated files
  manhattanPlotUrl?: string;
  qqPlotUrl?: string;
  summaryStatsUrl?: string;
}

export interface GWASCohort {
  cohortId: string;
  cohortName: string;
  species: string;
  breed?: string;
  sampleSize: number;
  femaleCount: number;
  maleCount: number;
  
  // Phenotype summary
  traits: {
    traitId: string;
    mean: number;
    standardDeviation: number;
    min: number;
    max: number;
    heritability?: number;
  }[];
  
  // Genotype summary
  snpCount: number;
  meanCallRate: number;
  genotypingPlatform: string;
  imputationMethod?: string;
  
  // Population structure
  principalComponents?: number[];
  kinshipMatrix?: boolean;
}

export interface TraitAssociation {
  traitId: string;
  traitName: string;
  traitCategory: string;
  description: string;
  unit: string;
  
  // Associated SNPs
  topSNPs: GWASResult[];
  totalSignificantSNPs: number;
  totalSuggestiveSNPs: number;
  
  // Trait genetics
  heritability: number;
  heritabilityStandardError: number;
  geneticVariance: number;
  phenotypicVariance: number;
  
  // Candidate genes
  candidateGenes: {
    geneId: string;
    geneSymbol: string;
    chromosome: string;
    startPosition: number;
    endPosition: number;
    function: string;
    evidence: 'Strong' | 'Moderate' | 'Weak';
    publications: string[];
  }[];
  
  // Pathway analysis
  enrichedPathways: {
    pathwayId: string;
    pathwayName: string;
    pValue: number;
    geneCount: number;
    genes: string[];
  }[];
}

export interface SNPAnnotation {
  snpId: string;
  rsId?: string;
  chromosome: string;
  position: number;
  
  // Allele information
  referenceAllele: string;
  alternativeAllele: string;
  alleleFrequencies: {
    population: string;
    refAlleleFreq: number;
    altAlleleFreq: number;
  }[];
  
  // Functional annotation
  geneContext: {
    geneId?: string;
    geneSymbol?: string;
    distance: number;
    relation: 'Intergenic' | 'Intronic' | 'Exonic' | 'UTR' | 'Promoter' | 'Splice_site';
  }[];
  
  // Effect prediction
  consequences: {
    transcript: string;
    consequenceType: string;
    impact: 'High' | 'Moderate' | 'Low' | 'Modifier';
    siftScore?: number;
    polyphenScore?: number;
  }[];
  
  // Conservation scores
  conservationScores: {
    phyloP: number;
    phastCons: number;
    gerp: number;
  };
  
  // Regulatory annotation
  regulatoryFeatures: {
    featureType: string;
    evidence: string;
    tissues: string[];
  }[];
}

export interface LDBlock {
  chromosome: string;
  startPosition: number;
  endPosition: number;
  snpCount: number;
  tagSNPs: string[];
  r2Matrix: number[][];
  dPrimeMatrix: number[][];
}

export interface PopulationStructure {
  studyId: string;
  principalComponents: {
    component: number;
    varianceExplained: number;
    eigenvalue: number;
    animalLoadings: {
      animalId: string;
      loading: number;
    }[];
  }[];
  
  kinshipMatrix: {
    animal1: string;
    animal2: string;
    kinship: number;
  }[];
  
  populationClusters: {
    clusterId: string;
    animalIds: string[];
    centroid: number[];
  }[];
}

export interface GWASVisualizationConfig {
  manhattanPlot: {
    showSignificanceLines: boolean;
    genomeWideThreshold: number;
    suggestiveThreshold: number;
    highlightTopSNPs: number;
    colorScheme: 'Default' | 'Chromosome' | 'Trait' | 'Significance';
    pointSize: number;
    showGeneAnnotations: boolean;
  };
  
  qqPlot: {
    showConfidenceInterval: boolean;
    showGenomicInflation: boolean;
    highlightOutliers: boolean;
  };
  
  heatmap: {
    clustering: 'Hierarchical' | 'K_means' | 'None';
    colorScale: 'Blue_Red' | 'Green_Red' | 'Viridis';
    showDendrogram: boolean;
  };
}

export interface GWASExportOptions {
  format: 'CSV' | 'TSV' | 'Excel' | 'VCF' | 'PLINK';
  includeResults: boolean;
  includeAnnotations: boolean;
  includeQualityMetrics: boolean;
  includePlots: boolean;
  
  // Data filtering
  maxPValue: number;
  minEffectSize: number;
  chromosomes: string[];
  traits: string[];
  
  // File options
  compression: boolean;
  splitByChromosome: boolean;
  splitByTrait: boolean;
}

export interface GWASValidation {
  validationStudyId: string;
  originalStudyId: string;
  
  // Replication results
  replicatedSNPs: {
    snpId: string;
    originalPValue: number;
    replicationPValue: number;
    originalEffectSize: number;
    replicationEffectSize: number;
    effectSizeCorrelation: number;
    isReplicated: boolean;
  }[];
  
  // Meta-analysis
  metaAnalysisResults: {
    snpId: string;
    combinedPValue: number;
    combinedEffectSize: number;
    heterogeneityPValue: number;
    i2Statistic: number;
  }[];
  
  // Cross-validation
  crossValidationR2: number;
  predictiveAccuracy: number;
}

export interface GWASFilters {
  traitIds?: string[];
  chromosomes?: string[];
  positionRange?: {
    chromosome: string;
    start: number;
    end: number;
  };
  pValueRange?: {
    min: number;
    max: number;
  };
  effectSizeRange?: {
    min: number;
    max: number;
  };
  mafRange?: {
    min: number;
    max: number;
  };
  genes?: string[];
  significanceLevel?: 'All' | 'Suggestive' | 'Genome_wide';
  functionalCategories?: string[];
}

export interface GWASMetrics {
  totalSNPs: number;
  testedSNPs: number;
  significantSNPs: number;
  suggestiveSNPs: number;
  genomicInflation: number;
  meanChiSquared: number;
  
  // Per-trait metrics
  traitMetrics: {
    traitId: string;
    testedSNPs: number;
    significantSNPs: number;
    topPValue: number;
    topEffectSize: number;
    heritability: number;
  }[];
  
  // Quality metrics
  callRateDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  
  mafDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
}

export interface GWASEvents {
  onSNPSelect: (snpId: string) => void;
  onTraitSelect: (traitId: string) => void;
  onRegionSelect: (chromosome: string, start: number, end: number) => void;
  onFilterChange: (filters: GWASFilters) => void;
  onExportRequest: (options: GWASExportOptions) => void;
  onAnalysisRun: (config: GWASAnalysisConfig) => void;
  onAnnotationRequest: (snpIds: string[]) => void;
} 