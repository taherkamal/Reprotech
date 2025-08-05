import realApiService from './realApiService';
import { UnifiedAnimal, AnimalSearchParams } from '../shared/types/unifiedAnimalTypes';

/**
 * Reproduction Animal Service
 * Enforces internal number requirements and fetches real animal data for reproduction modules
 */
export class ReproductionAnimalService {
  private static instance: ReproductionAnimalService;
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  static getInstance(): ReproductionAnimalService {
    if (!ReproductionAnimalService.instance) {
      ReproductionAnimalService.instance = new ReproductionAnimalService();
    }
    return ReproductionAnimalService.instance;
  }

  /**
   * Get animals for reproduction modules with internal number enforcement
   */
  async getReproductionAnimals(params: {
    species?: string;
    sex?: 'MALE' | 'FEMALE';
    role?: 'DONOR' | 'RECIPIENT' | 'SIRE';
    requireInternalNumber?: boolean;
    search?: string;
    limit?: number;
    customerId?: string;
  } = {}): Promise<UnifiedAnimal[]> {
    const cacheKey = `reproduction_animals:${JSON.stringify(params)}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      console.log('📦 Using cached reproduction animals:', cached.length);
      return cached;
    }

    try {
      console.log('🔍 getReproductionAnimals called with params:', params);
      
      // Build search parameters
      const searchParams: AnimalSearchParams = {
        page_size: params.limit || 100,
        // Don't rely on backend hasInternalNumber filter as it's not working correctly
        // We'll filter on the frontend instead
      };

      if (params.search) searchParams.search = params.search;
      if (params.species) searchParams.species = params.species;
      if (params.sex) searchParams.gender = params.sex; // Map sex to gender for API
      if (params.customerId) searchParams.customer_id = params.customerId; // Map customerId to customer_id

      console.log('📤 API search params:', searchParams);

      const response = await realApiService.getAnimals(searchParams);
      console.log('📥 Raw API response:', response);
      
      // Handle different response structures
      let animals: any[] = [];
      if (response.data?.animals) {
        animals = response.data.animals;
      } else if (response.animals) {
        animals = response.animals;
      } else if (Array.isArray(response)) {
        animals = response;
      } else if (response.data && Array.isArray(response.data)) {
        animals = response.data;
      }

      console.log('📥 Extracted animals from API:', animals.length, animals);

      // Ensure all animals have role field set
      const animalsWithRole = animals.map(animal => ({
        ...animal,
        role: animal.role || (animal.sex === 'MALE' ? 'SIRE' : 'DONOR')
      }));

      console.log('🎭 Animals with role:', animalsWithRole.length, animalsWithRole);

      // Filter by role if specified
      let filteredAnimals = animalsWithRole;
      if (params.role) {
        filteredAnimals = this.filterByRole(animalsWithRole, params.role);
        console.log('🎯 Role-filtered animals:', filteredAnimals.length, filteredAnimals);
      }

      // Ensure all animals have internal numbers if required
      if (params.requireInternalNumber !== false) {
        const beforeInternalNumberFilter = filteredAnimals.length;
        filteredAnimals = filteredAnimals.filter(animal => 
          animal.internalNumber && 
          animal.internalNumber.trim() !== '' && 
          animal.internalNumber !== null && 
          animal.internalNumber !== undefined
        );
        console.log(`🔢 Internal number filter: ${beforeInternalNumberFilter} -> ${filteredAnimals.length} animals`);
      }

      // Sort by internal number priority
      filteredAnimals.sort((a, b) => {
        if (a.internalNumber && !b.internalNumber) return -1;
        if (!a.internalNumber && b.internalNumber) return 1;
        if (a.internalNumber && b.internalNumber) {
          return a.internalNumber.localeCompare(b.internalNumber);
        }
        return a.name.localeCompare(b.name);
      });

      console.log('✅ Final filtered animals:', filteredAnimals.length, filteredAnimals);

      this.setCache(cacheKey, filteredAnimals);
      return filteredAnimals;
    } catch (error) {
      console.error('❌ Error fetching reproduction animals:', error);
      throw new Error('Failed to fetch animals for reproduction modules');
    }
  }

  /**
   * Get animal by ID with internal number validation
   */
  async getAnimalById(animalId: string): Promise<UnifiedAnimal | null> {
    const cacheKey = `animal_by_id:${animalId}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    try {
      const response = await realApiService.getAnimal(animalId);
      const animal = response.data || response;

      if (!animal) {
        return null;
      }

      // Validate that animal has internal number
      if (!animal.internalNumber || animal.internalNumber.trim() === '') {
        console.warn(`Animal ${animalId} does not have an internal number`);
      }

      // Ensure animal has role field set
      const animalWithRole = {
        ...animal,
        role: animal.role || (animal.sex === 'MALE' ? 'SIRE' : 'DONOR')
      };

      this.setCache(cacheKey, animalWithRole);
      return animalWithRole;
    } catch (error) {
      console.error('Error fetching animal by ID:', error);
      return null;
    }
  }

  /**
   * Get animals by internal number pattern
   */
  async getAnimalsByInternalNumberPattern(pattern: string): Promise<UnifiedAnimal[]> {
    const cacheKey = `animals_by_pattern:${pattern}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    try {
      const response = await realApiService.getAnimals({
        search: pattern,
        page_size: 50,
        hasInternalNumber: true
      });

      const animals = response.data?.animals || [];
      
      // Ensure all animals have role field set
      const animalsWithRole = animals.map(animal => ({
        ...animal,
        role: animal.role || (animal.sex === 'MALE' ? 'SIRE' : 'DONOR')
      }));
      
      const filteredAnimals = animalsWithRole.filter(animal => 
        animal.internalNumber && 
        animal.internalNumber.toLowerCase().includes(pattern.toLowerCase())
      );

      this.setCache(cacheKey, filteredAnimals);
      return filteredAnimals;
    } catch (error) {
      console.error('Error fetching animals by pattern:', error);
      return [];
    }
  }

  /**
   * Validate animal for reproduction module use
   */
  validateAnimalForReproduction(animal: UnifiedAnimal): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required validations
    if (!animal.id) {
      errors.push('Animal ID is required');
    }

    if (!animal.internalNumber || animal.internalNumber.trim() === '') {
      errors.push('Internal number is required for reproduction modules');
    }

    if (!animal.name || animal.name.trim() === '') {
      errors.push('Animal name is required');
    }

    if (!animal.species) {
      errors.push('Animal species is required');
    }

    if (!animal.sex) {
      errors.push('Animal sex is required');
    }

    // Warning validations
    if (!animal.customer || !animal.customer.name) {
      warnings.push('Animal owner information is missing');
    }

    if (!animal.breed) {
      warnings.push('Animal breed information is missing');
    }

    if (animal.status !== 'ACTIVE') {
      warnings.push(`Animal status is ${animal.status}, may not be suitable for reproduction`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get reproduction-ready animals (active, with appropriate sex)
   */
  async getReproductionReadyAnimals(params: {
    role: 'DONOR' | 'RECIPIENT' | 'SIRE';
    species?: string;
    customerId?: string;
    requireInternalNumber?: boolean;
  }): Promise<UnifiedAnimal[]> {
    console.log('🔍 getReproductionReadyAnimals called with params:', params);
    
    const animals = await this.getReproductionAnimals({
      species: params.species,
      sex: params.role === 'SIRE' ? 'MALE' : 'FEMALE',
      role: params.role,
      requireInternalNumber: params.requireInternalNumber !== false, // Default to true but allow override
      customerId: params.customerId
    });

    console.log('📊 Animals from getReproductionAnimals:', animals.length, animals);

    // Filter for reproduction-ready animals
    const readyAnimals = animals.filter(animal => {
      const validation = this.validateAnimalForReproduction(animal);
      const isReady = validation.isValid && animal.status === 'ACTIVE';
      
      if (!isReady) {
        console.log('❌ Animal not ready for reproduction:', animal.name, {
          validation: validation,
          status: animal.status,
          internalNumber: animal.internalNumber
        });
      }
      
      return isReady;
    });

    console.log('✅ Reproduction ready animals:', readyAnimals.length, readyAnimals);
    return readyAnimals;
  }

  /**
   * Get animal statistics for reproduction modules
   */
  async getReproductionAnimalStats(): Promise<{
    totalAnimals: number;
    animalsWithInternalNumbers: number;
    reproductionReadyAnimals: {
      donors: number;
      recipients: number;
      sires: number;
    };
    bySpecies: Record<string, number>;
    byCustomer: Record<string, number>;
  }> {
    try {
      const response = await realApiService.getAnimalStats();
      const stats = response.data || response;

      // Get reproduction-ready counts
      const [donors, recipients, sires] = await Promise.all([
        this.getReproductionReadyAnimals({ role: 'DONOR' }),
        this.getReproductionReadyAnimals({ role: 'RECIPIENT' }),
        this.getReproductionReadyAnimals({ role: 'SIRE' })
      ]);

      return {
        totalAnimals: stats.totalAnimals || 0,
        animalsWithInternalNumbers: stats.animalsWithInternalNumbers || 0,
        reproductionReadyAnimals: {
          donors: donors.length,
          recipients: recipients.length,
          sires: sires.length
        },
        bySpecies: stats.bySpecies || {},
        byCustomer: stats.byCustomer || {}
      };
    } catch (error) {
      console.error('Error fetching reproduction animal stats:', error);
      return {
        totalAnimals: 0,
        animalsWithInternalNumbers: 0,
        reproductionReadyAnimals: { donors: 0, recipients: 0, sires: 0 },
        bySpecies: {},
        byCustomer: {}
      };
    }
  }

  /**
   * Filter animals by reproduction role
   */
  private filterByRole(animals: UnifiedAnimal[], role: 'DONOR' | 'RECIPIENT' | 'SIRE'): UnifiedAnimal[] {
    return animals.filter(animal => {
      // First check if animal has the required role
      if (animal.role && animal.role === role) {
        return true;
      }
      
      // Fallback: use sex as proxy for role if role field is not available
      if (role === 'SIRE') {
        return animal.sex === 'MALE';
      } else if (role === 'DONOR' || role === 'RECIPIENT') {
        return animal.sex === 'FEMALE';
      }
      return true;
    });
  }

  /**
   * Cache management
   */
  private getFromCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Export singleton instance
export const reproductionAnimalService = ReproductionAnimalService.getInstance(); 
