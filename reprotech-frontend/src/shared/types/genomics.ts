export interface SNPGenotype {
  [snpId: string]: string; // "AA", "AG", "GG", etc.
}

export interface GenotypeRecord {
  animalId: string;
  internalNumber: string;
  name: string;
  species: string;
  animalType?: string;
  genotypes: SNPGenotype;
  qcScore: number;
  callRate: number;
}

export interface PhenotypeRecord {
  animalId: string;
  internalNumber: string;
  trait: string;
  value: number;
  unit: string;
  measurementDate: string;
  reliability: number;
}

export interface SNPPanel {
  id: string;
  name: string;
  description: string;
  snps: string[];
  species: string[];
  version: string;
  createdDate: string;
  totalSNPs: number;
  applications: string[];
}

export interface KinshipMatrix {
  [animalId: string]: { [otherId: string]: number };
}

export interface PredictionScore {
  animalId: string;
  internalNumber: string;
  trait: string;
  score: number;
  reliability: number;
  percentile: number;
  geneticValue: number;
}

export interface ParentageResult {
  childId: string;
  possibleParents: ParentageCandidate[];
  bestMatch: ParentageCandidate | null;
  confidence: number;
  exclusionProbability: number;
}

export interface ParentageCandidate {
  animalId: string;
  internalNumber: string;
  name: string;
  relationship: 'sire' | 'dam' | 'both';
  likelihood: number;
  exclusions: number;
  matchingLoci: number;
  totalLoci: number;
  confidence: number;
}

export interface GWASResult {
  snpId: string;
  chromosome: string;
  position: number;
  pValue: number;
  effect: number;
  standardError: number;
  trait: string;
  significance: 'significant' | 'suggestive' | 'non-significant';
}

export interface PCAResult {
  animalId: string;
  internalNumber: string;
  pc1: number;
  pc2: number;
  pc3: number;
  population: string;
  variance: {
    pc1: number;
    pc2: number;
    pc3: number;
  };
}

export interface QualityControlMetrics {
  animalId: string;
  callRate: number;
  heterozygosity: number;
  inbreedingCoefficient: number;
  missingGenotypes: number;
  duplicateRate: number;
  sexCheck: 'pass' | 'fail' | 'unknown';
  status: 'pass' | 'fail' | 'warning';
}

export interface GenomicAnalysisJob {
  id: string;
  type: 'gwas' | 'pca' | 'kinship' | 'parentage' | 'prediction' | 'qc';
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  parameters: any;
  results?: any;
  startTime?: string;
  endTime?: string;
  error?: string;
}

export interface BreedingValue {
  animalId: string;
  internalNumber: string;
  trait: string;
  ebv: number; // Estimated Breeding Value
  accuracy: number;
  percentile: number;
  geneticTrend: number;
}

export interface GenomicSelection {
  animalId: string;
  internalNumber: string;
  totalMeritIndex: number;
  traitValues: { [trait: string]: number };
  selectionRank: number;
  recommendedUse: string[];
  confidence: number;
}

// SNP Marker Search Engine Types
export interface SNPMarker {
  id: string;
  snpId: string;
  chromosome: string;
  position: number;
  alleles: string[];
  gene?: string;
  geneName?: string;
  locus?: string;
  trait?: string;
  traitAssociation?: string[];
  pValue?: number;
  effect?: number;
  maf: number; // Minor Allele Frequency
  functionalImpact: 'synonymous' | 'missense' | 'nonsense' | 'intergenic' | 'intronic' | 'exonic' | 'regulatory' | 'splice_site' | 'unknown';
  panelMembership: string[]; // Panel IDs this SNP belongs to
  species: string[];
  annotations?: SNPAnnotation[];
  qualityScore?: number;
  callRate?: number;
  isSignificant?: boolean;
  pubmedId?: string;
  dbSNPId?: string;
  referenceAllele: string;
  alternateAllele: string;
  heterozygosity?: number;
  inBreedingCoeff?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SNPAnnotation {
  id: string;
  snpId: string;
  userId: string;
  userType: 'researcher' | 'veterinarian' | 'technician' | 'admin';
  annotation: string;
  functionalNote?: string;
  phenotypeLink?: string;
  traitAssociation?: string[];
  references?: SNPReference[];
  attachments?: string[];
  tags?: string[];
  customPanelId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SNPReference {
  type: 'pubmed' | 'doi' | 'url' | 'file';
  identifier: string;
  title?: string;
  authors?: string[];
  journal?: string;
  year?: number;
  description?: string;
}

export interface SNPSearchFilters {
  searchTerm?: string;
  chromosome?: string;
  chromosomeRegion?: {
    chromosome: string;
    startPosition: number;
    endPosition: number;
  };
  traitAssociation?: string[];
  mafRange?: {
    min: number;
    max: number;
  };
  functionalImpact?: string[];
  gwasSignificance?: {
    pValueThreshold: number;
    significanceLevel: 'significant' | 'suggestive' | 'non-significant' | 'all';
  };
  panelMembership?: string[];
  species?: string[];
  geneRegion?: string;
  hasAnnotations?: boolean;
  isSignificant?: boolean;
  qualityThreshold?: number;
  callRateThreshold?: number;
}

export interface SNPSearchResult {
  markers: SNPMarker[];
  totalCount: number;
  filteredCount: number;
  filters: SNPSearchFilters;
  summary: {
    chromosomeDistribution: { [chromosome: string]: number };
    traitDistribution: { [trait: string]: number };
    functionalImpactDistribution: { [impact: string]: number };
    avgMAF: number;
    avgQualityScore: number;
    significantMarkers: number;
  };
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ChromosomeBrowserData {
  chromosome: string;
  totalLength: number;
  markers: {
    snpId: string;
    position: number;
    trait?: string;
    functionalImpact: string;
    significance: 'significant' | 'suggestive' | 'non-significant';
    pValue?: number;
    maf: number;
  }[];
  genes: {
    id: string;
    name: string;
    startPosition: number;
    endPosition: number;
    strand: '+' | '-';
    description?: string;
  }[];
  density: {
    position: number;
    markerCount: number;
    window: number;
  }[];
}

export interface CustomSNPPanel {
  id: string;
  name: string;
  description: string;
  snpIds: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  species: string[];
  traitFocus?: string[];
  tags?: string[];
  isPublic: boolean;
  usageCount: number;
  status: 'draft' | 'active' | 'archived';
}

// Inheritance Analysis Types
export interface FamilyTriple {
  id: string;
  sireId: string;
  damId: string;
  offspringId: string;
  sireName: string;
  damName: string;
  offspringName: string;
  species: string;
  confidence: number;
  isValidated: boolean;
}

export interface InheritancePattern {
  snpId: string;
  pattern: 'dominant' | 'recessive' | 'codominant' | 'epistatic' | 'polygenic';
  penetrance: number;
  expressivity: number;
  linkageGroup?: string;
}

export interface MendelianValidation {
  snpId: string;
  familyId: string;
  sireGenotype: string;
  damGenotype: string;
  offspringGenotype: string;
  isConsistent: boolean;
  expectedGenotypes: string[];
  transmissionError: boolean;
  errorType?: 'impossible_offspring' | 'non_mendelian' | 'missing_data' | 'allele_dropout';
  confidence: number;
}

export interface InheritanceAnalysisResult {
  panelId: string;
  familyCount: number;
  snpCount: number;
  validations: MendelianValidation[];
  summary: {
    totalTests: number;
    consistentTests: number;
    consistencyRate: number;
    transmissionErrors: number;
    errorRate: number;
    qualityScore: number;
  };
  snpStatistics: {
    [snpId: string]: {
      totalFamilies: number;
      consistentFamilies: number;
      consistencyRate: number;
      minorAlleleCount: number;
      majorAlleleCount: number;
      heterozygoteCount: number;
      callRate: number;
      hardyWeinbergP: number;
    };
  };
  familyStatistics: {
    [familyId: string]: {
      totalSNPs: number;
      consistentSNPs: number;
      consistencyRate: number;
      transmissionErrors: number;
      qualityScore: number;
    };
  };
}

export interface PanelSimulationResult {
  panelId: string;
  simulationId: string;
  parameters: PanelSimulationParameters;
  coverage: {
    genomeWide: number;
    perChromosome: { [chromosome: string]: number };
    gapAnalysis: GenomicGap[];
    redundancy: number;
  };
  predictivePower: {
    overall: number;
    perTrait: { [trait: string]: number };
    heritabilityEstimate: number;
    accuracyScore: number;
    robustness: number;
  };
  validation: {
    crossValidationR2: number;
    predictiveAccuracy: number;
    bias: number;
    inflation: number;
  };
  costBenefit: {
    estimatedCost: number;
    expectedReturn: number;
    costPerAccuracyPoint: number;
    efficiency: number;
  };
  recommendations: PanelRecommendation[];
}

export interface PanelSimulationParameters {
  targetTraits: string[];
  referencePopulation: string[];
  validationPopulation: string[];
  inheritanceModel: 'additive' | 'dominance' | 'epistatic' | 'mixed';
  minMAF: number;
  maxMissing: number;
  linkageThreshold: number;
  qualityThreshold: number;
}

export interface GenomicGap {
  chromosome: string;
  startPosition: number;
  endPosition: number;
  length: number;
  priority: 'high' | 'medium' | 'low';
  suggestedSNPs: string[];
}

export interface PanelRecommendation {
  type: 'add_snp' | 'remove_snp' | 'replace_snp' | 'optimize_cost' | 'improve_coverage';
  priority: 'critical' | 'high' | 'medium' | 'low';
  snpId?: string;
  suggestedSNPs?: string[];
  reason: string;
  expectedImprovement: number;
  confidence: number;
}

export interface PhenotypeGenotypeAssociation {
  animalId: string;
  internalNumber: string;
  phenotypeValues: { [trait: string]: number };
  genotypeVector: { [snpId: string]: string };
  predictedValues: { [trait: string]: number };
  reliability: { [trait: string]: number };
  associationStrength: number;
}

export interface PanelValidationMetrics {
  panelId: string;
  validationDate: string;
  metrics: {
    genomicInflation: number;
    populationStructure: number;
    linkageDisequilibrium: number;
    alleleFrequencySpectrum: number;
    technicalReproducibility: number;
    biologicalReproducibility: number;
  };
  qualityFlags: {
    flag: string;
    severity: 'error' | 'warning' | 'info';
    description: string;
    affectedSNPs: string[];
  }[];
  overallQuality: 'excellent' | 'good' | 'acceptable' | 'poor' | 'failed';
  recommendations: string[];
}

export interface EnhancedSNPPanel extends CustomSNPPanel {
  version: string;
  parentPanelId?: string;
  derivationMethod?: 'manual' | 'gwas_selection' | 'inheritance_validation' | 'simulation_optimized';
  validationResults?: InheritanceAnalysisResult;
  simulationResults?: PanelSimulationResult;
  validationMetrics?: PanelValidationMetrics;
  metadata: {
    targetAccuracy: number;
    expectedHeritability: number;
    costConstraints: number;
    priorityTraits: string[];
    excludedRegions: string[];
    technicalSpecs: {
      platform: string;
      chemistry: string;
      expectedCallRate: number;
      estimatedCost: number;
    };
  };
}

// Genomic Report Generator Types
export interface AnimalGenomicProfile {
  animalId: string;
  internalNumber: string;
  name: string;
  species: string;
  sex: 'Male' | 'Female';
  breed?: string;
  dateOfBirth?: string;
  animalType: 'Donor' | 'Recipient' | 'Breeding' | 'Research';
  ownerInfo?: {
    name: string;
    contact: string;
    farm: string;
  };
  registrationNumber?: string;
  microchipId?: string;
}

export interface SNPProfileSummary {
  totalSNPs: number;
  passedQC: number;
  failedQC: number;
  biallelicPercent: number;
  callRate: number;
  heterozygosityRate: number;
  majorAlleleFrequency: number;
  platform: string;
  analysisDate: string;
  qualityGrade: 'Excellent' | 'Good' | 'Acceptable' | 'Poor';
  panels: {
    panelName: string;
    snpCount: number;
    hitRate: number;
    predictionScore: number;
  }[];
}

export interface KinshipProfile {
  closestMatches: {
    animalId: string;
    animalName: string;
    relationship: string;
    kinshipCoefficient: number;
    ibdScore: number;
    confidence: number;
  }[];
  clusterGroup?: string;
  populationStructure: {
    group: string;
    probability: number;
  }[];
  inbreedingCoefficient: number;
  averageKinship: number;
}

export interface ParentageProfile {
  assignedSire?: {
    animalId: string;
    animalName: string;
    confidence: number;
    method: 'SNP' | 'Pedigree' | 'Combined';
  };
  assignedDam?: {
    animalId: string;
    animalName: string;
    confidence: number;
    method: 'SNP' | 'Pedigree' | 'Combined';
  };
  conflicts: {
    type: 'sire_mismatch' | 'dam_mismatch' | 'impossible_offspring';
    description: string;
    severity: 'critical' | 'warning' | 'info';
  }[];
  alternativeCandidates: {
    animalId: string;
    animalName: string;
    relationship: 'potential_sire' | 'potential_dam';
    likelihood: number;
  }[];
}

export interface GenomicPredictionProfile {
  traitPredictions: {
    traitName: string;
    predictedValue: number;
    reliability: number;
    unit: string;
    percentile: number;
    breedAverage: number;
    genomicAccuracy: number;
  }[];
  riskScores: {
    condition: string;
    riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    probability: number;
    carrierStatus?: 'Carrier' | 'Affected' | 'Clear';
    recommendations: string[];
  }[];
  breedingValue: {
    totalMeritIndex: number;
    rank: number;
    percentile: number;
    components: {
      trait: string;
      contribution: number;
      weight: number;
    }[];
  };
}

export interface QualityControlProfile {
  failedLoci: {
    snpId: string;
    chromosome: string;
    position: number;
    reason: 'low_call_rate' | 'hardy_weinberg' | 'maf_threshold' | 'technical_error';
    severity: 'exclude' | 'flag' | 'caution';
  }[];
  duplicateRecords: {
    comparedWith: string;
    similarity: number;
    recommendation: 'exclude' | 'merge' | 'review';
  }[];
  populationOutliers: {
    metric: string;
    value: number;
    populationMean: number;
    zScore: number;
    severity: 'critical' | 'warning' | 'info';
  }[];
  technicalFlags: {
    flag: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    recommendation: string;
  }[];
}

export interface FamilyTreeNode {
  animalId: string;
  animalName: string;
  internalNumber: string;
  generation: number;
  relationship: 'self' | 'sire' | 'dam' | 'offspring' | 'sibling' | 'grandparent' | 'grandoffspring';
  sex: 'Male' | 'Female';
  hasGenotype: boolean;
  kinshipCoefficient?: number;
}

export interface AIGenomicSummary {
  overallAssessment: {
    geneticHealth: 'Excellent' | 'Good' | 'Average' | 'Below Average' | 'Poor';
    breedingPotential: 'Elite' | 'High' | 'Moderate' | 'Limited' | 'Not Recommended';
    riskFactors: string[];
    strengths: string[];
    recommendations: string[];
  };
  traitAnalysis: {
    productionTraits: {
      summary: string;
      keyFindings: string[];
      breedingAdvice: string;
    };
    healthTraits: {
      summary: string;
      concerns: string[];
      preventiveActions: string[];
    };
    reproductiveTraits: {
      summary: string;
      fertilityOutlook: string;
      managementTips: string[];
    };
  };
  genomicInsights: {
    uniqueVariants: {
      variant: string;
      impact: string;
      frequency: number;
      significance: string;
    }[];
    populationComparison: string;
    evolutionaryContext: string;
  };
  breedingRecommendations: {
    idealMates: {
      criteria: string;
      expectedOutcome: string;
    }[];
    matingsToAvoid: {
      criteria: string;
      risk: string;
    }[];
    strategicAdvice: string;
  };
  confidence: number;
  analysisDate: string;
  modelVersion: string;
}

export interface GenomicReportContent {
  animalProfile: AnimalGenomicProfile;
  snpSummary: SNPProfileSummary;
  kinshipProfile: KinshipProfile;
  parentageProfile: ParentageProfile;
  genomicPredictions: GenomicPredictionProfile;
  qualityControl: QualityControlProfile;
  familyTree: FamilyTreeNode[];
  aiSummary?: AIGenomicSummary;
  reportMetadata: {
    reportId: string;
    generatedBy: string;
    generatedAt: string;
    version: string;
    sections: string[];
    format: 'pdf' | 'csv' | 'json' | 'excel';
    includedAnimals: string[];
    requestedBy: string;
    purpose: string;
  };
}

export interface ReportGenerationOptions {
  format: 'pdf' | 'csv' | 'json' | 'excel' | 'multi';
  sections: {
    animalInfo: boolean;
    snpSummary: boolean;
    kinshipAnalysis: boolean;
    parentageAnalysis: boolean;
    snpPanelResults: boolean;
    genomicPredictions: boolean;
    familyTree: boolean;
    qualityControl: boolean;
    aiSummary: boolean;
  };
  customization: {
    includeLogo: boolean;
    includeQRCode: boolean;
    colorTheme: 'blue' | 'green' | 'purple' | 'professional';
    reportTitle?: string;
    footer?: string;
    watermark?: string;
  };
  privacy: {
    anonymizeData: boolean;
    excludeSensitiveInfo: boolean;
    redactOwnerInfo: boolean;
  };
  distribution: {
    emailRecipients: string[];
    generateShareLink: boolean;
    expirationDate?: string;
  };
}

export interface ReportGenerationRequest {
  animalIds: string[];
  options: ReportGenerationOptions;
  requestedBy: string;
  purpose: string;
  notes?: string;
}

export interface ReportGenerationResult {
  reportId: string;
  status: 'generating' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  downloadUrl?: string;
  shareUrl?: string;
  fileSize?: number;
  generatedAt?: string;
  expiresAt?: string;
  error?: string;
  warnings: string[];
  auditLog: {
    timestamp: string;
    action: string;
    user: string;
    details: string;
  }[];
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  sections: string[];
  defaultOptions: ReportGenerationOptions;
  category: 'breeding' | 'research' | 'health' | 'commercial' | 'regulatory';
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
  usageCount: number;
}

export interface ReportAnalytics {
  totalReports: number;
  reportsByFormat: { [format: string]: number };
  reportsBySection: { [section: string]: number };
  averageGenerationTime: number;
  popularTemplates: ReportTemplate[];
  userActivity: {
    userId: string;
    reportsGenerated: number;
    lastActivity: string;
  }[];
  systemPerformance: {
    successRate: number;
    averageFileSize: number;
    peakUsageHours: number[];
    errorsByType: { [error: string]: number };
  };
} 