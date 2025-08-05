// Genomic QC Service
// Step 3.10: Genomic Data QC Dashboard

import { 
  GenomicQCMetrics, 
  QCThresholds, 
  QCFlag, 
  QCAnalysisResult, 
  QCDataset, 
  QCSummaryStats, 
  QCHistogramData,
  QCExportOptions,
  QCAuditLog,
  QCContext
} from '../shared/types/genomicQC';

import { 
  DEFAULT_QC_THRESHOLDS, 
  SPECIES_QC_THRESHOLDS, 
  QC_WARNINGS,
  QC_RECOMMENDATIONS,
  DEFAULT_QC_CONFIG
} from '../shared/data/qcThresholds';

class GenomicQCService {
  private static instance: GenomicQCService;
  private qcContext: QCContext;
  private processingQueue: Map<string, Promise<QCAnalysisResult[]>> = new Map();
  
  private constructor() {
    this.qcContext = {
      datasets: [],
      currentDataset: null,
      metrics: [],
      flags: [],
      thresholds: DEFAULT_QC_THRESHOLDS,
      summaryStats: this.getEmptySummaryStats(),
      histogramData: this.getEmptyHistogramData(),
      auditLog: [],
      isRunning: false,
      lastUpdate: new Date()
    };
    
    this.initializeMockData();
  }

  public static getInstance(): GenomicQCService {
    if (!GenomicQCService.instance) {
      GenomicQCService.instance = new GenomicQCService();
    }
    return GenomicQCService.instance;
  }

  // Initialize mock data for development
  private initializeMockData(): void {
    // Mock datasets
    this.qcContext.datasets = [
      {
        id: 'dataset-2024-001',
        name: 'Holstein Breeding Panel 2024',
        species: 'BOVINE',
        totalAnimals: 156,
        processedAnimals: 156,
        passedAnimals: 142,
        failedAnimals: 8,
        warnedAnimals: 6,
        lastQCRun: new Date('2024-01-15'),
        qcVersion: '2.1.0',
        thresholds: SPECIES_QC_THRESHOLDS.BOVINE,
        processingStatus: 'COMPLETED'
      },
      {
        id: 'dataset-2024-002',
        name: 'Arabian Horse Genomics Study',
        species: 'EQUINE',
        totalAnimals: 89,
        processedAnimals: 89,
        passedAnimals: 78,
        failedAnimals: 6,
        warnedAnimals: 5,
        lastQCRun: new Date('2024-01-12'),
        qcVersion: '2.1.0',
        thresholds: SPECIES_QC_THRESHOLDS.EQUINE,
        processingStatus: 'COMPLETED'
      },
      {
        id: 'dataset-2024-003',
        name: 'Camel Diversity Project',
        species: 'CAMEL',
        totalAnimals: 234,
        processedAnimals: 198,
        passedAnimals: 165,
        failedAnimals: 18,
        warnedAnimals: 15,
        lastQCRun: new Date('2024-01-10'),
        qcVersion: '2.1.0',
        thresholds: SPECIES_QC_THRESHOLDS.CAMEL,
        processingStatus: 'RUNNING'
      }
    ];

    // Set default dataset
    this.qcContext.currentDataset = this.qcContext.datasets[0];
    
    // Generate mock metrics
    this.generateMockMetrics();
    
    // Generate mock flags
    this.generateMockFlags();
    
    // Update summary stats
    this.updateSummaryStats();
    
    // Generate histogram data
    this.generateHistogramData();
  }

  // Generate mock QC metrics
  private generateMockMetrics(): void {
    const mockAnimals = [
      { id: 'RT-H-240001', name: 'HELENA-240001', species: 'BOVINE' },
      { id: 'RT-H-240002', name: 'DIANA-240002', species: 'BOVINE' },
      { id: 'RT-H-240003', name: 'CLARA-240003', species: 'BOVINE' },
      { id: 'RT-H-240004', name: 'BELLA-240004', species: 'BOVINE' },
      { id: 'RT-H-240005', name: 'LUNA-240005', species: 'BOVINE' },
      { id: 'RT-A-240001', name: 'THUNDER-240001', species: 'EQUINE' },
      { id: 'RT-A-240002', name: 'STORM-240002', species: 'EQUINE' },
      { id: 'RT-C-240001', name: 'SAHARA-240001', species: 'CAMEL' },
      { id: 'RT-C-240002', name: 'DUNE-240002', species: 'CAMEL' },
      { id: 'RT-H-240006', name: 'ROSE-240006', species: 'BOVINE' }
    ];

    this.qcContext.metrics = mockAnimals.map(animal => {
      const totalSNPs = Math.floor(Math.random() * 20000) + 50000;
      const callRate = Math.random() * 15 + 85; // 85-100%
      const missingRate = (100 - callRate) * 0.8; // Slightly less than 100-callRate
      const heterozygosity = Math.random() * 40 + 20; // 20-60%
      const duplicateSNPs = Math.floor(Math.random() * 50);
      const multiAllelicLoci = Math.floor(Math.random() * 100);
      const problematicLoci = Math.floor(Math.random() * 20);
      const lowMAFLoci = Math.floor(Math.random() * 1000) + 500;
      
      // Determine QC status based on thresholds
      const thresholds = this.getThresholdsForSpecies(animal.species);
      const qcReasons: string[] = [];
      
      if (callRate < thresholds.callRateMin) {
        qcReasons.push(QC_WARNINGS.CALL_RATE_LOW);
      }
      if (missingRate > thresholds.missingRateMax) {
        qcReasons.push(QC_WARNINGS.MISSING_RATE_HIGH);
      }
      if (heterozygosity < thresholds.heterozygosityMin) {
        qcReasons.push(QC_WARNINGS.HETEROZYGOSITY_LOW);
      }
      if (heterozygosity > thresholds.heterozygosityMax) {
        qcReasons.push(QC_WARNINGS.HETEROZYGOSITY_HIGH);
      }
      if (!thresholds.allowMultiAllelic && multiAllelicLoci > 0) {
        qcReasons.push(QC_WARNINGS.MULTI_ALLELIC_DETECTED);
      }
      if (!thresholds.allowDuplicates && duplicateSNPs > 0) {
        qcReasons.push(QC_WARNINGS.DUPLICATES_FOUND);
      }
      if (problematicLoci > thresholds.maxProblematicLoci) {
        qcReasons.push(QC_WARNINGS.PROBLEMATIC_LOCI);
      }
      
      let qcStatus: 'PASS' | 'WARN' | 'FAIL';
      if (qcReasons.length === 0) {
        qcStatus = 'PASS';
      } else if (qcReasons.length <= 2 && callRate > thresholds.callRateMin - 5) {
        qcStatus = 'WARN';
      } else {
        qcStatus = 'FAIL';
      }
      
      return {
        animalId: animal.id,
        animalName: animal.name,
        internalNumber: animal.id,
        species: animal.species,
        datasetId: this.qcContext.currentDataset?.id || 'dataset-2024-001',
        datasetName: this.qcContext.currentDataset?.name || 'Holstein Breeding Panel 2024',
        totalSNPs,
        callRate: parseFloat(callRate.toFixed(2)),
        missingSNPs: Math.floor(totalSNPs * missingRate / 100),
        missingRate: parseFloat(missingRate.toFixed(2)),
        heterozygosity: parseFloat(heterozygosity.toFixed(2)),
        duplicateSNPs,
        multiAllelicLoci,
        problematicLoci,
        lowMAFLoci,
        qcStatus,
        qcReasons,
        lastQCRun: new Date(),
        processingTime: Math.floor(Math.random() * 5000) + 1000
      };
    });
  }

  // Generate mock flags
  private generateMockFlags(): void {
    const flaggedAnimals = this.qcContext.metrics.filter(m => m.qcStatus === 'FAIL').slice(0, 3);
    
    this.qcContext.flags = flaggedAnimals.map(animal => ({
      id: `flag-${animal.animalId}-${Date.now()}`,
      animalId: animal.animalId,
      flagType: 'EXCLUDE_FROM_ANALYSIS' as const,
      reason: animal.qcReasons.join(', '),
      flaggedBy: 'system_auto',
      flaggedDate: new Date(),
      resolved: false,
      notes: 'Automatically flagged due to QC failures'
    }));
  }

  // Get thresholds for specific species
  private getThresholdsForSpecies(species: string): QCThresholds {
    return SPECIES_QC_THRESHOLDS[species] || DEFAULT_QC_THRESHOLDS;
  }

  // Get empty summary stats
  private getEmptySummaryStats(): QCSummaryStats {
    return {
      totalAnimals: 0,
      passedAnimals: 0,
      failedAnimals: 0,
      warnedAnimals: 0,
      passRate: 0,
      avgCallRate: 0,
      avgHeterozygosity: 0,
      totalMultiAllelicSNPs: 0,
      totalProblematicLoci: 0,
      avgProcessingTime: 0
    };
  }

  // Get empty histogram data
  private getEmptyHistogramData(): QCHistogramData {
    return {
      callRate: { bins: [], counts: [] },
      heterozygosity: { bins: [], counts: [] },
      missingRate: { bins: [], counts: [] }
    };
  }

  // Update summary statistics
  private updateSummaryStats(): void {
    const metrics = this.qcContext.metrics;
    
    if (metrics.length === 0) {
      this.qcContext.summaryStats = this.getEmptySummaryStats();
      return;
    }

    const totalAnimals = metrics.length;
    const passedAnimals = metrics.filter(m => m.qcStatus === 'PASS').length;
    const failedAnimals = metrics.filter(m => m.qcStatus === 'FAIL').length;
    const warnedAnimals = metrics.filter(m => m.qcStatus === 'WARN').length;
    const passRate = (passedAnimals / totalAnimals) * 100;
    const avgCallRate = metrics.reduce((sum, m) => sum + m.callRate, 0) / totalAnimals;
    const avgHeterozygosity = metrics.reduce((sum, m) => sum + m.heterozygosity, 0) / totalAnimals;
    const totalMultiAllelicSNPs = metrics.reduce((sum, m) => sum + m.multiAllelicLoci, 0);
    const totalProblematicLoci = metrics.reduce((sum, m) => sum + m.problematicLoci, 0);
    const avgProcessingTime = metrics.reduce((sum, m) => sum + m.processingTime, 0) / totalAnimals;

    this.qcContext.summaryStats = {
      totalAnimals,
      passedAnimals,
      failedAnimals,
      warnedAnimals,
      passRate: parseFloat(passRate.toFixed(2)),
      avgCallRate: parseFloat(avgCallRate.toFixed(2)),
      avgHeterozygosity: parseFloat(avgHeterozygosity.toFixed(2)),
      totalMultiAllelicSNPs,
      totalProblematicLoci,
      avgProcessingTime: parseFloat(avgProcessingTime.toFixed(0))
    };
  }

  // Generate histogram data
  private generateHistogramData(): void {
    const metrics = this.qcContext.metrics;
    
    if (metrics.length === 0) {
      this.qcContext.histogramData = this.getEmptyHistogramData();
      return;
    }

    // Call rate histogram
    const callRates = metrics.map(m => m.callRate);
    const callRateHist = this.createHistogram(callRates, 10, 85, 100);
    
    // Heterozygosity histogram
    const heterozygosities = metrics.map(m => m.heterozygosity);
    const hetHist = this.createHistogram(heterozygosities, 10, 20, 60);
    
    // Missing rate histogram
    const missingRates = metrics.map(m => m.missingRate);
    const missingHist = this.createHistogram(missingRates, 10, 0, 15);

    this.qcContext.histogramData = {
      callRate: callRateHist,
      heterozygosity: hetHist,
      missingRate: missingHist
    };
  }

  // Create histogram data
  private createHistogram(data: number[], bins: number, min: number, max: number): { bins: number[]; counts: number[] } {
    const binWidth = (max - min) / bins;
    const binEdges = Array.from({ length: bins + 1 }, (_, i) => min + i * binWidth);
    const counts = new Array(bins).fill(0);
    
    data.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binWidth), bins - 1);
      if (binIndex >= 0) {
        counts[binIndex]++;
      }
    });
    
    return {
      bins: binEdges.slice(0, -1),
      counts
    };
  }

  // Public API Methods

  // Get QC context
  public getQCContext(): QCContext {
    return { ...this.qcContext };
  }

  // Get datasets
  public async getDatasets(): Promise<QCDataset[]> {
    return [...this.qcContext.datasets];
  }

  // Set current dataset
  public async setCurrentDataset(datasetId: string): Promise<void> {
    const dataset = this.qcContext.datasets.find(d => d.id === datasetId);
    if (dataset) {
      this.qcContext.currentDataset = dataset;
      this.qcContext.thresholds = dataset.thresholds;
      this.generateMockMetrics(); // Regenerate metrics for new dataset
      this.updateSummaryStats();
      this.generateHistogramData();
      this.qcContext.lastUpdate = new Date();
    }
  }

  // Get QC metrics
  public async getQCMetrics(datasetId?: string): Promise<GenomicQCMetrics[]> {
    if (datasetId && datasetId !== this.qcContext.currentDataset?.id) {
      await this.setCurrentDataset(datasetId);
    }
    return [...this.qcContext.metrics];
  }

  // Run QC analysis
  public async runQCAnalysis(datasetId: string, thresholds?: QCThresholds): Promise<QCAnalysisResult[]> {
    if (this.processingQueue.has(datasetId)) {
      return this.processingQueue.get(datasetId)!;
    }

    const analysisPromise = this.performQCAnalysis(datasetId, thresholds);
    this.processingQueue.set(datasetId, analysisPromise);
    
    try {
      const results = await analysisPromise;
      this.processingQueue.delete(datasetId);
      return results;
    } catch (error) {
      this.processingQueue.delete(datasetId);
      throw error;
    }
  }

  // Perform QC analysis
  private async performQCAnalysis(datasetId: string, thresholds?: QCThresholds): Promise<QCAnalysisResult[]> {
    this.qcContext.isRunning = true;
    
    // Update dataset status
    const dataset = this.qcContext.datasets.find(d => d.id === datasetId);
    if (dataset) {
      dataset.processingStatus = 'RUNNING';
    }

    // Use provided thresholds or current ones
    const activeThresholds = thresholds || this.qcContext.thresholds;
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Analyze each animal
    const results: QCAnalysisResult[] = [];
    
    for (const metric of this.qcContext.metrics) {
      const result = this.analyzeAnimal(metric, activeThresholds);
      results.push(result);
    }
    
    // Update dataset status
    if (dataset) {
      dataset.processingStatus = 'COMPLETED';
      dataset.lastQCRun = new Date();
      dataset.thresholds = activeThresholds;
    }
    
    this.qcContext.isRunning = false;
    this.qcContext.thresholds = activeThresholds;
    this.updateSummaryStats();
    
    // Log audit entry
    this.addAuditLog('QC_RUN', 'system', 'QC Analysis Completed', {
      datasetId,
      thresholds: activeThresholds,
      resultsCount: results.length
    });
    
    return results;
  }

  // Analyze individual animal
  private analyzeAnimal(metric: GenomicQCMetrics, thresholds: QCThresholds): QCAnalysisResult {
    const failedCategories: string[] = [];
    const recommendations: string[] = [];
    let score = 100;
    
    // Check call rate
    if (metric.callRate < thresholds.callRateMin) {
      failedCategories.push('Call Rate');
      score -= 20;
      recommendations.push(QC_RECOMMENDATIONS.TECHNICAL_REPEAT);
    }
    
    // Check missing rate
    if (metric.missingRate > thresholds.missingRateMax) {
      failedCategories.push('Missing Rate');
      score -= 15;
      recommendations.push(QC_RECOMMENDATIONS.QUALITY_IMPROVEMENT);
    }
    
    // Check heterozygosity
    if (metric.heterozygosity < thresholds.heterozygosityMin || 
        metric.heterozygosity > thresholds.heterozygosityMax) {
      failedCategories.push('Heterozygosity');
      score -= 10;
      if (metric.heterozygosity > thresholds.heterozygosityMax) {
        recommendations.push(QC_RECOMMENDATIONS.CHECK_CONTAMINATION);
      } else {
        recommendations.push(QC_RECOMMENDATIONS.POPULATION_STRUCTURE);
      }
    }
    
    // Check multi-allelic loci
    if (!thresholds.allowMultiAllelic && metric.multiAllelicLoci > 0) {
      failedCategories.push('Multi-allelic Loci');
      score -= 5;
      recommendations.push(QC_RECOMMENDATIONS.FILTER_SNPS);
    }
    
    // Check duplicates
    if (!thresholds.allowDuplicates && metric.duplicateSNPs > 0) {
      failedCategories.push('Duplicate SNPs');
      score -= 5;
      recommendations.push(QC_RECOMMENDATIONS.FILTER_SNPS);
    }
    
    // Check problematic loci
    if (metric.problematicLoci > thresholds.maxProblematicLoci) {
      failedCategories.push('Problematic Loci');
      score -= 10;
      recommendations.push(QC_RECOMMENDATIONS.REVIEW_REQUIRED);
    }
    
    const passed = failedCategories.length === 0;
    const autoFlags: QCFlag[] = [];
    
    // Generate auto-flags for failed animals
    if (!passed && score < 60) {
      autoFlags.push({
        id: `auto-flag-${metric.animalId}-${Date.now()}`,
        animalId: metric.animalId,
        flagType: score < 40 ? 'EXCLUDE_FROM_ANALYSIS' : 'NEEDS_REVIEW',
        reason: `Failed QC categories: ${failedCategories.join(', ')}`,
        flaggedBy: 'system_auto',
        flaggedDate: new Date(),
        resolved: false,
        notes: `Auto-generated flag. Score: ${score}/100`
      });
    }
    
    return {
      animalId: metric.animalId,
      passed,
      failedCategories,
      score: Math.max(0, score),
      recommendations,
      autoFlags
    };
  }

  // Update thresholds
  public async updateThresholds(newThresholds: QCThresholds, userId: string): Promise<void> {
    const previousThresholds = { ...this.qcContext.thresholds };
    this.qcContext.thresholds = newThresholds;
    
    // Update current dataset thresholds
    if (this.qcContext.currentDataset) {
      this.qcContext.currentDataset.thresholds = newThresholds;
    }
    
    // Log audit entry
    this.addAuditLog('THRESHOLD_CHANGE', userId, 'QC Thresholds Updated', {
      previousThresholds,
      newThresholds
    });
    
    this.qcContext.lastUpdate = new Date();
  }

  // Add QC flag
  public async addQCFlag(flag: Omit<QCFlag, 'id' | 'flaggedDate'>): Promise<void> {
    const newFlag: QCFlag = {
      ...flag,
      id: `flag-${flag.animalId}-${Date.now()}`,
      flaggedDate: new Date()
    };
    
    this.qcContext.flags.push(newFlag);
    
    // Log audit entry
    this.addAuditLog('FLAG_ADDED', flag.flaggedBy, 'QC Flag Added', {
      animalId: flag.animalId,
      flagType: flag.flagType,
      reason: flag.reason
    });
    
    this.qcContext.lastUpdate = new Date();
  }

  // Resolve QC flag
  public async resolveQCFlag(flagId: string, userId: string, notes?: string): Promise<void> {
    const flag = this.qcContext.flags.find(f => f.id === flagId);
    if (flag) {
      flag.resolved = true;
      flag.resolvedBy = userId;
      flag.resolvedDate = new Date();
      flag.notes = notes || flag.notes;
      
      // Log audit entry
      this.addAuditLog('FLAG_RESOLVED', userId, 'QC Flag Resolved', {
        flagId,
        animalId: flag.animalId,
        notes
      });
      
      this.qcContext.lastUpdate = new Date();
    }
  }

  // Get QC flags
  public async getQCFlags(animalId?: string): Promise<QCFlag[]> {
    if (animalId) {
      return this.qcContext.flags.filter(f => f.animalId === animalId);
    }
    return [...this.qcContext.flags];
  }

  // Export QC data
  public async exportQCData(options: QCExportOptions): Promise<string> {
    const exportData = this.prepareExportData(options);
    
    // Log audit entry
    this.addAuditLog('EXPORT', 'current_user', 'QC Data Exported', {
      format: options.format,
      recordCount: exportData.length
    });
    
    // Simulate export processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return `export-${Date.now()}.${options.format.toLowerCase()}`;
  }

  // Prepare export data
  private prepareExportData(options: QCExportOptions): any[] {
    let metrics = [...this.qcContext.metrics];
    
    // Filter by status
    if (!options.includePassedAnimals) {
      metrics = metrics.filter(m => m.qcStatus !== 'PASS');
    }
    if (!options.includeFailedAnimals) {
      metrics = metrics.filter(m => m.qcStatus !== 'FAIL');
    }
    if (!options.includeWarnedAnimals) {
      metrics = metrics.filter(m => m.qcStatus !== 'WARN');
    }
    
    // Filter by date range
    if (options.dateRange) {
      metrics = metrics.filter(m => 
        m.lastQCRun >= options.dateRange!.start && 
        m.lastQCRun <= options.dateRange!.end
      );
    }
    
    return metrics.map(metric => ({
      animalId: metric.animalId,
      animalName: metric.animalName,
      species: metric.species,
      qcStatus: metric.qcStatus,
      callRate: metric.callRate,
      missingRate: metric.missingRate,
      heterozygosity: metric.heterozygosity,
      duplicateSNPs: metric.duplicateSNPs,
      multiAllelicLoci: metric.multiAllelicLoci,
      problematicLoci: metric.problematicLoci,
      qcReasons: metric.qcReasons.join('; '),
      lastQCRun: metric.lastQCRun.toISOString(),
      processingTime: metric.processingTime
    }));
  }

  // Add audit log entry
  private addAuditLog(action: QCAuditLog['action'], userId: string, details: string, data?: any): void {
    const logEntry: QCAuditLog = {
      id: `audit-${Date.now()}`,
      action,
      userId,
      userName: userId === 'system_auto' ? 'System' : userId,
      timestamp: new Date(),
      details,
      previousValue: data?.previousValue,
      newValue: data?.newValue,
      affectedAnimals: data?.affectedAnimals
    };
    
    this.qcContext.auditLog.unshift(logEntry);
    
    // Keep only last 1000 entries
    if (this.qcContext.auditLog.length > 1000) {
      this.qcContext.auditLog = this.qcContext.auditLog.slice(0, 1000);
    }
  }

  // Get audit log
  public async getAuditLog(limit?: number): Promise<QCAuditLog[]> {
    const logs = [...this.qcContext.auditLog];
    return limit ? logs.slice(0, limit) : logs;
  }

  // Get summary statistics
  public async getSummaryStats(): Promise<QCSummaryStats> {
    return { ...this.qcContext.summaryStats };
  }

  // Get histogram data
  public async getHistogramData(): Promise<QCHistogramData> {
    return { ...this.qcContext.histogramData };
  }

  // Real-time updates
  public subscribeToUpdates(callback: (context: QCContext) => void): () => void {
    const interval = setInterval(() => {
      callback(this.getQCContext());
    }, DEFAULT_QC_CONFIG.autoRefreshInterval);
    
    return () => clearInterval(interval);
  }
}

export default GenomicQCService.getInstance(); 