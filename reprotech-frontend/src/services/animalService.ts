import { AnimalSpecies } from '../modules/animals/types/animalStatus';
import { Animal } from '../modules/animals/types/animalTypes';
import { 
  generateInternalNumber, 
  generateInternalNumberSuggestions,
  validateInternalNumber,
  checkInternalNumberExists,
  InternalNumberConfig,
  InternalNumberResult 
} from '../utils/generateInternalNumber';

// Cache for internal number suggestions (session-based)
class InternalNumberCache {
  private cache = new Map<string, { suggestions: string[]; timestamp: number; visitId?: string }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  generateCacheKey(species: AnimalSpecies, year: number, visitId?: string): string {
    return `${species}-${year}${visitId ? `-${visitId}` : ''}`;
  }

  get(species: AnimalSpecies, year: number, visitId?: string): string[] | null {
    const key = this.generateCacheKey(species, year, visitId);
    const cached = this.cache.get(key);
    
    if (!cached) return null;
    
    // Check if cache is still valid
    if (Date.now() - cached.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.suggestions;
  }

  set(species: AnimalSpecies, year: number, suggestions: string[], visitId?: string): void {
    const key = this.generateCacheKey(species, year, visitId);
    this.cache.set(key, {
      suggestions,
      timestamp: Date.now(),
      visitId
    });
  }

  clear(): void {
    this.cache.clear();
  }

  // Clean expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.CACHE_DURATION) {
        this.cache.delete(key);
      }
    }
  }
}

// Global cache instance
const internalNumberCache = new InternalNumberCache();

// Clean up cache every 5 minutes
setInterval(() => {
  internalNumberCache.cleanup();
}, 5 * 60 * 1000);

/**
 * Animal Service for managing animal-related operations
 */
export class AnimalService {
  private baseUrl = '/api/animals';

  /**
   * Suggest a smart internal number for an animal
   * @param species Animal species
   * @param year Year for the internal number (defaults to current year)
   * @param visitId Optional visit ID for visit-specific numbering
   * @param customPrefix Optional custom prefix override
   * @returns Promise<InternalNumberResult> Suggested internal number with metadata
   */
  async suggestInternalNumber(
    species: AnimalSpecies, 
    year: number = new Date().getFullYear(),
    visitId?: string,
    customPrefix?: string
  ): Promise<InternalNumberResult> {
    try {
      // Check cache first (for non-visit specific requests)
      if (!visitId) {
        const cached = internalNumberCache.get(species, year);
        if (cached && cached.length > 0) {
          // Return first cached suggestion with basic metadata
          const firstSuggestion = cached[0];
          const validation = validateInternalNumber(firstSuggestion);
          
          return {
            internalNumber: firstSuggestion,
            breakdown: {
              prefix: validation.parsedComponents?.prefix || '',
              year,
              serial: validation.parsedComponents?.serial || '001',
              fullPattern: firstSuggestion
            },
            isUnique: true,
            suggestions: cached.slice(1) // Other cached suggestions
          };
        }
      }

      // Fetch existing internal numbers from the backend
      const existingNumbers = await this.getExistingInternalNumbers(species, year);

      // Generate smart suggestion
      const config: InternalNumberConfig = {
        species,
        year,
        visitId,
        prefix: customPrefix
      };

      const result = await generateInternalNumber(config, existingNumbers);

      // Cache the result for future use (if not visit-specific)
      if (!visitId && result.suggestions) {
        const allSuggestions = [result.internalNumber, ...result.suggestions];
        internalNumberCache.set(species, year, allSuggestions);
      }

      return result;

    } catch (error) {
      console.error('Error suggesting internal number:', error);
      
      // Fallback to basic generation without API
      const config: InternalNumberConfig = { species, year, visitId, prefix: customPrefix };
      return await generateInternalNumber(config, []);
    }
  }

  /**
   * Get multiple internal number suggestions
   * @param species Animal species
   * @param year Year for suggestions
   * @param count Number of suggestions to generate
   * @param visitId Optional visit ID
   * @returns Promise<string[]> Array of suggested internal numbers
   */
  async getInternalNumberSuggestions(
    species: AnimalSpecies,
    year: number = new Date().getFullYear(),
    count: number = 5,
    visitId?: string
  ): Promise<string[]> {
    try {
      // Check cache first
      const cached = internalNumberCache.get(species, year, visitId);
      if (cached && cached.length >= count) {
        return cached.slice(0, count);
      }

      // Fetch existing numbers and generate suggestions
      const existingNumbers = await this.getExistingInternalNumbers(species, year);
      const config: InternalNumberConfig = { species, year, visitId };
      
      const suggestions = await generateInternalNumberSuggestions(config, existingNumbers, count);
      
      // Cache the suggestions
      if (!visitId) {
        internalNumberCache.set(species, year, suggestions, visitId);
      }

      return suggestions;

    } catch (error) {
      console.error('Error getting internal number suggestions:', error);
      
      // Fallback generation
      const config: InternalNumberConfig = { species, year, visitId };
      return await generateInternalNumberSuggestions(config, [], count);
    }
  }

  /**
   * Validate an internal number
   * @param internalNumber The internal number to validate
   * @param checkUniqueness Whether to check if the number already exists
   * @returns Promise<validation result>
   */
  async validateInternalNumber(
    internalNumber: string, 
    checkUniqueness: boolean = true
  ): Promise<{
    isValid: boolean;
    errors: string[];
    isUnique?: boolean;
    parsedComponents?: any;
  }> {
    // Basic format validation
    const formatValidation = validateInternalNumber(internalNumber);
    
    if (!formatValidation.isValid) {
      return {
        isValid: false,
        errors: formatValidation.errors,
        parsedComponents: formatValidation.parsedComponents
      };
    }

    // Check uniqueness if requested
    let isUnique = true;
    if (checkUniqueness) {
      try {
        isUnique = await this.checkInternalNumberUnique(internalNumber);
      } catch (error) {
        console.error('Error checking internal number uniqueness:', error);
        // Don't fail validation if we can't check uniqueness
      }
    }

    return {
      isValid: formatValidation.isValid,
      errors: formatValidation.errors,
      isUnique,
      parsedComponents: formatValidation.parsedComponents
    };
  }

  /**
   * Reserve an internal number (mark as taken without assigning to animal yet)
   * @param internalNumber The internal number to reserve
   * @param reservedBy Who is reserving the number
   * @param sessionId Session ID for tracking
   * @returns Promise<boolean> Success status
   */
  async reserveInternalNumber(
    internalNumber: string, 
    reservedBy: string, 
    sessionId: string
  ): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/internal-numbers/reserve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          internalNumber,
          reservedBy,
          sessionId,
          timestamp: new Date().toISOString()
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Error reserving internal number:', error);
      return false;
    }
  }

  /**
   * Transfer animal ownership (single)
   */
  async transferAnimalOwnership(animalId: string, newCustomerId: string, reason?: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/animals/${animalId}/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newCustomerId, reason })
      });
      return response.ok;
    } catch (error) {
      console.error('Error transferring animal ownership:', error);
      return false;
    }
  }

  /**
   * Bulk transfer animal ownership
   */
  async bulkTransferAnimals(animalIds: string[], newCustomerId: string, reason?: string): Promise<any> {
    try {
      const response = await fetch('/api/animals/bulk-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalIds, newCustomerId, reason })
      });
      if (!response.ok) throw new Error('Failed to bulk transfer animals');
      return await response.json();
    } catch (error) {
      console.error('Error bulk transferring animals:', error);
      return { results: [] };
    }
  }

  /**
   * Get animal ownership history
   */
  async getAnimalOwnershipHistory(animalId: string): Promise<any[]> {
    try {
      const response = await fetch(`/api/animals/${animalId}/ownership-history`);
      if (!response.ok) throw new Error('Failed to fetch ownership history');
      return await response.json();
    } catch (error) {
      console.error('Error fetching animal ownership history:', error);
      return [];
    }
  }

  /**
   * Get existing internal numbers for a species/year combination
   * @param species Animal species
   * @param year Year to check
   * @returns Promise<string[]> Array of existing internal numbers
   */
  private async getExistingInternalNumbers(
    species: AnimalSpecies, 
    year: number
  ): Promise<string[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/internal-numbers?species=${species}&year=${year}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.internalNumbers || [];
      
    } catch (error) {
      console.error('Error fetching existing internal numbers:', error);
      
      // Fallback: return empty array when API unavailable
      return this.getMockInternalNumbers(species, year);
    }
  }

  /**
   * Check if an internal number is unique
   * @param internalNumber The internal number to check
   * @returns Promise<boolean> True if unique, false if exists
   */
  private async checkInternalNumberUnique(internalNumber: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.baseUrl}/internal-numbers/check-unique?number=${encodeURIComponent(internalNumber)}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.isUnique;
      
    } catch (error) {
      console.error('Error checking internal number uniqueness:', error);
      return true; // Assume unique if we can't check
    }
  }

  /**
   * Fallback data for development when API is unavailable
   * @param species Animal species
   * @param year Year
   * @returns string[] Fallback internal numbers
   */
  private getMockInternalNumbers(species: AnimalSpecies, year: number): string[] {
    // Return empty array to avoid mock data in production
    console.warn('Using fallback internal numbers - API unavailable');
    return [];
  }

  /**
   * Get animals by internal number pattern
   * @param pattern Search pattern (e.g., "CML-2025" to find all camels from 2025)
   * @param limit Maximum number of results
   * @returns Promise<Animal[]> Array of matching animals
   */
  async getAnimalsByInternalNumberPattern(pattern: string, limit: number = 50): Promise<Animal[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search-by-internal-number?pattern=${encodeURIComponent(pattern)}&limit=${limit}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.animals || [];
      
    } catch (error) {
      console.error('Error searching animals by internal number pattern:', error);
      return [];
    }
  }

  /**
   * Clear the internal number cache
   */
  clearCache(): void {
    internalNumberCache.clear();
  }

  /**
   * Get cache statistics
   * @returns Object with cache statistics
   */
  getCacheStats(): { size: number; keys: string[] } {
    const keys: string[] = [];
    for (const [key] of internalNumberCache['cache'].entries()) {
      keys.push(key);
    }
    
    return {
      size: internalNumberCache['cache'].size,
      keys
    };
  }

  /**
   * Get all animals for a customer
   */
  async getAnimalsByCustomerId(customerId: string): Promise<any[]> {
    try {
      const response = await fetch(`/api/animals/customer/${customerId}`);
      if (!response.ok) throw new Error('Failed to fetch animals');
      const data = await response.json();
      return data.animals || [];
    } catch (error) {
      console.error('Error fetching animals by customerId:', error);
      return [];
    }
  }

  /**
   * Get customer animal statistics
   */
  async getCustomerAnimalStats(customerId: string): Promise<any> {
    try {
      const response = await fetch(`/api/animals/customer/${customerId}/stats`);
      if (!response.ok) throw new Error('Failed to fetch customer animal stats');
      return await response.json();
    } catch (error) {
      console.error('Error fetching customer animal stats:', error);
      return null;
    }
  }

  /**
   * Get customer animal ownership history
   */
  async getCustomerAnimalHistory(customerId: string, page = 1, pageSize = 20): Promise<any> {
    try {
      const response = await fetch(`/api/animals/customer/${customerId}/history?page=${page}&pageSize=${pageSize}`);
      if (!response.ok) throw new Error('Failed to fetch customer animal history');
      return await response.json();
    } catch (error) {
      console.error('Error fetching customer animal history:', error);
      return { history: [], total: 0 };
    }
  }
}

// Export singleton instance
export const animalService = new AnimalService();
export default animalService;

// Export types for use in components
export type { InternalNumberResult, InternalNumberConfig } from '../utils/generateInternalNumber';
