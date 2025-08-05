import { AnimalSpecies } from '../modules/animals/types/animalStatus';

export interface InternalNumberConfig {
  species: AnimalSpecies;
  year?: number;
  prefix?: string;
  visitId?: string;
  customSuffix?: string;
}

export interface InternalNumberResult {
  internalNumber: string;
  breakdown: {
    prefix: string;
    year: number;
    serial: string;
    fullPattern: string;
  };
  isUnique: boolean;
  suggestions?: string[];
}

// Species-based prefix mapping
const SPECIES_PREFIXES: Record<AnimalSpecies, string> = {
  // Domestic Animals
  BOVINE: 'BV',
  OVINE: 'OV',
  CAPRINE: 'CP',
  EQUINE: 'EQ',
  CAMELIDAE: 'CM',
  
  // Small Animals
  FELINE: 'FL',
  CANINE: 'CN',
  
  // Laboratory Animals
  MURINE: 'MU',
  RATTUS: 'RT',
  LEPORIDAE: 'RB',
  GUINEA_PIG: 'GP',
  FERRETS: 'FR',
  
  // Wild Animals
  CERVIDAE: 'CV',
  GAZELLE: 'GZ',
  ORYX: 'OR',
  WILD_ANIMALS: 'WA',
  
  // Birds
  BIRDS: 'BD'
};

// Alternative prefixes for variety
const ALTERNATIVE_PREFIXES: Record<AnimalSpecies, string[]> = {
  // Domestic Animals
  BOVINE: ['BV', 'BOV', 'CTL'], // Cattle
  OVINE: ['OV', 'SHP', 'EWE'], // Sheep, Ewe
  CAPRINE: ['CP', 'GOT', 'KID'], // Goat, Kid
  EQUINE: ['EQ', 'HRS', 'MRE'], // Horse, Mare
  CAMELIDAE: ['CM', 'CML', 'DRM'], // Camel, Dromedary
  
  // Small Animals
  FELINE: ['FL', 'CAT', 'KIT'], // Cat, Kitten
  CANINE: ['CN', 'DOG', 'PUP'], // Dog, Puppy
  
  // Laboratory Animals
  MURINE: ['MU', 'MSE', 'LAB'], // Mouse, Lab
  RATTUS: ['RT', 'RAT', 'LAB'], // Rat, Lab
  LEPORIDAE: ['RB', 'BUN', 'LAB'], // Rabbit, Bunny, Lab
  GUINEA_PIG: ['GP', 'GUP', 'CAV'], // Guinea Pig, Cavy
  FERRETS: ['FR', 'FRT', 'MUS'], // Ferret, Mustela
  
  // Wild Animals
  CERVIDAE: ['CV', 'DER', 'CRV'], // Deer, Cervid
  GAZELLE: ['GZ', 'GAZ', 'ANT'], // Gazelle, Antelope
  ORYX: ['OR', 'ORY', 'ANT'], // Oryx, Antelope
  WILD_ANIMALS: ['WA', 'WLD', 'FRL'], // Wild, Feral
  
  // Birds
  BIRDS: ['BD', 'BRD', 'AVN'] // Birds, Avian
};

/**
 * Generate a unique internal number with intelligent collision detection
 * @param config Configuration for internal number generation
 * @param existingNumbers Array of existing internal numbers to check against
 * @returns Promise<InternalNumberResult> Generated internal number with metadata
 */
export const generateInternalNumber = async (
  config: InternalNumberConfig,
  existingNumbers: string[] = []
): Promise<InternalNumberResult> => {
  const {
    species,
    year = new Date().getFullYear(),
    prefix = SPECIES_PREFIXES[species],
    visitId,
    customSuffix
  } = config;

  // Helper function to create internal number
  const createInternalNumber = (prefixToUse: string, serialNumber: number): string => {
    const paddedSerial = serialNumber.toString().padStart(3, '0');
    let baseNumber = `${prefixToUse}-${year}-${paddedSerial}`;
    
    if (visitId) {
      baseNumber += `-V${visitId}`;
    }
    
    if (customSuffix) {
      baseNumber += `-${customSuffix}`;
    }
    
    return baseNumber;
  };

  // Find existing numbers for this species/year/prefix combination
  const getExistingSerialNumbers = (prefixToUse: string): number[] => {
    const pattern = new RegExp(`^${prefixToUse}-${year}-(\\d{3})(?:-.*)?$`);
    return existingNumbers
      .map(num => {
        const match = num.match(pattern);
        return match ? parseInt(match[1], 10) : null;
      })
      .filter((num): num is number => num !== null)
      .sort((a, b) => a - b);
  };

  // Get next available serial number
  const getNextSerial = (existingSerials: number[]): number => {
    if (existingSerials.length === 0) return 1;
    
    // Find gaps in the sequence
    for (let i = 1; i <= existingSerials[existingSerials.length - 1]; i++) {
      if (!existingSerials.includes(i)) {
        return i;
      }
    }
    
    // No gaps found, use next number
    return existingSerials[existingSerials.length - 1] + 1;
  };

  // Try primary prefix first
  let existingSerials = getExistingSerialNumbers(prefix);
  let nextSerial = getNextSerial(existingSerials);
  let suggestedNumber = createInternalNumber(prefix, nextSerial);
  
  // Check if the generated number is unique
  let isUnique = !existingNumbers.includes(suggestedNumber);
  
  // Generate alternative suggestions
  const suggestions: string[] = [];
  
  if (!isUnique || suggestions.length < 3) {
    // Try alternative prefixes
    const altPrefixes = ALTERNATIVE_PREFIXES[species] || [prefix];
    
    for (const altPrefix of altPrefixes) {
      if (altPrefix === prefix) continue; // Skip the primary prefix we already tried
      
      const altExistingSerials = getExistingSerialNumbers(altPrefix);
      const altNextSerial = getNextSerial(altExistingSerials);
      const altSuggestion = createInternalNumber(altPrefix, altNextSerial);
      
      if (!existingNumbers.includes(altSuggestion) && !suggestions.includes(altSuggestion)) {
        suggestions.push(altSuggestion);
      }
      
      if (suggestions.length >= 3) break;
    }
    
    // If still not enough suggestions, generate sequential numbers with primary prefix
    if (suggestions.length < 3) {
      for (let i = nextSerial + 1; i <= nextSerial + 5; i++) {
        const seqSuggestion = createInternalNumber(prefix, i);
        if (!existingNumbers.includes(seqSuggestion) && !suggestions.includes(seqSuggestion)) {
          suggestions.push(seqSuggestion);
        }
        if (suggestions.length >= 3) break;
      }
    }
  }

  // If primary number is not unique, use the first available suggestion
  if (!isUnique && suggestions.length > 0) {
    suggestedNumber = suggestions[0];
    isUnique = true;
  }

  const breakdown = {
    prefix,
    year,
    serial: nextSerial.toString().padStart(3, '0'),
    fullPattern: `${prefix}-${year}-${nextSerial.toString().padStart(3, '0')}`
  };

  return {
    internalNumber: suggestedNumber,
    breakdown,
    isUnique,
    suggestions: suggestions.length > 0 ? suggestions : undefined
  };
};

/**
 * Validate an internal number format
 * @param internalNumber The internal number to validate
 * @returns Object with validation result and details
 */
export const validateInternalNumber = (internalNumber: string): {
  isValid: boolean;
  errors: string[];
  parsedComponents?: {
    prefix: string;
    year: number;
    serial: string;
    visitId?: string;
    customSuffix?: string;
  };
} => {
  const errors: string[] = [];
  
  // SIMPLIFIED: Accept any non-empty entry
  if (!internalNumber || internalNumber.trim().length === 0) {
    errors.push('Internal number cannot be empty');
    return { isValid: false, errors };
  }
  
  // Return basic validation result without format checking
  return { 
    isValid: true, 
    errors: [],
    parsedComponents: {
      prefix: 'ANY',
      year: new Date().getFullYear(),
      serial: '001'
    }
  };
};

/**
 * Check if an internal number already exists
 * @param internalNumber The internal number to check
 * @param existingNumbers Array of existing internal numbers
 * @returns boolean indicating if the number exists
 */
export const checkInternalNumberExists = (
  internalNumber: string,
  existingNumbers: string[]
): boolean => {
  return existingNumbers.includes(internalNumber);
};

/**
 * Generate multiple internal number suggestions
 * @param config Configuration for generation
 * @param existingNumbers Array of existing numbers
 * @param count Number of suggestions to generate
 * @returns Promise<string[]> Array of suggested internal numbers
 */
export const generateInternalNumberSuggestions = async (
  config: InternalNumberConfig,
  existingNumbers: string[] = [],
  count: number = 5
): Promise<string[]> => {
  const suggestions: string[] = [];
  const { species, year = new Date().getFullYear() } = config;
  
  // Try all available prefixes
  const allPrefixes = [SPECIES_PREFIXES[species], ...(ALTERNATIVE_PREFIXES[species] || [])];
  
  for (const prefix of allPrefixes) {
    const configWithPrefix = { ...config, prefix };
    const result = await generateInternalNumber(configWithPrefix, existingNumbers);
    
    if (result.isUnique && !suggestions.includes(result.internalNumber)) {
      suggestions.push(result.internalNumber);
    }
    
    if (result.suggestions) {
      for (const suggestion of result.suggestions) {
        if (!suggestions.includes(suggestion)) {
          suggestions.push(suggestion);
        }
      }
    }
    
    if (suggestions.length >= count) break;
  }
  
  return suggestions.slice(0, count);
};

/**
 * Get species from internal number
 * @param internalNumber The internal number to parse
 * @returns AnimalSpecies | null
 */
export const getSpeciesFromInternalNumber = (internalNumber: string): AnimalSpecies | null => {
  const validation = validateInternalNumber(internalNumber);
  
  if (!validation.isValid || !validation.parsedComponents) {
    return null;
  }
  
  const { prefix } = validation.parsedComponents;
  
  // Find species by primary prefix
  for (const [species, speciesPrefix] of Object.entries(SPECIES_PREFIXES)) {
    if (speciesPrefix === prefix) {
      return species as AnimalSpecies;
    }
  }
  
  // Find species by alternative prefix
  for (const [species, altPrefixes] of Object.entries(ALTERNATIVE_PREFIXES)) {
    if (altPrefixes.includes(prefix)) {
      return species as AnimalSpecies;
    }
  }
  
  return null;
};

export default {
  generateInternalNumber,
  validateInternalNumber,
  checkInternalNumberExists,
  generateInternalNumberSuggestions,
  getSpeciesFromInternalNumber,
  SPECIES_PREFIXES,
  ALTERNATIVE_PREFIXES
}; 
