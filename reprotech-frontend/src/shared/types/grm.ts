// GRM Builder Type Definitions

export interface GRMConfiguration {
  analysisName: string;
  description: string;
  
  // Data Sources
  dataSource: {
    snpPanelId?: string;
    genotypeDatasetId?: string;
    filterByQC: boolean;
    filterByAnimalGroup?: string[];
    filterByBreed?: string[];
    filterBySex?: ('Male' | 'Female')[];
  };
  
  // Matrix Computation Settings
  computation: {
    method: 'VanRaden' | 'IBS' | 'Distance';
    centerGenotypes: boolean;
    scaleByFrequency: boolean;
    minMAF: number;
    maxMissingRate: number;
    excludeMonomorphic: boolean;
    useOnlyQCPassedSNPs: boolean;
  };
  
  // Visualization Settings
  visualization: {
    matrixType: 'GRM' | 'IBS' | 'Distance';
    colorScheme: 'viridis' | 'plasma' | 'inferno' | 'magma' | 'cool' | 'warm';
    showDendrogram: boolean;
    clusterMethod: 'ward' | 'complete' | 'average' | 'single';
    enableZoom: boolean;
    showTooltips: boolean;
    annotateAnimals: boolean;
  };
  
  // Analysis Settings
  analysis: {
    identifyDuplicates: boolean;
    duplicateThreshold: number;
    flagHighRelatedness: boolean;
    relatednessThreshold: number;
    generateAICommentary: boolean;
    includeQualityMetrics: boolean;
  };
  
  // Export Settings
  export: {
    matrixFormats: ('CSV' | 'Excel' | 'Binary' | 'R')[];
    imageFormats: ('PNG' | 'SVG' | 'PDF')[];
    includeMetadata: boolean;
    precision: number;
  };
}

export interface GenotypeMatrix {
  animalIds: string[];
  snpIds: string[];
  genotypes: number[][]; // 0, 1, 2 encoding (or -1 for missing)
  alleleFrequencies: number[];
  snpPositions: SNPPosition[];
  qualityScores?: number[][];
  metadata: {
    totalAnimals: number;
    totalSNPs: number;
    missingRate: number;
    dataQuality: number;
    source: string;
    createdAt: string;
  };
}

export interface SNPPosition {
  chromosome: string;
  position: number;
  alleleA: string;
  alleleB: string;
  maf: number;
  callRate: number;
}

export interface GRMatrix {
  matrix: number[][]; // Symmetric matrix
  animalIds: string[];
  matrixType: 'GRM' | 'IBS' | 'Distance';
  dimensions: {
    rows: number;
    cols: number;
  };
  statistics: {
    mean: number;
    median: number;
    min: number;
    max: number;
    variance: number;
    standardDeviation: number;
  };
  metadata: {
    method: string;
    snpCount: number;
    animalCount: number;
    computationTime: number;
    parameters: Record<string, any>;
    createdAt: string;
  };
}

export interface GRMAnalysis {
  analysisId: string;
  configuration: GRMConfiguration;
  inputData: GenotypeMatrix;
  grmMatrix: GRMatrix;
  
  // Analysis Results
  duplicateAnimals: DuplicateAnimal[];
  highlyRelatedPairs: RelatedAnimalPair[];
  qualityMetrics: GRMQualityMetrics;
  clustering: ClusteringResult;
  aiCommentary?: GRMAICommentary;
  
  // Processing Info
  processingTime: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface DuplicateAnimal {
  animal1Id: string;
  animal2Id: string;
  animal1Name: string;
  animal2Name: string;
  relatedness: number;
  confidence: number;
  possibleIssues: ('Identical_Twins' | 'Data_Duplication' | 'Sample_Mix_Up' | 'Clones')[];
  recommendation: string;
}

export interface RelatedAnimalPair {
  animal1Id: string;
  animal2Id: string;
  animal1Name: string;
  animal2Name: string;
  relatedness: number;
  relationshipType: 'Parent_Offspring' | 'Full_Siblings' | 'Half_Siblings' | 'Grandparent_Grandchild' | 'Uncle_Aunt_Niece_Nephew' | 'Cousins' | 'Distant' | 'Unrelated';
  confidence: number;
  expectedRelatedness: number;
  deviation: number;
}

export interface GRMQualityMetrics {
  overall: {
    dataCompleteness: number;
    averageRelatedness: number;
    relatednessVariance: number;
    inbreedingCoefficient: number;
    effectivePopulationSize: number;
  };
  
  distribution: {
    relatednessHistogram: HistogramBin[];
    inbreedingHistogram: HistogramBin[];
    missingnessHistogram: HistogramBin[];
  };
  
  validation: {
    matrixSymmetry: boolean;
    positiveDefinite: boolean;
    eigenvalueSpread: number;
    conditionNumber: number;
    rank: number;
  };
  
  warnings: QualityWarning[];
}

export interface HistogramBin {
  binStart: number;
  binEnd: number;
  count: number;
  frequency: number;
}

export interface QualityWarning {
  type: 'High_Relatedness' | 'Low_Diversity' | 'Data_Quality' | 'Matrix_Issues' | 'Population_Structure';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  message: string;
  affectedAnimals?: string[];
  recommendation: string;
}

export interface ClusteringResult {
  dendrogram: DendrogramNode;
  clusters: AnimalCluster[];
  clusterAssignments: Record<string, number>;
  silhouetteScore: number;
  optimalClusterCount: number;
}

export interface DendrogramNode {
  id: string;
  height: number;
  children?: DendrogramNode[];
  animalId?: string;
  clusterSize: number;
}

export interface AnimalCluster {
  clusterId: number;
  animalIds: string[];
  centroid: number[];
  averageRelatedness: number;
  diversity: number;
  characteristics: string[];
}

export interface GRMAICommentary {
  overallAssessment: {
    populationStructure: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
    diversityLevel: 'High' | 'Moderate' | 'Low' | 'Very_Low';
    inbreedingStatus: 'Minimal' | 'Moderate' | 'High' | 'Excessive';
    dataQuality: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    confidence: number;
  };
  
  keyFindings: {
    populationInsights: string;
    relatednessPatterns: string;
    inbreedingConcerns: string;
    dataQualityNotes: string;
  };
  
  recommendations: {
    breedingStrategy: string;
    dataImprovements: string;
    populationManagement: string;
    furtherAnalysis: string;
  };
  
  flaggedAnimals: {
    highlyInbred: AnimalFlag[];
    potentialDuplicates: AnimalFlag[];
    outliers: AnimalFlag[];
    qualityIssues: AnimalFlag[];
  };
  
  statisticalInsights: {
    effectivePopulationSize: string;
    geneticDiversity: string;
    populationBottlenecks: string;
    subpopulationStructure: string;
  };
}

export interface AnimalFlag {
  animalId: string;
  animalName: string;
  flagType: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  value: number;
  description: string;
  recommendation: string;
}

// Visualization Types
export interface GRMVisualization {
  heatmapData: HeatmapData;
  dendrogramData?: DendrogramData;
  scatterPlotData?: ScatterPlotData;
  histogramData: HistogramData[];
}

export interface HeatmapData {
  matrix: number[][];
  animalIds: string[];
  colorScale: ColorScale;
  annotations?: HeatmapAnnotation[][];
  clustering?: number[];
}

export interface HeatmapAnnotation {
  text: string;
  color: string;
  fontSize: number;
}

export interface ColorScale {
  domain: [number, number];
  range: string[];
  colorMap: string;
}

export interface DendrogramData {
  nodes: DendrogramNode[];
  links: DendrogramLink[];
  height: number;
  width: number;
}

export interface DendrogramLink {
  source: string;
  target: string;
  distance: number;
}

export interface ScatterPlotData {
  points: ScatterPoint[];
  xAxis: AxisConfig;
  yAxis: AxisConfig;
  colorBy?: string;
}

export interface ScatterPoint {
  id: string;
  x: number;
  y: number;
  label: string;
  color?: string;
  size?: number;
  metadata: Record<string, any>;
}

export interface AxisConfig {
  label: string;
  min: number;
  max: number;
  tickCount: number;
}

export interface HistogramData {
  bins: HistogramBin[];
  title: string;
  xLabel: string;
  yLabel: string;
  color: string;
}

// Filter and Selection Types
export interface GRMFilters {
  animalIds?: string[];
  breeds?: string[];
  sexes?: ('Male' | 'Female')[];
  minRelatedness?: number;
  maxRelatedness?: number;
  excludeDuplicates?: boolean;
  qualityThreshold?: number;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface GRMSelection {
  selectedAnimals: string[];
  selectedCells: MatrixCell[];
  selectionMode: 'single' | 'multiple' | 'range';
  highlightedPairs: AnimalPair[];
}

export interface MatrixCell {
  row: number;
  col: number;
  animalId1: string;
  animalId2: string;
  value: number;
  selected: boolean;
}

export interface AnimalPair {
  animal1Id: string;
  animal2Id: string;
  relatedness: number;
  highlighted: boolean;
}

// Export Types
export interface GRMExportOptions {
  format: 'CSV' | 'Excel' | 'Binary' | 'R' | 'PNG' | 'SVG' | 'PDF';
  includeMetadata: boolean;
  includeQualityMetrics: boolean;
  includeDendrogram: boolean;
  matrixPrecision: number;
  filterSettings?: GRMFilters;
  compressionLevel?: number;
}

export interface GRMExportResult {
  exportId: string;
  filename: string;
  format: string;
  size: number;
  downloadUrl: string;
  expiresAt: string;
  metadata: {
    animalCount: number;
    snpCount: number;
    matrixType: string;
    exportedAt: string;
  };
}

// Integration Types
export interface GRMIntegration {
  kinshipAnalysis?: {
    enabled: boolean;
    threshold: number;
    exportFormat: string;
  };
  
  genomicPrediction?: {
    enabled: boolean;
    modelType: 'GBLUP' | 'ssGBLUP';
    includeInverseMatrix: boolean;
  };
  
  familyTreeVisualization?: {
    enabled: boolean;
    maxGenerations: number;
    includeUnrelated: boolean;
  };
  
  populationPCA?: {
    enabled: boolean;
    componentCount: number;
    scaleMatrix: boolean;
  };
}

// Service Response Types
export interface GRMServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  warnings?: string[];
  processingTime?: number;
  metadata?: Record<string, any>;
}

export interface GRMComputationRequest {
  configuration: GRMConfiguration;
  genotypeData: GenotypeMatrix;
  priorityLevel?: 'low' | 'normal' | 'high';
  callbackUrl?: string;
}

export interface GRMComputationStatus {
  analysisId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  currentStep: string;
  estimatedTimeRemaining?: number;
  error?: string;
} 