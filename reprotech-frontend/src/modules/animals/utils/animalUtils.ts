import { Animal, AnimalRole, AnimalFilterOptions, AnimalSummaryStats } from '../types/animalTypes';
import { AnimalSpecies, AnimalStatus, SPECIES_CONFIG, ROLE_CONFIG, VALIDATION_RULES } from '../types/animalStatus';

// Branch-specific prefixes for internal numbers
const BRANCH_PREFIXES: Record<string, string> = {
  'br1': 'MN', // Main Branch
  'br2': 'RS', // Research Branch
  'br3': 'NT', // Northern Branch
  'br4': 'ST', // Southern Branch
  'br5': 'ES', // Eastern Branch
  'br6': 'WS', // Western Branch
  'default': 'GN' // General/Default Branch
};

// Animal type/role specific prefixes
const ANIMAL_TYPE_PREFIXES: Record<string, string> = {
  'DONOR': 'DN',
  'RECIPIENT': 'RC',
  'SIRE': 'SR',
  'BREEDING': 'BR',
  'OTHER': 'OT'
};

/**
 * Generate a unique animal ID based on species and year
 */
export const generateAnimalID = (species: AnimalSpecies, existingIDs?: string[]): string => {
  const currentYear = new Date().getFullYear();
  
  // Clean and validate species value
  const cleanSpecies = typeof species === 'string' ? species.trim().replace(/\s*\([^)]*\)/g, '') : species;
  
  // Safety check: ensure species exists in config
  const speciesConfig = SPECIES_CONFIG[cleanSpecies as AnimalSpecies];
  if (!speciesConfig) {
    console.error(`Species not found in SPECIES_CONFIG: ${species} (cleaned: ${cleanSpecies})`);
    console.log('Available species:', Object.keys(SPECIES_CONFIG));
    
    // Fallback to BOVINE if species is invalid
    const fallbackSpecies = AnimalSpecies.BOVINE;
    const prefix = SPECIES_CONFIG[fallbackSpecies].prefix;
    
    // Find the highest existing number for this species and year
    let maxNumber = 0;
    if (existingIDs) {
      const pattern = new RegExp(`^${prefix}-${currentYear}-(\\d+)$`);
      existingIDs.forEach(id => {
        const match = id.match(pattern);
        if (match) {
          const number = parseInt(match[1]);
          if (number > maxNumber) {
            maxNumber = number;
          }
        }
      });
    }
    
    const nextNumber = (maxNumber + 1).toString().padStart(3, '0');
    return `${prefix}-${currentYear}-${nextNumber}`;
  }
  
  const prefix = speciesConfig.prefix;
  
  // Find the highest existing number for this species and year
  let maxNumber = 0;
  if (existingIDs) {
    const pattern = new RegExp(`^${prefix}-${currentYear}-(\\d+)$`);
    existingIDs.forEach(id => {
      const match = id.match(pattern);
      if (match) {
        const number = parseInt(match[1]);
        if (number > maxNumber) {
          maxNumber = number;
        }
      }
    });
  }
  
  const nextNumber = (maxNumber + 1).toString().padStart(3, '0');
  return `${prefix}-${currentYear}-${nextNumber}`;
};

/**
 * Generate internal number with collision detection (legacy function)
 */
export const generateInternalNumber = (existingNumbers?: string[]): string => {
  const currentYear = new Date().getFullYear();
  
  let maxNumber = 0;
  if (existingNumbers) {
    const pattern = new RegExp(`^INT-${currentYear}-(\\d+)$`);
    existingNumbers.forEach(number => {
      const match = number.match(pattern);
      if (match) {
        const num = parseInt(match[1]);
        if (num > maxNumber) {
          maxNumber = num;
        }
      }
    });
  }
  
  const nextNumber = (maxNumber + 1).toString().padStart(4, '0');
  return `INT-${currentYear}-${nextNumber}`;
};

/**
 * Get the next internal number for a specific branch and animal type
 * Format: {branchPrefix}{animalTypePrefix}-{year}-{incrementalNumber}
 */
export const getNextInternalNumber = (
  branchId: string,
  animalType: string,
  existingNumbers?: string[]
): string => {
  const currentYear = new Date().getFullYear();
  const branchPrefix = BRANCH_PREFIXES[branchId] || BRANCH_PREFIXES['default'];
  const typePrefix = ANIMAL_TYPE_PREFIXES[animalType] || ANIMAL_TYPE_PREFIXES['OTHER'];
  
  // Pattern for this specific branch/type combination
  const pattern = new RegExp(`^${branchPrefix}${typePrefix}-${currentYear}-(\\d+)$`);
  
  let maxNumber = 0;
  if (existingNumbers) {
    existingNumbers.forEach(number => {
      const match = number.match(pattern);
      if (match) {
        const num = parseInt(match[1]);
        if (num > maxNumber) {
          maxNumber = num;
        }
      }
    });
  }
  
  const nextNumber = (maxNumber + 1).toString().padStart(4, '0');
  return `${branchPrefix}${typePrefix}-${currentYear}-${nextNumber}`;
};

/**
 * Check for internal number conflicts
 */
export const getInternalNumberConflicts = (
  proposedNumber: string,
  existingNumbers?: string[],
  excludeInactive: boolean = true
): {
  hasConflict: boolean;
  conflictType: 'exact' | 'similar' | 'none';
  suggestedAlternatives: string[];
  conflictingRecord?: {
    internalNumber: string;
    isActive: boolean;
    assignedDate: string;
    animalName?: string;
  };
} => {
  if (!existingNumbers) {
    return {
      hasConflict: false,
      conflictType: 'none',
      suggestedAlternatives: []
    };
  }
  
  // Check for exact match
  const exactMatch = existingNumbers.find(num => num === proposedNumber);
  if (exactMatch) {
    return {
      hasConflict: true,
      conflictType: 'exact',
      suggestedAlternatives: generateAlternatives(proposedNumber, existingNumbers),
      conflictingRecord: {
        internalNumber: exactMatch,
        isActive: true, // In real implementation, check actual status
        assignedDate: new Date().toISOString(),
        animalName: 'Unknown Animal'
      }
    };
  }
  
  // Check for similar patterns (same prefix and year)
  const [prefix, year] = proposedNumber.split('-');
  const similarPattern = new RegExp(`^${prefix}-${year}-`);
  const similarNumbers = existingNumbers.filter(num => similarPattern.test(num));
  
  if (similarNumbers.length > 0) {
    return {
      hasConflict: false,
      conflictType: 'similar',
      suggestedAlternatives: generateAlternatives(proposedNumber, existingNumbers)
    };
  }
  
  return {
    hasConflict: false,
    conflictType: 'none',
    suggestedAlternatives: []
  };
};

/**
 * Generate alternative internal numbers when conflicts occur
 */
const generateAlternatives = (
  baseNumber: string,
  existingNumbers: string[],
  count: number = 5
): string[] => {
  const alternatives: string[] = [];
  const [prefix, year] = baseNumber.split('-');
  
  // Find the highest existing number for this prefix/year
  const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`);
  let maxNumber = 0;
  
  existingNumbers.forEach(number => {
    const match = number.match(pattern);
    if (match) {
      const num = parseInt(match[1]);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  });
  
  // Generate alternatives starting from the next available number
  for (let i = 1; i <= count; i++) {
    const nextNumber = (maxNumber + i).toString().padStart(4, '0');
    alternatives.push(`${prefix}-${year}-${nextNumber}`);
  }
  
  return alternatives;
};

/**
 * Get available number range for a branch/type combination
 */
export const getAvailableNumberRange = (
  branchId: string,
  animalType: string,
  existingNumbers?: string[]
): {
  nextAvailable: string;
  availableCount: number;
  usedCount: number;
  suggestedRange: string[];
} => {
  const currentYear = new Date().getFullYear();
  const branchPrefix = BRANCH_PREFIXES[branchId] || BRANCH_PREFIXES['default'];
  const typePrefix = ANIMAL_TYPE_PREFIXES[animalType] || ANIMAL_TYPE_PREFIXES['OTHER'];
  
  const pattern = new RegExp(`^${branchPrefix}${typePrefix}-${currentYear}-(\\d+)$`);
  const usedNumbers = new Set<number>();
  
  if (existingNumbers) {
    existingNumbers.forEach(number => {
      const match = number.match(pattern);
      if (match) {
        usedNumbers.add(parseInt(match[1]));
      }
    });
  }
  
  const maxNumber = Math.max(...Array.from(usedNumbers), 0);
  const nextAvailable = getNextInternalNumber(branchId, animalType, existingNumbers);
  
  // Generate a range of suggested numbers
  const suggestedRange: string[] = [];
  for (let i = 1; i <= 10; i++) {
    const numberStr = (maxNumber + i).toString().padStart(4, '0');
    suggestedRange.push(`${branchPrefix}${typePrefix}-${currentYear}-${numberStr}`);
  }
  
  return {
    nextAvailable,
    availableCount: 9999 - usedNumbers.size, // Assuming 4-digit limit
    usedCount: usedNumbers.size,
    suggestedRange
  };
};

/**
 * Validate internal number format for branch/type combination
 */
export const validateInternalNumberFormat = (
  internalNumber: string,
  branchId: string,
  animalType: string
): {
  isValid: boolean;
  errors: string[];
  expectedFormat: string;
} => {
  // REMOVED: All format validation - now accepts any entry except duplicates
  const errors: string[] = [];
  
  // Only check if it's not empty
  if (!internalNumber || internalNumber.trim().length === 0) {
    errors.push('Internal number cannot be empty');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    expectedFormat: 'Any format (duplicate checking only)'
  };
};

/**
 * Generate QR code data for animal
 */
export const generateQRCode = (animal: Animal): string => {
  const qrData = {
    animalID: animal.animalID,
    name: animal.name,
    species: animal.species,
    internalNumber: animal.currentInternalNumber?.internalNumber,
    timestamp: new Date().toISOString()
  };
  return JSON.stringify(qrData);
};

/**
 * Filter animals by species and roles - used in module dropdowns
 */
export const filterAnimalsBySpeciesAndRole = (
  animals: Animal[],
  species?: string | string[],
  roles?: string | string[]
): Animal[] => {
  return animals.filter(animal => {
    // Species filter
    const speciesMatch = !species || 
      (Array.isArray(species) ? species.includes(animal.species) : animal.species === species);
    
    // Role filter
    const roleMatch = !roles || 
      (Array.isArray(roles) 
        ? roles.some(role => animal.roles?.some(animalRole => animalRole.role === role && animalRole.isActive))
        : animal.roles?.some(animalRole => animalRole.role === roles && animalRole.isActive));
    
    return speciesMatch && roleMatch;
  });
};

/**
 * Handle status change with auto-release logic
 */
export const handleAnimalStatusChange = (
  animal: Animal, 
  newStatus: string,
  onReleaseInternalNumber?: (animalId: string) => void
): { shouldAutoRelease: boolean; statusConfig: any } => {
  const { STATUS_CONFIG } = require('../types/animalStatus');
  const statusConfig = STATUS_CONFIG[newStatus as keyof typeof STATUS_CONFIG];
  
  // Check if the new status requires auto-release of internal number
  const shouldAutoRelease = statusConfig?.autoReleaseInternalNumber && 
                           animal.currentInternalNumber?.isActive;
  
  if (shouldAutoRelease && onReleaseInternalNumber) {
    console.log(`Auto-releasing internal number for animal ${animal.id} due to status change to ${newStatus}`);
    onReleaseInternalNumber(animal.id);
  }
  
  return { shouldAutoRelease, statusConfig };
};

/**
 * Get animals suitable for specific modules
 */
export const getAnimalsForModule = (animals: Animal[], moduleName: string): Animal[] => {
  const moduleFilters: Record<string, { roles?: string[], statuses?: string[] }> = {
    'flushing': { roles: ['Donor'], statuses: ['ACTIVE'] },
    'embryo-transfer': { roles: ['Recipient'], statuses: ['ACTIVE'] },
    'breeding': { roles: ['Donor', 'Sire', 'GenomicRefBull', 'ParentageStandard'], statuses: ['ACTIVE'] },
    'semen-collection': { roles: ['Sire', 'GenomicRefBull'], statuses: ['ACTIVE'] },
    'laboratory': { roles: ['LabSample'], statuses: ['ACTIVE'] },
    'genomics': { roles: ['Reference', 'Donor', 'GenomicRefBull', 'GenomicRefCow', 'ParentageStandard', 'KinshipReference'], statuses: ['ACTIVE'] },
    'genomic-intelligence': { roles: ['Reference', 'Donor', 'GenomicRefBull', 'GenomicRefCow', 'ParentageStandard', 'KinshipReference'], statuses: ['ACTIVE'] },
    'snp-analysis': { roles: ['Reference', 'Donor', 'GenomicRefBull', 'GenomicRefCow', 'ParentageStandard', 'KinshipReference'], statuses: ['ACTIVE'] },
    'parentage-finder': { roles: ['GenomicRefBull', 'GenomicRefCow', 'ParentageStandard', 'Reference'], statuses: ['ACTIVE'] },
    'kinship-analysis': { roles: ['GenomicRefBull', 'GenomicRefCow', 'KinshipReference', 'Reference'], statuses: ['ACTIVE'] },
    'family-tree': { roles: ['GenomicRefBull', 'GenomicRefCow', 'KinshipReference', 'ParentageStandard', 'Reference'], statuses: ['ACTIVE'] },
    'ultrasound': { roles: ['Donor', 'Recipient'], statuses: ['ACTIVE'] },
    'vaccination': { statuses: ['ACTIVE'] },
    'phenotype': { statuses: ['ACTIVE'] }
  };

  const filter = moduleFilters[moduleName];
  if (!filter) return animals;

  return animals.filter(animal => {
    const statusMatch = !filter.statuses || filter.statuses.includes(animal.status);
    const roleMatch = !filter.roles || 
      filter.roles.some(role => 
        animal.roles?.some(animalRole => animalRole.role === role && animalRole.isActive)
      );
    
    return statusMatch && roleMatch;
  });
};

/**
 * Filter animals based on comprehensive filter options
 */
export const filterAnimals = (animals: Animal[], filters: AnimalFilterOptions): Animal[] => {
  console.log('[FILTER DEBUG] Starting filterAnimals with:', {
    totalAnimals: animals.length,
    filters: filters,
    hasCustomerFilter: !!(filters.customerId || filters.customerName)
  });
  
  return animals.filter(animal => {
    // Species filter
    if (filters.species && filters.species.length > 0) {
      if (!filters.species.includes(animal.species)) return false;
    }

    // Role filter
    if (filters.roles && filters.roles.length > 0) {
      const hasMatchingRole = filters.roles.some(role =>
        animal.roles?.some(animalRole => animalRole.role === role && animalRole.isActive)
      );
      if (!hasMatchingRole) return false;
    }

    // Status filter
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(animal.status)) return false;
    }

    // Purpose filter
    if (filters.purpose && filters.purpose.length > 0) {
      if (!animal.purpose || !filters.purpose.includes(animal.purpose)) return false;
    }

    // Internal number filter
    if (filters.hasInternalNumber !== undefined) {
      const hasInternalNumber = !!(animal.currentInternalNumber?.isActive);
      if (filters.hasInternalNumber !== hasInternalNumber) return false;
    }

    // Microchip filter
    if (filters.microchip) {
      if (!animal.microchip?.toLowerCase().includes(filters.microchip.toLowerCase())) return false;
    }

    // Internal number filter
    if (filters.internalNumber) {
      if (!animal.currentInternalNumber?.internalNumber?.toLowerCase().includes(filters.internalNumber.toLowerCase())) return false;
    }

    // Active workflow filter
    if (filters.hasActiveWorkflow !== undefined) {
      const hasActiveWorkflow = !!(animal.workflowData?.activeWorkflows && animal.workflowData.activeWorkflows > 0);
      if (filters.hasActiveWorkflow !== hasActiveWorkflow) return false;
    }

    // Genomic data filter
    if (filters.hasGenomicData !== undefined) {
      const hasGenomicData = !!(animal.genomicData?.hasSNPData || animal.genomicData?.hasBeadChip);
      if (filters.hasGenomicData !== hasGenomicData) return false;
    }

    // Age range filter
    if (filters.ageRange && animal.age !== undefined) {
      if (animal.age < filters.ageRange.min || animal.age > filters.ageRange.max) return false;
    }

    // Date range filter
    if (filters.dateRange) {
      const animalDate = new Date(animal.registrationDate);
      const startDate = new Date(filters.dateRange.start);
      const endDate = new Date(filters.dateRange.end);
      if (animalDate < startDate || animalDate > endDate) return false;
    }

    // Customer filter
    if (filters.customer) {
      if (!animal.customer?.name.toLowerCase().includes(filters.customer.toLowerCase())) return false;
    }

    // Customer ID filter (for URL parameter filtering)
    if (filters.customerId) {
      const matches = animal.customer?.customerID === filters.customerId || animal.customer?.id === filters.customerId;
      console.log('[FILTER DEBUG] Checking customer ID filter:', {
        animalName: animal.name,
        animalCustomerID: animal.customer?.customerID,
        filterCustomerID: filters.customerId,
        animalCustomerName: animal.customer?.name,
        animalCustomerId: animal.customer?.id,
        hasCustomer: !!animal.customer,
        matches: matches
      });
      // Check both customerID and id fields for flexibility
      if (!animal.customer || (animal.customer.customerID !== filters.customerId && animal.customer.id !== filters.customerId)) return false;
    }

    // Customer name filter (for URL parameter filtering)
    if (filters.customerName) {
      console.log('[FILTER DEBUG] Checking customer name filter:', {
        animalCustomerName: animal.customer?.name,
        filterCustomerName: filters.customerName,
        matches: animal.customer?.name === filters.customerName
      });
      if (!animal.customer?.name || animal.customer.name !== filters.customerName) return false;
    }

    // Location filter
    if (filters.location) {
      if (!animal.currentLocation?.toLowerCase().includes(filters.location.toLowerCase())) return false;
    }

    // NEW: Branch filter (filter by internal number branch prefix)
    if (filters.branch) {
      const internalNumber = animal.currentInternalNumber?.internalNumber;
      if (!internalNumber || !internalNumber.startsWith(filters.branch)) return false;
    }

    // NEW: Animal type filter (filter by internal number type prefix)
    if (filters.animalType) {
      const internalNumber = animal.currentInternalNumber?.internalNumber;
      if (!internalNumber) return false;
      
      // Extract the type prefix from the internal number format: {branchPrefix}{typePrefix}-{year}-{number}
      const typePrefix = internalNumber.substring(2, 4); // Get characters 2-3 (type prefix)
      if (typePrefix !== filters.animalType) return false;
    }

    // NEW: Internal number search filter
    if (filters.internalNumber) {
      const internalNumber = animal.currentInternalNumber?.internalNumber;
      if (!internalNumber || !internalNumber.toLowerCase().includes(filters.internalNumber.toLowerCase())) return false;
    }

    return true;
  });
  
  console.log('[FILTER DEBUG] Filtering complete. Result:', {
    originalCount: animals.length,
    filteredCount: result.length,
    filtersApplied: Object.keys(filters).filter(key => filters[key as keyof AnimalFilterOptions] !== undefined)
  });
  
  return result;
};

/**
 * Calculate summary statistics for animals
 */
export const calculateAnimalStats = (animals: Animal[]): AnimalSummaryStats => {
  const stats: AnimalSummaryStats = {
    total: animals.length,
    active: animals.filter(a => a.status === 'ACTIVE').length,
    bySpecies: {},
    byRole: {},
    byStatus: {},
    withInternalNumbers: animals.filter(a => a.currentInternalNumber?.isActive).length,
    withActiveWorkflows: animals.filter(a => a.workflowData?.activeWorkflows && a.workflowData.activeWorkflows > 0).length,
    withGenomicData: animals.filter(a => a.genomicData?.hasSNPData || a.genomicData?.hasBeadChip).length,
    recentlyAdded: animals.filter(a => {
      const createdDate = new Date(a.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return createdDate > weekAgo;
    }).length
  };

  // Calculate by species
  Object.values(AnimalSpecies).forEach(species => {
    stats.bySpecies[species] = animals.filter(a => a.species === species).length;
  });

  // Calculate by role
  Object.values(['Donor', 'Recipient', 'Sire', 'LabSample', 'Reference']).forEach(role => {
    stats.byRole[role] = animals.filter(a => 
      a.roles?.some(r => r.role === role && r.isActive)
    ).length;
  });

  // Calculate by status
  Object.values(AnimalStatus).forEach(status => {
    stats.byStatus[status] = animals.filter(a => a.status === status).length;
  });

  return stats;
};

/**
 * Validate animal data
 */
export const validateAnimal = (animal: Partial<Animal>): Record<string, string> => {
  const errors: Record<string, string> = {};

  // Required fields
  if (!animal.animalID?.trim()) {
    errors.animalID = 'Animal ID is required';
  }

  if (!animal.name?.trim()) {
    errors.name = 'Name is required';
  }

  if (!animal.species) {
    errors.species = 'Species is required';
  }

  if (!animal.sex) {
    errors.sex = 'Sex is required';
  }

  if (!animal.status) {
    errors.status = 'Status is required';
  }

  // Age validation
  if (animal.age !== undefined) {
    if (animal.age < VALIDATION_RULES.age.min || animal.age > VALIDATION_RULES.age.max) {
      errors.age = `Age must be between ${VALIDATION_RULES.age.min} and ${VALIDATION_RULES.age.max}`;
    }
  }

  // Weight validation
  if (animal.weight !== undefined) {
    if (animal.weight < VALIDATION_RULES.weight.min || animal.weight > VALIDATION_RULES.weight.max) {
      errors.weight = `Weight must be between ${VALIDATION_RULES.weight.min} and ${VALIDATION_RULES.weight.max} kg`;
    }
  }

  // Microchip validation
  if (animal.microchip) {
    if (animal.microchip.length < VALIDATION_RULES.microchip.minLength) {
      errors.microchip = `Microchip must be at least ${VALIDATION_RULES.microchip.minLength} characters`;
    }
  }

  // Email validation
  if (animal.customer?.email) {
    const emailPattern = /\S+@\S+\.\S+/;
    if (!emailPattern.test(animal.customer.email)) {
      errors.customerEmail = 'Invalid email format';
    }
  }

  return errors;
};

/**
 * Check if animal is active in any role
 */
export const hasActiveRole = (animal: Animal, role?: string): boolean => {
  if (!animal.roles || !Array.isArray(animal.roles)) {
    return false;
  }
  
  if (!role) {
    return animal.roles.some(r => r.isActive);
  }
  return animal.roles.some(r => r.role === role && r.isActive);
};

/**
 * Get active roles for an animal
 */
export const getActiveRoles = (animal: Animal): AnimalRole[] => {
  if (!animal.roles || !Array.isArray(animal.roles)) {
    return [];
  }
  return animal.roles.filter(r => r.isActive);
};

/**
 * Get role display information
 */
export const getRoleDisplayInfo = (role: string) => {
  return ROLE_CONFIG[role as keyof typeof ROLE_CONFIG] || {
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: '📋',
    description: 'Unknown role'
  };
};

/**
 * Check if animal needs attention (warnings/alerts)
 */
export const getAnimalWarnings = (animal: Animal): string[] => {
  const warnings: string[] = [];

  // Missing internal number for active animal
  if (animal.status === 'ACTIVE' && !animal.currentInternalNumber?.isActive) {
    warnings.push('Missing internal number');
  }

  // Old animal without recent activity
  if (animal.activityData?.lastActivity) {
    const lastActivity = new Date(animal.activityData.lastActivity);
    const monthsAgo = new Date();
    monthsAgo.setMonth(monthsAgo.getMonth() - 6);
    if (lastActivity < monthsAgo) {
      warnings.push('No recent activity (6+ months)');
    }
  }

  // Missing genomic data for reference animals
  if (hasActiveRole(animal, 'Reference') && !animal.genomicData?.hasSNPData) {
    warnings.push('Reference animal missing genomic data');
  }

  // Overdue workflow tasks
  if (animal.workflowData?.currentWorkflow?.dueDate) {
    const dueDate = new Date(animal.workflowData.currentWorkflow.dueDate);
    if (dueDate < new Date()) {
      warnings.push('Overdue workflow task');
    }
  }

  return warnings;
};

/**
 * Sort animals by different criteria
 */
export const sortAnimals = (animals: Animal[], sortBy: string, sortOrder: 'asc' | 'desc' = 'asc'): Animal[] => {
  return [...animals].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'animalID':
        comparison = a.animalID.localeCompare(b.animalID);
        break;
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'species':
        comparison = a.species.localeCompare(b.species);
        break;
      case 'age':
        comparison = (a.age || 0) - (b.age || 0);
        break;
      case 'registrationDate':
        comparison = new Date(a.registrationDate).getTime() - new Date(b.registrationDate).getTime();
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'customer':
        comparison = (a.customer?.name || '').localeCompare(b.customer?.name || '');
        break;
      default:
        comparison = a.animalID.localeCompare(b.animalID);
    }

    return sortOrder === 'desc' ? -comparison : comparison;
  });
};

/**
 * Export animal data to different formats
 */
export const exportAnimals = (animals: Animal[], format: 'json' | 'csv'): string => {
  if (format === 'json') {
    return JSON.stringify(animals, null, 2);
  }

  // CSV format
  const headers = [
    'Animal ID', 'Name', 'Species', 'Sex', 'Age', 'Status', 'Roles', 
    'Internal Number', 'Customer', 'Registration Date', 'Purpose'
  ];
  
  const rows = animals.map(animal => [
    animal.animalID,
    animal.name,
    animal.species,
    animal.sex,
    animal.age || '',
    animal.status,
    getActiveRoles(animal).map(r => r.role).join('; '),
    animal.currentInternalNumber?.internalNumber || '',
    animal.customer?.name || '',
    animal.registrationDate,
    animal.purpose || ''
  ]);

  return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
}; 
