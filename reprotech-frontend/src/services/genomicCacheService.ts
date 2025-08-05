// High-Performance Genomic Data Cache Service
// Optimized for incremental analysis and fast data retrieval

import { 
  GenotypeRecord, 
  KinshipMatrix, 
  PCAResult, 
  QualityControlMetrics,
  SNPProfileSummary,
  KinshipProfile,
  ParentageProfile,
  GenomicPredictionProfile,
  GWASResult,
  ParentageResult,
  BreedingValue,
  GenomicSelection
} from '../shared/types/genomics';
import { Animal, AnimalRole } from '../modules/animals/types/animalTypes';

// Cache partition types for organized storage
type CachePartition = 
  | 'genotypes'
  | 'kinship'
  | 'pca'
  | 'qc'
  | 'parentage'
  | 'gwas'
  | 'breeding_values'
  | 'predictions'
  | 'animal_groups'
  | 'indices'
  | 'metadata';

// Cache entry with metadata
interface CacheEntry {
  id: string;
  partition: CachePartition;
  data: any;
  metadata: {
    created: number;
    lastAccessed: number;
    lastModified: number;
    accessCount: number;
    size: number;
    version: number;
    dependencies: string[];
    checksum: string;
  };
  expiry: number;
  persistent: boolean;
  compressed: boolean;
}

// Database-like indexing for fast searches
interface SearchIndex {
  animalId: Map<string, string[]>;
  species: Map<string, string[]>;
  animalType: Map<string, string[]>;
  snpId: Map<string, string[]>;
  chromosome: Map<string, string[]>;
  quality: Map<string, string[]>;
  dateRange: Map<string, string[]>;
}

// Incremental analysis configuration
interface IncrementalConfig {
  enabled: boolean;
  updateThreshold: number; // Minimum changes to trigger update
  maxAge: number; // Maximum age before forced refresh
  dependencies: string[];
  autoInvalidate: boolean;
}

// Cache statistics and monitoring
interface CacheStatistics {
  totalEntries: number;
  totalSize: number;
  hitRate: number;
  missRate: number;
  partitionStats: { [partition: string]: { count: number; size: number } };
  memoryUsage: number;
  compressionRatio: number;
  indexSize: number;
  averageAccessTime: number;
  hotEntries: { id: string; accessCount: number }[];
}

// Performance monitoring
interface PerformanceMetrics {
  averageQueryTime: number;
  slowQueries: { query: string; time: number; timestamp: number }[];
  cacheHits: number;
  cacheMisses: number;
  compressionSavings: number;
  indexRebuildTime: number;
  memoryPressure: number;
}

class GenomicCacheService {
  private static instance: GenomicCacheService;
  private cache = new Map<string, CacheEntry>();
  private indices: SearchIndex;
  private statistics: CacheStatistics;
  private performanceMetrics: PerformanceMetrics;
  private compressionWorker: Worker | null = null;
  private maxCacheSize: number = 500 * 1024 * 1024; // 500MB
  private cleanupInterval: number = 5 * 60 * 1000; // 5 minutes

  private constructor() {
    this.initializeService();
  }

  public static getInstance(): GenomicCacheService {
    if (!GenomicCacheService.instance) {
      GenomicCacheService.instance = new GenomicCacheService();
    }
    return GenomicCacheService.instance;
  }

  private initializeService(): void {
    // Initialize indices
    this.indices = {
      animalId: new Map(),
      species: new Map(),
      animalType: new Map(),
      snpId: new Map(),
      chromosome: new Map(),
      quality: new Map(),
      dateRange: new Map()
    };

    // Initialize statistics
    this.statistics = {
      totalEntries: 0,
      totalSize: 0,
      hitRate: 0,
      missRate: 0,
      partitionStats: {},
      memoryUsage: 0,
      compressionRatio: 0,
      indexSize: 0,
      averageAccessTime: 0,
      hotEntries: []
    };

    // Initialize performance metrics
    this.performanceMetrics = {
      averageQueryTime: 0,
      slowQueries: [],
      cacheHits: 0,
      cacheMisses: 0,
      compressionSavings: 0,
      indexRebuildTime: 0,
      memoryPressure: 0
    };

    // Set up cleanup interval
    setInterval(() => this.performMaintenance(), this.cleanupInterval);

    // Initialize compression worker
    this.initializeCompressionWorker();

    console.log('Genomic Cache Service initialized with high-performance configuration');
  }

  private initializeCompressionWorker(): void {
    try {
      // In a real implementation, we'd create a web worker for compression
      // For now, we'll simulate with async compression
      console.log('Compression worker initialized');
    } catch (error) {
      console.warn('Failed to initialize compression worker:', error);
    }
  }

  // ========================================
  // CORE CACHE OPERATIONS
  // ========================================

  async store(
    id: string,
    partition: CachePartition,
    data: any,
    options: {
      persistent?: boolean;
      ttl?: number;
      compress?: boolean;
      dependencies?: string[];
    } = {}
  ): Promise<void> {
    const startTime = performance.now();

    try {
      // Compress data if requested
      let finalData = data;
      let compressed = false;
      
      if (options.compress && this.shouldCompress(data)) {
        finalData = await this.compressData(data);
        compressed = true;
      }

      // Calculate entry size
      const size = this.calculateSize(finalData);
      
      // Create cache entry
      const entry: CacheEntry = {
        id,
        partition,
        data: finalData,
        metadata: {
          created: Date.now(),
          lastAccessed: Date.now(),
          lastModified: Date.now(),
          accessCount: 0,
          size,
          version: 1,
          dependencies: options.dependencies || [],
          checksum: this.generateChecksum(data)
        },
        expiry: Date.now() + (options.ttl || 24 * 60 * 60 * 1000), // Default 24 hours
        persistent: options.persistent || false,
        compressed
      };

      // Store in cache
      this.cache.set(id, entry);

      // Update indices
      await this.updateIndices(id, partition, data);

      // Update statistics
      this.updateStatistics(entry, 'store');

      // Check memory pressure and cleanup if needed
      await this.checkMemoryPressure();

    } catch (error) {
      console.error('Failed to store cache entry:', error);
      throw error;
    } finally {
      const queryTime = performance.now() - startTime;
      this.updatePerformanceMetrics('store', queryTime);
    }
  }

  async retrieve<T>(id: string): Promise<T | null> {
    const startTime = performance.now();

    try {
      const entry = this.cache.get(id);
      
      if (!entry) {
        this.performanceMetrics.cacheMisses++;
        return null;
      }

      // Check expiry
      if (entry.expiry < Date.now()) {
        this.cache.delete(id);
        this.performanceMetrics.cacheMisses++;
        return null;
      }

      // Update access metadata
      entry.metadata.lastAccessed = Date.now();
      entry.metadata.accessCount++;

      // Decompress if needed
      let data = entry.data;
      if (entry.compressed) {
        data = await this.decompressData(data);
      }

      this.performanceMetrics.cacheHits++;
      return data as T;

    } catch (error) {
      console.error('Failed to retrieve cache entry:', error);
      this.performanceMetrics.cacheMisses++;
      return null;
    } finally {
      const queryTime = performance.now() - startTime;
      this.updatePerformanceMetrics('retrieve', queryTime);
    }
  }

  async invalidate(id: string): Promise<void> {
    const entry = this.cache.get(id);
    if (entry) {
      // Remove from indices
      await this.removeFromIndices(id, entry.partition);
      
      // Remove from cache
      this.cache.delete(id);
      
      // Update statistics
      this.updateStatistics(entry, 'invalidate');
    }
  }

  async invalidatePartition(partition: CachePartition): Promise<void> {
    const toDelete: string[] = [];
    
    for (const [id, entry] of this.cache.entries()) {
      if (entry.partition === partition) {
        toDelete.push(id);
      }
    }
    
    for (const id of toDelete) {
      await this.invalidate(id);
    }
  }

  async invalidateDependencies(dependencyId: string): Promise<void> {
    const toDelete: string[] = [];
    
    for (const [id, entry] of this.cache.entries()) {
      if (entry.metadata.dependencies.includes(dependencyId)) {
        toDelete.push(id);
      }
    }
    
    for (const id of toDelete) {
      await this.invalidate(id);
    }
  }

  // ========================================
  // GENOMIC-SPECIFIC OPERATIONS
  // ========================================

  async storeGenotypes(animalId: string, genotypes: GenotypeRecord): Promise<void> {
    await this.store(
      `genotype_${animalId}`,
      'genotypes',
      genotypes,
      {
        compress: true,
        ttl: 7 * 24 * 60 * 60 * 1000, // 7 days
        persistent: true
      }
    );
  }

  async getGenotypes(animalId: string): Promise<GenotypeRecord | null> {
    return await this.retrieve<GenotypeRecord>(`genotype_${animalId}`);
  }

  async storeKinshipMatrix(animalIds: string[], matrix: KinshipMatrix): Promise<void> {
    const id = `kinship_${animalIds.sort().join('_')}`;
    await this.store(
      id,
      'kinship',
      matrix,
      {
        compress: true,
        ttl: 12 * 60 * 60 * 1000, // 12 hours
        dependencies: animalIds.map(id => `genotype_${id}`)
      }
    );
  }

  async getKinshipMatrix(animalIds: string[]): Promise<KinshipMatrix | null> {
    const id = `kinship_${animalIds.sort().join('_')}`;
    return await this.retrieve<KinshipMatrix>(id);
  }

  async storePCAResults(animalIds: string[], results: PCAResult[]): Promise<void> {
    const id = `pca_${animalIds.sort().join('_')}`;
    await this.store(
      id,
      'pca',
      results,
      {
        compress: true,
        ttl: 6 * 60 * 60 * 1000, // 6 hours
        dependencies: animalIds.map(id => `genotype_${id}`)
      }
    );
  }

  async getPCAResults(animalIds: string[]): Promise<PCAResult[] | null> {
    const id = `pca_${animalIds.sort().join('_')}`;
    return await this.retrieve<PCAResult[]>(id);
  }

  async storeQualityControl(animalId: string, qc: QualityControlMetrics): Promise<void> {
    await this.store(
      `qc_${animalId}`,
      'qc',
      qc,
      {
        ttl: 24 * 60 * 60 * 1000, // 24 hours
        dependencies: [`genotype_${animalId}`]
      }
    );
  }

  async getQualityControl(animalId: string): Promise<QualityControlMetrics | null> {
    return await this.retrieve<QualityControlMetrics>(`qc_${animalId}`);
  }

  async storeBreedingValues(animalId: string, values: BreedingValue[]): Promise<void> {
    await this.store(
      `breeding_values_${animalId}`,
      'breeding_values',
      values,
      {
        ttl: 7 * 24 * 60 * 60 * 1000, // 7 days
        dependencies: [`genotype_${animalId}`]
      }
    );
  }

  async getBreedingValues(animalId: string): Promise<BreedingValue[] | null> {
    return await this.retrieve<BreedingValue[]>(`breeding_values_${animalId}`);
  }

  // ========================================
  // ANIMAL GROUP MANAGEMENT
  // ========================================

  async storeAnimalGroups(groups: { [groupName: string]: string[] }): Promise<void> {
    await this.store(
      'animal_groups',
      'animal_groups',
      groups,
      {
        ttl: 60 * 60 * 1000, // 1 hour
        persistent: true
      }
    );
  }

  async getAnimalGroups(): Promise<{ [groupName: string]: string[] } | null> {
    return await this.retrieve<{ [groupName: string]: string[] }>('animal_groups');
  }

  async getGenomicReferenceAnimals(role: AnimalRole): Promise<string[]> {
    const groups = await this.getAnimalGroups();
    if (!groups) return [];
    
    return groups[role.role as keyof typeof groups] || [];
  }

  async updateAnimalGroup(groupName: string, animalIds: string[]): Promise<void> {
    const groups = await this.getAnimalGroups() || {};
    groups[groupName] = animalIds;
    await this.storeAnimalGroups(groups);
    
    // Invalidate dependent analyses
    await this.invalidateDependencies(`group_${groupName}`);
  }

  // ========================================
  // INCREMENTAL ANALYSIS SUPPORT
  // ========================================

  async getIncrementalAnalysisMetadata(analysisType: string): Promise<{
    lastUpdate: number;
    processedAnimals: string[];
    checksum: string;
    version: number;
  } | null> {
    const id = `incremental_${analysisType}`;
    return await this.retrieve(id);
  }

  async updateIncrementalAnalysisMetadata(
    analysisType: string,
    metadata: {
      lastUpdate: number;
      processedAnimals: string[];
      checksum: string;
      version: number;
    }
  ): Promise<void> {
    const id = `incremental_${analysisType}`;
    await this.store(
      id,
      'metadata',
      metadata,
      {
        persistent: true,
        ttl: 30 * 24 * 60 * 60 * 1000 // 30 days
      }
    );
  }

  async needsIncrementalUpdate(
    analysisType: string,
    currentAnimals: string[],
    maxAge: number = 12 * 60 * 60 * 1000 // 12 hours
  ): Promise<boolean> {
    const metadata = await this.getIncrementalAnalysisMetadata(analysisType);
    
    if (!metadata) return true;
    
    // Check age
    if (Date.now() - metadata.lastUpdate > maxAge) {
      return true;
    }
    
    // Check if animals have changed
    const currentChecksum = this.generateChecksum(currentAnimals.sort());
    if (metadata.checksum !== currentChecksum) {
      return true;
    }
    
    return false;
  }

  // ========================================
  // SEARCH AND FILTERING
  // ========================================

  async searchGenotypes(filters: {
    animalIds?: string[];
    species?: string[];
    animalTypes?: string[];
    qualityThreshold?: number;
    dateRange?: { start: number; end: number };
  }): Promise<GenotypeRecord[]> {
    const startTime = performance.now();
    const results: GenotypeRecord[] = [];
    
    try {
      // Use indices for efficient filtering
      let candidateIds = new Set<string>();
      let firstFilter = true;
      
      // Filter by animal IDs
      if (filters.animalIds) {
        const ids = filters.animalIds.map(id => `genotype_${id}`);
        candidateIds = new Set(ids);
        firstFilter = false;
      }
      
      // Filter by species
      if (filters.species) {
        const speciesIds = new Set<string>();
        for (const species of filters.species) {
          const ids = this.indices.species.get(species) || [];
          ids.forEach(id => speciesIds.add(id));
        }
        
        if (firstFilter) {
          candidateIds = speciesIds;
          firstFilter = false;
        } else {
          candidateIds = new Set([...candidateIds].filter(id => speciesIds.has(id)));
        }
      }
      
      // Filter by animal types
      if (filters.animalTypes) {
        const typeIds = new Set<string>();
        for (const type of filters.animalTypes) {
          const ids = this.indices.animalType.get(type) || [];
          ids.forEach(id => typeIds.add(id));
        }
        
        if (firstFilter) {
          candidateIds = typeIds;
          firstFilter = false;
        } else {
          candidateIds = new Set([...candidateIds].filter(id => typeIds.has(id)));
        }
      }
      
      // If no filters, get all genotype entries
      if (firstFilter) {
        for (const [id, entry] of this.cache.entries()) {
          if (entry.partition === 'genotypes') {
            candidateIds.add(id);
          }
        }
      }
      
      // Retrieve and filter results
      for (const id of candidateIds) {
        const genotype = await this.retrieve<GenotypeRecord>(id);
        if (genotype) {
          // Apply additional filters
          if (filters.qualityThreshold && genotype.qcScore < filters.qualityThreshold) {
            continue;
          }
          
          if (filters.dateRange) {
            const entry = this.cache.get(id);
            if (entry && (entry.metadata.created < filters.dateRange.start || 
                         entry.metadata.created > filters.dateRange.end)) {
              continue;
            }
          }
          
          results.push(genotype);
        }
      }
      
      return results;
      
    } catch (error) {
      console.error('Search failed:', error);
      return [];
    } finally {
      const queryTime = performance.now() - startTime;
      this.updatePerformanceMetrics('search', queryTime);
    }
  }

  // ========================================
  // MAINTENANCE AND OPTIMIZATION
  // ========================================

  private async performMaintenance(): Promise<void> {
    const startTime = performance.now();
    
    try {
      // Clean up expired entries
      await this.cleanupExpiredEntries();
      
      // Manage memory pressure
      await this.checkMemoryPressure();
      
      // Update statistics
      await this.updateStatisticsCache();
      
      // Rebuild indices if needed
      await this.rebuildIndicesIfNeeded();
      
      // Compress old entries
      await this.compressOldEntries();
      
    } catch (error) {
      console.error('Maintenance failed:', error);
    } finally {
      const maintenanceTime = performance.now() - startTime;
      console.log(`Cache maintenance completed in ${maintenanceTime.toFixed(2)}ms`);
    }
  }

  private async cleanupExpiredEntries(): Promise<void> {
    const now = Date.now();
    const toDelete: string[] = [];
    
    for (const [id, entry] of this.cache.entries()) {
      if (entry.expiry < now && !entry.persistent) {
        toDelete.push(id);
      }
    }
    
    for (const id of toDelete) {
      await this.invalidate(id);
    }
  }

  private async checkMemoryPressure(): Promise<void> {
    const currentSize = this.statistics.totalSize;
    
    if (currentSize > this.maxCacheSize) {
      // Remove least recently used entries
      const entries = Array.from(this.cache.entries())
        .sort(([, a], [, b]) => a.metadata.lastAccessed - b.metadata.lastAccessed);
      
      let removedSize = 0;
      const targetSize = this.maxCacheSize * 0.8; // Remove down to 80% of max
      
      for (const [id, entry] of entries) {
        if (currentSize - removedSize <= targetSize) break;
        if (!entry.persistent) {
          await this.invalidate(id);
          removedSize += entry.metadata.size;
        }
      }
    }
  }

  private async updateStatisticsCache(): Promise<void> {
    this.statistics.totalEntries = this.cache.size;
    this.statistics.totalSize = 0;
    this.statistics.partitionStats = {};
    
    for (const entry of this.cache.values()) {
      this.statistics.totalSize += entry.metadata.size;
      
      if (!this.statistics.partitionStats[entry.partition]) {
        this.statistics.partitionStats[entry.partition] = { count: 0, size: 0 };
      }
      
      this.statistics.partitionStats[entry.partition].count++;
      this.statistics.partitionStats[entry.partition].size += entry.metadata.size;
    }
    
    // Calculate hit rate
    const totalRequests = this.performanceMetrics.cacheHits + this.performanceMetrics.cacheMisses;
    if (totalRequests > 0) {
      this.statistics.hitRate = this.performanceMetrics.cacheHits / totalRequests;
      this.statistics.missRate = this.performanceMetrics.cacheMisses / totalRequests;
    }
    
    // Update hot entries
    this.statistics.hotEntries = Array.from(this.cache.entries())
      .sort(([, a], [, b]) => b.metadata.accessCount - a.metadata.accessCount)
      .slice(0, 10)
      .map(([id, entry]) => ({ id, accessCount: entry.metadata.accessCount }));
  }

  private async rebuildIndicesIfNeeded(): Promise<void> {
    // Rebuild indices if they're getting stale
    const indexAge = Date.now() - (this.performanceMetrics.indexRebuildTime || 0);
    const shouldRebuild = indexAge > 30 * 60 * 1000; // 30 minutes
    
    if (shouldRebuild) {
      await this.rebuildIndices();
    }
  }

  private async rebuildIndices(): Promise<void> {
    const startTime = performance.now();
    
    // Clear existing indices
    Object.values(this.indices).forEach(index => index.clear());
    
    // Rebuild from cache
    for (const [id, entry] of this.cache.entries()) {
      await this.updateIndices(id, entry.partition, entry.data);
    }
    
    this.performanceMetrics.indexRebuildTime = Date.now();
    
    const rebuildTime = performance.now() - startTime;
    console.log(`Indices rebuilt in ${rebuildTime.toFixed(2)}ms`);
  }

  private async compressOldEntries(): Promise<void> {
    const oldThreshold = Date.now() - (24 * 60 * 60 * 1000); // 24 hours
    
    for (const [id, entry] of this.cache.entries()) {
      if (!entry.compressed && entry.metadata.created < oldThreshold) {
        if (this.shouldCompress(entry.data)) {
          const compressed = await this.compressData(entry.data);
          entry.data = compressed;
          entry.compressed = true;
        }
      }
    }
  }

  // ========================================
  // UTILITY METHODS
  // ========================================

  private async updateIndices(id: string, partition: CachePartition, data: any): Promise<void> {
    try {
      // Update animal ID index
      if (data.animalId) {
        this.addToIndex(this.indices.animalId, data.animalId, id);
      }
      
      // Update species index
      if (data.species) {
        this.addToIndex(this.indices.species, data.species, id);
      }
      
      // Update animal type index
      if (data.animalType) {
        this.addToIndex(this.indices.animalType, data.animalType, id);
      }
      
      // Update quality index
      if (data.qcScore !== undefined) {
        const qualityBucket = this.getQualityBucket(data.qcScore);
        this.addToIndex(this.indices.quality, qualityBucket, id);
      }
      
      // Update SNP index for genotype data
      if (partition === 'genotypes' && data.genotypes) {
        for (const snpId of Object.keys(data.genotypes)) {
          this.addToIndex(this.indices.snpId, snpId, id);
        }
      }
      
    } catch (error) {
      console.error('Failed to update indices:', error);
    }
  }

  private async removeFromIndices(id: string, partition: CachePartition): Promise<void> {
    // Remove from all indices
    Object.values(this.indices).forEach(index => {
      for (const [key, ids] of index.entries()) {
        const filteredIds = ids.filter(entryId => entryId !== id);
        if (filteredIds.length === 0) {
          index.delete(key);
        } else {
          index.set(key, filteredIds);
        }
      }
    });
  }

  private addToIndex(index: Map<string, string[]>, key: string, id: string): void {
    if (!index.has(key)) {
      index.set(key, []);
    }
    const ids = index.get(key)!;
    if (!ids.includes(id)) {
      ids.push(id);
    }
  }

  private getQualityBucket(score: number): string {
    if (score >= 0.95) return 'excellent';
    if (score >= 0.9) return 'good';
    if (score >= 0.8) return 'fair';
    return 'poor';
  }

  private shouldCompress(data: any): boolean {
    const size = this.calculateSize(data);
    return size > 10000; // Compress if larger than 10KB
  }

  private async compressData(data: any): Promise<string> {
    // Simple compression simulation
    const jsonString = JSON.stringify(data);
    // In a real implementation, use actual compression like LZ4 or gzip
    return btoa(jsonString);
  }

  private async decompressData(compressed: string): Promise<any> {
    // Simple decompression simulation
    const jsonString = atob(compressed);
    return JSON.parse(jsonString);
  }

  private calculateSize(data: any): number {
    return JSON.stringify(data).length * 2; // Rough estimate
  }

  private generateChecksum(data: any): string {
    const str = typeof data === 'string' ? data : JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }

  private updateStatistics(entry: CacheEntry, operation: 'store' | 'invalidate'): void {
    // Update statistics based on operation
    if (operation === 'store') {
      // Statistics updated in updateStatisticsCache
    } else if (operation === 'invalidate') {
      // Statistics updated in updateStatisticsCache
    }
  }

  private updatePerformanceMetrics(operation: string, time: number): void {
    // Update average query time
    this.performanceMetrics.averageQueryTime = 
      (this.performanceMetrics.averageQueryTime + time) / 2;
    
    // Track slow queries
    if (time > 100) { // Queries taking more than 100ms
      this.performanceMetrics.slowQueries.push({
        query: operation,
        time,
        timestamp: Date.now()
      });
      
      // Keep only last 100 slow queries
      if (this.performanceMetrics.slowQueries.length > 100) {
        this.performanceMetrics.slowQueries.shift();
      }
    }
  }

  // ========================================
  // PUBLIC API
  // ========================================

  getStatistics(): CacheStatistics {
    return { ...this.statistics };
  }

  getPerformanceMetrics(): PerformanceMetrics {
    return { ...this.performanceMetrics };
  }

  async clearAll(): Promise<void> {
    this.cache.clear();
    Object.values(this.indices).forEach(index => index.clear());
    await this.updateStatisticsCache();
  }

  async export(): Promise<{ [key: string]: any }> {
    const exported: { [key: string]: any } = {};
    
    for (const [id, entry] of this.cache.entries()) {
      let data = entry.data;
      if (entry.compressed) {
        data = await this.decompressData(data);
      }
      exported[id] = {
        ...entry,
        data
      };
    }
    
    return exported;
  }

  async import(data: { [key: string]: any }): Promise<void> {
    for (const [id, entryData] of Object.entries(data)) {
      await this.store(
        id,
        entryData.partition,
        entryData.data,
        {
          persistent: entryData.persistent,
          ttl: entryData.expiry - Date.now(),
          compress: entryData.compressed
        }
      );
    }
  }
}

export default GenomicCacheService;
export type { CachePartition, CacheEntry, CacheStatistics, PerformanceMetrics }; 
