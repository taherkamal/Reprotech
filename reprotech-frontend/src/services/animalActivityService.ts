import realApiService from './realApiService';

export interface AnimalActivityData {
  hasUltrasound: boolean;
  hasEmbryoTransfer: boolean;
  hasBreeding: boolean;
  hasLabResults: boolean;
  hasVaccinations: boolean;
  hasInternalMedicine: boolean;
  hasFlushing: boolean;
  hasOPU: boolean;
  hasSemenCollection: boolean;
  hasPhenotype: boolean;
  totalRecords: number;
  lastActivityDate?: string;
}

export interface ModuleActivityCount {
  module: string;
  count: number;
  lastActivity?: string;
}

class AnimalActivityService {
  private cache = new Map<string, { data: AnimalActivityData; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Get real activity data for an animal from all modules
   */
  async getAnimalActivityData(animalId: string): Promise<AnimalActivityData> {
    const cacheKey = `activity_${animalId}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // Fetch activity data from all modules
      const [
        ultrasoundData,
        embryoTransferData,
        breedingData,
        labResultsData,
        vaccinationData,
        internalMedicineData,
        flushingData,
        opuData,
        semenData,
        phenotypeData
      ] = await Promise.allSettled([
        this.getUltrasoundActivity(animalId),
        this.getEmbryoTransferActivity(animalId),
        this.getBreedingActivity(animalId),
        this.getLabResultsActivity(animalId),
        this.getVaccinationActivity(animalId),
        this.getInternalMedicineActivity(animalId),
        this.getFlushingActivity(animalId),
        this.getOPUActivity(animalId),
        this.getSemenActivity(animalId),
        this.getPhenotypeActivity(animalId)
      ]);

      // Aggregate the results
      const activityData: AnimalActivityData = {
        hasUltrasound: ultrasoundData.status === 'fulfilled' && ultrasoundData.value.count > 0,
        hasEmbryoTransfer: embryoTransferData.status === 'fulfilled' && embryoTransferData.value.count > 0,
        hasBreeding: breedingData.status === 'fulfilled' && breedingData.value.count > 0,
        hasLabResults: labResultsData.status === 'fulfilled' && labResultsData.value.count > 0,
        hasVaccinations: vaccinationData.status === 'fulfilled' && vaccinationData.value.count > 0,
        hasInternalMedicine: internalMedicineData.status === 'fulfilled' && internalMedicineData.value.count > 0,
        hasFlushing: flushingData.status === 'fulfilled' && flushingData.value.count > 0,
        hasOPU: opuData.status === 'fulfilled' && opuData.value.count > 0,
        hasSemenCollection: semenData.status === 'fulfilled' && semenData.value.count > 0,
        hasPhenotype: phenotypeData.status === 'fulfilled' && phenotypeData.value.count > 0,
        totalRecords: 0,
        lastActivityDate: undefined
      };

      // Calculate total records and find latest activity
      const allActivities = [
        ultrasoundData, embryoTransferData, breedingData, labResultsData,
        vaccinationData, internalMedicineData, flushingData, opuData,
        semenData, phenotypeData
      ].filter(result => result.status === 'fulfilled') as PromiseFulfilledResult<ModuleActivityCount>[];

      activityData.totalRecords = allActivities.reduce((sum, activity) => sum + activity.value.count, 0);

      // Find the most recent activity date
      const latestActivity = allActivities
        .map(activity => activity.value.lastActivity)
        .filter(date => date)
        .sort()
        .pop();

      if (latestActivity) {
        activityData.lastActivityDate = latestActivity;
      }

      // Cache the result
      this.cache.set(cacheKey, {
        data: activityData,
        timestamp: Date.now()
      });

      return activityData;
    } catch (error) {
      console.error('Error fetching animal activity data:', error);
      
      // Return empty activity data on error
      const emptyActivityData: AnimalActivityData = {
        hasUltrasound: false,
        hasEmbryoTransfer: false,
        hasBreeding: false,
        hasLabResults: false,
        hasVaccinations: false,
        hasInternalMedicine: false,
        hasFlushing: false,
        hasOPU: false,
        hasSemenCollection: false,
        hasPhenotype: false,
        totalRecords: 0
      };

      return emptyActivityData;
    }
  }

  /**
   * Get ultrasound activity for an animal
   */
  private async getUltrasoundActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/ultrasound/animals/${animalId}/exams`);
      return {
        module: 'ultrasound',
        count: response.data?.exams?.length || 0,
        lastActivity: response.data?.exams?.[0]?.examDate
      };
    } catch (error) {
      return { module: 'ultrasound', count: 0 };
    }
  }

  /**
   * Get embryo transfer activity for an animal
   */
  private async getEmbryoTransferActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/embryo-transfer/animals/${animalId}/transfers`);
      return {
        module: 'embryo-transfer',
        count: response.data?.transfers?.length || 0,
        lastActivity: response.data?.transfers?.[0]?.transferDate
      };
    } catch (error) {
      return { module: 'embryo-transfer', count: 0 };
    }
  }

  /**
   * Get breeding activity for an animal
   */
  private async getBreedingActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/breeding/animals/${animalId}/records`);
      return {
        module: 'breeding',
        count: response.data?.records?.length || 0,
        lastActivity: response.data?.records?.[0]?.breedingDate
      };
    } catch (error) {
      return { module: 'breeding', count: 0 };
    }
  }

  /**
   * Get lab results activity for an animal
   */
  private async getLabResultsActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/lab-results/animals/${animalId}/results`);
      return {
        module: 'lab-results',
        count: response.data?.results?.length || 0,
        lastActivity: response.data?.results?.[0]?.testDate
      };
    } catch (error) {
      return { module: 'lab-results', count: 0 };
    }
  }

  /**
   * Get vaccination activity for an animal
   */
  private async getVaccinationActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/vaccinations/animals/${animalId}/vaccinations`);
      return {
        module: 'vaccinations',
        count: response.data?.vaccinations?.length || 0,
        lastActivity: response.data?.vaccinations?.[0]?.vaccinationDate
      };
    } catch (error) {
      return { module: 'vaccinations', count: 0 };
    }
  }

  /**
   * Get internal medicine activity for an animal
   */
  private async getInternalMedicineActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/internal-medicine/animals/${animalId}/exams`);
      return {
        module: 'internal-medicine',
        count: response.data?.exams?.length || 0,
        lastActivity: response.data?.exams?.[0]?.examDate
      };
    } catch (error) {
      return { module: 'internal-medicine', count: 0 };
    }
  }

  /**
   * Get flushing activity for an animal
   */
  private async getFlushingActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/flushing/animals/${animalId}/flushes`);
      return {
        module: 'flushing',
        count: response.data?.flushes?.length || 0,
        lastActivity: response.data?.flushes?.[0]?.flushDate
      };
    } catch (error) {
      return { module: 'flushing', count: 0 };
    }
  }

  /**
   * Get OPU activity for an animal
   */
  private async getOPUActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/opu/animals/${animalId}/procedures`);
      return {
        module: 'opu',
        count: response.data?.procedures?.length || 0,
        lastActivity: response.data?.procedures?.[0]?.procedureDate
      };
    } catch (error) {
      return { module: 'opu', count: 0 };
    }
  }

  /**
   * Get semen collection activity for an animal
   */
  private async getSemenActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/semen-management/animals/${animalId}/collections`);
      return {
        module: 'semen-management',
        count: response.data?.collections?.length || 0,
        lastActivity: response.data?.collections?.[0]?.collectionDate
      };
    } catch (error) {
      return { module: 'semen-management', count: 0 };
    }
  }

  /**
   * Get phenotype activity for an animal
   */
  private async getPhenotypeActivity(animalId: string): Promise<ModuleActivityCount> {
    try {
      const response = await realApiService.get(`/phenotype/animals/${animalId}/records`);
      return {
        module: 'phenotype',
        count: response.data?.records?.length || 0,
        lastActivity: response.data?.records?.[0]?.recordDate
      };
    } catch (error) {
      return { module: 'phenotype', count: 0 };
    }
  }

  /**
   * Clear cache for a specific animal or all animals
   */
  clearCache(animalId?: string): void {
    if (animalId) {
      this.cache.delete(`activity_${animalId}`);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; entries: number } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}

export const animalActivityService = new AnimalActivityService(); 
