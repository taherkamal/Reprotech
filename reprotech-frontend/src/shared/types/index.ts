// Shared Types - Central Export Index
// Single point of import for all shared type definitions

// =============================================================================
// CORE TYPES
// =============================================================================

// Animal types (placeholder)
export interface Animal {
  id: string;
  name: string;
  internalNumber: string;
  species: string;
  breed: string;
  sex: 'Male' | 'Female';
  age: number;
  status: 'Active' | 'Inactive' | 'Sold' | 'Deceased';
  createdAt: string;
  updatedAt: string;
}

// Unified Animal type for cross-module compatibility
export type UnifiedAnimal = Animal;

// Contract and Asset types (placeholder for now)
export interface Contract {
  id: string;
  contractNumber: string;
  customerId: string;
  customerName: string;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'PENDING';
  totalValue: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  id: string;
  assetName: string;
  assetType: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  value: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// AUTH TYPES
// =============================================================================

export type {
  User,
  UserRole,
  AuthState,
  LoginCredentials,
  AuthResponse
} from '@/auth/types';

// =============================================================================
// CORE MODULE TYPES
// =============================================================================

// Customer types
export type {
  Customer,
  CustomerReference,
  CustomerType,
  CustomerCategory,
  CustomerStatus
} from './core/customer';

// Employee types
export type {
  Employee,
  EmployeeStatus
} from './core/employee';

// Service types
export type {
  Service,
  ServiceCategory,
  ServiceType,
  ServiceStatus,
  ServicePricing
} from './core/service';

// Invoice types
export type {
  Invoice,
  InvoiceStatus,
  InvoiceType,
  InvoicePayment,
  InvoiceTax,
  InvoiceDiscount
} from './core/invoice';

// =============================================================================
// FINANCE TYPES
// =============================================================================

export type {
  PaymentMethod,
  TaxType
} from '@/modules/finance/types';

// =============================================================================
// GENOMICS TYPES
// =============================================================================

export type {
  GenotypeRecord,
  PhenotypeRecord
} from './genomics';

// =============================================================================
// INVENTORY TYPES
// =============================================================================

export type {
  InventoryItem
} from '@/modules/inventory/types/inventoryTypes';

// =============================================================================
// TENDER TYPES
// =============================================================================

export type {
  Tender,
  TenderStatus,
  TenderType,
  TenderCategory,
  TenderSource,
  TenderAttachment,
  TenderComment,
  TenderTask
} from '@/modules/tender-management/types/tenderTypes';

// =============================================================================
// SAMPLE MANAGEMENT TYPES
// =============================================================================

export type {
  Sample,
  SampleType,
  SampleStatus
} from '@/modules/sample-management/types/sampleTypes';

// =============================================================================
// ULTRASOUND TYPES
// =============================================================================

export type {
  UltrasoundReport
} from '@/modules/ultrasound/types/ultrasoundTypes';

// =============================================================================
// VACCINATION TYPES
// =============================================================================

// Placeholder for vaccination types
export interface Vaccination {
  id: string;
  animalId: string;
  animalName: string;
  animalType: string;
  vaccineType: string;
  administrationDate: string;
  nextDueDate?: string;
  technician: string;
  batchNumber: string;
  dosage?: string;
  status: string;
  site?: string;
  notes?: string;
  animalInternalNumber: string;
  animalRole: string;
  branchId: string;
  performedBy: string;
  verifiedBy: string;
}

// =============================================================================
// REPRODUCTION TYPES
// =============================================================================

// Placeholder for reproduction types
export interface ReproEvent {
  id: string;
  eventType: string;
  title: string;
  description: string;
  animalId: string;
  date: string;
  status: string;
}

export interface ReproTimelineStats {
  totalEvents: number;
  pendingEvents: number;
  failedEvents: number;
  averageSuccessRate: number;
  moduleBreakdown: Record<string, number>;
}

// =============================================================================
// WORKFLOW TYPES
// =============================================================================

// Placeholder for workflow types
export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: string;
  order: number;
}

export interface WorkflowAction {
  id: string;
  name: string;
  type: string;
  parameters: Record<string, any>;
}

// =============================================================================
// NOTIFICATION TYPES
// =============================================================================

// Placeholder for notification types
export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'unread' | 'read' | 'archived';
  createdAt: string;
}

// =============================================================================
// SEARCH TYPES
// =============================================================================

export type {
  SearchResult,
  SearchResultType
} from '@/services/globalSearchService';

// =============================================================================
// CACHE TYPES
// =============================================================================

// Placeholder for cache types
export interface CacheEntry {
  key: string;
  value: any;
  timestamp: number;
  ttl: number;
}

// =============================================================================
// EXPORT TYPES
// =============================================================================

// Placeholder for export types
export interface ExportFormat {
  id: string;
  name: string;
  extension: string;
  mimeType: string;
}

// =============================================================================
// GENETIC RISK TYPES
// =============================================================================

export type {
  GeneticRisk
} from '@/shared/types/geneticRisk';

// =============================================================================
// MARKER SIMULATION TYPES
// =============================================================================

export type {
  SimulationResults
} from '@/shared/types/markerSimulation';

// =============================================================================
// GWAS TYPES
// =============================================================================

export type {
  GWASResult,
  GWASValidation
} from '@/shared/types/gwas'; 
