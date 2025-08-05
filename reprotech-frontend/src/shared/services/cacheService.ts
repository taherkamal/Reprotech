import { useState, useCallback, useEffect, useRef } from 'react';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface CacheEntry<T = any> {
  value: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

export interface CacheOptions {
  ttl?: number;
  key?: string;
  forceRefresh?: boolean;
  tags?: string[];
}

export interface CacheStats {
  hits: number;
  misses: number;
  hitRate: number;
  size: number;
  totalRequests: number;
}

export interface ModuleCacheConfig {
  ttl: {
    list: number;
    profile: number;
    analytics: number;
    search: number;
    stats: number;
  };
  tags: string[];
}

// ============================================================================
// FRONTEND CACHE MANAGER
// ============================================================================

class FrontendCacheManager {
  private cache: Map<string, CacheEntry> = new Map();
  private stats: {
    hits: number;
    misses: number;
    totalRequests: number;
  } = {
    hits: 0,
    misses: 0,
    totalRequests: 0
  };

  private maxSize: number = 1000; // Maximum cache entries
  private defaultTTL: number = 5 * 60 * 1000; // 5 minutes

  // ============================================================================
  // CORE CACHE OPERATIONS
  // ============================================================================

  get<T>(key: string): T | null {
    this.stats.totalRequests++;
    const entry = this.cache.get(key);

    if (entry && !this.isExpired(entry)) {
      entry.accessCount++;
      entry.lastAccessed = Date.now();
      this.stats.hits++;
      return entry.value as T;
    }

    this.stats.misses++;
    return null;
  }

  set<T>(key: string, value: T, options?: CacheOptions): void {
    const ttl = options?.ttl || this.defaultTTL;
    
    // Check size limits
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    const entry: CacheEntry<T> = {
      value,
      timestamp: Date.now(),
      ttl,
      accessCount: 1,
      lastAccessed: Date.now()
    };

    this.cache.set(key, entry);
  }

  invalidate(pattern: string): void {
    const keysToDelete: string[] = [];
    
    for (const [key] of this.cache) {
      if (key.includes(pattern)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));
  }

  clear(): void {
    this.cache.clear();
    this.stats = {
      hits: 0,
      misses: 0,
      totalRequests: 0
    };
  }

  getStats(): CacheStats {
    const hitRate = this.stats.totalRequests > 0 
      ? (this.stats.hits / this.stats.totalRequests) * 100 
      : 0;

    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate,
      size: this.cache.size,
      totalRequests: this.stats.totalRequests
    };
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  private isExpired(entry: CacheEntry): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  private evictLRU(): void {
    let oldestKey: string | null = null;
    let oldestTime = Date.now();

    for (const [key, entry] of this.cache) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  async getOrSet<T>(
    key: string, 
    fetchFunction: () => Promise<T>, 
    options?: CacheOptions
  ): Promise<T> {
    // Check cache first
    const cached = this.get<T>(key);
    if (cached && !options?.forceRefresh) {
      return cached;
    }

    // Fetch new data
    const value = await fetchFunction();
    this.set(key, value, options);
    return value;
  }

  // ============================================================================
  // MODULE-SPECIFIC CACHE CONFIGURATIONS
  // ============================================================================

  private moduleConfigs: Map<string, ModuleCacheConfig> = new Map([
    ['customers', {
      ttl: {
        list: 5 * 60 * 1000, // 5 minutes
        profile: 15 * 60 * 1000, // 15 minutes
        analytics: 30 * 60 * 1000, // 30 minutes
        search: 2 * 60 * 1000, // 2 minutes
        stats: 60 * 60 * 1000 // 1 hour
      },
      tags: ['customers', 'crm']
    }],
    ['animals', {
      ttl: {
        list: 3 * 60 * 1000, // 3 minutes
        profile: 10 * 60 * 1000, // 10 minutes
        analytics: 30 * 60 * 1000, // 30 minutes
        search: 1 * 60 * 1000, // 1 minute
        stats: 30 * 60 * 1000 // 30 minutes
      },
      tags: ['animals', 'veterinary']
    }]
  ]);

  getModuleConfig(module: string): ModuleCacheConfig | undefined {
    return this.moduleConfigs.get(module);
  }

  // ============================================================================
  // CACHE KEY GENERATORS
  // ============================================================================

  generateCustomerKey(operation: string, params: any): string {
    const paramString = JSON.stringify(params);
    return `customers:${operation}:${paramString}`;
  }

  generateAnimalKey(operation: string, params: any): string {
    const paramString = JSON.stringify(params);
    return `animals:${operation}:${paramString}`;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const frontendCacheManager = new FrontendCacheManager();

// ============================================================================
// REACT HOOKS
// ============================================================================

export const useCache = () => {
  const [cache, setCache] = useState<Map<string, CacheEntry>>(new Map());
  const [stats, setStats] = useState<CacheStats>({
    hits: 0,
    misses: 0,
    hitRate: 0,
    size: 0,
    totalRequests: 0
  });

  const get = useCallback((key: string) => {
    return frontendCacheManager.get(key);
  }, []);

  const set = useCallback((key: string, value: any, ttl?: number) => {
    frontendCacheManager.set(key, value, { ttl });
    setCache(new Map(frontendCacheManager['cache']));
  }, []);

  const invalidate = useCallback((pattern: string) => {
    frontendCacheManager.invalidate(pattern);
    setCache(new Map(frontendCacheManager['cache']));
  }, []);

  const clear = useCallback(() => {
    frontendCacheManager.clear();
    setCache(new Map());
  }, []);

  const getStats = useCallback(() => {
    return frontendCacheManager.getStats();
  }, []);

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(frontendCacheManager.getStats());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return { get, set, invalidate, clear, getStats, stats };
};

export const useCachedApi = () => {
  const { get, set, invalidate } = useCache();

  const getWithCache = useCallback(async <T>(
    url: string, 
    options?: CacheOptions
  ): Promise<T> => {
    const cacheKey = options?.key || url;
    
    if (!options?.forceRefresh) {
      const cached = get(cacheKey);
      if (cached) {
        return cached as T;
      }
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      set(cacheKey, data, options?.ttl);
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }, [get, set]);

  const postWithCache = useCallback(async <T>(
    url: string, 
    body: any, 
    options?: CacheOptions
  ): Promise<T> => {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Invalidate related cache entries
      if (options?.tags) {
        options.tags.forEach(tag => {
          invalidate(tag);
        });
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }, [invalidate]);

  return { getWithCache, postWithCache, invalidate };
};

// ============================================================================
// MODULE-SPECIFIC CACHE HOOKS
// ============================================================================

export const useCustomerCache = () => {
  const { getWithCache, postWithCache, invalidate } = useCachedApi();
  const config = frontendCacheManager.getModuleConfig('customers');

  const getCustomerList = useCallback(async (page: number, limit: number, filters?: any) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(filters && { filters: JSON.stringify(filters) })
    });

    return getWithCache(`/api/customers?${params}`, {
      key: frontendCacheManager.generateCustomerKey('list', { page, limit, filters }),
      ttl: config?.ttl.list,
      tags: ['customers', 'list']
    });
  }, [getWithCache, config]);

  const getCustomerProfile = useCallback(async (id: string) => {
    return getWithCache(`/api/customers/${id}`, {
      key: frontendCacheManager.generateCustomerKey('profile', { id }),
      ttl: config?.ttl.profile,
      tags: ['customers', 'profile']
    });
  }, [getWithCache, config]);

  const getCustomerAnalytics = useCallback(async (id: string, period: string) => {
    return getWithCache(`/api/customers/${id}/analytics?period=${period}`, {
      key: frontendCacheManager.generateCustomerKey('analytics', { id, period }),
      ttl: config?.ttl.analytics,
      tags: ['customers', 'analytics']
    });
  }, [getWithCache, config]);

  const searchCustomers = useCallback(async (query: string, filters?: any) => {
    const params = new URLSearchParams({
      q: query,
      ...(filters && { filters: JSON.stringify(filters) })
    });

    return getWithCache(`/api/customers/search?${params}`, {
      key: frontendCacheManager.generateCustomerKey('search', { query, filters }),
      ttl: config?.ttl.search,
      tags: ['customers', 'search']
    });
  }, [getWithCache, config]);

  const getCustomerStats = useCallback(async (date: string) => {
    return getWithCache(`/api/customers/stats?date=${date}`, {
      key: frontendCacheManager.generateCustomerKey('stats', { date }),
      ttl: config?.ttl.stats,
      tags: ['customers', 'stats']
    });
  }, [getWithCache, config]);

  const createCustomer = useCallback(async (customerData: any) => {
    const result = await postWithCache('/api/customers', customerData, {
      tags: ['customers']
    });
    
    // Invalidate customer list cache
    invalidate('customers');
    return result;
  }, [postWithCache, invalidate]);

  const updateCustomer = useCallback(async (id: string, customerData: any) => {
    const result = await postWithCache(`/api/customers/${id}`, customerData, {
      tags: ['customers']
    });
    
    // Invalidate specific customer and list cache
    invalidate('customers');
    invalidate(`customers:profile:${id}`);
    return result;
  }, [postWithCache, invalidate]);

  return {
    getCustomerList,
    getCustomerProfile,
    getCustomerAnalytics,
    searchCustomers,
    getCustomerStats,
    createCustomer,
    updateCustomer,
    invalidate: () => invalidate('customers')
  };
};

export const useAnimalCache = () => {
  const { getWithCache, postWithCache, invalidate } = useCachedApi();
  const config = frontendCacheManager.getModuleConfig('animals');

  const getAnimalList = useCallback(async (page: number, limit: number, filters?: any) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(filters && { filters: JSON.stringify(filters) })
    });

    return getWithCache(`/api/animals?${params}`, {
      key: frontendCacheManager.generateAnimalKey('list', { page, limit, filters }),
      ttl: config?.ttl.list,
      tags: ['animals', 'list']
    });
  }, [getWithCache, config]);

  const getAnimalProfile = useCallback(async (id: string) => {
    return getWithCache(`/api/animals/${id}`, {
      key: frontendCacheManager.generateAnimalKey('profile', { id }),
      ttl: config?.ttl.profile,
      tags: ['animals', 'profile']
    });
  }, [getWithCache, config]);

  const getAnimalHistory = useCallback(async (id: string, type: string) => {
    return getWithCache(`/api/animals/${id}/history?type=${type}`, {
      key: frontendCacheManager.generateAnimalKey('history', { id, type }),
      ttl: config?.ttl.analytics, // Using analytics TTL for history
      tags: ['animals', 'history']
    });
  }, [getWithCache, config]);

  const getAnimalRelations = useCallback(async (id: string) => {
    return getWithCache(`/api/animals/${id}/relations`, {
      key: frontendCacheManager.generateAnimalKey('relations', { id }),
      ttl: config?.ttl.analytics, // Using analytics TTL for relations
      tags: ['animals', 'relations']
    });
  }, [getWithCache, config]);

  const searchAnimals = useCallback(async (query: string, filters?: any) => {
    const params = new URLSearchParams({
      q: query,
      ...(filters && { filters: JSON.stringify(filters) })
    });

    return getWithCache(`/api/animals/search?${params}`, {
      key: frontendCacheManager.generateAnimalKey('search', { query, filters }),
      ttl: config?.ttl.search,
      tags: ['animals', 'search']
    });
  }, [getWithCache, config]);

  const getAnimalStats = useCallback(async (species: string, date: string) => {
    const params = new URLSearchParams({
      species,
      date
    });

    return getWithCache(`/api/animals/stats?${params}`, {
      key: frontendCacheManager.generateAnimalKey('stats', { species, date }),
      ttl: config?.ttl.stats,
      tags: ['animals', 'stats']
    });
  }, [getWithCache, config]);

  const createAnimal = useCallback(async (animalData: any) => {
    const result = await postWithCache('/api/animals', animalData, {
      tags: ['animals']
    });
    
    // Invalidate animal list cache
    invalidate('animals');
    return result;
  }, [postWithCache, invalidate]);

  const updateAnimal = useCallback(async (id: string, animalData: any) => {
    const result = await postWithCache(`/api/animals/${id}`, animalData, {
      tags: ['animals']
    });
    
    // Invalidate specific animal and list cache
    invalidate('animals');
    invalidate(`animals:profile:${id}`);
    return result;
  }, [postWithCache, invalidate]);

  return {
    getAnimalList,
    getAnimalProfile,
    getAnimalHistory,
    getAnimalRelations,
    searchAnimals,
    getAnimalStats,
    createAnimal,
    updateAnimal,
    invalidate: () => invalidate('animals')
  };
};

// ============================================================================
// CACHE MONITORING HOOK
// ============================================================================

export const useCacheMonitor = () => {
  const [cacheStats, setCacheStats] = useState<any>(null);
  const [moduleStats, setModuleStats] = useState<any>(null);

  const fetchCacheStats = useCallback(async () => {
    try {
      const [statsResponse, moduleResponse] = await Promise.all([
        fetch('/api/cache/stats').then(r => r.json()),
        fetch('/api/cache/analytics').then(r => r.json())
      ]);

      if (statsResponse.success) {
        setCacheStats(statsResponse.data);
      }

      if (moduleResponse.success) {
        setModuleStats(moduleResponse.data);
      }
    } catch (error) {
      console.error('Failed to fetch cache stats:', error);
    }
  }, []);

  useEffect(() => {
    fetchCacheStats();
    const interval = setInterval(fetchCacheStats, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, [fetchCacheStats]);

  return {
    cacheStats,
    moduleStats,
    refresh: fetchCacheStats
  };
};

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export { frontendCacheManager }; 
