// Genomic Analysis Cache Service
// Stores and manages cached results for genomic analyses to avoid redundant calculations

import { v4 as uuidv4 } from 'uuid';

export interface AnalysisCacheEntry {
  id: string;
  analysisType: 'kinship' | 'pca' | 'gwas' | 'parentage' | 'quality_control' | 'inbreeding';
  animalIds: string[];
  snpPanelId: string;
  parameters: Record<string, any>;
  results: any;
  metadata: {
    computationTimeMs: number;
    algorithmVersion: string;
    createdBy: string;
    dataQuality: number;
    sampleCount: number;
    markerCount: number;
  };
  createdAt: Date;
  expiresAt: Date;
  lastAccessedAt: Date;
  accessCount: number;
  status: 'valid' | 'expired' | 'invalidated';
}

export interface AnalysisHistory {
  id: string;
  cacheId: string;
  analyzedAt: Date;
  userId: string;
  computationTime: number;
  status: 'completed' | 'failed' | 'cancelled';
  errorMessage?: string;
}

export interface CacheStatistics {
  totalEntries: number;
  validEntries: number;
  expiredEntries: number;
  totalSizeBytes: number;
  hitRate: number;
  averageComputationTime: number;
  savingsTimeMs: number;
  mostAccessedAnalyses: Array<{
    analysisType: string;
    accessCount: number;
  }>;
}

export interface IncrementalAnalysisRequest {
  analysisType: string;
  existingAnimalIds: string[];
  newAnimalIds: string[];
  removedAnimalIds: string[];
  previousCacheId?: string;
  parameters: Record<string, any>;
}

class GenomicAnalysisCacheService {
  private static instance: GenomicAnalysisCacheService;
  private cache: Map<string, AnalysisCacheEntry> = new Map();
  private history: AnalysisHistory[] = [];
  private readonly maxCacheSize = 1000; // Maximum number of cache entries
  private readonly defaultExpiryHours = 24 * 7; // 1 week default expiry

  private constructor() {
    this.loadCacheFromStorage();
  }

  static getInstance(): GenomicAnalysisCacheService {
    if (!GenomicAnalysisCacheService.instance) {
      GenomicAnalysisCacheService.instance = new GenomicAnalysisCacheService();
    }
    return GenomicAnalysisCacheService.instance;
  }

  // Generate cache key from analysis parameters
  private generateCacheKey(
    analysisType: string,
    animalIds: string[],
    snpPanelId: string,
    parameters: Record<string, any>
  ): string {
    const sortedAnimalIds = [...animalIds].sort();
    const sortedParams = Object.keys(parameters)
      .sort()
      .reduce((acc, key) => {
        acc[key] = parameters[key];
        return acc;
      }, {} as Record<string, any>);

    const keyData = {
      analysisType,
      animalIds: sortedAnimalIds,
      snpPanelId,
      parameters: sortedParams
    };

    return btoa(JSON.stringify(keyData));
  }

  // Check if analysis results exist in cache
  async checkCache(
    analysisType: string,
    animalIds: string[],
    snpPanelId: string,
    parameters: Record<string, any>
  ): Promise<AnalysisCacheEntry | null> {
    const cacheKey = this.generateCacheKey(analysisType, animalIds, snpPanelId, parameters);
    
    for (const [id, entry] of this.cache.entries()) {
      if (this.isCacheMatch(entry, analysisType, animalIds, snpPanelId, parameters)) {
        if (entry.status === 'valid' && new Date() < new Date(entry.expiresAt)) {
          // Update access statistics
          entry.lastAccessedAt = new Date();
          entry.accessCount++;
          this.saveCacheToStorage();
          return entry;
        }
      }
    }
    
    return null;
  }

  // Check if cache entry matches the request
  private isCacheMatch(
    entry: AnalysisCacheEntry,
    analysisType: string,
    animalIds: string[],
    snpPanelId: string,
    parameters: Record<string, any>
  ): boolean {
    if (entry.analysisType !== analysisType || entry.snpPanelId !== snpPanelId) {
      return false;
    }

    // Check if animal IDs match
    const entryAnimalSet = new Set(entry.animalIds);
    const requestAnimalSet = new Set(animalIds);
    
    if (entryAnimalSet.size !== requestAnimalSet.size) {
      return false;
    }
    
    for (const id of animalIds) {
      if (!entryAnimalSet.has(id)) {
        return false;
      }
    }

    // Check parameters match
    return JSON.stringify(entry.parameters) === JSON.stringify(parameters);
  }

  // Store analysis results in cache
  async storeCache(
    analysisType: string,
    animalIds: string[],
    snpPanelId: string,
    parameters: Record<string, any>,
    results: any,
    metadata: Partial<AnalysisCacheEntry['metadata']>
  ): Promise<AnalysisCacheEntry> {
    // Check cache size limit
    if (this.cache.size >= this.maxCacheSize) {
      this.evictOldestEntries();
    }

    const entry: AnalysisCacheEntry = {
      id: uuidv4(),
      analysisType: analysisType as any,
      animalIds: [...animalIds],
      snpPanelId,
      parameters: { ...parameters },
      results,
      metadata: {
        computationTimeMs: metadata.computationTimeMs || 0,
        algorithmVersion: metadata.algorithmVersion || '1.0.0',
        createdBy: metadata.createdBy || 'system',
        dataQuality: metadata.dataQuality || 1.0,
        sampleCount: animalIds.length,
        markerCount: metadata.markerCount || 0
      },
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.defaultExpiryHours * 60 * 60 * 1000),
      lastAccessedAt: new Date(),
      accessCount: 0,
      status: 'valid'
    };

    this.cache.set(entry.id, entry);
    this.saveCacheToStorage();

    // Record in history
    this.addToHistory({
      id: uuidv4(),
      cacheId: entry.id,
      analyzedAt: new Date(),
      userId: metadata.createdBy || 'system',
      computationTime: metadata.computationTimeMs || 0,
      status: 'completed'
    });

    return entry;
  }

  // Handle incremental analysis
  async performIncrementalAnalysis(
    request: IncrementalAnalysisRequest
  ): Promise<{
    useCache: boolean;
    cacheEntry?: AnalysisCacheEntry;
    requiredAnalysis?: {
      animalIds: string[];
      reuseResults?: any;
    };
  }> {
    // Check if we have a previous cache entry
    if (request.previousCacheId) {
      const previousEntry = this.cache.get(request.previousCacheId);
      
      if (previousEntry && previousEntry.status === 'valid') {
        // Determine if incremental update is possible
        const addedAnimals = request.newAnimalIds.filter(
          id => !previousEntry.animalIds.includes(id)
        );
        const removedAnimals = request.removedAnimalIds.filter(
          id => previousEntry.animalIds.includes(id)
        );

        // For some analyses, we can do incremental updates
        if (this.supportsIncrementalUpdate(request.analysisType)) {
          return {
            useCache: false,
            requiredAnalysis: {
              animalIds: [...request.existingAnimalIds, ...request.newAnimalIds],
              reuseResults: {
                previous: previousEntry.results,
                added: addedAnimals,
                removed: removedAnimals
              }
            }
          };
        }
      }
    }

    // Check if full analysis is cached
    const allAnimalIds = [...request.existingAnimalIds, ...request.newAnimalIds];
    const cachedEntry = await this.checkCache(
      request.analysisType,
      allAnimalIds,
      '', // SNP panel ID would be provided
      request.parameters
    );

    if (cachedEntry) {
      return { useCache: true, cacheEntry: cachedEntry };
    }

    // Need full analysis
    return {
      useCache: false,
      requiredAnalysis: {
        animalIds: allAnimalIds
      }
    };
  }

  // Check if analysis type supports incremental updates
  private supportsIncrementalUpdate(analysisType: string): boolean {
    const incrementalTypes = ['kinship', 'quality_control'];
    return incrementalTypes.includes(analysisType);
  }

  // Invalidate cache entries
  async invalidateCache(
    criteria: {
      analysisType?: string;
      animalIds?: string[];
      snpPanelId?: string;
      olderThan?: Date;
    }
  ): Promise<number> {
    let invalidatedCount = 0;

    for (const [id, entry] of this.cache.entries()) {
      let shouldInvalidate = false;

      if (criteria.analysisType && entry.analysisType === criteria.analysisType) {
        shouldInvalidate = true;
      }

      if (criteria.animalIds) {
        const hasAnyAnimal = criteria.animalIds.some(id => entry.animalIds.includes(id));
        if (hasAnyAnimal) {
          shouldInvalidate = true;
        }
      }

      if (criteria.snpPanelId && entry.snpPanelId === criteria.snpPanelId) {
        shouldInvalidate = true;
      }

      if (criteria.olderThan && new Date(entry.createdAt) < criteria.olderThan) {
        shouldInvalidate = true;
      }

      if (shouldInvalidate) {
        entry.status = 'invalidated';
        invalidatedCount++;
      }
    }

    if (invalidatedCount > 0) {
      this.saveCacheToStorage();
    }

    return invalidatedCount;
  }

  // Get cache statistics
  getStatistics(): CacheStatistics {
    const validEntries = Array.from(this.cache.values()).filter(
      entry => entry.status === 'valid' && new Date() < new Date(entry.expiresAt)
    );

    const expiredEntries = Array.from(this.cache.values()).filter(
      entry => entry.status === 'expired' || new Date() >= new Date(entry.expiresAt)
    );

    const totalComputationTime = validEntries.reduce(
      (sum, entry) => sum + entry.metadata.computationTimeMs,
      0
    );

    const totalAccessCount = validEntries.reduce(
      (sum, entry) => sum + entry.accessCount,
      0
    );

    const savingsTimeMs = validEntries.reduce(
      (sum, entry) => sum + (entry.accessCount * entry.metadata.computationTimeMs),
      0
    );

    // Calculate most accessed analysis types
    const accessByType = new Map<string, number>();
    validEntries.forEach(entry => {
      const current = accessByType.get(entry.analysisType) || 0;
      accessByType.set(entry.analysisType, current + entry.accessCount);
    });

    const mostAccessedAnalyses = Array.from(accessByType.entries())
      .map(([analysisType, accessCount]) => ({ analysisType, accessCount }))
      .sort((a, b) => b.accessCount - a.accessCount)
      .slice(0, 5);

    return {
      totalEntries: this.cache.size,
      validEntries: validEntries.length,
      expiredEntries: expiredEntries.length,
      totalSizeBytes: JSON.stringify(Array.from(this.cache.values())).length,
      hitRate: totalAccessCount > 0 ? (validEntries.length / this.cache.size) : 0,
      averageComputationTime: validEntries.length > 0 
        ? totalComputationTime / validEntries.length 
        : 0,
      savingsTimeMs,
      mostAccessedAnalyses
    };
  }

  // Clean expired entries
  cleanExpiredEntries(): number {
    let removedCount = 0;
    const now = new Date();

    for (const [id, entry] of this.cache.entries()) {
      if (entry.status === 'expired' || new Date(entry.expiresAt) < now) {
        this.cache.delete(id);
        removedCount++;
      }
    }

    if (removedCount > 0) {
      this.saveCacheToStorage();
    }

    return removedCount;
  }

  // Evict oldest entries when cache is full
  private evictOldestEntries(): void {
    const entriesToRemove = Math.floor(this.maxCacheSize * 0.1); // Remove 10%
    const sortedEntries = Array.from(this.cache.entries())
      .sort((a, b) => {
        // Sort by last accessed date (oldest first)
        return new Date(a[1].lastAccessedAt).getTime() - new Date(b[1].lastAccessedAt).getTime();
      });

    for (let i = 0; i < entriesToRemove && i < sortedEntries.length; i++) {
      this.cache.delete(sortedEntries[i][0]);
    }
  }

  // Add entry to history
  private addToHistory(entry: AnalysisHistory): void {
    this.history.push(entry);
    
    // Keep only last 1000 history entries
    if (this.history.length > 1000) {
      this.history = this.history.slice(-1000);
    }
  }

  // Get analysis history
  getHistory(filters?: {
    userId?: string;
    cacheId?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
  }): AnalysisHistory[] {
    let filtered = [...this.history];

    if (filters) {
      if (filters.userId) {
        filtered = filtered.filter(h => h.userId === filters.userId);
      }
      if (filters.cacheId) {
        filtered = filtered.filter(h => h.cacheId === filters.cacheId);
      }
      if (filters.status) {
        filtered = filtered.filter(h => h.status === filters.status);
      }
      if (filters.startDate) {
        filtered = filtered.filter(h => new Date(h.analyzedAt) >= filters.startDate!);
      }
      if (filters.endDate) {
        filtered = filtered.filter(h => new Date(h.analyzedAt) <= filters.endDate!);
      }
    }

    return filtered.sort((a, b) => 
      new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
    );
  }

  // Persistence methods
  private saveCacheToStorage(): void {
    try {
      const cacheData = {
        entries: Array.from(this.cache.entries()),
        history: this.history
      };
      localStorage.setItem('genomicAnalysisCache', JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to save cache to storage:', error);
    }
  }

  private loadCacheFromStorage(): void {
    try {
      const stored = localStorage.getItem('genomicAnalysisCache');
      if (stored) {
        const cacheData = JSON.parse(stored);
        
        // Restore cache entries
        if (cacheData.entries) {
          this.cache = new Map(cacheData.entries);
          // Clean expired entries on load
          this.cleanExpiredEntries();
        }
        
        // Restore history
        if (cacheData.history) {
          this.history = cacheData.history;
        }
      }
    } catch (error) {
      console.error('Failed to load cache from storage:', error);
    }
  }

  // Clear all cache
  clearCache(): void {
    this.cache.clear();
    this.history = [];
    this.saveCacheToStorage();
  }
}

export default GenomicAnalysisCacheService; 