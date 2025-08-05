export interface AnimalRole {
  role: "Donor" | "Recipient" | "Sire" | "LabSample" | "Reference" | "GenomicRefBull" | "GenomicRefCow" | "ParentageStandard" | "KinshipReference";
  assignedAt: string; // ISO timestamp
  revokedAt?: string; // ISO timestamp
  assignedBy?: string;
  notes?: string;
  isActive: boolean;
}

export interface InternalNumberRecord {
  id: string;
  internalNumber: string;
  assignedAt: string; // ISO timestamp
  endedAt?: string; // ISO timestamp
  assignedBy: string;
  reason: string;
  notes?: string;
  isActive: boolean;
}

export interface AnimalCustomer {
  name: string;
  customerID: string;
  customerDbId?: string; // Database ID for backend operations
  customerCode?: string;
  region?: string;
  contactNumber?: string;
  email?: string;
  farmName?: string;
  category?: 'Standard' | 'Premium' | 'VIP' | 'Research';
}

export interface AnimalGenomicData {
  hasSNPData: boolean;
  hasSNPIndex: boolean;
  hasBeadChip: boolean;
  hasParentInfo: boolean;
  missingParents: boolean;
  snpCount: number;
  beadChipId?: string;
  fileSize?: number;
  qualityScore?: number;
  lastUpdated?: string;
}

export interface AnimalActivityData {
  hasUltrasound: boolean;
  hasEmbryoTransfer: boolean;
  hasBreeding: boolean;
  hasLabResults: boolean;
  hasVaccinations: boolean;
  hasPhenotype: boolean;
  hasInternalMedicine: boolean;
  hasFlushing: boolean;
  hasSemenCollection: boolean;
  hasOPU: boolean;
  totalRecords: number;
  lastActivity?: string;
}

export interface AnimalWorkflowData {
  currentWorkflow?: {
    id: string;
    name: string;
    step: string;
    progress: number;
    nextAction: string;
    dueDate?: string;
  };
  activeWorkflows: number;
  completedWorkflows: number;
  lastWorkflowUpdate?: string;
}

export interface Animal {
  id: string;
  animalID: string; // Global permanent ID (SPP-YYYY-XXXX format)
  name: string;
  species: 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'SWINE';
  sex: 'MALE' | 'FEMALE';
  age?: number;
  dateOfBirth?: string;
  registrationDate: string;
  
  // Multi-role system (replaces legacy 'type' field)
  roles: AnimalRole[];
  
  // Physical characteristics
  breed?: string;
  color?: string;
  weight?: number;
  height?: number;
  microchip?: string;
  
  // Purpose and classification
  purpose?: 'Breeding' | 'Racing' | 'Dairy' | 'Meat' | 'Show' | 'Research';
  status: 'ACTIVE' | 'INACTIVE' | 'DECEASED' | 'RETIRED' | 'QUARANTINED' | 'SOLD' | 'TRANSFERRED';
  
  // Lineage information
  fatherName?: string;
  motherName?: string;
  fatherID?: string;
  motherID?: string;
  family?: string;
  
  // Session-based identification
  currentInternalNumber?: {
    id: string;
    internalNumber: string;
    isActive: boolean;
    assignedDate: string;
  };
  internalNumberHistory: InternalNumberRecord[];
  internalNumber?: string; // Simple internal number field
  
  // Customer relationship (single source of truth)
  customer?: AnimalCustomer;
  currentLocation?: string;
  branch?: string; // Branch information from import
  
  // Extended data
  genomicData?: AnimalGenomicData;
  activityData?: AnimalActivityData;
  workflowData?: AnimalWorkflowData;
  
  // Additional fields
  notes?: string;
  images?: string[];
  qrCode?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface AnimalFilterOptions {
  species?: string[];
  roles?: string[];
  status?: string[];
  purpose?: string[];
  hasInternalNumber?: boolean;
  hasActiveWorkflow?: boolean;
  hasGenomicData?: boolean;
  microchip?: string; // NEW: Microchip filter
  internalNumber?: string; // NEW: Internal number filter
  ageRange?: { min: number; max: number };
  dateRange?: { start: string; end: string };
  customer?: string;
  customerId?: string; // For URL parameter filtering
  customerName?: string; // For URL parameter filtering
  location?: string;
  branch?: string; // NEW: Branch filter
  // NEW: Additional filter fields for Task Group 6
  animalType?: string;
}

export interface AnimalSummaryStats {
  total: number;
  totalAnimals: number;
  active: number;
  activeAnimals: number;
  bySpecies: Record<string, number>;
  speciesDistribution: Record<string, number>;
  byRole: Record<string, number>;
  roleDistribution: Record<string, number>;
  byStatus: Record<string, number>;
  statusDistribution: Record<string, number>;
  genderDistribution: Record<string, number>;
  averageAge: number;
  withInternalNumbers: number;
  withActiveWorkflows: number;
  activeWorkflows: number;
  withGenomicData: number;
  recentlyAdded: number;
  recentRegistrations: number;
  healthAlerts: number;
  activityStats?: {
    [key: string]: number | string;
  };
}

export interface AnimalFormData extends Omit<Animal, 'id' | 'createdAt' | 'updatedAt' | 'roles' | 'internalNumberHistory' | 'age'> {
  // Form-specific fields for creating/editing
  selectedRoles: string[];
  generateInternalNumber: boolean;
  suggestedInternalNumber?: string;
  assignToWorkflow?: string;
  branch?: string; // Branch field for form
  age?: string | number; // Age field - allow both string and number
  ageCategory?: string; // Age category field
} 
