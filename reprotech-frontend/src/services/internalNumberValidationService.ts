import realApiService from './realApiService';

export interface InternalNumberValidationResult {
  isValid: boolean;
  error?: string;
  isDuplicate: boolean;
  conflictingAnimal?: {
    id: string;
    name: string;
    species: string;
    location: string;
  };
}

export interface InternalNumberGenerationResult {
  generatedNumber: string;
  isAvailable: boolean;
  alternatives?: string[];
}

export class InternalNumberValidationService {
  /**
   * Validates internal number format and checks for duplicates
   */
  static async validateInternalNumber(
    internalNumber: string,
    species: string,
    location: string,
    excludeAnimalId?: string
  ): Promise<InternalNumberValidationResult> {
    // Basic format validation
    const formatRegex = /^[A-Z]{3}-\d{4}-\d{3}$/;
    if (!formatRegex.test(internalNumber)) {
      return {
        isValid: false,
        error: 'Invalid format. Use format: XXX-YYYY-NNN (e.g., CAM-2025-001)',
        isDuplicate: false
      };
    }

    try {
      // Check for duplicates in the database
      const response = await realApiService.getAnimals({
        internalNumber: internalNumber,
        species: species,
        status: 'ACTIVE'
      });

      const conflictingAnimals = response.items?.filter(animal => {
        // Exclude the current animal if editing
        if (excludeAnimalId && animal.id === excludeAnimalId) {
          return false;
        }
        
        // Check if animal has the same internal number, species, and location
        return animal.internalNumber === internalNumber &&
               animal.species === species &&
               animal.currentLocation === location;
      }) || [];

      if (conflictingAnimals.length > 0) {
        const conflictingAnimal = conflictingAnimals[0];
        return {
          isValid: false,
          error: `Duplicate internal number found. Animal "${conflictingAnimal.name}" already has this number.`,
          isDuplicate: true,
          conflictingAnimal: {
            id: conflictingAnimal.id,
            name: conflictingAnimal.name,
            species: conflictingAnimal.species,
            location: conflictingAnimal.currentLocation || 'Unknown'
          }
        };
      }

      return {
        isValid: true,
        isDuplicate: false
      };
    } catch (error) {
      console.error('Error validating internal number:', error);
      return {
        isValid: false,
        error: 'Unable to validate internal number. Please try again.',
        isDuplicate: false
      };
    }
  }

  /**
   * Generates a unique internal number based on species and location
   */
  static async generateInternalNumber(
    species: string,
    location: string,
    excludeAnimalId?: string
  ): Promise<InternalNumberGenerationResult> {
    const year = new Date().getFullYear();
    const speciesPrefix = species.substring(0, 3).toUpperCase();
    
    // Try to find an available number
    for (let attempt = 1; attempt <= 10; attempt++) {
      const randomNum = Math.floor(Math.random() * 999) + 1;
      const generatedNumber = `${speciesPrefix}-${year}-${randomNum.toString().padStart(3, '0')}`;
      
      const validation = await this.validateInternalNumber(
        generatedNumber,
        species,
        location,
        excludeAnimalId
      );
      
      if (validation.isValid && !validation.isDuplicate) {
        return {
          generatedNumber,
          isAvailable: true
        };
      }
    }
    
    // If we can't find a unique number, return with alternatives
    const alternatives = [];
    for (let i = 1; i <= 5; i++) {
      const randomNum = Math.floor(Math.random() * 999) + 1;
      alternatives.push(`${speciesPrefix}-${year}-${randomNum.toString().padStart(3, '0')}`);
    }
    
    return {
      generatedNumber: `${speciesPrefix}-${year}-001`,
      isAvailable: false,
      alternatives
    };
  }

  /**
   * Gets all internal numbers for a specific species and location
   */
  static async getInternalNumbersForLocation(
    species: string,
    location: string
  ): Promise<string[]> {
    try {
      const response = await realApiService.getAnimals({
        species: species,
        status: 'ACTIVE'
      });

      return response.items
        ?.filter(animal => 
          animal.currentLocation === location && 
          animal.internalNumber
        )
        .map(animal => animal.internalNumber!)
        .filter(Boolean) || [];
    } catch (error) {
      console.error('Error fetching internal numbers:', error);
      return [];
    }
  }

  /**
   * Checks if an internal number is available for a specific species and location
   */
  static async isInternalNumberAvailable(
    internalNumber: string,
    species: string,
    location: string,
    excludeAnimalId?: string
  ): Promise<boolean> {
    const validation = await this.validateInternalNumber(
      internalNumber,
      species,
      location,
      excludeAnimalId
    );
    
    return validation.isValid && !validation.isDuplicate;
  }
}

export const internalNumberValidationService = new InternalNumberValidationService(); 
