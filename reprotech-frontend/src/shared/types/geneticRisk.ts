// Genetic Risk and Carrier Detection Type Definitions

export interface GeneticRisk {
  riskId: string;
  snpId: string;
  rsId?: string;
  chromosome: string;
  position: number;
  geneSymbol?: string;
  geneId?: string;
  
  // Risk information
  riskType: 'Deleterious' | 'Disease_susceptibility' | 'Performance_impact' | 'Fertility_impact' | 'Structural_defect';
  traitAffected: string;
  diseaseName?: string;
  inheritancePattern: 'Recessive' | 'Dominant' | 'X_linked' | 'Complex' | 'Unknown';
  
  // Allele information
  riskAllele: string;
  normalAllele: string;
  riskAlleleFrequency: number;
  
  // Clinical impact
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Lethal';
  penetrance: number; // 0-1
  ageOfOnset?: 'Embryonic' | 'Neonatal' | 'Juvenile' | 'Adult' | 'Variable';
  
  // Evidence and validation
  evidenceLevel: 'Proven' | 'Strong' | 'Moderate' | 'Weak' | 'Preliminary';
  validationStudies: number;
  firstReported: string;
  lastValidated: string;
  
  // Population data
  affectedFrequency: number;
  carrierFrequency: number;
  clearFrequency: number;
  
  // Associated phenotypes
  phenotypes: {
    phenotypeId: string;
    phenotypeName: string;
    description: string;
    severity: 'Mild' | 'Moderate' | 'Severe';
  }[];
  
  // References and annotations
  omimId?: string;
  pubmedIds: string[];
  functionalAnnotation?: string;
  proteinEffect?: string;
  
  // Management recommendations
  recommendations: {
    breeding: string;
    testing: string;
    monitoring: string;
  };
  
  // Metadata
  species: string;
  breed?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CarrierStatus {
  animalId: string;
  snpId: string;
  genotype: string;
  status: 'Clear' | 'Carrier' | 'Affected' | 'Unknown';
  confidence: number;
  
  // Genotype details
  allele1: string;
  allele2: string;
  callQuality: number;
  depth: number;
  
  // Risk assessment
  riskScore: number; // 0-100
  inheritanceRisk: {
    fromSire: number;
    fromDam: number;
    deNovo: number;
  };
  
  // Clinical implications
  expectedPhenotype?: string;
  clinicalRecommendations: string[];
  
  // Testing information
  testDate: string;
  testMethod: string;
  laboratory?: string;
  
  // Validation status
  isValidated: boolean;
  needsConfirmation: boolean;
  
  // Related information
  familyHistory: {
    affectedParents: number;
    affectedSiblings: number;
    affectedOffspring: number;
  };
}

export interface AnimalRiskProfile {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed?: string;
  sex: 'Male' | 'Female';
  birthDate: string;
  
  // Overall risk assessment
  overallRiskScore: number; // 0-100
  riskCategory: 'Low' | 'Moderate' | 'High' | 'Critical';
  
  // Carrier status summary
  totalMarkersTested: number;
  clearCount: number;
  carrierCount: number;
  affectedCount: number;
  unknownCount: number;
  
  // Individual carrier statuses
  carrierStatuses: CarrierStatus[];
  
  // Risk by category
  riskByCategory: {
    category: string;
    riskScore: number;
    markerCount: number;
    highestRisk: string;
  }[];
  
  // Inheritance analysis
  parentalContribution: {
    sireDerived: number;
    damDerived: number;
    unknown: number;
  };
  
  // Offspring risk
  offspringRisk: {
    expectedCarrierRate: number;
    expectedAffectedRate: number;
    recommendedTesting: string[];
  };
  
  // Breeding recommendations
  breedingRecommendations: {
    matingRestrictions: string[];
    preferredMates: string[];
    avoidMates: string[];
    testingPriorities: string[];
  };
  
  // Quality metrics
  testingCompleteness: number; // 0-1
  dataQuality: number; // 0-1
  
  // Metadata
  lastUpdated: string;
  nextReview: string;
}

export interface FamilyRiskAnalysis {
  familyId: string;
  familyName: string;
  
  // Family structure
  founder: string;
  generations: number;
  totalMembers: number;
  
  // Risk distribution
  riskDistribution: {
    generation: number;
    clear: number;
    carrier: number;
    affected: number;
    unknown: number;
  }[];
  
  // Segregation analysis
  segregationPattern: {
    snpId: string;
    expectedRatio: string;
    observedRatio: string;
    chiSquare: number;
    pValue: number;
    followsMendelian: boolean;
  }[];
  
  // Family risk hotspots
  riskHotspots: {
    snpId: string;
    traitAffected: string;
    carrierFrequency: number;
    affectedFrequency: number;
    riskScore: number;
  }[];
  
  // Breeding implications
  familyRecommendations: {
    geneticDiversity: number;
    inbreedingRisk: number;
    carrierManagement: string[];
    testingPriorities: string[];
  };
  
  // Lineage tracing
  riskLineage: {
    snpId: string;
    originAnimal: string;
    propagationPath: string[];
    currentCarriers: string[];
  }[];
}

export interface RiskPanel {
  panelId: string;
  panelName: string;
  description: string;
  version: string;
  
  // Panel composition
  totalMarkers: number;
  markerCategories: {
    category: string;
    count: number;
    markers: string[];
  }[];
  
  // Included risks
  includedRisks: GeneticRisk[];
  
  // Panel statistics
  panelStatistics: {
    speciesCoverage: string[];
    breedSpecific: boolean;
    evidenceDistribution: {
      level: string;
      count: number;
      percentage: number;
    }[];
    severityDistribution: {
      severity: string;
      count: number;
      percentage: number;
    }[];
  };
  
  // Performance metrics
  performance: {
    sensitivity: number;
    specificity: number;
    positivePredicativeValue: number;
    negativePredicativeValue: number;
  };
  
  // Panel metadata
  createdBy: string;
  createdAt: string;
  lastUpdated: string;
  validatedBy?: string;
  validationDate?: string;
  
  // Usage statistics
  usage: {
    totalTests: number;
    laboratories: string[];
    populations: string[];
  };
  
  // Panel versions
  versionHistory: {
    version: string;
    changes: string;
    date: string;
    author: string;
  }[];
}

export interface MatingRiskAssessment {
  assessmentId: string;
  maleId: string;
  femaleId: string;
  
  // Parental risk profiles
  maleProfile: AnimalRiskProfile;
  femaleProfile: AnimalRiskProfile;
  
  // Offspring risk predictions
  offspringRisk: {
    snpId: string;
    traitAffected: string;
    clearProbability: number;
    carrierProbability: number;
    affectedProbability: number;
    riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  }[];
  
  // Overall mating assessment
  overallRisk: 'Acceptable' | 'Caution' | 'High_risk' | 'Not_recommended';
  riskScore: number; // 0-100
  
  // Specific concerns
  concerns: {
    type: 'Lethal_combination' | 'High_carrier_risk' | 'Multiple_defects' | 'Poor_genetic_diversity';
    description: string;
    severity: 'Warning' | 'Caution' | 'Critical';
    affectedTraits: string[];
  }[];
  
  // Recommendations
  recommendations: {
    proceed: boolean;
    conditions: string[];
    alternativeMates: string[];
    requiredTesting: string[];
    monitoringPlan: string[];
  };
  
  // Expected genetic merit
  expectedGeneticMerit: {
    overallScore: number;
    traitScores: {
      trait: string;
      score: number;
      confidence: number;
    }[];
  };
  
  // Inbreeding analysis
  inbreedingAnalysis: {
    coefficient: number;
    riskLevel: 'Low' | 'Moderate' | 'High';
    implications: string[];
  };
  
  // Assessment metadata
  assessedBy: string;
  assessmentDate: string;
  validUntil: string;
  confidence: number;
}

export interface PopulationRiskMetrics {
  populationId: string;
  populationName: string;
  species: string;
  breed?: string;
  
  // Population composition
  totalAnimals: number;
  maleCount: number;
  femaleCount: number;
  
  // Risk distribution
  riskDistribution: {
    riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
    count: number;
    percentage: number;
    animals: string[];
  }[];
  
  // Carrier frequencies
  carrierFrequencies: {
    snpId: string;
    traitAffected: string;
    clearFrequency: number;
    carrierFrequency: number;
    affectedFrequency: number;
    alleleFrequency: number;
  }[];
  
  // Population health metrics
  healthMetrics: {
    geneticDiversity: number;
    inbreedingLevel: number;
    effectivePopulationSize: number;
    geneticLoad: number;
  };
  
  // Risk trends
  riskTrends: {
    timePoint: string;
    riskScore: number;
    carrierCount: number;
    affectedCount: number;
  }[];
  
  // Management recommendations
  managementRecommendations: {
    priority: 'High' | 'Medium' | 'Low';
    action: string;
    rationale: string;
    timeline: string;
  }[];
  
  // Genetic bottlenecks
  geneticBottlenecks: {
    snpId: string;
    description: string;
    frequency: number;
    impact: 'Severe' | 'Moderate' | 'Mild';
    recommendations: string[];
  }[];
}

export interface RiskAlert {
  alertId: string;
  alertType: 'New_carrier' | 'High_risk_mating' | 'Population_threshold' | 'Data_quality' | 'Validation_needed';
  severity: 'Info' | 'Warning' | 'Critical';
  
  // Alert content
  title: string;
  description: string;
  affectedEntities: string[]; // Animal IDs, SNP IDs, etc.
  
  // Risk details
  riskDetails: {
    snpId?: string;
    animalId?: string;
    populationId?: string;
    riskScore: number;
    threshold: number;
  };
  
  // Recommendations
  recommendedActions: {
    action: string;
    priority: 'Immediate' | 'High' | 'Medium' | 'Low';
    deadline?: string;
  }[];
  
  // Alert status
  status: 'New' | 'Acknowledged' | 'In_progress' | 'Resolved' | 'Dismissed';
  assignedTo?: string;
  
  // Timeline
  createdAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  
  // Follow-up
  followUpRequired: boolean;
  followUpDate?: string;
  relatedAlerts: string[];
}

export interface GeneticCounseling {
  counselingId: string;
  animalId: string;
  counselorId: string;
  
  // Session details
  sessionDate: string;
  sessionType: 'Risk_assessment' | 'Breeding_consultation' | 'Testing_recommendation' | 'Result_interpretation';
  
  // Genetic findings
  geneticFindings: {
    snpId: string;
    finding: string;
    significance: 'Benign' | 'Likely_benign' | 'Uncertain' | 'Likely_pathogenic' | 'Pathogenic';
    explanation: string;
  }[];
  
  // Risk communication
  riskCommunication: {
    riskLevel: string;
    probability: number;
    laypersonExplanation: string;
    visualAids: string[];
  };
  
  // Recommendations
  recommendations: {
    category: 'Testing' | 'Breeding' | 'Monitoring' | 'Treatment';
    recommendation: string;
    rationale: string;
    priority: 'High' | 'Medium' | 'Low';
  }[];
  
  // Follow-up plan
  followUpPlan: {
    nextSession?: string;
    testing?: string;
    monitoring?: string;
    breeding?: string;
  };
  
  // Documentation
  sessionNotes: string;
  clientQuestions: string[];
  resourcesProvided: string[];
  
  // Outcomes
  clientUnderstanding: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  clientSatisfaction: number; // 1-10
  
  // Legal and ethical
  consentObtained: boolean;
  confidentialityAgreed: boolean;
  disclosureAuthorization: boolean;
}

export interface RiskExportOptions {
  format: 'CSV' | 'Excel' | 'PDF' | 'JSON' | 'VCF';
  
  // Data inclusion
  includeCarrierMatrix: boolean;
  includeRiskProfiles: boolean;
  includeFamilyAnalysis: boolean;
  includePopulationMetrics: boolean;
  includeRecommendations: boolean;
  
  // Filtering options
  riskLevels: string[];
  animalIds?: string[];
  snpIds?: string[];
  traitCategories?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  
  // Report customization
  includeCharts: boolean;
  includeLineage: boolean;
  includeSummary: boolean;
  includeMethodology: boolean;
  
  // Confidentiality
  anonymize: boolean;
  removeIdentifiers: boolean;
  aggregateData: boolean;
  
  // Technical options
  compression: boolean;
  splitByCategory: boolean;
  includeMetadata: boolean;
}

export interface RiskValidation {
  validationId: string;
  snpId: string;
  validationType: 'Independent_cohort' | 'Functional_study' | 'Literature_review' | 'Cross_platform' | 'Family_segregation';
  
  // Validation study details
  studyDescription: string;
  sampleSize: number;
  methodology: string;
  platform: string;
  
  // Validation results
  validationResults: {
    confirmed: boolean;
    confidence: number;
    sensitivity: number;
    specificity: number;
    concordance: number;
  };
  
  // Statistical analysis
  statisticalAnalysis: {
    pValue: number;
    confidenceInterval: {
      lower: number;
      upper: number;
    };
    effectSize: number;
    powerAnalysis: number;
  };
  
  // Population validation
  populationValidation: {
    populationId: string;
    carrierFrequency: number;
    affectedFrequency: number;
    hardyWeinbergP: number;
    segregationPattern: string;
  }[];
  
  // Quality assessment
  qualityMetrics: {
    dataQuality: number;
    methodologyRating: number;
    replicationSuccess: boolean;
    biasAssessment: string;
  };
  
  // Recommendations
  recommendations: {
    useInPanel: boolean;
    confidenceLevel: string;
    requiredFollowUp: string[];
    clinicalInterpretation: string;
  };
  
  // Validation metadata
  validatedBy: string;
  validationDate: string;
  reviewedBy: string[];
  approvalStatus: 'Pending' | 'Approved' | 'Rejected' | 'Requires_revision';
  
  // Related validations
  relatedValidations: string[];
  supersedes?: string;
  supersededBy?: string;
}

export interface RiskFilters {
  // Animal filters
  animalIds?: string[];
  species?: string[];
  breeds?: string[];
  sexes?: string[];
  ageRanges?: string[];
  
  // Risk filters
  riskTypes?: string[];
  severityLevels?: string[];
  inheritancePatterns?: string[];
  carrierStatuses?: string[];
  riskScoreRange?: {
    min: number;
    max: number;
  };
  
  // Genetic filters
  chromosomes?: string[];
  genes?: string[];
  snpIds?: string[];
  alleleFrequencyRange?: {
    min: number;
    max: number;
  };
  
  // Evidence filters
  evidenceLevels?: string[];
  validationStatus?: string[];
  
  // Temporal filters
  testDateRange?: {
    start: string;
    end: string;
  };
  lastUpdatedRange?: {
    start: string;
    end: string;
  };
  
  // Quality filters
  minConfidence?: number;
  minCallQuality?: number;
  requireValidation?: boolean;
  
  // Family filters
  familyIds?: string[];
  generations?: number[];
  includeRelatives?: boolean;
  
  // Population filters
  populationIds?: string[];
  minPopulationSize?: number;
  
  // Clinical filters
  phenotypes?: string[];
  diseaseCategories?: string[];
  clinicalSignificance?: string[];
}

export interface RiskEvents {
  onAnimalSelect: (animalId: string) => void;
  onSNPSelect: (snpId: string) => void;
  onRiskLevelChange: (level: string) => void;
  onCarrierStatusChange: (status: string) => void;
  onMatingAssessment: (maleId: string, femaleId: string) => void;
  onFamilyAnalysis: (familyId: string) => void;
  onExportRequest: (options: RiskExportOptions) => void;
  onAlertAcknowledge: (alertId: string) => void;
  onValidationRequest: (snpId: string) => void;
  onCounselingSchedule: (animalId: string) => void;
} 