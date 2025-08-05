// GWAS Service - Comprehensive Genome-Wide Association Studies Analysis

import { 
  GWASResult, 
  ManhattanPlotData, 
  QQPlotData, 
  GWASAnalysisConfig, 
  GWASStudy, 
  GWASCohort, 
  TraitAssociation, 
  SNPAnnotation, 
  GWASFilters, 
  GWASMetrics, 
  GWASExportOptions,
  GWASVisualizationConfig
} from '../shared/types/gwas';

class GWASService {
  private cache: Map<string, any> = new Map();
  private cacheTimeout = 20 * 60 * 1000; // 20 minutes

  // Main GWAS Analysis Methods
  async runGWASAnalysis(config: GWASAnalysisConfig): Promise<GWASResult[]> {
    const cacheKey = `gwas_analysis_${JSON.stringify(config)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // Simulate API call
      await this.delay(2000);
      
      const results = this.generateMockGWASResults(config);
      
      // Cache results
      this.cache.set(cacheKey, results);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return results;
    } catch (error) {
      console.error('GWAS analysis failed:', error);
      throw new Error('Failed to run GWAS analysis');
    }
  }

  async getGWASStudies(filters?: { species?: string; category?: string }): Promise<GWASStudy[]> {
    const cacheKey = `gwas_studies_${JSON.stringify(filters)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const studies = this.generateMockGWASStudies(filters);
      
      this.cache.set(cacheKey, studies);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return studies;
    } catch (error) {
      console.error('Failed to fetch GWAS studies:', error);
      throw new Error('Failed to fetch GWAS studies');
    }
  }

  async getTraitAssociations(traitIds: string[]): Promise<TraitAssociation[]> {
    const cacheKey = `trait_associations_${traitIds.join(',')}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const associations = this.generateMockTraitAssociations(traitIds);
      
      this.cache.set(cacheKey, associations);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return associations;
    } catch (error) {
      console.error('Failed to fetch trait associations:', error);
      throw new Error('Failed to fetch trait associations');
    }
  }

  // Visualization Data Methods
  async getManhattanPlotData(traitIds: string[], filters?: GWASFilters): Promise<ManhattanPlotData[]> {
    const cacheKey = `manhattan_${traitIds.join(',')}_${JSON.stringify(filters)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const data = this.generateMockManhattanData(traitIds, filters);
      
      this.cache.set(cacheKey, data);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return data;
    } catch (error) {
      console.error('Failed to generate Manhattan plot data:', error);
      throw new Error('Failed to generate Manhattan plot data');
    }
  }

  async getQQPlotData(traitIds: string[]): Promise<QQPlotData[]> {
    const cacheKey = `qq_plot_${traitIds.join(',')}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const data = this.generateMockQQData(traitIds);
      
      this.cache.set(cacheKey, data);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return data;
    } catch (error) {
      console.error('Failed to generate QQ plot data:', error);
      throw new Error('Failed to generate QQ plot data');
    }
  }

  // SNP Annotation Methods
  async getSNPAnnotations(snpIds: string[]): Promise<SNPAnnotation[]> {
    const cacheKey = `snp_annotations_${snpIds.join(',')}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const annotations = this.generateMockSNPAnnotations(snpIds);
      
      this.cache.set(cacheKey, annotations);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return annotations;
    } catch (error) {
      console.error('Failed to fetch SNP annotations:', error);
      throw new Error('Failed to fetch SNP annotations');
    }
  }

  // Metrics and Statistics
  async getGWASMetrics(studyId: string): Promise<GWASMetrics> {
    const cacheKey = `gwas_metrics_${studyId}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const metrics = this.generateMockGWASMetrics(studyId);
      
      this.cache.set(cacheKey, metrics);
      setTimeout(() => this.cache.delete(cacheKey), this.cacheTimeout);
      
      return metrics;
    } catch (error) {
      console.error('Failed to fetch GWAS metrics:', error);
      throw new Error('Failed to fetch GWAS metrics');
    }
  }

  // Export Methods
  async exportGWASResults(results: GWASResult[], options: GWASExportOptions): Promise<Blob> {
    try {
      const filteredResults = this.filterGWASResults(results, options);
      
      switch (options.format) {
        case 'CSV':
          return this.exportToCSV(filteredResults, options);
        case 'TSV':
          return this.exportToTSV(filteredResults, options);
        case 'Excel':
          return this.exportToExcel(filteredResults, options);
        case 'VCF':
          return this.exportToVCF(filteredResults, options);
        case 'PLINK':
          return this.exportToPLINK(filteredResults, options);
        default:
          throw new Error(`Unsupported export format: ${options.format}`);
      }
    } catch (error) {
      console.error('Failed to export GWAS results:', error);
      throw new Error('Failed to export GWAS results');
    }
  }

  // Filtering Methods
  filterGWASResults(results: GWASResult[], filters: GWASFilters): GWASResult[] {
    return results.filter(result => {
      // Trait filtering
      if (filters.traitIds && !filters.traitIds.includes(result.traitId)) {
        return false;
      }
      
      // Chromosome filtering
      if (filters.chromosomes && !filters.chromosomes.includes(result.chromosome.toString())) {
        return false;
      }
      
      // Position range filtering
      if (filters.positionRange) {
        const range = filters.positionRange;
        if (result.chromosome.toString() === range.chromosome) {
          if (result.position < range.start || result.position > range.end) {
            return false;
          }
        }
      }
      
      // P-value filtering
      if (filters.pValueRange) {
        if (result.pValue < filters.pValueRange.min || result.pValue > filters.pValueRange.max) {
          return false;
        }
      }
      
      // Effect size filtering
      if (filters.effectSizeRange) {
        const absEffect = Math.abs(result.effectSize);
        if (absEffect < filters.effectSizeRange.min || absEffect > filters.effectSizeRange.max) {
          return false;
        }
      }
      
      // MAF filtering
      if (filters.mafRange) {
        if (result.minorAlleleFrequency < filters.mafRange.min || 
            result.minorAlleleFrequency > filters.mafRange.max) {
          return false;
        }
      }
      
      // Significance level filtering
      if (filters.significanceLevel) {
        switch (filters.significanceLevel) {
          case 'Genome_wide':
            if (!result.isGenomeWideSignificant) return false;
            break;
          case 'Suggestive':
            if (!result.isSuggestivelySignificant) return false;
            break;
          case 'All':
            break;
        }
      }
      
      return true;
    });
  }

  // Mock Data Generation Methods
  private generateMockGWASResults(config: GWASAnalysisConfig): GWASResult[] {
    const results: GWASResult[] = [];
    const chromosomes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', 'X', 'Y'];
    
    for (const traitId of config.traitIds) {
      const traitName = this.getTraitName(traitId);
      
      // Generate 5000-10000 SNPs per trait
      const snpCount = Math.floor(Math.random() * 5000) + 5000;
      
      for (let i = 0; i < snpCount; i++) {
        const chromosome = chromosomes[Math.floor(Math.random() * chromosomes.length)];
        const position = Math.floor(Math.random() * 200000000) + 1000000;
        const pValue = Math.random() * 0.1;
        const effectSize = (Math.random() - 0.5) * 2;
        
        const result: GWASResult = {
          snpId: `SNP_${chromosome}_${position}`,
          rsId: Math.random() > 0.3 ? `rs${Math.floor(Math.random() * 1000000)}` : undefined,
          chromosome,
          position,
          traitId,
          traitName,
          pValue,
          negLog10PValue: -Math.log10(pValue),
          effectSize,
          standardError: Math.abs(effectSize) * 0.1 + 0.05,
          minorAllele: ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)],
          majorAllele: ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)],
          minorAlleleFrequency: Math.random() * 0.5,
          sampleSize: Math.floor(Math.random() * 1000) + 500,
          r2: Math.random() * 0.3 + 0.1,
          callRate: Math.random() * 0.1 + 0.9,
          hardyWeinbergPValue: Math.random() * 0.5 + 0.1,
          isSignificant: pValue < 0.05,
          isGenomeWideSignificant: pValue < 5e-8,
          isSuggestivelySignificant: pValue < 1e-5,
          geneSymbol: Math.random() > 0.6 ? `GENE${Math.floor(Math.random() * 1000)}` : undefined,
          genomicRegion: ['Intergenic', 'Intronic', 'Exonic', 'UTR_5', 'UTR_3', 'Promoter', 'Splice_site'][Math.floor(Math.random() * 7)] as any,
          functionalPrediction: Math.random() > 0.7 ? ['Benign', 'Likely_benign', 'Uncertain', 'Likely_pathogenic', 'Pathogenic'][Math.floor(Math.random() * 5)] as any : undefined,
          confidenceInterval: {
            lower: effectSize - 0.1,
            upper: effectSize + 0.1
          }
        };
        
        results.push(result);
      }
    }
    
    return results.sort((a, b) => a.pValue - b.pValue);
  }

  private generateMockGWASStudies(filters?: any): GWASStudy[] {
    const studies: GWASStudy[] = [
      {
        studyId: 'GWAS_001',
        studyName: 'Bovine Milk Production GWAS',
        description: 'Genome-wide association study of milk production traits in Holstein cattle',
        species: 'Bos taurus',
        traitCategory: 'Production',
        sampleSize: 5000,
        snpCount: 770000,
        traitCount: 5,
        publicationDate: '2023-01-15',
        analysisMethod: 'Mixed Linear Model',
        breeds: ['Holstein', 'Jersey'],
        populations: ['North American', 'European'],
        cohorts: [],
        significantAssociations: 245,
        suggestiveAssociations: 1250,
        heritability: {
          'milk_yield': 0.35,
          'fat_content': 0.42,
          'protein_content': 0.38
        },
        genomicInflation: 1.05,
        meanChiSquared: 1.02
      },
      {
        studyId: 'GWAS_002',
        studyName: 'Fertility Traits in Dairy Cattle',
        description: 'Association analysis of fertility and reproductive traits',
        species: 'Bos taurus',
        traitCategory: 'Fertility',
        sampleSize: 3500,
        snpCount: 650000,
        traitCount: 8,
        publicationDate: '2023-03-22',
        analysisMethod: 'Logistic Regression',
        breeds: ['Holstein', 'Brown Swiss'],
        populations: ['North American'],
        cohorts: [],
        significantAssociations: 156,
        suggestiveAssociations: 892,
        heritability: {
          'days_to_first_service': 0.18,
          'calving_interval': 0.12,
          'conception_rate': 0.08
        },
        genomicInflation: 1.08,
        meanChiSquared: 1.01
      },
      {
        studyId: 'GWAS_003',
        studyName: 'Disease Resistance in Sheep',
        description: 'Genetic architecture of disease resistance traits in sheep populations',
        species: 'Ovis aries',
        traitCategory: 'Disease_Resistance',
        sampleSize: 2800,
        snpCount: 600000,
        traitCount: 6,
        publicationDate: '2023-05-10',
        analysisMethod: 'Mixed Model',
        breeds: ['Merino', 'Dorset'],
        populations: ['Australian', 'New Zealand'],
        cohorts: [],
        significantAssociations: 89,
        suggestiveAssociations: 467,
        heritability: {
          'mastitis_resistance': 0.25,
          'parasite_resistance': 0.31
        },
        genomicInflation: 1.03,
        meanChiSquared: 0.99
      }
    ];
    
    return studies.filter(study => {
      if (filters?.species && study.species !== filters.species) return false;
      if (filters?.category && study.traitCategory !== filters.category) return false;
      return true;
    });
  }

  private generateMockTraitAssociations(traitIds: string[]): TraitAssociation[] {
    return traitIds.map(traitId => ({
      traitId,
      traitName: this.getTraitName(traitId),
      traitCategory: this.getTraitCategory(traitId),
      description: `${this.getTraitName(traitId)} - genetic association analysis`,
      unit: this.getTraitUnit(traitId),
      topSNPs: [], // Would be populated from actual GWAS results
      totalSignificantSNPs: Math.floor(Math.random() * 100) + 50,
      totalSuggestiveSNPs: Math.floor(Math.random() * 500) + 200,
      heritability: Math.random() * 0.6 + 0.1,
      heritabilityStandardError: 0.05,
      geneticVariance: Math.random() * 100 + 10,
      phenotypicVariance: Math.random() * 200 + 50,
      candidateGenes: this.generateMockCandidateGenes(),
      enrichedPathways: this.generateMockPathways()
    }));
  }

  private generateMockManhattanData(traitIds: string[], filters?: GWASFilters): ManhattanPlotData[] {
    const data: ManhattanPlotData[] = [];
    const chromosomes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', 'X'];
    
    for (const traitId of traitIds) {
      for (const chromosome of chromosomes) {
        const snpCount = Math.floor(Math.random() * 1000) + 500;
        
        for (let i = 0; i < snpCount; i++) {
          const position = Math.floor(Math.random() * 200000000) + 1000000;
          const pValue = Math.random() * 0.1;
          const negLog10PValue = -Math.log10(pValue);
          
          const point: ManhattanPlotData = {
            snpId: `SNP_${chromosome}_${position}`,
            chromosome,
            position,
            negLog10PValue,
            traitId,
            isSignificant: pValue < 0.05,
            isGenomeWideSignificant: pValue < 5e-8,
            color: this.getChromosomeColor(chromosome),
            highlighted: negLog10PValue > 6
          };
          
          data.push(point);
        }
      }
    }
    
    return data.sort((a, b) => parseInt(String(a.chromosome)) - parseInt(String(b.chromosome)) || a.position - b.position);
  }

  private generateMockQQData(traitIds: string[]): QQPlotData[] {
    const data: QQPlotData[] = [];
    
    for (const traitId of traitIds) {
      const dataPoints = Math.floor(Math.random() * 5000) + 2000;
      
      for (let i = 0; i < dataPoints; i++) {
        const expectedPValue = (i + 1) / (dataPoints + 1);
        const observedPValue = Math.random() * 0.1;
        
        data.push({
          observedPValue,
          expectedPValue,
          negLog10Observed: -Math.log10(observedPValue),
          negLog10Expected: -Math.log10(expectedPValue),
          snpId: `SNP_${i}`,
          traitId
        });
      }
    }
    
    return data.sort((a, b) => a.expectedPValue - b.expectedPValue);
  }

  private generateMockSNPAnnotations(snpIds: string[]): SNPAnnotation[] {
    return snpIds.map(snpId => ({
      snpId,
      rsId: Math.random() > 0.3 ? `rs${Math.floor(Math.random() * 1000000)}` : undefined,
      chromosome: Math.floor(Math.random() * 22 + 1).toString(),
      position: Math.floor(Math.random() * 200000000) + 1000000,
      referenceAllele: ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)],
      alternativeAllele: ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)],
      alleleFrequencies: [
        {
          population: 'Holstein',
          refAlleleFreq: Math.random(),
          altAlleleFreq: Math.random()
        },
        {
          population: 'Jersey',
          refAlleleFreq: Math.random(),
          altAlleleFreq: Math.random()
        }
      ],
      geneContext: Math.random() > 0.4 ? [{
        geneId: `GENE${Math.floor(Math.random() * 1000)}`,
        geneSymbol: `GENE${Math.floor(Math.random() * 1000)}`,
        distance: Math.floor(Math.random() * 100000),
        relation: ['Intergenic', 'Intronic', 'Exonic', 'UTR', 'Promoter', 'Splice_site'][Math.floor(Math.random() * 6)] as any
      }] : [],
      consequences: [],
      conservationScores: {
        phyloP: Math.random() * 2 - 1,
        phastCons: Math.random(),
        gerp: Math.random() * 6 - 3
      },
      regulatoryFeatures: []
    }));
  }

  private generateMockGWASMetrics(studyId: string): GWASMetrics {
    return {
      totalSNPs: 770000,
      testedSNPs: 650000,
      significantSNPs: 245,
      suggestiveSNPs: 1250,
      genomicInflation: 1.05,
      meanChiSquared: 1.02,
      traitMetrics: [
        {
          traitId: 'milk_yield',
          testedSNPs: 650000,
          significantSNPs: 89,
          topPValue: 2.3e-9,
          topEffectSize: 0.85,
          heritability: 0.35
        },
        {
          traitId: 'fat_content',
          testedSNPs: 650000,
          significantSNPs: 67,
          topPValue: 1.8e-8,
          topEffectSize: 0.72,
          heritability: 0.42
        },
        {
          traitId: 'protein_content',
          testedSNPs: 650000,
          significantSNPs: 89,
          topPValue: 4.2e-9,
          topEffectSize: 0.91,
          heritability: 0.38
        }
      ],
      callRateDistribution: [
        { range: '0.90-0.95', count: 15000, percentage: 2.3 },
        { range: '0.95-0.98', count: 95000, percentage: 14.6 },
        { range: '0.98-1.00', count: 540000, percentage: 83.1 }
      ],
      mafDistribution: [
        { range: '0.01-0.05', count: 195000, percentage: 30.0 },
        { range: '0.05-0.10', count: 130000, percentage: 20.0 },
        { range: '0.10-0.20', count: 162500, percentage: 25.0 },
        { range: '0.20-0.50', count: 162500, percentage: 25.0 }
      ]
    };
  }

  private generateMockCandidateGenes(): any[] {
    const genes = ['DGAT1', 'ABCG2', 'GHR', 'LALBA', 'CSN3', 'FASN', 'SCD1', 'AGPAT6'];
    return genes.slice(0, Math.floor(Math.random() * 5) + 2).map(gene => ({
      geneId: `GENE_${gene}`,
      geneSymbol: gene,
      chromosome: Math.floor(Math.random() * 22 + 1).toString(),
      startPosition: Math.floor(Math.random() * 200000000),
      endPosition: Math.floor(Math.random() * 200000000),
      function: `${gene} gene function description`,
      evidence: ['Strong', 'Moderate', 'Weak'][Math.floor(Math.random() * 3)],
      publications: [`PMID:${Math.floor(Math.random() * 90000000) + 10000000}`]
    }));
  }

  private generateMockPathways(): any[] {
    const pathways = [
      'Fatty acid metabolism',
      'Insulin signaling',
      'Mammary gland development',
      'Lactation regulation',
      'Protein synthesis',
      'Calcium homeostasis'
    ];
    
    return pathways.slice(0, Math.floor(Math.random() * 4) + 2).map(pathway => ({
      pathwayId: `PATHWAY_${pathway.replace(/\s+/g, '_')}`,
      pathwayName: pathway,
      pValue: Math.random() * 0.05,
      geneCount: Math.floor(Math.random() * 50) + 10,
      genes: ['GENE1', 'GENE2', 'GENE3', 'GENE4', 'GENE5'].slice(0, Math.floor(Math.random() * 5) + 2)
    }));
  }

  // Export Format Methods
  private async exportToCSV(results: GWASResult[], options: GWASExportOptions): Promise<Blob> {
    const headers = this.getCSVHeaders(options);
    const rows = results.map(result => this.resultToCSVRow(result, options));
    
    const csvContent = [headers, ...rows].join('\n');
    return new Blob([csvContent], { type: 'text/csv' });
  }

  private async exportToTSV(results: GWASResult[], options: GWASExportOptions): Promise<Blob> {
    const headers = this.getCSVHeaders(options, '\t');
    const rows = results.map(result => this.resultToCSVRow(result, options, '\t'));
    
    const tsvContent = [headers, ...rows].join('\n');
    return new Blob([tsvContent], { type: 'text/tab-separated-values' });
  }

  private async exportToExcel(results: GWASResult[], options: GWASExportOptions): Promise<Blob> {
    // Mock Excel export - in real implementation, would use a library like xlsx
    const csvContent = await this.exportToCSV(results, options);
    return new Blob([csvContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  private async exportToVCF(results: GWASResult[], options: GWASExportOptions): Promise<Blob> {
    // Mock VCF export
    const vcfContent = '##fileformat=VCFv4.2\n#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\n';
    return new Blob([vcfContent], { type: 'text/plain' });
  }

  private async exportToPLINK(results: GWASResult[], options: GWASExportOptions): Promise<Blob> {
    // Mock PLINK export
    const plinkContent = 'CHR\tSNP\tBP\tA1\tA2\tFRQ\tBETA\tSE\tP\n';
    return new Blob([plinkContent], { type: 'text/plain' });
  }

  // Helper Methods
  private getCSVHeaders(options: GWASExportOptions, delimiter: string = ','): string {
    const headers = ['SNP_ID', 'CHROMOSOME', 'POSITION', 'TRAIT', 'P_VALUE', 'EFFECT_SIZE', 'MAF'];
    
    if (options.includeAnnotations) {
      headers.push('GENE_SYMBOL', 'GENOMIC_REGION');
    }
    
    if (options.includeQualityMetrics) {
      headers.push('CALL_RATE', 'HWE_P_VALUE');
    }
    
    return headers.join(delimiter);
  }

  private resultToCSVRow(result: GWASResult, options: GWASExportOptions, delimiter: string = ','): string {
    const row = [
      result.snpId,
      result.chromosome,
      result.position,
      result.traitName,
      result.pValue.toExponential(3),
      result.effectSize.toFixed(4),
      result.minorAlleleFrequency.toFixed(4)
    ];
    
    if (options.includeAnnotations) {
      row.push(result.geneSymbol || 'NA', result.genomicRegion);
    }
    
    if (options.includeQualityMetrics) {
      row.push(result.callRate.toFixed(4), result.hardyWeinbergPValue.toExponential(3));
    }
    
    return row.join(delimiter);
  }

  private getTraitName(traitId: string): string {
    const traitNames: { [key: string]: string } = {
      'milk_yield': 'Milk Yield',
      'fat_content': 'Fat Content',
      'protein_content': 'Protein Content',
      'days_to_first_service': 'Days to First Service',
      'calving_interval': 'Calving Interval',
      'conception_rate': 'Conception Rate',
      'mastitis_resistance': 'Mastitis Resistance',
      'parasite_resistance': 'Parasite Resistance'
    };
    
    return traitNames[traitId] || traitId;
  }

  private getTraitCategory(traitId: string): string {
    const categories: { [key: string]: string } = {
      'milk_yield': 'Production',
      'fat_content': 'Production',
      'protein_content': 'Production',
      'days_to_first_service': 'Fertility',
      'calving_interval': 'Fertility',
      'conception_rate': 'Fertility',
      'mastitis_resistance': 'Health',
      'parasite_resistance': 'Health'
    };
    
    return categories[traitId] || 'Other';
  }

  private getTraitUnit(traitId: string): string {
    const units: { [key: string]: string } = {
      'milk_yield': 'kg/day',
      'fat_content': '%',
      'protein_content': '%',
      'days_to_first_service': 'days',
      'calving_interval': 'days',
      'conception_rate': '%',
      'mastitis_resistance': 'score',
      'parasite_resistance': 'score'
    };
    
    return units[traitId] || 'units';
  }

  private getChromosomeColor(chromosome: string): string {
    const colors = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf'];
    const index = parseInt(chromosome) || 0;
    return colors[index % colors.length];
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const gwasService = new GWASService(); 
