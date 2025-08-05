// Embryo Transfer Module - Comprehensive Type System
// Phase 3: Advanced Transfer Management with Analytics Dashboard
// Step 3: Enhanced with Internal Number & HR Integration

// Step 3: Enhanced types for internal number and HR integration
export type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
export type ETProcedureType = 'ET' | 'ET_FRESH' | 'ET_FROZEN' | 'ET_SURGICAL' | 'ET_RESEARCH';
export type ETServiceType = 'ET_STANDARD' | 'ET_PREMIUM' | 'ET_RESEARCH' | 'ET_ULTRASOUND_GUIDED';
export type TransferStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED';

export interface TransferRecord {
  // Core Identification
  id: string;
  transferId: string;
  internalNumber: string; // Main identification using internal numbers
  embryoId: string;
  recipientId: string;
  recipientInternalNumber: string;
  
  // Step 3: Enhanced animal identification with internal numbers
  recipientRole: AnimalRole; // Animal role for this procedure
  branchId: string; // Branch where procedure is performed
  
  // Donor Information
  donorId: string;
  donorName: string;
  donorInternalNumber: string;
  donorBreed: string;
  // Step 3: Enhanced donor tracking
  donorRole: AnimalRole;
  
  // Sire Information
  sireId: string;
  sireName: string;
  sireInternalNumber: string;
  sireBreed: string;
  // Step 3: Enhanced sire tracking
  sireRole: AnimalRole;
  
  // Embryo Details
  embryoGrade: string;
  embryoStage: 'MORULA' | 'EARLY_BLASTOCYST' | 'BLASTOCYST' | 'EXPANDED_BLASTOCYST' | 'HATCHING_BLASTOCYST' | 'HATCHED_BLASTOCYST';
  embryoDay: number;
  
  // Recipient Information
  recipientName: string;
  recipientBreed: string;
  recipientAge: number;
  recipientWeight: number;
  recipientBCS: number; // Body Condition Score 1-9
  
  // Synchronization Data
  synchronizationProtocol: 'CIDR_PGF' | 'OVSYNCH' | 'HEATSYNCH' | 'COSYNCH' | 'NATURAL_CYCLE';
  synchronizationDay: number;
  lastEstrus: Date;
  ovulationTiming: 'CONFIRMED' | 'ESTIMATED' | 'UNKNOWN';
  
  // Transfer Procedure
  transferDate: Date;
  transferTime: string;
  
  // Step 3: Enhanced HR integration with technician tracking
  veterinarian: string; // Legacy field - kept for backward compatibility
  technician: string; // Legacy field - kept for backward compatibility
  
  // New Step 3 fields for HR integration
  performedBy: string; // Primary technician ID from HR
  verifiedBy?: string; // Secondary technician ID from HR (optional)
  serviceId: ETServiceType; // Service type for billing/tracking
  procedureType: ETProcedureType; // Specific procedure variant
  
  // Technician information from HR
  primaryTechnician?: {
    id: string;
    employeeId: string;
    fullName: string;
    title: string;
    department: string;
    specialization?: string;
    branchId?: string;
    branchName?: string;
    level?: string;
  };
  
  secondaryTechnician?: {
    id: string;
    employeeId: string;
    fullName: string;
    title: string;
    department: string;
    specialization?: string;
    branchId?: string;
    branchName?: string;
    level?: string;
  };
  
  transferMethod: 'SURGICAL' | 'NON_SURGICAL_CERVICAL' | 'NON_SURGICAL_TRANSCERVICAL';
  transferSite: 'LEFT_HORN' | 'RIGHT_HORN' | 'UTERINE_BODY';
  
  // Procedure Details
  cervixCondition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  transferDifficulty: 'EASY' | 'MODERATE' | 'DIFFICULT' | 'VERY_DIFFICULT';
  bloodInMucus: boolean;
  transferDepth: number; // cm
  
  // Medication & Treatments
  sedation: boolean;
  sedationType?: string;
  antibiotics: boolean;
  antibioticType?: string;
  progesterone: boolean;
  progesteroneType?: string;
  
  // Environmental Conditions
  weather: 'SUNNY' | 'CLOUDY' | 'RAINY' | 'WINDY' | 'HOT' | 'COLD';
  temperature: number;
  humidity: number;
  stress_level: 'LOW' | 'MODERATE' | 'HIGH';
  
  // Quality Control
  embryoThawTime?: Date;
  embryoViabilityPost: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  transferQuality: 'OPTIMAL' | 'GOOD' | 'SUBOPTIMAL' | 'POOR';
  
  // Pregnancy & Follow-up Management
  pregnancyAge: number; // Transfer date + 8 days
  followUpDates: {
    day15: Date;
    day30: Date;
    day45: Date;
    day60: Date;
  };
  nextFollowUp?: Date; // Next scheduled follow-up
  
  // Customer Reporting (60+ days)
  needsCustomerReport: boolean;
  customerReportSent: boolean;
  
  // Legacy Monitoring Schedule (maintained for compatibility)
  pregnancyCheck1: Date; // Day 30-35
  pregnancyCheck2?: Date; // Day 60-65
  pregnancyCheck3?: Date; // Day 90-100
  
  // Pregnancy Tracking System - NEW
  pregnancyTracking: PregnancyTracking;
  
  // Results & Outcomes
  pregnancyStatus: 'PREGNANT' | 'OPEN' | 'PENDING' | 'LOST' | 'UNKNOWN';
  pregnancyRate: number;
  birthOutcome?: 'LIVE_BIRTH' | 'STILLBORN' | 'ABORTED' | 'PENDING';
  calfWeight?: number;
  calfSex?: 'MALE' | 'FEMALE';
  
  // Financial
  transferCost: number;
  recipientCost: number;
  totalCost: number;
  
  // Research & Notes
  researchProject?: string;
  specialNotes: string;
  complications: string[];
  followUpRequired: boolean;
  
  // Step 3: Enhanced audit trail and traceability
  timestamp: string; // ISO timestamp for precise tracking
  validationPassed?: boolean; // Whether validation checks passed
  validatedAt?: string; // When validation was performed
  validationWarnings?: string[]; // Any validation warnings
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  status: TransferStatus;
}

export interface RecipientRecord {
  id: string;
  animalId: string;
  name: string;
  species: 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE';
  breed: string;
  age: number;
  weight: number;
  bodyConditionScore: number;
  
  // Step 3: Enhanced recipient tracking with internal numbers
  internalNumber?: string;
  role: AnimalRole;
  branchId?: string;
  branchName?: string;
  
  // Reproductive History
  totalTransfers: number;
  successfulPregnancies: number;
  pregnancyRate: number;
  lastTransferDate?: Date;
  lastCalvingDate?: Date;
  
  // Current Status
  currentStatus: 'AVAILABLE' | 'SYNCHRONIZED' | 'READY' | 'TRANSFERRED' | 'PREGNANT' | 'CALVED' | 'RETIRED';
  synchronizationProtocol?: string;
  synchronizationDay?: number;
  readinessScore: number; // 0-100
  
  // Embryo Assignment Tracking
  assignedToEmbryo?: boolean; // Whether this recipient is assigned to an embryo
  assignedEmbryoId?: string; // ID of the assigned embryo if any
  assignmentDate?: Date; // When the assignment was made
  
  // Health Metrics
  healthStatus: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  lastVetCheck: Date;
  vaccinations: string[];
  currentMedications: string[];
  
  // Location & Management
  currentLocation: string;
  owner: string;
  manager: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface TransferAnalytics {
  // Success Rates
  overallSuccessRate: number;
  monthlySuccessRate: number;
  veterinarianSuccessRates: { [key: string]: number };
  
  // Step 3: Enhanced analytics with internal number tracking
  technicianSuccessRates: { [key: string]: number };
  branchSuccessRates: { [key: string]: number };
  serviceTypeSuccessRates: { [key: string]: number };
  procedureTypeSuccessRates: { [key: string]: number };
  
  // Trend Analysis
  monthlyTrends: {
    month: string;
    transfers: number;
    pregnancies: number;
    successRate: number;
    // Step 3: Enhanced monthly tracking
    transfersByBranch: Record<string, number>;
    transfersByRole: Record<AnimalRole, number>;
  }[];
  
  // Quality Metrics
  embryoGradeSuccess: { [key: string]: number };
  transferMethodSuccess: { [key: string]: number };
  recipientAgeSuccess: { [key: string]: number };
  
  // Performance Indicators
  averageTransferTime: number;
  averageCost: number;
  complicationRate: number;
  retryRate: number;
  
  // Step 3: Enhanced performance tracking
  technicianPerformance: Record<string, {
    transfers: number;
    successRate: number;
    averageCost: number;
    complications: number;
  }>;
  
  // Comparative Analysis
  industryBenchmark: number;
  facilityRanking: number;
  improvementTrends: number;
}

export interface TransferDashboardStats {
  // Current Period
  totalTransfers: number;
  successfulTransfers: number;
  pendingResults: number;
  scheduledTransfers: number;
  
  // Success Metrics
  currentSuccessRate: number;
  targetSuccessRate: number;
  industryAverage: number;
  
  // Quality Distribution
  gradeAEmbryos: number;
  gradeBEmbryos: number;
  gradeCEmbryos: number;
  
  // Recent Activity
  transfersToday: number;
  transfersThisWeek: number;
  transfersThisMonth: number;
  
  // Alerts & Notifications
  urgentFollowUps: number;
  overdueCheckups: number;
  availableRecipients: number;
  
  // New Follow-up & Reporting Metrics
  pendingFollowUps: number; // Next 7 days
  customerReportsNeeded: number; // 60+ days transfers
  
  // Step 3: Enhanced dashboard metrics
  transfersByBranch: Record<string, number>;
  transfersByServiceType: Record<ETServiceType, number>;
  transfersByProcedureType: Record<ETProcedureType, number>;
  activeTechnicians: number;
  technicianWorkload: Record<string, number>;
}

export interface TransferFilters {
  dateRange?: {
    start: Date;
    end: Date;
  };
  veterinarian?: string[];
  recipientBreed?: string[];
  embryoGrade?: string[];
  transferMethod?: string[];
  pregnancyStatus?: string[];
  transferStatus?: string[];
  species?: string[];
  successRateRange?: {
    min: number;
    max: number;
  };
  
  // Step 3: Enhanced filtering options
  recipientInternalNumber?: string;
  donorInternalNumber?: string;
  sireInternalNumber?: string;
  animalRole?: AnimalRole[];
  branchId?: string[];
  performedBy?: string[];
  verifiedBy?: string[];
  serviceId?: ETServiceType[];
  procedureType?: ETProcedureType[];
}

export interface TransferExportData {
  format: 'CSV' | 'EXCEL' | 'PDF' | 'JSON';
  includeFields: string[];
  filters: TransferFilters;
  dateRange: {
    start: Date;
    end: Date;
  };
  includeAnalytics: boolean;
  
  // Step 3: Enhanced export options
  includeInternalNumbers: boolean;
  includeHRData: boolean;
  includeBranchData: boolean;
  includeServiceData: boolean;
}

// Step 3: Enhanced form data interfaces
export interface TransferFormData {
  // Animal identification with internal numbers
  recipientInternalNumber: string;
  donorInternalNumber: string;
  sireInternalNumber: string;
  recipientRole: AnimalRole;
  donorRole: AnimalRole;
  sireRole: AnimalRole;
  branchId: string;
  
  // Embryo details
  embryoId: string;
  embryoGrade: string;
  embryoStage: string;
  embryoDay: number;
  
  // Transfer details
  transferDate: Date;
  transferTime: string;
  transferMethod: string;
  transferSite: string;
  
  // HR integration
  performedBy: string;
  verifiedBy?: string;
  serviceId: ETServiceType;
  procedureType: ETProcedureType;
  
  // Procedure details
  synchronizationProtocol: string;
  synchronizationDay: number;
  cervixCondition: string;
  transferDifficulty: string;
  
  // Medications and treatments
  sedation: boolean;
  sedationType?: string;
  antibiotics: boolean;
  antibioticType?: string;
  progesterone: boolean;
  progesteroneType?: string;
  
  // Quality control
  embryoThawTime?: Date;
  embryoViabilityPost: string;
  transferQuality: string;
  
  // Notes and complications
  specialNotes: string;
  complications: string[];
  
  // Validation and audit
  validationPassed?: boolean;
  validatedAt?: string;
  validationWarnings?: string[];
}

// Step 3: Enhanced procedure logging interface
export interface TransferProcedureLog {
  id: string;
  transferId: string;
  // Internal number as primary identifier
  recipientInternalNumber: string;
  donorInternalNumber: string;
  sireInternalNumber: string;
  recipientRole: AnimalRole;
  donorRole: AnimalRole;
  sireRole: AnimalRole;
  // HR integration
  technicianId: string; // performed_by
  verifiedBy?: string; // verified_by (optional)
  // Service and procedure tracking
  serviceId: ETServiceType;
  procedureType: ETProcedureType;
  // Branch for multi-location traceability
  branchId: string;
  // Timestamps and status
  timestamp: string;
  status: TransferStatus;
  pregnancyStatus: string;
  // Audit trail
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Constants
export const TRANSFER_METHODS = [
  'SURGICAL',
  'NON_SURGICAL_CERVICAL', 
  'NON_SURGICAL_TRANSCERVICAL'
] as const;

export const EMBRYO_STAGES = [
  'MORULA',
  'EARLY_BLASTOCYST',
  'BLASTOCYST', 
  'EXPANDED_BLASTOCYST',
  'HATCHING_BLASTOCYST',
  'HATCHED_BLASTOCYST'
] as const;

export const SYNCHRONIZATION_PROTOCOLS = [
  'CIDR_PGF',
  'OVSYNCH', 
  'HEATSYNCH',
  'COSYNCH',
  'NATURAL_CYCLE'
] as const;

export const TRANSFER_QUALITY_GRADES = [
  'OPTIMAL',
  'GOOD',
  'SUBOPTIMAL', 
  'POOR'
] as const;

export const PREGNANCY_STATUSES = [
  'PREGNANT',
  'OPEN',
  'PENDING',
  'LOST',
  'UNKNOWN'
] as const;

export const SPECIES_OPTIONS = [
  'BOVINE',
  'EQUINE', 
  'CAMEL',
  'OVINE',
  'CAPRINE'
] as const;

// Step 3: Enhanced constants for new fields
export const ANIMAL_ROLES: AnimalRole[] = ['DONOR', 'RECIPIENT', 'SIRE', 'BREEDING', 'OTHER'];
export const ET_PROCEDURE_TYPES: ETProcedureType[] = ['ET', 'ET_FRESH', 'ET_FROZEN', 'ET_SURGICAL', 'ET_RESEARCH'];
export const ET_SERVICE_TYPES: ETServiceType[] = ['ET_STANDARD', 'ET_PREMIUM', 'ET_RESEARCH', 'ET_ULTRASOUND_GUIDED'];
export const TRANSFER_STATUSES: TransferStatus[] = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED'];

// Step 3: Service configuration for billing and tracking
export interface ETServiceConfig {
  id: ETServiceType;
  name: string;
  description: string;
  baseCost: number;
  currency: string;
  estimatedDuration: number; // minutes
  requiredCertifications: string[];
  equipmentRequired: string[];
  isActive: boolean;
  includesUltrasound: boolean;
  includesFollowUp: boolean;
}

// Step 3: Procedure template for standardization
export interface ETProcedureTemplate {
  id: string;
  procedureType: ETProcedureType;
  serviceId: ETServiceType;
  name: string;
  description: string;
  steps: string[];
  requiredEquipment: string[];
  estimatedDuration: number;
  prerequisites: string[];
  postProcedureInstructions: string[];
  isActive: boolean;
}

// Step 3: Enhanced audit and compliance tracking
export interface TransferAuditLog {
  id: string;
  transferId: string;
  recipientInternalNumber: string;
  donorInternalNumber: string;
  sireInternalNumber: string;
  action: 'CREATED' | 'UPDATED' | 'COMPLETED' | 'CANCELLED' | 'PREGNANCY_CONFIRMED' | 'PREGNANCY_LOST';
  performedBy: string;
  timestamp: string;
  changes?: Record<string, any>;
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
}

// Pregnancy Checkpoint Types - NEW PREGNANCY TRACKING SYSTEM
export interface PregnancyCheckpoint {
  id: string;
  title: string;
  scheduledDate: Date;
  actualDate?: Date;
  performed: boolean;
  result: 'PREGNANT' | 'NOT_PREGNANT' | 'RECHECK' | 'UNKNOWN' | 'DELIVERED' | 'ABORTED' | 'DIED';
  confidence?: number; // 0-100%
  notes: string;
  updatedBy?: string;
  updatedAt?: Date;
  daysFromTransfer: number;
  isParturition?: boolean;
  expectedDate?: Date; // For parturition
  complications?: string[];
  followUpRequired?: boolean;
  nextCheckDate?: Date;
}

export interface PregnancyTracking {
  checkpoints: PregnancyCheckpoint[];
  currentStatus: 'PENDING' | 'PREGNANT' | 'NOT_PREGNANT' | 'DELIVERED' | 'LOST' | 'UNKNOWN';
  lastCheckDate?: Date;
  nextCheckDate?: Date;
  pregnancyConfirmedDate?: Date;
  gestationDays?: number;
  expectedDeliveryDate?: Date;
  actualDeliveryDate?: Date;
  pregnancyRate?: number; // Cumulative success rate at current stage
  riskFactors?: string[];
  recommendations?: string[];
} 
