// Smart SNP Import Service - Enhanced Integration with BeadChip System
// This service provides intelligent SNP data import with automatic BeadChip ID linkage

import { beadchipDatabaseService } from './beadchipDatabaseService';
import { 
  BeadChipImport, 
  SmartImportConfig, 
  DEFAULT_BEADCHIP_CONFIG,
  BeadChipSample,
  BeadChipPanel
} from '@/shared/types/beadchipDatabase';

export interface SmartSNPImportResult {
  importId: string;
  status: 'success' | 'partial' | 'failed';
  totalSamples: number;
  processedSamples: number;
  linkedSamples: number;
  unlinkedSamples: number;
  qualityPassed: number;
  qualityFailed: number;
  beadchipMatches: number;
  manualLinkingRequired: number;
  errors: string[];
  warnings: string[];
  processingTime: number;
  summary: {
    averageCallRate: number;
    averageQualityScore: number;
    speciesDistribution: Record<string, number>;
    panelUsage: Record<string, number>;
    linkingSuccess: {
      automatic: number;
      manual: number;
      failed: number;
    };
  };
}

export interface SNPFileMetadata {
  fileName: string;
  fileSize: number;
  fileFormat: 'VCF' | 'PLINK' | 'ILLUMINA' | 'CSV' | 'CUSTOM';
  estimatedSamples: number;
  estimatedSNPs: number;
  hasHeader: boolean;
  delimiter: string;
  columns: string[];
  detectedSpecies: string[];
  detectedPanel?: string;
}

export interface AnimalLinkageResult {
  sampleId: string;
  animalId?: string;
  animalName?: string;
  beadchipId?: string;
  confidence: number;
  linkageMethod: 'DIRECT_ID' | 'BEADCHIP_MATCH' | 'FUZZY_NAME' | 'MANUAL' | 'FAILED';
  suggestions: Array<{
    animalId: string;
    animalName: string;
    confidence: number;
    reason: string;
  }>;
}

export interface QualityMetrics {
  callRate: number;
  heterozygosity: number;
  missingRate: number;
  qualityScore: number;
  duplicateRate: number;
  contaminationRate: number;
  status: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'FAILED';
}

class SmartSNPImportService {
  private static instance: SmartSNPImportService;
  private activeImports = new Map<string, BeadChipImport>();
  private processingQueue: string[] = [];

  private constructor() {}

  static getInstance(): SmartSNPImportService {
    if (!SmartSNPImportService.instance) {
      SmartSNPImportService.instance = new SmartSNPImportService();
    }
    return SmartSNPImportService.instance;
  }

  // ========================================
  // MAIN IMPORT FUNCTION
  // ========================================

  async importSNPData(
    file: File,
    config: SmartImportConfig = DEFAULT_BEADCHIP_CONFIG
  ): Promise<SmartSNPImportResult> {
    const startTime = Date.now();
    const importId = `snp_import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      // Step 1: Analyze file metadata
      const metadata = await this.analyzeFileMetadata(file);
      console.log('File metadata:', metadata);

      // Step 2: Parse SNP data
      const snpData = await this.parseSNPData(file, metadata);
      console.log(`Parsed ${snpData.samples.length} samples with ${snpData.snps.length} SNPs`);

      // Step 3: Perform animal linkage
      const linkageResults = await this.performAnimalLinkage(snpData.samples, config);
      console.log(`Linked ${linkageResults.filter(r => r.animalId).length} samples`);

      // Step 4: Quality control
      const qualityResults = await this.performQualityControl(snpData, config);
      console.log(`Quality passed: ${qualityResults.filter(q => q.status !== 'FAILED').length}`);

      // Step 5: Create beadchip import record
      const beadchipImport = await this.createBeadchipImportRecord(
        file, 
        metadata, 
        linkageResults, 
        qualityResults,
        config
      );

      // Step 6: Store results
      await this.storeImportResults(importId, snpData, linkageResults, qualityResults);

      const processingTime = Date.now() - startTime;

      return {
        importId,
        status: 'success',
        totalSamples: snpData.samples.length,
        processedSamples: snpData.samples.length,
        linkedSamples: linkageResults.filter(r => r.animalId).length,
        unlinkedSamples: linkageResults.filter(r => !r.animalId).length,
        qualityPassed: qualityResults.filter(q => q.status !== 'FAILED').length,
        qualityFailed: qualityResults.filter(q => q.status === 'FAILED').length,
        beadchipMatches: linkageResults.filter(r => r.linkageMethod === 'BEADCHIP_MATCH').length,
        manualLinkingRequired: linkageResults.filter(r => r.linkageMethod === 'MANUAL').length,
        errors: [],
        warnings: qualityResults.filter(q => q.status === 'FAIR').map(q => `Low quality: ${q.callRate.toFixed(2)} call rate`),
        processingTime,
        summary: {
          averageCallRate: this.calculateAverage(qualityResults.map(q => q.callRate)),
          averageQualityScore: this.calculateAverage(qualityResults.map(q => q.qualityScore)),
          speciesDistribution: this.calculateSpeciesDistribution(linkageResults),
          panelUsage: { [metadata.detectedPanel || 'Unknown']: snpData.samples.length },
          linkingSuccess: {
            automatic: linkageResults.filter(r => r.linkageMethod !== 'MANUAL' && r.animalId).length,
            manual: linkageResults.filter(r => r.linkageMethod === 'MANUAL').length,
            failed: linkageResults.filter(r => !r.animalId).length
          }
        }
      };

    } catch (error) {
      console.error('Smart SNP import failed:', error);
      return {
        importId,
        status: 'failed',
        totalSamples: 0,
        processedSamples: 0,
        linkedSamples: 0,
        unlinkedSamples: 0,
        qualityPassed: 0,
        qualityFailed: 0,
        beadchipMatches: 0,
        manualLinkingRequired: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        warnings: [],
        processingTime: Date.now() - startTime,
        summary: {
          averageCallRate: 0,
          averageQualityScore: 0,
          speciesDistribution: {},
          panelUsage: {},
          linkingSuccess: { automatic: 0, manual: 0, failed: 0 }
        }
      };
    }
  }

  // ========================================
  // FILE ANALYSIS
  // ========================================

  private async analyzeFileMetadata(file: File): Promise<SNPFileMetadata> {
    const content = await this.readFileContent(file);
    const lines = content.split('\n');
    const firstLine = lines[0];
    const secondLine = lines[1];

    // Detect format
    let fileFormat: SNPFileMetadata['fileFormat'] = 'CUSTOM';
    if (file.name.endsWith('.vcf')) fileFormat = 'VCF';
    else if (file.name.endsWith('.ped') || file.name.endsWith('.map')) fileFormat = 'PLINK';
    else if (file.name.includes('illumina') || file.name.includes('beadchip')) fileFormat = 'ILLUMINA';

    // Detect delimiter
    const delimiter = this.detectDelimiter(firstLine);

    // Parse columns
    const columns = firstLine.split(delimiter);

    // Estimate samples and SNPs
    const estimatedSamples = this.estimateSampleCount(lines, fileFormat);
    const estimatedSNPs = this.estimateSNPCount(lines, fileFormat);

    // Detect species and panel
    const detectedSpecies = this.detectSpecies(columns, content);
    const detectedPanel = this.detectPanel(columns, content);

    return {
      fileName: file.name,
      fileSize: file.size,
      fileFormat,
      estimatedSamples,
      estimatedSNPs,
      hasHeader: true,
      delimiter,
      columns,
      detectedSpecies,
      detectedPanel
    };
  }

  private detectDelimiter(line: string): string {
    const delimiters = ['\t', ',', ';', '|'];
    for (const delimiter of delimiters) {
      if (line.includes(delimiter)) {
        return delimiter;
      }
    }
    return '\t'; // Default to tab
  }

  private estimateSampleCount(lines: string[], format: string): number {
    if (format === 'VCF') {
      return lines.filter(line => !line.startsWith('#')).length;
    } else if (format === 'PLINK') {
      return lines.filter(line => line.trim() && !line.startsWith('#')).length;
    } else {
      // For other formats, estimate based on file size and typical line length
      return Math.max(1, Math.floor(lines.length / 2));
    }
  }

  private estimateSNPCount(lines: string[], format: string): number {
    if (format === 'VCF') {
      return lines.filter(line => !line.startsWith('#')).length;
    } else if (format === 'PLINK') {
      // PLINK has separate PED and MAP files
      return Math.max(1, Math.floor(lines.length / 10));
    } else {
      // Estimate based on typical SNP density
      return Math.max(1000, Math.floor(lines.length * 0.1));
    }
  }

  private detectSpecies(columns: string[], content: string): string[] {
    const speciesKeywords = {
      'BOVINE': ['bovine', 'cattle', 'cow', 'bull', 'bos', 'taurus'],
      'EQUINE': ['equine', 'horse', 'mare', 'stallion', 'equus', 'caballus'],
      'CAMEL': ['camel', 'camelus', 'dromedary'],
      'OVINE': ['ovine', 'sheep', 'ewe', 'ram', 'ovis', 'aries'],
      'CAPRINE': ['caprine', 'goat', 'doe', 'buck', 'capra', 'hircus']
    };

    const detectedSpecies: string[] = [];
    const lowerContent = content.toLowerCase();

    for (const [species, keywords] of Object.entries(speciesKeywords)) {
      if (keywords.some(keyword => lowerContent.includes(keyword))) {
        detectedSpecies.push(species);
      }
    }

    return detectedSpecies.length > 0 ? detectedSpecies : ['BOVINE']; // Default to bovine
  }

  private detectPanel(columns: string[], content: string): string | undefined {
    const panelPatterns = [
      /beadchip[_-]?(\w+)/i,
      /panel[_-]?(\w+)/i,
      /chip[_-]?(\w+)/i,
      /(\d+k)/i, // e.g., 50k, 800k
      /(illumina[_-]?\w+)/i,
      /(affymetrix[_-]?\w+)/i
    ];

    for (const pattern of panelPatterns) {
      const match = content.match(pattern);
      if (match) {
        return match[1] || match[0];
      }
    }

    return undefined;
  }

  // ========================================
  // DATA PARSING
  // ========================================

  private async parseSNPData(file: File, metadata: SNPFileMetadata) {
    const content = await this.readFileContent(file);
    const lines = content.split('\n').filter(line => line.trim());

    // Skip header if present
    const dataLines = metadata.hasHeader ? lines.slice(1) : lines;

    const samples: string[] = [];
    const snps: string[] = [];

    if (metadata.fileFormat === 'VCF') {
      return this.parseVCFData(dataLines);
    } else if (metadata.fileFormat === 'PLINK') {
      return this.parsePLINKData(dataLines);
    } else {
      return this.parseGenericData(dataLines, metadata);
    }
  }

  private parseVCFData(lines: string[]) {
    const samples: string[] = [];
    const snps: string[] = [];

    for (const line of lines) {
      if (line.startsWith('#')) continue;
      
      const parts = line.split('\t');
      if (parts.length >= 8) {
        const snpId = parts[2] || parts[0] + ':' + parts[1];
        snps.push(snpId);
        
        // Extract sample IDs from format field
        if (parts.length > 8) {
          for (let i = 9; i < parts.length; i++) {
            const sampleId = parts[i].split(':')[0];
            if (sampleId && !samples.includes(sampleId)) {
              samples.push(sampleId);
            }
          }
        }
      }
    }

    return { samples, snps };
  }

  private parsePLINKData(lines: string[]) {
    const samples: string[] = [];
    const snps: string[] = [];

    for (const line of lines) {
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        const sampleId = parts[0];
        if (sampleId && !samples.includes(sampleId)) {
          samples.push(sampleId);
        }
        
        // Extract SNP data from genotype columns
        for (let i = 6; i < parts.length; i += 2) {
          const snpIndex = Math.floor((i - 6) / 2);
          if (!snps[snpIndex]) {
            snps[snpIndex] = `SNP_${snpIndex + 1}`;
          }
        }
      }
    }

    return { samples, snps };
  }

  private parseGenericData(lines: string[], metadata: SNPFileMetadata) {
    const samples: string[] = [];
    const snps: string[] = [];

    for (const line of lines) {
      const parts = line.split(metadata.delimiter);
      if (parts.length >= 2) {
        const sampleId = parts[0];
        if (sampleId && !samples.includes(sampleId)) {
          samples.push(sampleId);
        }
        
        // Assume first column is sample ID, rest are SNPs
        for (let i = 1; i < parts.length; i++) {
          const snpId = metadata.columns[i] || `SNP_${i}`;
          if (!snps.includes(snpId)) {
            snps.push(snpId);
          }
        }
      }
    }

    return { samples, snps };
  }

  // ========================================
  // ANIMAL LINKAGE
  // ========================================

  private async performAnimalLinkage(
    samples: string[], 
    config: SmartImportConfig
  ): Promise<AnimalLinkageResult[]> {
    const results: AnimalLinkageResult[] = [];

    for (const sampleId of samples) {
      const linkageResult = await this.linkSampleToAnimal(sampleId, config);
      results.push(linkageResult);
    }

    return results;
  }

  private async linkSampleToAnimal(
    sampleId: string, 
    config: SmartImportConfig
  ): Promise<AnimalLinkageResult> {
    // Method 1: Direct ID matching
    if (config.animalLinking.method === 'ID_MATCHING') {
      const directMatch = await this.findDirectIDMatch(sampleId);
      if (directMatch && directMatch.confidence >= config.animalLinking.confidenceThreshold) {
        return directMatch;
      }
    }

    // Method 2: BeadChip ID matching
    const beadchipMatch = await this.findBeadchipMatch(sampleId);
    if (beadchipMatch && beadchipMatch.confidence >= config.animalLinking.confidenceThreshold) {
      return beadchipMatch;
    }

    // Method 3: Fuzzy name matching
    if (config.animalLinking.method === 'FUZZY_MATCHING') {
      const fuzzyMatch = await this.findFuzzyNameMatch(sampleId);
      if (fuzzyMatch && fuzzyMatch.confidence >= config.animalLinking.confidenceThreshold) {
        return fuzzyMatch;
      }
    }

    // Method 4: Generate suggestions for manual linking
    const suggestions = await this.generateAnimalSuggestions(sampleId);
    
    return {
      sampleId,
      confidence: 0,
      linkageMethod: 'FAILED',
      suggestions
    };
  }

  private async findDirectIDMatch(sampleId: string): Promise<AnimalLinkageResult | null> {
    // This would integrate with the animal database
    // For now, return mock data
    const mockAnimals = [
      { id: '1', animalID: 'RT-B-2024-001', name: 'Holstein Bull 1' },
      { id: '2', animalID: 'RT-B-2024-002', name: 'Holstein Cow 1' },
      { id: '3', animalID: 'RT-B-2024-003', name: 'Jersey Bull 1' }
    ];

    const match = mockAnimals.find(animal => 
      animal.animalID === sampleId || 
      animal.name.toLowerCase() === sampleId.toLowerCase()
    );

    if (match) {
      return {
        sampleId,
        animalId: match.id,
        animalName: match.name,
        confidence: 1.0,
        linkageMethod: 'DIRECT_ID',
        suggestions: []
      };
    }

    return null;
  }

  private async findBeadchipMatch(sampleId: string): Promise<AnimalLinkageResult | null> {
    // This would integrate with the beadchip database
    // For now, return mock data
    const mockBeadchips = [
      { sampleId: 'BC-2024-001', animalId: '1', animalName: 'Holstein Bull 1' },
      { sampleId: 'BC-2024-002', animalId: '2', animalName: 'Holstein Cow 1' },
      { sampleId: 'BC-2024-003', animalId: '3', animalName: 'Jersey Bull 1' }
    ];

    const match = mockBeadchips.find(bc => bc.sampleId === sampleId);

    if (match) {
      return {
        sampleId,
        animalId: match.animalId,
        animalName: match.animalName,
        beadchipId: sampleId,
        confidence: 0.95,
        linkageMethod: 'BEADCHIP_MATCH',
        suggestions: []
      };
    }

    return null;
  }

  private async findFuzzyNameMatch(sampleId: string): Promise<AnimalLinkageResult | null> {
    // This would implement fuzzy string matching
    // For now, return null
    return null;
  }

  private async generateAnimalSuggestions(sampleId: string): Promise<Array<{
    animalId: string;
    animalName: string;
    confidence: number;
    reason: string;
  }>> {
    // This would search the animal database for similar names
    // For now, return mock suggestions
    return [
      {
        animalId: '1',
        animalName: 'Holstein Bull 1',
        confidence: 0.7,
        reason: 'Similar name pattern'
      },
      {
        animalId: '2',
        animalName: 'Holstein Cow 1',
        confidence: 0.6,
        reason: 'Same breed'
      }
    ];
  }

  // ========================================
  // QUALITY CONTROL
  // ========================================

  private async performQualityControl(
    snpData: { samples: string[]; snps: string[] },
    config: SmartImportConfig
  ): Promise<QualityMetrics[]> {
    const results: QualityMetrics[] = [];

    for (const sample of snpData.samples) {
      const metrics = await this.calculateQualityMetrics(sample, snpData, config);
      results.push(metrics);
    }

    return results;
  }

  private async calculateQualityMetrics(
    sample: string,
    snpData: { samples: string[]; snps: string[] },
    config: SmartImportConfig
  ): Promise<QualityMetrics> {
    // Mock quality calculation
    const callRate = Math.random() * 0.1 + 0.9; // 90-100%
    const heterozygosity = Math.random() * 0.1 + 0.25; // 25-35%
    const missingRate = 1 - callRate;
    const qualityScore = Math.random() * 3 + 7; // 7-10
    const duplicateRate = Math.random() * 0.05; // 0-5%
    const contaminationRate = Math.random() * 0.02; // 0-2%

    let status: QualityMetrics['status'] = 'EXCELLENT';
    if (callRate < config.qualityControl.minCallRate) status = 'FAILED';
    else if (qualityScore < config.qualityControl.minQualityScore) status = 'POOR';
    else if (callRate < 0.95) status = 'FAIR';
    else if (callRate < 0.98) status = 'GOOD';

    return {
      callRate,
      heterozygosity,
      missingRate,
      qualityScore,
      duplicateRate,
      contaminationRate,
      status
    };
  }

  // ========================================
  // BEADCHIP INTEGRATION
  // ========================================

  private async createBeadchipImportRecord(
    file: File,
    metadata: SNPFileMetadata,
    linkageResults: AnimalLinkageResult[],
    qualityResults: QualityMetrics[],
    config: SmartImportConfig
  ): Promise<BeadChipImport> {
    const linkedSamples = linkageResults.filter(r => r.animalId).length;
    const qualityPassed = qualityResults.filter(q => q.status !== 'FAILED').length;

    return await beadchipDatabaseService.createSmartImport(file, {
      ...config,
      animalLinking: {
        ...config.animalLinking,
        enabled: true
      },
      qualityControl: {
        ...config.qualityControl,
        enabled: true
      }
    });
  }

  // ========================================
  // STORAGE AND UTILITIES
  // ========================================

  private async storeImportResults(
    importId: string,
    snpData: { samples: string[]; snps: string[] },
    linkageResults: AnimalLinkageResult[],
    qualityResults: QualityMetrics[]
  ) {
    // This would store the results in the database
    // For now, just log the results
    console.log('Storing import results:', {
      importId,
      sampleCount: snpData.samples.length,
      snpCount: snpData.snps.length,
      linkedCount: linkageResults.filter(r => r.animalId).length,
      qualityPassedCount: qualityResults.filter(q => q.status !== 'FAILED').length
    });
  }

  private async readFileContent(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  private calculateAverage(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  private calculateSpeciesDistribution(linkageResults: AnimalLinkageResult[]): Record<string, number> {
    // Mock species distribution
    return {
      'BOVINE': linkageResults.length * 0.7,
      'EQUINE': linkageResults.length * 0.2,
      'CAMEL': linkageResults.length * 0.1
    };
  }

  // ========================================
  // PUBLIC API
  // ========================================

  async getImportStatus(importId: string): Promise<BeadChipImport | null> {
    return this.activeImports.get(importId) || null;
  }

  async cancelImport(importId: string): Promise<boolean> {
    const importRecord = this.activeImports.get(importId);
    if (importRecord) {
      importRecord.status = 'FAILED';
      this.activeImports.delete(importId);
      return true;
    }
    return false;
  }

  async getImportHistory(): Promise<BeadChipImport[]> {
    // This would fetch from the database
    return Array.from(this.activeImports.values());
  }
}

export const smartSNPImportService = SmartSNPImportService.getInstance();
export default smartSNPImportService; 