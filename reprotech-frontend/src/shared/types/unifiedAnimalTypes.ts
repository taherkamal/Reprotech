// Unified Animal Interface for Reproduction Modules
// This interface matches the backend API response structure

export interface UnifiedAnimal {
  // Core identification
  id: string;
  animalID: string; // SPP-YYYY-XXXX format from backend
  name: string;
  
  // Internal numbering system
  internalNumber?: string; // INT-YYYY-NNNN format from backend
  
  // Basic information
  species: string;
  breed: string;
  sex: 'MALE' | 'FEMALE';
  status: string;
  role?: 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
  
  // Physical characteristics
  birthDate?: string | null;
  weight?: number | null;
  height?: number | null;
  color?: string | null;
  
  // Identification
  microchipId?: string | null;
  earTag?: string | null;
  registrationNumber?: string | null;
  
  // Lineage
  sireId?: string | null;
  damId?: string | null;
  geneticLine?: string | null;
  
  // Health
  healthStatus?: string | null;
  lastHealthCheck?: string | null;
  
  // Ownership
  customerId?: string;
  customer?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    country: string;
    farmName: string;
    status: string;
  };
  
  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Animal selection props for components
export interface AnimalSelectionProps {
  onSelect: (animal: UnifiedAnimal | null) => void;
  defaultValue?: UnifiedAnimal;
  label?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  
  // Filters
  speciesFilter?: string;
  genderFilter?: 'MALE' | 'FEMALE';
  statusFilter?: string;
  showOnlyActive?: boolean;
  requireInternalNumber?: boolean;
  allowUnassigned?: boolean;
  roleFilter?: 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
  branchFilter?: string;
  multiRoleFilter?: ('DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER')[];
  prioritizeInternalNumber?: boolean;
}

// Animal API response structure
export interface AnimalApiResponse {
  success: boolean;
  data: {
    animals: UnifiedAnimal[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
  pagination: {
    page: number;
    limit: number;
  };
  idSystem: {
    totalAnimals: number;
    animalsWithIds: number;
    animalsWithInternalNumbers: number;
    animalsWithMicrochips: number;
  };
}

// Animal search/filter parameters
export interface AnimalSearchParams {
  search?: string;
  page_size?: number;
  page?: number;
  species?: string;
  sex?: string;
  status?: string;
  customerId?: string;
  hasInternalNumber?: boolean;
}

// Validation result for animal data
export interface AnimalValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  missingFields: string[];
  duplicateCheck: {
    hasDuplicates: boolean;
    duplicateFields: string[];
  };
} 
