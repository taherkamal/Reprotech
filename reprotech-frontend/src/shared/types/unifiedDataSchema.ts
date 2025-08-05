// Unified Data Schema for Reprotech Platform
// This file establishes standardized data models across all modules

export type Species = 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'SWINE';
export type AnimalSex = 'MALE' | 'FEMALE';
export type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'LAB_SAMPLE' | 'REFERENCE' | 'RESEARCH' | 'GENOMIC_REF_BULL' | 'GENOMIC_REF_COW' | 'PARENTAGE_STANDARD' | 'KINSHIP_REFERENCE';
export type AnimalStatus = 'ACTIVE' | 'INACTIVE' | 'DECEASED' | 'RETIRED' | 'QUARANTINED' | 'SOLD' | 'TRANSFERRED';

// ============================================================================
// CORE UNIFIED ANIMAL SCHEMA
// ============================================================================

export interface UnifiedAnimalIdentifiers {
  // Primary identifiers
  id: string;                          // System UUID
  animalID: string;                    // Global permanent ID (SPP-YYYY-XXXX format)
  
  // Internal numbering system
  currentInternalNumber?: {
    id: string;
    internalNumber: string;
    isActive: boolean;
    assignedDate: string;
    branchId?: string;
    role?: AnimalRole;
  };
  
  // Legacy support
  internalNumberHistory: InternalNumberRecord[];
  
  // External identifiers
  microchip?: string;
  registrationNumber?: string;
  qrCode?: string;
}

export interface InternalNumberRecord {
  id: string;
  internalNumber: string;
  role: AnimalRole;
  branchId?: string;
  assignedDate: string;
  releasedDate?: string;
  assignedBy: string;
  releasedBy?: string;
  releaseReason?: string;
  isActive: boolean;
}

export interface UnifiedAnimalProfile {
  // Core identification
  identifiers: UnifiedAnimalIdentifiers;
  
  // Basic information
  name: string;
  species: Species;
  sex: AnimalSex;
  
  // Physical characteristics
  breed?: string;
  color?: string;
  weight?: number;                     // kg
  height?: number;                     // cm
  age?: number;                        // years
  dateOfBirth?: string;
  
  // Classification and purpose
  roles: AnimalRoleAssignment[];
  purpose?: 'Breeding' | 'Racing' | 'Dairy' | 'Meat' | 'Show' | 'Research';
  status: AnimalStatus;
  
  // Lineage and family
  lineage: AnimalLineage;
  
  // Ownership and location
  ownership: AnimalOwnership;
  
  // Cross-module data integration
  genomicProfile?: UnifiedGenomicProfile;
  reproductiveProfile?: UnifiedReproductiveProfile;
  phenotypeProfile?: UnifiedPhenotypeProfile;
  healthProfile?: UnifiedHealthProfile;
  workflowProfile?: UnifiedWorkflowProfile;
  
  // System metadata
  metadata: AnimalMetadata;
}

export interface AnimalRoleAssignment {
  role: AnimalRole;
  assignedAt: string;
  revokedAt?: string;
  assignedBy: string;
  notes?: string;
  isActive: boolean;
  branchId?: string;
  serviceType?: string;
}

export interface AnimalLineage {
  fatherID?: string;
  fatherName?: string;
  motherID?: string;
  motherName?: string;
  family?: string;
  generation?: number;
  inbreedingCoefficient?: number;
  offspringIDs?: string[];
  siblingIDs?: string[];
}

export interface AnimalOwnership {
  currentOwner?: string;
  customer?: CustomerReference;
  currentLocation?: string;
  yard?: string;
  facility?: string;
  assignedVet?: string;
  accountManager?: string;
}

export interface CustomerReference {
  id: string;
  customerID: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  category?: string;
  region?: string;
}

export interface AnimalMetadata {
  registrationDate: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
  version: number;
  notes?: string;
  images?: string[];
  tags?: string[];
}

// ============================================================================
// UNIFIED GENOMIC PROFILE
// ============================================================================

export interface UnifiedGenomicProfile {
  // SNP and genotype data
  snpData?: {
    hasSNPData: boolean;
    snpCount: number;
    callRate: number;
    qualityScore: number;
    beadChipID?: string;
    genotypingDate?: string;
    platform?: string;
    fileSize?: number;
  };
  
  // Parentage verification
  parentageVerification?: {
    paternityConfirmed: boolean;
    maternityConfirmed: boolean;
    parentageScore: number;
    conflictFlags: string[];
    verificationDate: string;
  };
  
  // Genetic risk assessment
  riskProfile?: {
    overallRiskScore: number;
    riskCategory: 'Low' | 'Moderate' | 'High' | 'Critical';
    carrierStatuses: CarrierStatus[];
    affectedCount: number;
    carrierCount: number;
    clearCount: number;
    lastAssessment: string;
  };
  
  // Breeding values and indices
  breedingValues?: {
    totalMeritIndex: number;
    percentileRank: number;
    reliability: number;
    indexScores: BreedingIndexScore[];
    lastCalculation: string;
  };
  
  // Trait predictions
  traitPredictions?: {
    [traitName: string]: {
      predictedValue: number;
      confidence: number;
      heritability: number;
      accuracy: number;
    };
  };
}

export interface CarrierStatus {
  markerID: string;
  geneName: string;
  chromosome: string;
  status: 'Clear' | 'Carrier' | 'Affected' | 'Unknown';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  inheritance: 'Recessive' | 'Dominant' | 'X-linked' | 'Polygenic';
  description: string;
}

export interface BreedingIndexScore {
  indexName: string;
  score: number;
  percentile: number;
  reliability: number;
  components: {
    trait: string;
    contribution: number;
    weight: number;
  }[];
}

// ============================================================================
// UNIFIED REPRODUCTIVE PROFILE
// ============================================================================

export interface UnifiedReproductiveProfile {
  // Current reproductive status
  currentStatus: {
    reproductiveStatus: 'ACTIVE' | 'MONITORING' | 'TREATMENT' | 'RECOVERY' | 'HOLD' | 'RETIRED';
    breedingReadiness: 'NOT_READY' | 'MONITOR' | 'READY' | 'OPTIMAL';
    cycleStage?: 'ANESTRUS' | 'PROESTRUS' | 'ESTRUS' | 'DIESTRUS';
    pregnancyStatus?: 'OPEN' | 'PREGNANT' | 'QUESTIONABLE' | 'POST_PARTUM';
    lastEstrus?: string;
    expectedNextEstrus?: string;
  };
  
  // Active workflow information
  activeWorkflow?: {
    id: string;
    templateName: string;
    currentStep: string;
    stepNumber: number;
    totalSteps: number;
    progress: number;
    status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
    startedDate: string;
    daysInWorkflow: number;
    nextAction?: string;
    expectedNextDate?: string;
  };
  
  // Latest ultrasound examination
  lastUltrasound?: UltrasoundExamination;
  
  // Recent injections and medications
  lastInjection?: InjectionRecord;
  currentMedications?: MedicationRecord[];
  
  // Reproductive history and performance
  reproductiveHistory: ReproductiveHistory;
  
  // Scheduled examinations and procedures
  scheduledEvents: ScheduledReproductiveEvent[];
  
  // Performance metrics
  performanceMetrics: ReproductivePerformanceMetrics;
}

export interface UltrasoundExamination {
  id: string;
  examDate: string;
  daysAgo: number;
  examType: 'ROUTINE' | 'PREGNANCY_CHECK' | 'FOLLICLE_MONITORING' | 'POST_PROCEDURE';
  
  // Ovarian findings
  leftOvary: {
    follicleCount: number;
    follicles: number[];
    dominantFollicle?: number;
    clPresent: boolean;
    clSize?: number;
    clQuality?: string;
  };
  
  rightOvary: {
    follicleCount: number;
    follicles: number[];
    dominantFollicle?: number;
    clPresent: boolean;
    clSize?: number;
    clQuality?: string;
  };
  
  // Uterine status
  uterineStatus: {
    endometritis: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
    endometrialThickness: number;
    tone: 'POOR' | 'FAIR' | 'GOOD' | 'EXCELLENT';
    fluid: boolean;
    cervixCondition?: string;
  };
  
  // Assessment and recommendations
  overallAssessment: string;
  breedingReadiness: string;
  veterinarian: string;
  nextRecommendedExam?: string;
  notes?: string;
}

export interface InjectionRecord {
  id: string;
  injectionDate: string;
  medication: string;
  dosage: string;
  route: 'IM' | 'IV' | 'SC' | 'EPIDURAL';
  administeredBy: string;
  purpose: string;
  nextDue?: string;
  status: 'COMPLETED' | 'PENDING' | 'OVERDUE' | 'CANCELLED';
}

export interface MedicationRecord {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  route: string;
  startDate: string;
  endDate?: string;
  purpose: string;
  prescribedBy: string;
  isActive: boolean;
}

export interface ReproductiveHistory {
  // Overall statistics
  totalCycles: number;
  successRate: number;
  
  // Procedure counts
  totalOPUProcedures: number;
  totalFlushingProcedures: number;
  totalEmbryoTransfers: number;
  totalAIBreedings: number;
  totalNaturalBreedings: number;
  
  // Embryo statistics
  totalEmbryosCollected: number;
  totalEmbryosTransferred: number;
  successfulTransfers: number;
  averageEmbryosPerFlush: number;
  
  // Pregnancy outcomes
  totalPregnancies: number;
  livebirths: number;
  abortions: number;
  stillbirths: number;
  
  // Quality metrics
  averageEmbryoQuality: number;
  bestPerformingProtocol?: string;
  lastSuccessfulBreeding?: string;
}

export interface ScheduledReproductiveEvent {
  id: string;
  eventType: 'ULTRASOUND' | 'INJECTION' | 'BREEDING' | 'OPU' | 'FLUSH' | 'TRANSFER' | 'PREGNANCY_CHECK';
  scheduledDate: string;
  daysUntil: number;
  assignedVet: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  isOverdue: boolean;
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
}

export interface ReproductivePerformanceMetrics {
  workflowSuccessRate: number;
  totalProcedures: number;
  successfulProcedures: number;
  averageCycleLength: number;
  conceptionRate: number;
  embryoSurvivalRate: number;
  lastActivityDate: string;
  performanceRank?: number;
  benchmarkComparison?: {
    aboveAverage: boolean;
    percentile: number;
    comparedToTotal: number;
  };
}

// ============================================================================
// UNIFIED PHENOTYPE PROFILE
// ============================================================================

export interface UnifiedPhenotypeProfile {
  // Physical measurements
  measurements?: {
    [measurementType: string]: {
      value: number;
      unit: string;
      measuredDate: string;
      measuredBy: string;
      standardScore?: number;
      percentile?: number;
    };
  };
  
  // Morphological assessments
  morphology?: {
    overallScore: number;
    conformation: 'POOR' | 'FAIR' | 'GOOD' | 'EXCELLENT';
    locomotion: 'POOR' | 'FAIR' | 'GOOD' | 'EXCELLENT';
    temperament: 'POOR' | 'FAIR' | 'GOOD' | 'EXCELLENT';
    assessmentDate: string;
    assessor: string;
  };
  
  // Trait evaluations
  traitEvaluations?: {
    [traitName: string]: {
      phenotypicValue: number;
      standardizedScore: number;
      percentileRank: number;
      evaluationDate: string;
      evaluator: string;
      methodology: string;
    };
  };
  
  // Growth performance
  growthData?: {
    birthWeight?: number;
    weaningWeight?: number;
    currentWeight: number;
    averageDailyGain?: number;
    weightHistory: WeightRecord[];
    growthCurve?: 'BELOW_AVERAGE' | 'AVERAGE' | 'ABOVE_AVERAGE' | 'EXCEPTIONAL';
  };
  
  // Environmental adaptations
  adaptationTraits?: {
    heatTolerance: number;
    diseaseResistance: number;
    feedEfficiency: number;
    fertilityIndex: number;
    maternalAbility: number;
  };
}

export interface WeightRecord {
  date: string;
  weight: number;
  bodyConditionScore?: number;
  measuredBy: string;
  notes?: string;
}

// ============================================================================
// UNIFIED HEALTH PROFILE
// ============================================================================

export interface UnifiedHealthProfile {
  // Current health status
  currentHealth: {
    overallStatus: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';
    lastVetCheck: string;
    nextScheduledCheck?: string;
    activeConditions: string[];
    currentMedications: MedicationRecord[];
  };
  
  // Vaccination records
  vaccinations: VaccinationRecord[];
  
  // Medical history
  medicalHistory: MedicalEvent[];
  
  // Laboratory results
  labResults: LabResult[];
  
  // Health monitoring
  vitalSigns?: {
    temperature?: number;
    heartRate?: number;
    respiratoryRate?: number;
    bloodPressure?: string;
    lastRecorded: string;
  };
}

export interface VaccinationRecord {
  id: string;
  vaccine: string;
  administeredDate: string;
  administeredBy: string;
  batchNumber?: string;
  manufacturer?: string;
  nextDue?: string;
  notes?: string;
}

export interface MedicalEvent {
  id: string;
  eventType: 'ILLNESS' | 'INJURY' | 'SURGERY' | 'TREATMENT' | 'ROUTINE_CHECK';
  eventDate: string;
  diagnosis?: string;
  treatment?: string;
  outcome: 'RESOLVED' | 'ONGOING' | 'CHRONIC' | 'UNKNOWN';
  treatingVet: string;
  notes?: string;
}

export interface LabResult {
  id: string;
  testType: string;
  testDate: string;
  results: {
    [parameter: string]: {
      value: number | string;
      unit?: string;
      referenceRange?: string;
      status: 'NORMAL' | 'ABNORMAL' | 'CRITICAL' | 'PENDING';
    };
  };
  interpretedBy: string;
  recommendations?: string;
}

// ============================================================================
// UNIFIED WORKFLOW PROFILE
// ============================================================================

export interface UnifiedWorkflowProfile {
  // Current workflows
  activeWorkflows: WorkflowInstance[];
  
  // Workflow history
  workflowHistory: WorkflowInstance[];
  
  // Scheduling and tasks
  scheduledTasks: ScheduledTask[];
  
  // Performance tracking
  workflowPerformance: WorkflowPerformanceMetrics;
  
  // Integration status
  moduleIntegration: ModuleIntegrationStatus;
}

export interface WorkflowInstance {
  id: string;
  templateId: string;
  templateName: string;
  workflowType: 'REPRODUCTIVE' | 'HEALTH' | 'RESEARCH' | 'CUSTOM';
  currentStep: string;
  stepNumber: number;
  totalSteps: number;
  progress: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  startedDate: string;
  expectedCompletionDate?: string;
  actualCompletionDate?: string;
  assignedTeam: string[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  tags?: string[];
}

export interface ScheduledTask {
  id: string;
  taskType: string;
  scheduledDate: string;
  estimatedDuration: number;
  assignedTo: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE' | 'CANCELLED';
  dependsOn?: string[];
  relatedWorkflow?: string;
}

export interface WorkflowPerformanceMetrics {
  totalWorkflowsCompleted: number;
  averageCompletionTime: number;
  successRate: number;
  onTimeCompletion: number;
  mostUsedTemplate: string;
  performanceRank: number;
  efficiencyScore: number;
}

export interface ModuleIntegrationStatus {
  connectedModules: string[];
  dataSync: {
    [moduleName: string]: {
      lastSyncDate: string;
      syncStatus: 'SUCCESS' | 'FAILED' | 'PENDING' | 'ERROR';
      recordCount: number;
      errorCount: number;
    };
  };
  crossModuleLinks: {
    embryoManagement: number;
    semenManagement: number;
    labResults: number;
    healthRecords: number;
    genomicData: number;
  };
}

// ============================================================================
// SAMPLE AND TISSUE MANAGEMENT INTEGRATION
// ============================================================================

export interface UnifiedSampleProfile {
  // Embryo samples
  embryoSamples: EmbryoSampleRecord[];
  
  // Semen samples
  semenSamples: SemenSampleRecord[];
  
  // Tissue and genetic samples
  tissueSamples: TissueSampleRecord[];
  
  // Sample statistics
  sampleStatistics: SampleStatistics;
}

export interface EmbryoSampleRecord {
  id: string;
  embryoID: string;
  donorID: string;
  sireID?: string;
  collectionDate: string;
  currentStage: string;
  qualityGrade: string;
  morphologyScore: number;
  viabilityScore: number;
  storageLocation: string;
  storageTemperature: number;
  transferEligible: boolean;
  transferDate?: string;
  recipientID?: string;
  pregnancyOutcome?: string;
  status: 'IN_CULTURE' | 'FROZEN' | 'TRANSFERRED' | 'DISCARDED';
}

export interface SemenSampleRecord {
  id: string;
  collectionDate: string;
  collectionMethod: string;
  volume: number;
  concentration: number;
  motility: number;
  morphology: number;
  viability: number;
  storageLocation: string;
  storageTemperature: number;
  usageHistory: SemenUsageRecord[];
  status: 'FRESH' | 'FROZEN' | 'USED' | 'DISCARDED';
}

export interface SemenUsageRecord {
  usageDate: string;
  usageType: 'AI' | 'IVF' | 'ICSI';
  recipientID: string;
  outcome?: string;
  notes?: string;
}

export interface TissueSampleRecord {
  id: string;
  sampleType: 'BLOOD' | 'HAIR' | 'TISSUE' | 'DNA' | 'RNA';
  collectionDate: string;
  storageLocation: string;
  usedFor: 'GENOMIC_ANALYSIS' | 'DISEASE_TESTING' | 'RESEARCH' | 'BACKUP';
  processingStatus: 'RAW' | 'PROCESSED' | 'ANALYZED' | 'ARCHIVED';
  results?: string;
}

export interface SampleStatistics {
  totalSamples: number;
  embryoCount: number;
  semenDoses: number;
  tissueCount: number;
  storageUtilization: number;
  qualityDistribution: {
    [grade: string]: number;
  };
}

// ============================================================================
// WARNING AND ALERT SYSTEM
// ============================================================================

export interface UnifiedWarningSystem {
  activeWarnings: AnimalWarning[];
  warningHistory: AnimalWarning[];
  alertPreferences: AlertPreference[];
  escalationRules: EscalationRule[];
}

export interface AnimalWarning {
  id: string;
  type: 'HEALTH' | 'REPRODUCTIVE' | 'WORKFLOW' | 'GENOMIC' | 'ADMINISTRATIVE';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  description?: string;
  triggeredAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  autoResolve: boolean;
  relatedModule: string;
  actionRequired: boolean;
  suggestedActions?: string[];
}

export interface AlertPreference {
  warningType: string;
  deliveryMethod: 'EMAIL' | 'SMS' | 'DASHBOARD' | 'PUSH';
  enabled: boolean;
  recipients: string[];
}

export interface EscalationRule {
  warningType: string;
  severity: string;
  escalateAfterHours: number;
  escalateTo: string[];
  autoEscalate: boolean;
}

// ============================================================================
// CROSS-MODULE LINKAGE SYSTEM
// ============================================================================

export interface CrossModuleLinkage {
  // Links to other animals
  relatedAnimals: {
    offspring: string[];
    parents: string[];
    siblings: string[];
    mates: string[];
  };
  
  // Links to procedures and events
  procedureLinks: {
    reproductiveProcedures: string[];
    healthProcedures: string[];
    genomicProcedures: string[];
    researchProcedures: string[];
  };
  
  // Links to samples and materials
  materialLinks: {
    embryos: string[];
    semen: string[];
    tissues: string[];
    DNA: string[];
  };
  
  // Links to research and studies
  researchLinks: {
    activeStudies: string[];
    completedStudies: string[];
    publications: string[];
  };
  
  // Financial and commercial links
  commercialLinks: {
    contracts: string[];
    invoices: string[];
    services: string[];
    transfers: string[];
  };
}

// ============================================================================
// VALIDATION AND QUALITY CONTROL
// ============================================================================

export interface DataValidationResult {
  isValid: boolean;
  validationDate: string;
  validatedBy: string;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  qualityScore: number;
  completenessScore: number;
  consistencyScore: number;
}

export interface ValidationError {
  field: string;
  errorType: 'MISSING' | 'INVALID' | 'INCONSISTENT' | 'DUPLICATE';
  message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  suggestion?: string;
}

export interface ValidationWarning {
  field: string;
  warningType: 'UNUSUAL_VALUE' | 'INCOMPLETE' | 'OUTDATED' | 'CONFLICTING';
  message: string;
  suggestion?: string;
}

// ============================================================================
// MAIN UNIFIED ANIMAL INTERFACE
// ============================================================================

export interface UnifiedAnimal extends UnifiedAnimalProfile {
  // Additional integrated profiles
  sampleProfile?: UnifiedSampleProfile;
  warningSystem?: UnifiedWarningSystem;
  crossModuleLinks?: CrossModuleLinkage;
  validationResult?: DataValidationResult;
  
  // Computed properties
  overallHealthScore: number;
  reproductiveEfficiency: number;
  genomicMerit: number;
  economicValue: number;
  
  // Integration status
  lastDataSync: string;
  syncStatus: 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'PENDING';
  moduleVersions: {
    [moduleName: string]: string;
  };
}

// ============================================================================
// HELPER TYPES AND UTILITIES
// ============================================================================

export type ModuleName = 
  | 'animal_management'
  | 'reproductive_management' 
  | 'genomic_intelligence'
  | 'phenotype_catalog'
  | 'health_management'
  | 'workflow_management'
  | 'sample_management'
  | 'embryo_management'
  | 'semen_management'
  | 'laboratory'
  | 'clinical_hub'
  | 'integration_hub';

export interface ModuleDataStatus {
  module: ModuleName;
  hasData: boolean;
  recordCount: number;
  lastUpdated: string;
  dataQuality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  syncStatus: 'CURRENT' | 'STALE' | 'ERROR' | 'MISSING';
}

export interface UnifiedDataQuery {
  animalIDs?: string[];
  species?: Species[];
  roles?: AnimalRole[];
  status?: AnimalStatus[];
  includeModules?: ModuleName[];
  excludeModules?: ModuleName[];
  includeInactive?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  qualityThreshold?: number;
}

export interface UnifiedDataResponse {
  animals: UnifiedAnimal[];
  totalCount: number;
  moduleStatus: ModuleDataStatus[];
  queryTime: number;
  lastSync: string;
  dataQuality: number;
} 