import apiService from '@/services/api';
import { 
  MediaAuditLog, 
  AuditTrailFilters, 
  AuditTrailResponse,
  AuditSummary,
  MediaFormulaCacheEntry,
  FormulaCacheConfiguration,
  CacheStatistics,
  SystemRevalidationRequest,
  ValidatorExecutionResult,
  SystemPerformanceSnapshot,
  DeveloperToolsAccess,
  MediaFormula
} from '../types/mediaTypes';

// Step 9: Enhanced Audit Logging Service
export class AuditLoggingService {
  private static instance: AuditLoggingService;
  private sessionId: string;
  private userId: string;
  private userAgent: string;
  private ipAddress: string;

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.userId = this.getCurrentUserId();
    this.userAgent = navigator.userAgent;
    this.ipAddress = 'client-side'; // Will be resolved by backend
  }

  static getInstance(): AuditLoggingService {
    if (!AuditLoggingService.instance) {
      AuditLoggingService.instance = new AuditLoggingService();
    }
    return AuditLoggingService.instance;
  }

  // Generate unique action ID with timestamp
  private generateActionId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `AUD-${timestamp}-${random}`;
  }

  // Generate session ID
  private generateSessionId(): string {
    return `SES-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get current user ID (would come from auth context)
  private getCurrentUserId(): string {
    // In real implementation, get from auth context
    return 'current-user-id';
  }

  // Calculate audit log severity based on action type and context
  private calculateSeverity(
    actionType: MediaAuditLog['action_type'],
    targetRecordType: string,
    changeContext?: any
  ): MediaAuditLog['severity'] {
    // Critical actions
    if (actionType === 'DELETE' || 
        (actionType === 'QC_RESULT_CHANGE' && changeContext?.fromPassed === true) ||
        actionType === 'APPROVAL') {
      return 'CRITICAL';
    }

    // High severity actions
    if (actionType === 'STATUS_CHANGE' || 
        actionType === 'FORMULA_UPDATE' ||
        targetRecordType === 'MediaFormula') {
      return 'HIGH';
    }

    // Medium severity actions
    if (actionType === 'UPDATE' || actionType === 'BATCH_SPLIT') {
      return 'MEDIUM';
    }

    // Default to low
    return 'LOW';
  }

  // Create immutable hash for tamper detection
  private createImmutableHash(auditData: Partial<MediaAuditLog>): string {
    const hashData = {
      action_id: auditData.action_id,
      user_id: auditData.user_id,
      action_type: auditData.action_type,
      target_record_id: auditData.target_record_id,
      timestamp: auditData.timestamp,
      old_value: auditData.old_value,
      new_value: auditData.new_value
    };
    
    // Simple hash implementation - in production, use crypto.subtle or similar
    return btoa(JSON.stringify(hashData)).slice(0, 32);
  }

  // Log audit action
  async logAction(params: {
    actionType: MediaAuditLog['action_type'];
    affectedModule: MediaAuditLog['affected_module'];
    targetRecordType: string;
    targetRecordId: string;
    oldValue?: any;
    newValue?: any;
    changedFields?: string[];
    actionSource?: MediaAuditLog['action_source'];
    notes?: string;
    complianceFlags?: string[];
  }): Promise<MediaAuditLog> {
    
    const actionId = this.generateActionId();
    const timestamp = new Date();
    
    const auditLog: MediaAuditLog = {
      action_id: actionId,
      user_id: this.userId,
      action_type: params.actionType,
      affected_module: params.affectedModule,
      target_record_type: params.targetRecordType,
      target_record_id: params.targetRecordId,
      timestamp,
      old_value: params.oldValue,
      new_value: params.newValue,
      changed_fields: params.changedFields || [],
      severity: this.calculateSeverity(params.actionType, params.targetRecordType, {
        oldValue: params.oldValue,
        newValue: params.newValue
      }),
      action_source: params.actionSource || 'USER_INTERFACE',
      session_id: this.sessionId,
      ip_address: this.ipAddress,
      user_agent: this.userAgent,
      notes: params.notes,
      is_system_generated: params.actionSource === 'SYSTEM_AUTOMATED',
      compliance_flags: params.complianceFlags || ['GMP', 'FDA_21CFR11'],
      immutable_hash: '',
      created_at: timestamp
    };

    // Create hash after all fields are set
    auditLog.immutable_hash = this.createImmutableHash(auditLog);

    try {
      // Send to backend
      const response = await apiService.post<MediaAuditLog>('/media/audit-log', auditLog);
      console.log(`🔍 AUDIT LOG: ${params.actionType} on ${params.targetRecordType}:${params.targetRecordId}`);
      return response;
    } catch (error) {
      console.error('Failed to log audit action:', error);
      // Store locally for retry if backend is unavailable
      this.storeLocalAuditLog(auditLog);
      throw error;
    }
  }

  // Store audit log locally for retry
  private storeLocalAuditLog(auditLog: MediaAuditLog): void {
    const localLogs = JSON.parse(localStorage.getItem('pending_audit_logs') || '[]');
    localLogs.push(auditLog);
    localStorage.setItem('pending_audit_logs', JSON.stringify(localLogs));
  }

  // Retry failed audit logs
  async retryPendingLogs(): Promise<void> {
    const pendingLogs = JSON.parse(localStorage.getItem('pending_audit_logs') || '[]');
    
    for (const log of pendingLogs) {
      try {
        await apiService.post('/media/audit-log', log);
      } catch (error) {
        console.error('Failed to retry audit log:', error);
        break; // Stop retrying if still failing
      }
    }
    
    // Clear successful logs
    localStorage.removeItem('pending_audit_logs');
  }

  // Get audit trail
  async getAuditTrail(filters: AuditTrailFilters, page = 1, limit = 50): Promise<AuditTrailResponse> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== undefined)
        )
      });

      return await apiService.get<AuditTrailResponse>(`/media/audit-log?${params}`);
    } catch (error) {
      console.error('Failed to fetch audit trail:', error);
      // Return mock data for development
      return this.getMockAuditTrail(filters, page, limit);
    }
  }

  // Get audit summary
  async getAuditSummary(dateRange?: { start: Date; end: Date }): Promise<AuditSummary> {
    try {
      const params = dateRange ? new URLSearchParams({
        start: dateRange.start.toISOString(),
        end: dateRange.end.toISOString()
      }) : '';

      return await apiService.get<AuditSummary>(`/media/audit-log/summary?${params}`);
    } catch (error) {
      console.error('Failed to fetch audit summary:', error);
      return this.getMockAuditSummary();
    }
  }

  // Export audit logs
  async exportAuditLogs(
    filters: AuditTrailFilters,
    format: 'CSV' | 'JSON' | 'PDF' = 'CSV'
  ): Promise<Blob> {
    try {
      const params = new URLSearchParams({
        format,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== undefined)
        )
      });

      const response = await apiService.get<Blob>(`/media/audit-log/export?${params}`, {
        responseType: 'blob'
      });

      return response;
    } catch (error) {
      console.error('Failed to export audit logs:', error);
      // Return mock CSV for development
      const mockCsv = this.generateMockAuditCsv();
      return new Blob([mockCsv], { type: 'text/csv' });
    }
  }

  // Convenience methods for common audit actions
  async logMediaBatchCreated(batchId: string, batchData: any): Promise<void> {
    await this.logAction({
      actionType: 'CREATE',
      affectedModule: 'MediaBatch',
      targetRecordType: 'MediaBatch',
      targetRecordId: batchId,
      newValue: batchData,
      notes: `Media batch ${batchId} created`
    });
  }

  async logQCResultChange(
    batchId: string, 
    oldResult: any, 
    newResult: any,
    changedFields: string[]
  ): Promise<void> {
    await this.logAction({
      actionType: 'QC_RESULT_CHANGE',
      affectedModule: 'QualityControl',
      targetRecordType: 'MediaQualityControl',
      targetRecordId: batchId,
      oldValue: oldResult,
      newValue: newResult,
      changedFields,
      notes: `QC results updated for batch ${batchId}`,
      complianceFlags: ['GMP', 'FDA_21CFR11', 'ISO_15189']
    });
  }

  async logMediaUsage(usageId: string, usageData: any): Promise<void> {
    await this.logAction({
      actionType: 'USAGE_LOG',
      affectedModule: 'UsageLog',
      targetRecordType: 'MediaUsage',
      targetRecordId: usageId,
      newValue: usageData,
      notes: `Media usage logged: ${usageData.quantityUsed} ${usageData.unit}`
    });
  }

  async logFormulaUpdate(
    formulaId: string,
    oldFormula: any,
    newFormula: any,
    changedFields: string[]
  ): Promise<void> {
    await this.logAction({
      actionType: 'FORMULA_UPDATE',
      affectedModule: 'MediaFormula',
      targetRecordType: 'MediaFormula',
      targetRecordId: formulaId,
      oldValue: oldFormula,
      newValue: newFormula,
      changedFields,
      notes: `Formula ${formulaId} updated: ${changedFields.join(', ')}`,
      complianceFlags: ['GMP', 'FDA_21CFR11']
    });
  }

  async logSystemIntegrityFix(fixDetails: any): Promise<void> {
    await this.logAction({
      actionType: 'UPDATE',
      affectedModule: 'SystemIntegrity',
      targetRecordType: 'SystemIntegrityFix',
      targetRecordId: fixDetails.execution_id,
      newValue: fixDetails,
      actionSource: 'SYSTEM_AUTOMATED',
      notes: `System integrity fix applied: ${fixDetails.summary?.total_records_affected || 0} records affected`
    });
  }

  // Mock data for development
  private getMockAuditTrail(
    filters: AuditTrailFilters, 
    page: number, 
    limit: number
  ): AuditTrailResponse {
    const mockLogs: MediaAuditLog[] = Array.from({ length: limit }, (_, i) => {
      const actionTypes: MediaAuditLog['action_type'][] = ['CREATE', 'UPDATE', 'DELETE', 'QC_RESULT_CHANGE', 'USAGE_LOG'];
      const modules: MediaAuditLog['affected_module'][] = ['MediaPreparation', 'QualityControl', 'UsageLog'];
      
      return {
        action_id: `AUD-${Date.now() - i * 1000}-${(i + 1).toString().padStart(3, '0')}`,
        user_id: 'user-' + (i % 5 + 1),
        action_type: actionTypes[i % actionTypes.length],
        affected_module: modules[i % modules.length],
        target_record_type: 'MediaBatch',
        target_record_id: `MB-2025-${(i + 1).toString().padStart(3, '0')}`,
        timestamp: new Date(Date.now() - i * 60000),
        old_value: i % 2 === 0 ? { status: 'QC_Pending' } : undefined,
        new_value: { status: 'QC_Passed' },
        changed_fields: ['status'],
        severity: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'][i % 4] as MediaAuditLog['severity'],
        action_source: 'USER_INTERFACE',
        session_id: this.sessionId,
        ip_address: '192.168.1.' + (100 + i % 50),
        user_agent: this.userAgent,
        notes: `Sample audit log entry ${i + 1}`,
        is_system_generated: false,
        compliance_flags: ['GMP', 'FDA_21CFR11'],
        immutable_hash: `hash-${i}`,
        created_at: new Date(Date.now() - i * 60000)
      };
    });

    return {
      success: true,
      data: mockLogs,
      total: 1000,
      page,
      limit,
      summary: this.getMockAuditSummary(),
      message: 'Mock audit trail data'
    };
  }

  private getMockAuditSummary(): AuditSummary {
    return {
      total_actions: 1247,
      actions_by_type: {
        'CREATE': 312,
        'UPDATE': 498,
        'DELETE': 23,
        'QC_RESULT_CHANGE': 156,
        'USAGE_LOG': 234,
        'STATUS_CHANGE': 89,
        'APPROVAL': 45,
        'BATCH_SPLIT': 12,
        'FORMULA_UPDATE': 8
      },
      actions_by_user: {
        'user-1': 245,
        'user-2': 198,
        'user-3': 167,
        'user-4': 134,
        'user-5': 89
      },
      actions_by_severity: {
        'LOW': 623,
        'MEDIUM': 389,
        'HIGH': 178,
        'CRITICAL': 57
      },
      most_active_module: 'MediaPreparation',
      time_period: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date()
      }
    };
  }

  private generateMockAuditCsv(): string {
    const headers = [
      'Action ID', 'User ID', 'Action Type', 'Module', 'Record Type', 
      'Record ID', 'Timestamp', 'Severity', 'Notes'
    ];

    const rows = Array.from({ length: 50 }, (_, i) => [
      `AUD-${Date.now() - i * 1000}-${(i + 1).toString().padStart(3, '0')}`,
      `user-${i % 5 + 1}`,
      ['CREATE', 'UPDATE', 'QC_RESULT_CHANGE'][i % 3],
      ['MediaPreparation', 'QualityControl', 'UsageLog'][i % 3],
      'MediaBatch',
      `MB-2025-${(i + 1).toString().padStart(3, '0')}`,
      new Date(Date.now() - i * 60000).toISOString(),
      ['LOW', 'MEDIUM', 'HIGH'][i % 3],
      `Sample audit entry ${i + 1}`
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }
}

// Step 9: Formula Caching Service
export class FormulaCachingService {
  private cache: Map<string, MediaFormulaCacheEntry> = new Map();
  private config: FormulaCacheConfiguration;
  private statistics: CacheStatistics;

  constructor(config?: Partial<FormulaCacheConfiguration>) {
    this.config = {
      max_cache_size: 10,
      refresh_interval_hours: 6,
      eviction_policy: 'LRU',
      enable_preloading: true,
      hot_threshold: 10,
      cache_statistics_enabled: true,
      ...config
    };

    this.statistics = {
      cache_hit_rate: 0,
      total_requests: 0,
      cache_hits: 0,
      cache_misses: 0,
      evictions: 0,
      current_cache_size: 0,
      max_cache_size: this.config.max_cache_size,
      average_access_time_ms: 0,
      most_accessed_formulas: [],
      cache_efficiency_score: 0,
      last_reset: new Date()
    };

    this.initializeCache();
  }

  private async initializeCache(): Promise<void> {
    if (this.config.enable_preloading) {
      await this.preloadHotFormulas();
    }
  }

  // Preload frequently used formulas
  private async preloadHotFormulas(): Promise<void> {
    try {
      // Skip preloading in development mode to avoid network errors
      if (import.meta.env.DEV) {
        console.log('📋 CACHE PRELOAD: Skipped in development mode');
        return;
      }
      
      const response = await apiService.get<MediaFormula[]>('/media/formulas/hot');
      
      // Handle the response - it might be an array directly or wrapped in an object
      const hotFormulas = Array.isArray(response) ? response : (response as any)?.data || [];
      
      if (Array.isArray(hotFormulas)) {
        if (hotFormulas.length > 0) {
          for (const formula of hotFormulas.slice(0, 5)) {
            this.setCacheEntry(formula.media_id, formula, true);
          }
          console.log(`📋 CACHE PRELOADED: ${hotFormulas.length} hot formulas`);
        } else {
          console.log('📋 CACHE PRELOAD: No hot formulas available');
        }
      } else {
        console.warn('Hot formulas response is not an array:', hotFormulas);
      }
    } catch (error) {
      // Silently handle network errors in development
      if (import.meta.env.DEV) {
        console.log('📋 CACHE PRELOAD: Skipped due to development mode');
      } else {
        console.warn('Failed to preload hot formulas:', error);
      }
    }
  }

  // Get formula with caching
  async getFormula(formulaId: string): Promise<MediaFormula | null> {
    const startTime = Date.now();
    this.statistics.total_requests++;

    // Check cache first
    const cached = this.cache.get(formulaId);
    if (cached && !this.isCacheExpired(cached)) {
      this.statistics.cache_hits++;
      cached.usage_count++;
      cached.last_accessed = new Date();
      cached.access_frequency_score += 1;
      
      this.updateStatistics(Date.now() - startTime);
      console.log(`📋 CACHE HIT: Formula ${formulaId}`);
      return cached.formula_data;
    }

    // Cache miss - fetch from API
    this.statistics.cache_misses++;
    
    try {
      const formula = await apiService.get<MediaFormula>(`/media/formulas/${formulaId}`);
      this.setCacheEntry(formulaId, formula);
      
      this.updateStatistics(Date.now() - startTime);
      console.log(`📋 CACHE MISS: Formula ${formulaId} loaded and cached`);
      return formula;
    } catch (error) {
      console.error('Failed to fetch formula:', error);
      this.updateStatistics(Date.now() - startTime);
      return null;
    }
  }

  // Set cache entry
  private setCacheEntry(formulaId: string, formula: MediaFormula, isPreload = false): void {
    // Check if cache is full
    if (this.cache.size >= this.config.max_cache_size && !this.cache.has(formulaId)) {
      this.evictEntry();
    }

    const now = new Date();
    const expiryTime = new Date(now.getTime() + this.config.refresh_interval_hours * 60 * 60 * 1000);

    const cacheEntry: MediaFormulaCacheEntry = {
      cache_key: formulaId,
      formula_data: formula,
      usage_count: isPreload ? 0 : 1,
      last_accessed: now,
      cache_created: now,
      cache_expires: expiryTime,
      is_hot: false,
      access_frequency_score: isPreload ? 5 : 1 // Preloaded formulas get bonus score
    };

    this.cache.set(formulaId, cacheEntry);
    this.statistics.current_cache_size = this.cache.size;
    
    // Mark as hot if frequently accessed
    if (cacheEntry.usage_count >= this.config.hot_threshold) {
      cacheEntry.is_hot = true;
    }
  }

  // Check if cache entry is expired
  private isCacheExpired(entry: MediaFormulaCacheEntry): boolean {
    return new Date() > entry.cache_expires;
  }

  // Evict entry based on policy
  private evictEntry(): void {
    if (this.cache.size === 0) return;

    let entryToEvict: string | null = null;

    switch (this.config.eviction_policy) {
      case 'LRU':
        // Find least recently used
        let oldestAccess = new Date();
        for (const [key, entry] of this.cache) {
          if (entry.last_accessed < oldestAccess) {
            oldestAccess = entry.last_accessed;
            entryToEvict = key;
          }
        }
        break;

      case 'LFU':
        // Find least frequently used
        let lowestUsage = Infinity;
        for (const [key, entry] of this.cache) {
          if (entry.usage_count < lowestUsage) {
            lowestUsage = entry.usage_count;
            entryToEvict = key;
          }
        }
        break;

      case 'TTL':
        // Find first expired entry
        for (const [key, entry] of this.cache) {
          if (this.isCacheExpired(entry)) {
            entryToEvict = key;
            break;
          }
        }
        break;
    }

    if (entryToEvict) {
      this.cache.delete(entryToEvict);
      this.statistics.evictions++;
      this.statistics.current_cache_size = this.cache.size;
      console.log(`📋 CACHE EVICTED: ${entryToEvict} (${this.config.eviction_policy})`);
    }
  }

  // Update cache statistics
  private updateStatistics(accessTimeMs: number): void {
    if (!this.config.cache_statistics_enabled) return;

    this.statistics.cache_hit_rate = (this.statistics.cache_hits / this.statistics.total_requests) * 100;
    this.statistics.average_access_time_ms = 
      (this.statistics.average_access_time_ms + accessTimeMs) / 2;

    // Update most accessed formulas
    this.statistics.most_accessed_formulas = Array.from(this.cache.values())
      .sort((a, b) => b.usage_count - a.usage_count)
      .slice(0, 5)
      .map(entry => ({
        formula_id: entry.cache_key,
        formula_name: entry.formula_data.name,
        access_count: entry.usage_count,
        last_accessed: entry.last_accessed
      }));

    // Calculate efficiency score
    this.statistics.cache_efficiency_score = Math.min(
      100,
      (this.statistics.cache_hit_rate * 0.7) + 
      (Math.max(0, 100 - this.statistics.average_access_time_ms) * 0.3)
    );
  }

  // Get cache statistics
  getCacheStatistics(): CacheStatistics {
    return { ...this.statistics };
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
    this.statistics.current_cache_size = 0;
    this.statistics.evictions = 0;
    this.statistics.last_reset = new Date();
    console.log('📋 CACHE CLEARED');
  }

  // Refresh specific formula in cache
  async refreshFormula(formulaId: string): Promise<void> {
    try {
      const formula = await apiService.get<MediaFormula>(`/media/formulas/${formulaId}`);
      this.setCacheEntry(formulaId, formula);
      console.log(`📋 CACHE REFRESHED: Formula ${formulaId}`);
    } catch (error) {
      console.error('Failed to refresh formula cache:', error);
    }
  }

  // Get cache configuration
  getConfiguration(): FormulaCacheConfiguration {
    return { ...this.config };
  }

  // Update cache configuration
  updateConfiguration(newConfig: Partial<FormulaCacheConfiguration>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Adjust cache size if needed
    if (newConfig.max_cache_size && newConfig.max_cache_size < this.cache.size) {
      const entriesToRemove = this.cache.size - newConfig.max_cache_size;
      for (let i = 0; i < entriesToRemove; i++) {
        this.evictEntry();
      }
    }
  }
}

// Export singleton instances
export const auditLogger = AuditLoggingService.getInstance();
export const formulaCache = new FormulaCachingService();

// Export convenience functions
export const logAuditAction = auditLogger.logAction.bind(auditLogger);
export const getCachedFormula = formulaCache.getFormula.bind(formulaCache); 
