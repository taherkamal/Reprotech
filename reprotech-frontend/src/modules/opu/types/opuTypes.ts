// OPU (Ovum Pick-Up) Module Types
export type OPUStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
export type AnesthesiaType = 'SEDATION' | 'LOCAL' | 'EPIDURAL' | 'GENERAL' | 'NONE';
export type SessionResult = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'FAILED';

// Step 3: Enhanced types for internal number integration
export type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
export type ProcedureType = 'OPU' | 'OPU_IVF' | 'OPU_ICSI' | 'OPU_RESEARCH';
export type ServiceType = 'OPU_STANDARD' | 'OPU_PREMIUM' | 'OPU_RESEARCH' | 'OPU_SUPEROVULATION';

export interface OPUProtocol {
  id: string;
  name: string;
  description: string;
  fshDose?: number; // IU
  ecgDose?: number; // IU
  synchronizationDays: number;
  isActive: boolean;
  species: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OPUSession {
  id: string;
  sessionId: string; // Auto-generated unique ID (e.g., OPU-2025-0001)
  
  // Step 3: Enhanced animal identification with internal numbers
  donorId: string; // Legacy field - kept for backward compatibility
  donorInternalNumber: string; // Primary animal identifier
  animalRole: AnimalRole; // Animal role for this procedure
  branchId: string; // Branch where procedure is performed
  
  donorInfo?: {
    animalID: string;
    name: string;
    species: string;
    age: number;
    internalNumber?: string;
    role?: AnimalRole;
    branchName?: string;
  };
  
  sessionDate: string;
  protocolId: string;
  protocolInfo?: OPUProtocol;
  anesthesiaUsed: AnesthesiaType;
  
  // Step 3: Enhanced HR integration with technician tracking
  operatorId: string; // Legacy field - kept for backward compatibility
  operatorName?: string; // Legacy field
  technicianId?: string; // Legacy field
  technicianName?: string; // Legacy field
  
  // New Step 3 fields for HR integration
  performedBy: string; // Primary technician ID from HR
  verifiedBy?: string; // Secondary technician ID from HR (optional)
  serviceId: ServiceType; // Service type for billing/tracking
  procedureType: ProcedureType; // Specific procedure variant
  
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
  
  // Pre-procedure observations
  preUltrasoundDate?: string;
  folliclesObserved: number;
  dominantFollicles: number;
  mediumFollicles: number;
  smallFollicles: number;
  
  // Procedure details
  sessionStartTime: string;
  sessionEndTime?: string;
  mediaUsed: string;
  needleGauge: string;
  aspirationPressure: number; // mmHg
  flushingVolume: number; // ml
  
  // Results
  oocytesRetrieved: number;
  oocytesGradeA: number;
  oocytesGradeB: number;
  oocytesGradeC: number;
  oocytesDegenerated: number;
  cumulusComplexes: number;
  
  // Session outcome
  status: OPUStatus;
  sessionResult: SessionResult;
  complications?: string;
  notes?: string;
  
  // Auto-sample generation
  autoCreateSamples: boolean;
  createdSampleIds?: string[];
  
  // Follow-up
  nextSessionDate?: string;
  recoveryTime: number; // days
  
  // Step 3: Enhanced audit trail and traceability
  timestamp: string; // ISO timestamp for precise tracking
  validationPassed?: boolean; // Whether validation checks passed
  validatedAt?: string; // When validation was performed
  validationWarnings?: string[]; // Any validation warnings
  
  // Metadata
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface OPUFilters {
  searchTerm: string;
  donorId: string;
  // Step 3: Enhanced filtering options
  donorInternalNumber: string;
  animalRole: AnimalRole | '';
  branchId: string;
  protocolId: string;
  status: OPUStatus | '';
  dateFrom: string;
  dateTo: string;
  operatorId: string;
  // Step 3: New filter fields
  performedBy: string;
  verifiedBy: string;
  serviceId: ServiceType | '';
  procedureType: ProcedureType | '';
  sessionResult: SessionResult | '';
}

export interface OPUStats {
  totalSessions: number;
  completedSessions: number;
  successRate: number;
  averageOocytesPerSession: number;
  averageGradeARate: number;
  sessionsByProtocol: Record<string, number>;
  sessionsByOperator: Record<string, number>;
  sessionsByResult: Record<SessionResult, number>;
  
  // Step 3: Enhanced statistics with internal number tracking
  sessionsByBranch: Record<string, number>;
  sessionsByAnimalRole: Record<AnimalRole, number>;
  sessionsByServiceType: Record<ServiceType, number>;
  sessionsByProcedureType: Record<ProcedureType, number>;
  technicianPerformance: Record<string, {
    sessions: number;
    successRate: number;
    averageOocytes: number;
  }>;
  
  monthlyTrends: Array<{
    month: string;
    sessions: number;
    oocytes: number;
    successRate: number;
    // Step 3: Enhanced monthly tracking
    sessionsByBranch: Record<string, number>;
    sessionsByRole: Record<AnimalRole, number>;
  }>;
}

export interface OPUSessionFormData {
  // Step 3: Enhanced form data with internal number fields
  donorId: string; // Legacy field - kept for backward compatibility
  donorInternalNumber: string; // Primary animal identifier
  animalRole: AnimalRole; // Animal role for this procedure
  branchId: string; // Branch where procedure is performed
  
  sessionDate: string;
  protocolId: string;
  anesthesiaUsed: AnesthesiaType;
  
  // Step 3: Enhanced HR integration
  operatorId: string; // Legacy field
  technicianId?: string; // Legacy field
  performedBy: string; // Primary technician ID from HR
  verifiedBy?: string; // Secondary technician ID from HR (optional)
  serviceId: ServiceType; // Service type for billing/tracking
  procedureType: ProcedureType; // Specific procedure variant
  
  // Pre-procedure
  preUltrasoundDate?: string;
  folliclesObserved: number;
  dominantFollicles: number;
  mediumFollicles: number;
  smallFollicles: number;
  
  // Procedure
  sessionStartTime: string;
  mediaUsed: string;
  needleGauge: string;
  aspirationPressure: number;
  flushingVolume: number;
  
  // Expected/Planned
  autoCreateSamples: boolean;
  nextSessionDate?: string;
  notes?: string;
  
  // Step 3: Enhanced validation and audit
  validationPassed?: boolean;
  validatedAt?: string;
  validationWarnings?: string[];
}

export interface OPUSessionUpdateData {
  sessionEndTime: string;
  oocytesRetrieved: number;
  oocytesGradeA: number;
  oocytesGradeB: number;
  oocytesGradeC: number;
  oocytesDegenerated: number;
  cumulusComplexes: number;
  status: OPUStatus;
  sessionResult: SessionResult;
  complications?: string;
  notes?: string;
  recoveryTime: number;
  
  // Step 3: Enhanced update data with internal number tracking
  donorInternalNumber?: string;
  animalRole?: AnimalRole;
  branchId?: string;
  performedBy?: string;
  verifiedBy?: string;
  serviceId?: ServiceType;
  procedureType?: ProcedureType;
  
  // Step 3: Enhanced validation and audit
  validationPassed?: boolean;
  validatedAt?: string;
  validationWarnings?: string[];
}

// Step 3: Enhanced procedure logging interface
export interface OPUProcedureLog {
  id: string;
  sessionId: string;
  // Internal number as primary identifier
  animalInternalNumber: string;
  animalRole: AnimalRole;
  // HR integration
  technicianId: string; // performed_by
  verifiedBy?: string; // verified_by (optional)
  // Service and procedure tracking
  serviceId: ServiceType;
  procedureType: ProcedureType;
  // Branch for multi-location traceability
  branchId: string;
  // Timestamps and status
  timestamp: string;
  status: OPUStatus;
  result: SessionResult;
  // Audit trail
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Constants
export const OPU_STATUSES: OPUStatus[] = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED'];
export const ANESTHESIA_TYPES: AnesthesiaType[] = ['SEDATION', 'LOCAL', 'EPIDURAL', 'GENERAL', 'NONE'];
export const SESSION_RESULTS: SessionResult[] = ['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'FAILED'];

// Step 3: Enhanced constants for new fields
export const ANIMAL_ROLES: AnimalRole[] = ['DONOR', 'RECIPIENT', 'SIRE', 'BREEDING', 'OTHER'];
export const PROCEDURE_TYPES: ProcedureType[] = ['OPU', 'OPU_IVF', 'OPU_ICSI', 'OPU_RESEARCH'];
export const SERVICE_TYPES: ServiceType[] = ['OPU_STANDARD', 'OPU_PREMIUM', 'OPU_RESEARCH', 'OPU_SUPEROVULATION'];

export const NEEDLE_GAUGES = ['18G', '19G', '20G', '21G', '22G'];
export const MEDIA_TYPES = [
  'HEPES-buffered TCM-199',
  'PBS with BSA',
  'Commercial OPU Medium',
  'Dulbecco PBS',
  'Custom Medium'
];

export const DEFAULT_PROTOCOLS = [
  'Standard FSH Protocol',
  'Enhanced Superovulation',
  'Short Protocol',
  'Long Protocol',
  'Custom Protocol'
];

// Integration interfaces
export interface OPUSampleCreation {
  sessionId: string;
  animalId: string;
  // Step 3: Enhanced sample creation with internal numbers
  animalInternalNumber: string;
  animalRole: AnimalRole;
  branchId: string;
  collectionDate: string;
  oocyteGrade: 'A' | 'B' | 'C' | 'Degenerated';
  cumulusPresent: boolean;
  sampleNotes?: string;
  // Technician tracking
  collectedBy: string;
  processedBy?: string;
}

export interface Animal {
  id: string;
  animalID: string;
  name: string;
  species: string;
  sex: 'MALE' | 'FEMALE';
  age: number;
  status: string;
  // Step 3: Enhanced animal interface with internal numbers
  internalNumber?: string;
  role?: AnimalRole;
  branchId?: string;
  branchName?: string;
}

export interface Operator {
  id: string;
  name: string;
  role: 'VETERINARIAN' | 'TECHNICIAN' | 'SPECIALIST';
  specialization?: string;
  active: boolean;
}

// Step 3: Enhanced employee interface for HR integration
export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  department: string;
  specialization?: string;
  location: string;
  phone?: string;
  email?: string;
  status: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  hireDate: string;
  certifications?: string[];
  experience?: number;
  branchId?: string;
  branchName?: string;
  shift?: 'Morning' | 'Evening' | 'Night' | 'Flexible';
  level?: 'Junior' | 'Senior' | 'Lead' | 'Manager' | 'Director';
}

// Step 3: Service configuration for billing and tracking
export interface ServiceConfig {
  id: ServiceType;
  name: string;
  description: string;
  baseCost: number;
  currency: string;
  estimatedDuration: number; // minutes
  requiredCertifications: string[];
  equipmentRequired: string[];
  isActive: boolean;
}

// Step 3: Procedure template for standardization
export interface ProcedureTemplate {
  id: string;
  procedureType: ProcedureType;
  serviceId: ServiceType;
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
export interface ProcedureAuditLog {
  id: string;
  sessionId: string;
  animalInternalNumber: string;
  action: 'CREATED' | 'UPDATED' | 'COMPLETED' | 'CANCELLED';
  performedBy: string;
  timestamp: string;
  changes?: Record<string, any>;
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
} 