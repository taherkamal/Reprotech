import { GenotypeRecord, SNPGenotype, SNPMarker } from '@/shared/types/genomics';

export interface ImportFileMetadata {
  fileName: string;
  fileSize: number;
  uploadDate: string;
  fileType: 'TXT' | 'CSV';
  estimatedAnimals: number;
  estimatedSNPs: number;
  format: 'illumina' | 'affymetrix' | 'custom';
  columns: string[];
  delimiter: string;
  hasHeader: boolean;
}

export interface ParsedGenotype {
  sampleId: string;
  snpName: string;
  allele1: string;
  allele2: string;
  genotype: string;
  confidence?: number;
  rawData?: string;
}

export interface AnimalMatch {
  sampleId: string;
  animalId?: string;
  animalName?: string;
  internalNumber?: string;
  matchType: 'direct_id' | 'beadchip_lookup' | 'name_match' | 'manual' | 'unmatched';
  matchConfidence: number;
  suggestions: {
    animalId: string;
    animalName: string;
    internalNumber: string;
    similarity: number;
    reason: string;
  }[];
}

export interface ValidationResult {
  sampleId: string;
  animalId?: string;
  animalMatched: boolean;
  snpCount: number;
  validSNPs: number;
  invalidSNPs: number;
  missingRate: number;
  biallelic: boolean;
  biallelicRate: number;
  callRate: number;
  heterozygosity: number;
  duplicateCheck: boolean;
  formatValid: boolean;
  issues: ValidationIssue[];
  status: 'valid' | 'warning' | 'error';
  qualityScore: number;
}

export interface ValidationIssue {
  type: 'animal_not_found' | 'duplicate_sample' | 'invalid_format' | 'high_missing_rate' | 'low_call_rate' | 'monomorphic' | 'heterozygosity_outlier' | 'invalid_alleles';
  severity: 'error' | 'warning' | 'info';
  message: string;
  count?: number;
  threshold?: number;
  recommendation?: string;
}

export interface QAMetrics {
  totalSamples: number;
  validSamples: number;
  totalSNPs: number;
  averageCallRate: number;
  averageHeterozygosity: number;
  biallelicPercentage: number;
  passedQC: number;
  failedQC: number;
  missingDataThreshold: number;
  qualityDistribution: {
    excellent: number;
    good: number;
    acceptable: number;
    poor: number;
  };
}

export interface ImportResult {
  success: boolean;
  processedSamples: number;
  successfulImports: number;
  failedImports: number;
  warnings: string[];
  errors: string[];
  importedGenotypeIds: string[];
  timestamp: string;
}

export class GenotypeParserService {
  private static instance: GenotypeParserService;
  private mockAnimals: Array<{ id: string; name: string; internalNumber: string; beadchipId?: string }> = [];
  private mockBeadchipLookup: Record<string, string> = {};

  private constructor() {
    this.initializeMockData();
  }

  static getInstance(): GenotypeParserService {
    if (!GenotypeParserService.instance) {
      GenotypeParserService.instance = new GenotypeParserService();
    }
    return GenotypeParserService.instance;
  }

  private initializeMockData(): void {
    // Mock animal data for testing
    this.mockAnimals = [
      { id: 'animal-001', name: 'Holstein-001', internalNumber: 'RT-D-000001', beadchipId: 'BC-2024-001' },
      { id: 'animal-002', name: 'Holstein-002', internalNumber: 'RT-D-000002', beadchipId: 'BC-2024-002' },
      { id: 'animal-003', name: 'Angus-001', internalNumber: 'RT-D-000003', beadchipId: 'BC-2024-003' },
      { id: 'animal-004', name: 'Jersey-001', internalNumber: 'RT-D-000004', beadchipId: 'BC-2024-004' },
      { id: 'animal-005', name: 'Holstein-003', internalNumber: 'RT-D-000005', beadchipId: 'BC-2024-005' },
      { id: 'animal-006', name: 'Simmental-001', internalNumber: 'RT-D-000006', beadchipId: 'BC-2024-006' },
      { id: 'animal-007', name: 'Charolais-001', internalNumber: 'RT-D-000007', beadchipId: 'BC-2024-007' },
      { id: 'animal-008', name: 'Limousin-001', internalNumber: 'RT-D-000008', beadchipId: 'BC-2024-008' },
      { id: 'animal-009', name: 'Hereford-001', internalNumber: 'RT-D-000009', beadchipId: 'BC-2024-009' },
      { id: 'animal-010', name: 'Brahman-001', internalNumber: 'RT-D-000010', beadchipId: 'BC-2024-010' },
    ];

    // Mock beadchip lookup
    this.mockBeadchipLookup = {
      'BC-2024-001': 'animal-001',
      'BC-2024-002': 'animal-002',
      'BC-2024-003': 'animal-003',
      'BC-2024-004': 'animal-004',
      'BC-2024-005': 'animal-005',
      'BC-2024-006': 'animal-006',
      'BC-2024-007': 'animal-007',
      'BC-2024-008': 'animal-008',
      'BC-2024-009': 'animal-009',
      'BC-2024-010': 'animal-010',
    };
  }

  async parseFileMetadata(file: File): Promise<ImportFileMetadata> {
    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());
    
    // Detect file format
    const firstLine = lines[0];
    const delimiter = firstLine.includes('\t') ? '\t' : ',';
    const hasHeader = this.detectHeader(firstLine);
    
    // Parse columns
    const columns = firstLine.split(delimiter).map(col => col.trim().replace(/"/g, ''));
    
    // Estimate animals and SNPs
    const sampleIds = new Set<string>();
    const snpIds = new Set<string>();
    
    const dataLines = hasHeader ? lines.slice(1) : lines;
    
    dataLines.forEach(line => {
      const parts = line.split(delimiter);
      if (parts.length >= 2) {
        sampleIds.add(parts[0]?.trim());
        snpIds.add(parts[1]?.trim());
      }
    });

    // Detect format based on column names
    let format: 'illumina' | 'affymetrix' | 'custom' = 'custom';
    const columnStr = columns.join('|').toLowerCase();
    
    if (columnStr.includes('sample_id') && columnStr.includes('snp_name')) {
      format = 'illumina';
    } else if (columnStr.includes('probeset_id') && columnStr.includes('call')) {
      format = 'affymetrix';
    }

    return {
      fileName: file.name,
      fileSize: file.size,
      uploadDate: new Date().toISOString(),
      fileType: file.name.toLowerCase().endsWith('.txt') ? 'TXT' : 'CSV',
      estimatedAnimals: sampleIds.size,
      estimatedSNPs: snpIds.size,
      format,
      columns,
      delimiter,
      hasHeader
    };
  }

  private detectHeader(firstLine: string): boolean {
    const lowerLine = firstLine.toLowerCase();
    const headerKeywords = ['sample_id', 'snp_name', 'allele1', 'allele2', 'genotype', 'call', 'probeset_id'];
    return headerKeywords.some(keyword => lowerLine.includes(keyword));
  }

  async parseGenotypeData(file: File, metadata: ImportFileMetadata): Promise<ParsedGenotype[]> {
    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());
    const dataLines = metadata.hasHeader ? lines.slice(1) : lines;
    
    const genotypes: ParsedGenotype[] = [];
    
    // Column mapping based on format
    let sampleColIndex = 0;
    let snpColIndex = 1;
    let allele1ColIndex = 2;
    let allele2ColIndex = 3;
    let genotypeColIndex = 4;
    
    if (metadata.format === 'illumina') {
      sampleColIndex = metadata.columns.findIndex(col => col.toLowerCase().includes('sample'));
      snpColIndex = metadata.columns.findIndex(col => col.toLowerCase().includes('snp'));
      allele1ColIndex = metadata.columns.findIndex(col => col.toLowerCase().includes('allele1'));
      allele2ColIndex = metadata.columns.findIndex(col => col.toLowerCase().includes('allele2'));
      genotypeColIndex = metadata.columns.findIndex(col => col.toLowerCase().includes('genotype'));
    }
    
    dataLines.forEach(line => {
      const parts = line.split(metadata.delimiter);
      if (parts.length >= 3) {
        const sampleId = parts[sampleColIndex]?.trim();
        const snpName = parts[snpColIndex]?.trim();
        const allele1 = parts[allele1ColIndex]?.trim() || '';
        const allele2 = parts[allele2ColIndex]?.trim() || '';
        let genotype = parts[genotypeColIndex]?.trim() || '';
        
        // Generate genotype if not provided
        if (!genotype && allele1 && allele2) {
          genotype = allele1 + allele2;
        }
        
        if (sampleId && snpName) {
          genotypes.push({
            sampleId,
            snpName,
            allele1,
            allele2,
            genotype,
            rawData: line
          });
        }
      }
    });
    
    return genotypes;
  }

  async matchAnimals(sampleIds: string[]): Promise<AnimalMatch[]> {
    const matches: AnimalMatch[] = [];
    
    for (const sampleId of sampleIds) {
      const match: AnimalMatch = {
        sampleId,
        matchType: 'unmatched',
        matchConfidence: 0,
        suggestions: []
      };
      
      // Direct ID match
      const directMatch = this.mockAnimals.find(animal => 
        animal.id === sampleId || 
        animal.internalNumber === sampleId ||
        animal.name === sampleId
      );
      
      if (directMatch) {
        match.animalId = directMatch.id;
        match.animalName = directMatch.name;
        match.internalNumber = directMatch.internalNumber;
        match.matchType = 'direct_id';
        match.matchConfidence = 1.0;
      } else {
        // Beadchip lookup
        const beadchipMatch = this.mockBeadchipLookup[sampleId];
        if (beadchipMatch) {
          const animal = this.mockAnimals.find(a => a.id === beadchipMatch);
          if (animal) {
            match.animalId = animal.id;
            match.animalName = animal.name;
            match.internalNumber = animal.internalNumber;
            match.matchType = 'beadchip_lookup';
            match.matchConfidence = 0.95;
          }
        } else {
          // Fuzzy matching suggestions
          const suggestions = this.mockAnimals
            .map(animal => ({
              animalId: animal.id,
              animalName: animal.name,
              internalNumber: animal.internalNumber,
              similarity: this.calculateSimilarity(sampleId, animal.name),
              reason: 'Name similarity'
            }))
            .filter(s => s.similarity > 0.6)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, 5);
          
          match.suggestions = suggestions;
        }
      }
      
      matches.push(match);
    }
    
    return matches;
  }

  private calculateSimilarity(str1: string, str2: string): number {
    const a = str1.toLowerCase();
    const b = str2.toLowerCase();
    
    if (a === b) return 1.0;
    if (a.includes(b) || b.includes(a)) return 0.8;
    
    // Simple Levenshtein distance approximation
    const matrix = [];
    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    const distance = matrix[b.length][a.length];
    return 1 - distance / Math.max(a.length, b.length);
  }

  async validateGenotypes(genotypes: ParsedGenotype[], animalMatches: AnimalMatch[]): Promise<ValidationResult[]> {
    const results: ValidationResult[] = [];
    const sampleGroups = this.groupBySample(genotypes);
    
    for (const [sampleId, sampleGenotypes] of Object.entries(sampleGroups)) {
      const animalMatch = animalMatches.find(m => m.sampleId === sampleId);
      const validation = this.validateSample(sampleId, sampleGenotypes, animalMatch);
      results.push(validation);
    }
    
    return results;
  }

  private groupBySample(genotypes: ParsedGenotype[]): Record<string, ParsedGenotype[]> {
    return genotypes.reduce((acc, genotype) => {
      if (!acc[genotype.sampleId]) {
        acc[genotype.sampleId] = [];
      }
      acc[genotype.sampleId].push(genotype);
      return acc;
    }, {} as Record<string, ParsedGenotype[]>);
  }

  private validateSample(sampleId: string, genotypes: ParsedGenotype[], animalMatch?: AnimalMatch): ValidationResult {
    const issues: ValidationIssue[] = [];
    let qualityScore = 100;
    
    // Animal matching validation
    const animalMatched = !!animalMatch?.animalId;
    if (!animalMatched) {
      issues.push({
        type: 'animal_not_found',
        severity: 'error',
        message: 'Sample ID could not be matched to any animal record',
        recommendation: 'Review animal matching or create new animal record'
      });
      qualityScore -= 30;
    }
    
    // SNP count validation
    const snpCount = genotypes.length;
    const validSNPs = genotypes.filter(g => this.isValidGenotype(g)).length;
    const invalidSNPs = snpCount - validSNPs;
    
    if (snpCount < 1000) {
      issues.push({
        type: 'low_call_rate',
        severity: 'warning',
        message: `Low SNP count: ${snpCount} (expected >1000)`,
        recommendation: 'Review data quality or consider different panel'
      });
      qualityScore -= 10;
    }
    
    // Missing rate calculation
    const missingGenotypes = genotypes.filter(g => !g.genotype || g.genotype === '--' || g.genotype === 'NN').length;
    const missingRate = missingGenotypes / snpCount;
    
    if (missingRate > 0.1) {
      issues.push({
        type: 'high_missing_rate',
        severity: 'warning',
        message: `High missing rate: ${(missingRate * 100).toFixed(1)}%`,
        threshold: 10,
        recommendation: 'Consider sample quality or re-processing'
      });
      qualityScore -= 15;
    }
    
    // Call rate
    const callRate = 1 - missingRate;
    
    // Biallelic validation
    const biallelicSNPs = genotypes.filter(g => this.isBiallelic(g)).length;
    const biallelicRate = biallelicSNPs / snpCount;
    
    if (biallelicRate < 0.95) {
      issues.push({
        type: 'monomorphic',
        severity: 'info',
        message: `Low biallelic rate: ${(biallelicRate * 100).toFixed(1)}%`,
        recommendation: 'Review SNP panel design'
      });
      qualityScore -= 5;
    }
    
    // Heterozygosity calculation
    const heterozygousSNPs = genotypes.filter(g => this.isHeterozygous(g)).length;
    const heterozygosity = heterozygousSNPs / validSNPs;
    
    if (heterozygosity < 0.1 || heterozygosity > 0.7) {
      issues.push({
        type: 'heterozygosity_outlier',
        severity: 'warning',
        message: `Unusual heterozygosity: ${(heterozygosity * 100).toFixed(1)}%`,
        recommendation: 'Review sample identity or inbreeding status'
      });
      qualityScore -= 10;
    }
    
    // Status determination
    let status: 'valid' | 'warning' | 'error' = 'valid';
    if (issues.some(i => i.severity === 'error')) {
      status = 'error';
    } else if (issues.some(i => i.severity === 'warning')) {
      status = 'warning';
    }
    
    return {
      sampleId,
      animalId: animalMatch?.animalId,
      animalMatched,
      snpCount,
      validSNPs,
      invalidSNPs,
      missingRate,
      biallelic: biallelicRate > 0.95,
      biallelicRate,
      callRate,
      heterozygosity,
      duplicateCheck: true, // Simplified for now
      formatValid: true,
      issues,
      status,
      qualityScore: Math.max(0, qualityScore)
    };
  }

  private isValidGenotype(genotype: ParsedGenotype): boolean {
    if (!genotype.genotype) return false;
    const gt = genotype.genotype.toUpperCase();
    return gt !== '--' && gt !== 'NN' && gt !== '' && gt.length >= 2;
  }

  private isBiallelic(genotype: ParsedGenotype): boolean {
    if (!genotype.genotype) return false;
    const alleles = genotype.genotype.split('').filter(a => a !== '-' && a !== 'N');
    const uniqueAlleles = new Set(alleles);
    return uniqueAlleles.size <= 2;
  }

  private isHeterozygous(genotype: ParsedGenotype): boolean {
    if (!genotype.genotype || genotype.genotype.length < 2) return false;
    const alleles = genotype.genotype.split('');
    return alleles[0] !== alleles[1] && alleles[0] !== '-' && alleles[1] !== '-';
  }

  async calculateQAMetrics(validationResults: ValidationResult[]): Promise<QAMetrics> {
    const totalSamples = validationResults.length;
    const validSamples = validationResults.filter(r => r.status === 'valid').length;
    const totalSNPs = validationResults.reduce((sum, r) => sum + r.snpCount, 0);
    
    const avgCallRate = validationResults.reduce((sum, r) => sum + r.callRate, 0) / totalSamples;
    const avgHeterozygosity = validationResults.reduce((sum, r) => sum + r.heterozygosity, 0) / totalSamples;
    const avgBiallelicRate = validationResults.reduce((sum, r) => sum + r.biallelicRate, 0) / totalSamples;
    
    const passedQC = validationResults.filter(r => r.qualityScore >= 70).length;
    const failedQC = totalSamples - passedQC;
    
    const qualityDistribution = {
      excellent: validationResults.filter(r => r.qualityScore >= 90).length,
      good: validationResults.filter(r => r.qualityScore >= 80 && r.qualityScore < 90).length,
      acceptable: validationResults.filter(r => r.qualityScore >= 70 && r.qualityScore < 80).length,
      poor: validationResults.filter(r => r.qualityScore < 70).length
    };
    
    return {
      totalSamples,
      validSamples,
      totalSNPs,
      averageCallRate: avgCallRate,
      averageHeterozygosity: avgHeterozygosity,
      biallelicPercentage: avgBiallelicRate * 100,
      passedQC,
      failedQC,
      missingDataThreshold: 10,
      qualityDistribution
    };
  }

  async importGenotypes(
    genotypes: ParsedGenotype[],
    animalMatches: AnimalMatch[],
    validationResults: ValidationResult[],
    options: {
      overwriteExisting: boolean;
      minQualityScore: number;
      userId: string;
      batchId: string;
    }
  ): Promise<ImportResult> {
    const result: ImportResult = {
      success: true,
      processedSamples: 0,
      successfulImports: 0,
      failedImports: 0,
      warnings: [],
      errors: [],
      importedGenotypeIds: [],
      timestamp: new Date().toISOString()
    };
    
    const validSamples = validationResults.filter(r => 
      r.animalMatched && 
      r.qualityScore >= options.minQualityScore && 
      r.status !== 'error'
    );
    
    result.processedSamples = validSamples.length;
    
    for (const validation of validSamples) {
      try {
        const animalMatch = animalMatches.find(m => m.sampleId === validation.sampleId);
        const sampleGenotypes = genotypes.filter(g => g.sampleId === validation.sampleId);
        
        if (animalMatch?.animalId) {
          // Convert to SNPGenotype format
          const snpGenotypes: SNPGenotype = {};
          sampleGenotypes.forEach(g => {
            if (g.genotype && g.genotype !== '--') {
              snpGenotypes[g.snpName] = g.genotype;
            }
          });
          
          // Create GenotypeRecord
          const genotypeRecord: GenotypeRecord = {
            animalId: animalMatch.animalId,
            internalNumber: animalMatch.internalNumber || '',
            name: animalMatch.animalName || '',
            species: 'Bovine', // Default, should be determined from animal record
            animalType: 'Breeding',
            genotypes: snpGenotypes,
            qcScore: validation.qualityScore,
            callRate: validation.callRate
          };
          
          // Simulate import success
          const genotypeId = `genotype-${animalMatch.animalId}-${Date.now()}`;
          result.importedGenotypeIds.push(genotypeId);
          result.successfulImports++;
          
          if (validation.status === 'warning') {
            result.warnings.push(`Sample ${validation.sampleId} imported with warnings`);
          }
        }
      } catch (error) {
        result.failedImports++;
        result.errors.push(`Failed to import sample ${validation.sampleId}: ${error}`);
      }
    }
    
    result.success = result.errors.length === 0;
    
    return result;
  }

  async getImportHistory(): Promise<Array<{
    id: string;
    fileName: string;
    importDate: string;
    userId: string;
    userName: string;
    processedSamples: number;
    successfulImports: number;
    failedImports: number;
    status: 'completed' | 'failed' | 'partial';
    batchId: string;
  }>> {
    // Mock history data
    return [
      {
        id: 'import-001',
        fileName: 'bovine_panel_batch_001.csv',
        importDate: '2024-01-15T10:30:00Z',
        userId: 'user-001',
        userName: 'Dr. Smith',
        processedSamples: 24,
        successfulImports: 22,
        failedImports: 2,
        status: 'partial',
        batchId: 'batch-001'
      },
      {
        id: 'import-002',
        fileName: 'holstein_genotypes_2024.txt',
        importDate: '2024-01-10T14:45:00Z',
        userId: 'user-002',
        userName: 'Lab Tech',
        processedSamples: 48,
        successfulImports: 48,
        failedImports: 0,
        status: 'completed',
        batchId: 'batch-002'
      }
    ];
  }

  async createNewAnimal(sampleId: string, basicInfo: {
    name: string;
    species: string;
    sex: 'Male' | 'Female';
    breed?: string;
  }): Promise<{ animalId: string; internalNumber: string }> {
    // Mock animal creation
    const animalId = `animal-${Date.now()}`;
    const internalNumber = `RT-D-${String(Date.now()).slice(-6)}`;
    
    return { animalId, internalNumber };
  }
}

export const genotypeParserService = GenotypeParserService.getInstance(); 