// Gene Explorer Service
// Step 3.12: Gene/Mutation Explorer

import {
  GenomicVariant,
  AnimalGenotype,
  VariantAnnotation,
  TraitAssociation,
  GeneRegion,
  BreedingAlert,
  MutationFilter,
  MutationSearchResult,
  AnimalTrackingResult,
  VariantStatistics,
  VariantExportOptions,
  HeatmapData,
  MutationType,
  FunctionalImpact,
  FrequencyClass,
  RiskLevel,
  AnnotationTag,
  ZygosityType,
  GeneExplorerPermissionRole,
  GENE_EXPLORER_PERMISSIONS
} from '../shared/types/geneMutation';

import {
  MOCK_GENOMIC_VARIANTS,
  MOCK_ANIMAL_GENOTYPES,
  MOCK_VARIANT_ANNOTATIONS,
  MOCK_TRAIT_ASSOCIATIONS,
  MOCK_GENE_REGIONS,
  MOCK_BREEDING_ALERTS,
  CHROMOSOME_INFO,
  generateExternalUrl,
  getVariantFrequencyByBreed
} from '../shared/data/mutationAnnotations';

class GeneExplorerService {
  private static instance: GeneExplorerService;
  
  // Mock data stores
  private variants: GenomicVariant[] = [...MOCK_GENOMIC_VARIANTS];
  private genotypes: AnimalGenotype[] = [...MOCK_ANIMAL_GENOTYPES];
  private annotations: VariantAnnotation[] = [...MOCK_VARIANT_ANNOTATIONS];
  private traitAssociations: TraitAssociation[] = [...MOCK_TRAIT_ASSOCIATIONS];
  private geneRegions: GeneRegion[] = [...MOCK_GENE_REGIONS];
  private breedingAlerts: BreedingAlert[] = [...MOCK_BREEDING_ALERTS];

  public static getInstance(): GeneExplorerService {
    if (!GeneExplorerService.instance) {
      GeneExplorerService.instance = new GeneExplorerService();
    }
    return GeneExplorerService.instance;
  }

  /**
   * Search and filter genomic variants
   */
  async searchVariants(filter: MutationFilter = {}): Promise<MutationSearchResult> {
    const startTime = Date.now();
    
    let filteredVariants = [...this.variants];

    // Apply search query
    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase();
      filteredVariants = filteredVariants.filter(variant =>
        variant.variantId.toLowerCase().includes(query) ||
        variant.geneSymbol?.toLowerCase().includes(query) ||
        variant.geneName?.toLowerCase().includes(query) ||
        variant.chromosome.includes(query) ||
        variant.position.toString().includes(query)
      );
    }

    // Apply specific filters
    if (filter.variantId) {
      filteredVariants = filteredVariants.filter(v => 
        v.variantId.toLowerCase().includes(filter.variantId!.toLowerCase())
      );
    }

    if (filter.geneSymbol) {
      filteredVariants = filteredVariants.filter(v => 
        v.geneSymbol?.toLowerCase().includes(filter.geneSymbol!.toLowerCase())
      );
    }

    if (filter.chromosome) {
      filteredVariants = filteredVariants.filter(v => v.chromosome === filter.chromosome);
    }

    if (filter.positionRange) {
      filteredVariants = filteredVariants.filter(v => 
        v.position >= filter.positionRange!.start && v.position <= filter.positionRange!.end
      );
    }

    if (filter.mutationTypes?.length) {
      filteredVariants = filteredVariants.filter(v => 
        filter.mutationTypes!.includes(v.mutationType)
      );
    }

    if (filter.functionalImpacts?.length) {
      filteredVariants = filteredVariants.filter(v => 
        filter.functionalImpacts!.includes(v.functionalImpact)
      );
    }

    if (filter.frequencyClass?.length) {
      filteredVariants = filteredVariants.filter(v => 
        filter.frequencyClass!.includes(v.frequencyClass)
      );
    }

    if (filter.alleleFrequencyRange) {
      filteredVariants = filteredVariants.filter(v => 
        v.alleleFrequency >= filter.alleleFrequencyRange!.min && 
        v.alleleFrequency <= filter.alleleFrequencyRange!.max
      );
    }

    if (filter.affectedAnimalRange) {
      filteredVariants = filteredVariants.filter(v => 
        v.affectedAnimalCount >= filter.affectedAnimalRange!.min && 
        v.affectedAnimalCount <= filter.affectedAnimalRange!.max
      );
    }

    if (filter.qualityScoreMin) {
      filteredVariants = filteredVariants.filter(v => v.qualityScore >= filter.qualityScoreMin!);
    }

    if (filter.hasTraitAssociation !== undefined) {
      const variantsWithTraits = new Set(this.traitAssociations.map(ta => ta.variantId));
      filteredVariants = filteredVariants.filter(v => 
        filter.hasTraitAssociation ? variantsWithTraits.has(v.variantId) : !variantsWithTraits.has(v.variantId)
      );
    }

    if (filter.isAnnotated !== undefined) {
      const annotatedVariants = new Set(this.annotations.map(a => a.variantId));
      filteredVariants = filteredVariants.filter(v => 
        filter.isAnnotated ? annotatedVariants.has(v.variantId) : !annotatedVariants.has(v.variantId)
      );
    }

    if (filter.riskLevels?.length) {
      const variantRisks = new Map(this.annotations.map(a => [a.variantId, a.riskLevel]));
      filteredVariants = filteredVariants.filter(v => {
        const risk = variantRisks.get(v.variantId);
        return risk ? filter.riskLevels!.includes(risk) : false;
      });
    }

    if (filter.annotationTags?.length) {
      const variantTags = new Map(this.annotations.map(a => [a.variantId, a.internalTags]));
      filteredVariants = filteredVariants.filter(v => {
        const tags = variantTags.get(v.variantId) || [];
        return filter.annotationTags!.some(tag => tags.includes(tag));
      });
    }

    if (filter.dateRange) {
      filteredVariants = filteredVariants.filter(v => 
        v.created >= filter.dateRange!.start && v.created <= filter.dateRange!.end
      );
    }

    // Generate facets for filtering UI
    const facets = this.generateFacets(this.variants, filteredVariants);

    const searchTime = Date.now() - startTime;

    return {
      variants: filteredVariants,
      totalCount: this.variants.length,
      filteredCount: filteredVariants.length,
      facets,
      searchTime
    };
  }

  /**
   * Generate facet counts for filtering
   */
  private generateFacets(allVariants: GenomicVariant[], filteredVariants: GenomicVariant[]) {
    const mutationTypes: { [key in MutationType]: number } = {
      SNP: 0, INDEL: 0, CNV: 0, SV: 0, INSERTION: 0, DELETION: 0
    };
    
    const functionalImpacts: { [key in FunctionalImpact]: number } = {
      SYNONYMOUS: 0, MISSENSE: 0, NONSENSE: 0, FRAMESHIFT: 0, SPLICE_SITE: 0,
      REGULATORY: 0, INTERGENIC: 0, INTRONIC: 0, UTR_3: 0, UTR_5: 0, PROMOTER: 0
    };
    
    const frequencyClasses: { [key in FrequencyClass]: number } = {
      RARE: 0, LOW_FREQUENCY: 0, COMMON: 0, VERY_COMMON: 0
    };
    
    const chromosomes: { [chromosome: string]: number } = {};
    
    const riskLevels: { [key in RiskLevel]: number } = {
      LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0
    };

    // Count chromosomes from all variants
    allVariants.forEach(variant => {
      chromosomes[variant.chromosome] = (chromosomes[variant.chromosome] || 0) + 1;
    });

    // Count other facets from filtered variants
    filteredVariants.forEach(variant => {
      mutationTypes[variant.mutationType]++;
      functionalImpacts[variant.functionalImpact]++;
      frequencyClasses[variant.frequencyClass]++;
    });

    // Count risk levels from annotations
    this.annotations.forEach(annotation => {
      if (filteredVariants.some(v => v.variantId === annotation.variantId)) {
        riskLevels[annotation.riskLevel]++;
      }
    });

    return {
      mutationTypes,
      functionalImpacts,
      frequencyClasses,
      chromosomes,
      riskLevels
    };
  }

  /**
   * Get detailed information about a specific variant
   */
  async getVariantDetails(variantId: string): Promise<{
    variant: GenomicVariant | null;
    annotation: VariantAnnotation | null;
    traitAssociations: TraitAssociation[];
    geneRegion: GeneRegion | null;
  }> {
    const variant = this.variants.find(v => v.variantId === variantId) || null;
    const annotation = this.annotations.find(a => a.variantId === variantId) || null;
    const traitAssociations = this.traitAssociations.filter(ta => ta.variantId === variantId);
    
    let geneRegion: GeneRegion | null = null;
    if (variant?.geneSymbol) {
      geneRegion = this.geneRegions.find(gr => gr.geneSymbol === variant.geneSymbol) || null;
    }

    return {
      variant,
      annotation,
      traitAssociations,
      geneRegion
    };
  }

  /**
   * Track animals with specific variant
   */
  async trackAnimalsWithVariant(variantId: string): Promise<AnimalTrackingResult> {
    const variant = this.variants.find(v => v.variantId === variantId);
    if (!variant) {
      throw new Error(`Variant ${variantId} not found`);
    }

    // Get all genotypes for this variant
    const genotypes = this.genotypes.filter(g => g.variantId === variantId);

    // Generate additional mock genotypes to represent the animal count
    const additionalGenotypes = this.generateMockGenotypesForVariant(variant, genotypes.length);
    const allGenotypes = [...genotypes, ...additionalGenotypes];

    // Calculate summary statistics
    const summary = {
      totalAnimals: variant.affectedAnimalCount,
      homozygousRef: Math.floor(variant.affectedAnimalCount * 0.25),
      heterozygous: Math.floor(variant.affectedAnimalCount * 0.50),
      homozygousAlt: Math.floor(variant.affectedAnimalCount * 0.25),
      unknown: 0,
      byBreed: {} as { [breed: string]: number },
      bySpecies: {} as { [species: string]: number }
    };

    // Count by breed and species
    allGenotypes.forEach(genotype => {
      summary.byBreed[genotype.breed] = (summary.byBreed[genotype.breed] || 0) + 1;
      summary.bySpecies[genotype.species] = (summary.bySpecies[genotype.species] || 0) + 1;
    });

    return {
      variantId,
      variant,
      genotypes: allGenotypes.slice(0, 50), // Limit display to first 50
      summary
    };
  }

  /**
   * Generate mock genotypes for display purposes
   */
  private generateMockGenotypesForVariant(variant: GenomicVariant, existingCount: number): AnimalGenotype[] {
    const breeds = ['Holstein', 'Jersey', 'Angus', 'Simmental', 'Brown Swiss'];
    const zygosityTypes: ZygosityType[] = ['HOMOZYGOUS_REF', 'HETEROZYGOUS', 'HOMOZYGOUS_ALT'];
    const mockGenotypes: AnimalGenotype[] = [];

    const targetCount = Math.min(45, variant.affectedAnimalCount - existingCount);

    for (let i = 0; i < targetCount; i++) {
      const breed = breeds[i % breeds.length];
      const animalNumber = 240000 + i + existingCount;
      const zygosity = zygosityTypes[i % 3];
      
      mockGenotypes.push({
        id: `mock-geno-${variant.variantId}-${i}`,
        animalId: `RT-H-${animalNumber}`,
        animalName: `MOCK-${animalNumber}`,
        internalNumber: `H-2024-${String(animalNumber).slice(-3)}`,
        species: 'BOVINE',
        breed,
        sex: i % 2 === 0 ? 'Female' : 'Male',
        variantId: variant.variantId,
        zygosity,
        genotypeCall: this.generateGenotypeCall(variant, zygosity),
        qualityScore: 85 + Math.random() * 15,
        readDepth: Math.floor(20 + Math.random() * 20),
        genotypeConfidence: 90 + Math.random() * 10,
        sampleDate: new Date(2024, 0, 1 + Math.floor(Math.random() * 60)),
        analysisDate: new Date(2024, 0, 10 + Math.floor(Math.random() * 60))
      });
    }

    return mockGenotypes;
  }

  /**
   * Generate genotype call based on variant and zygosity
   */
  private generateGenotypeCall(variant: GenomicVariant, zygosity: ZygosityType): string {
    const ref = variant.referenceAllele;
    const alt = variant.alternateAllele;

    switch (zygosity) {
      case 'HOMOZYGOUS_REF':
        return `${ref}/${ref}`;
      case 'HETEROZYGOUS':
        return `${ref}/${alt}`;
      case 'HOMOZYGOUS_ALT':
        return `${alt}/${alt}`;
      default:
        return './.'
    }
  }

  /**
   * Create or update variant annotation
   */
  async saveVariantAnnotation(annotation: Partial<VariantAnnotation>): Promise<VariantAnnotation> {
    if (annotation.id) {
      // Update existing annotation
      const index = this.annotations.findIndex(a => a.id === annotation.id);
      if (index !== -1) {
        this.annotations[index] = { ...this.annotations[index], ...annotation } as VariantAnnotation;
        return this.annotations[index];
      }
    }

    // Create new annotation
    const newAnnotation: VariantAnnotation = {
      id: `anno-${Date.now()}`,
      variantId: annotation.variantId!,
      traitAssociation: annotation.traitAssociation,
      phenotypeDescription: annotation.phenotypeDescription,
      riskLevel: annotation.riskLevel || 'LOW',
      comments: annotation.comments || '',
      referenceStudy: annotation.referenceStudy,
      pubmedId: annotation.pubmedId,
      externalDbLinks: annotation.externalDbLinks || [],
      internalTags: annotation.internalTags || [],
      annotatedBy: annotation.annotatedBy || 'system',
      annotatedDate: new Date(),
      reviewedBy: annotation.reviewedBy,
      reviewedDate: annotation.reviewedDate,
      isPublished: annotation.isPublished || false,
      confidence: annotation.confidence || 50,
      metadata: annotation.metadata || {}
    };

    this.annotations.push(newAnnotation);
    return newAnnotation;
  }

  /**
   * Delete variant annotation
   */
  async deleteVariantAnnotation(annotationId: string): Promise<boolean> {
    const index = this.annotations.findIndex(a => a.id === annotationId);
    if (index !== -1) {
      this.annotations.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Get variant statistics
   */
  async getVariantStatistics(): Promise<VariantStatistics> {
    const annotatedVariants = new Set(this.annotations.map(a => a.variantId));
    const variantsWithTraits = new Set(this.traitAssociations.map(ta => ta.variantId));
    const variantsWithRisk = new Set(
      this.annotations.filter(a => a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL').map(a => a.variantId)
    );

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentlyAdded = this.variants.filter(v => v.created >= thirtyDaysAgo).length;
    const pendingReview = this.annotations.filter(a => !a.reviewedBy).length;

    // Count by type
    const variantsByType: { [key in MutationType]: number } = {
      SNP: 0, INDEL: 0, CNV: 0, SV: 0, INSERTION: 0, DELETION: 0
    };
    
    const variantsByImpact: { [key in FunctionalImpact]: number } = {
      SYNONYMOUS: 0, MISSENSE: 0, NONSENSE: 0, FRAMESHIFT: 0, SPLICE_SITE: 0,
      REGULATORY: 0, INTERGENIC: 0, INTRONIC: 0, UTR_3: 0, UTR_5: 0, PROMOTER: 0
    };
    
    const variantsByFrequency: { [key in FrequencyClass]: number } = {
      RARE: 0, LOW_FREQUENCY: 0, COMMON: 0, VERY_COMMON: 0
    };

    const chromosomeDistribution: { [chromosome: string]: number } = {};
    const geneDistribution: { [gene: string]: number } = {};

    this.variants.forEach(variant => {
      variantsByType[variant.mutationType]++;
      variantsByImpact[variant.functionalImpact]++;
      variantsByFrequency[variant.frequencyClass]++;
      
      chromosomeDistribution[variant.chromosome] = (chromosomeDistribution[variant.chromosome] || 0) + 1;
      
      if (variant.geneSymbol) {
        geneDistribution[variant.geneSymbol] = (geneDistribution[variant.geneSymbol] || 0) + 1;
      }
    });

    const totalQualityScore = this.variants.reduce((sum, v) => sum + v.qualityScore, 0);
    const averageQualityScore = totalQualityScore / this.variants.length;

    return {
      totalVariants: this.variants.length,
      variantsByType,
      variantsByImpact,
      variantsByFrequency,
      annotatedVariants: annotatedVariants.size,
      variantsWithTraitAssociations: variantsWithTraits.size,
      variantsWithRiskAnnotations: variantsWithRisk.size,
      averageQualityScore,
      chromosomeDistribution,
      geneDistribution,
      recentlyAdded,
      pendingReview
    };
  }

  /**
   * Generate heatmap data for trait associations
   */
  async generateTraitAssociationHeatmap(): Promise<HeatmapData> {
    const traits = [...new Set(this.traitAssociations.map(ta => ta.traitName))];
    const variants = [...new Set(this.traitAssociations.map(ta => ta.variantId))];

    const associations: HeatmapData['associations'] = {};

    traits.forEach((trait, traitIndex) => {
      variants.forEach((variant, variantIndex) => {
        const association = this.traitAssociations.find(ta => 
          ta.traitName === trait && ta.variantId === variant
        );

        if (association) {
          if (!associations[traitIndex]) {
            associations[traitIndex] = {};
          }

          let significanceLevel: 'HIGH' | 'MODERATE' | 'LOW' | 'NOT_SIGNIFICANT';
          if (association.pValue < 1e-8) significanceLevel = 'HIGH';
          else if (association.pValue < 1e-5) significanceLevel = 'MODERATE';
          else if (association.pValue < 0.05) significanceLevel = 'LOW';
          else significanceLevel = 'NOT_SIGNIFICANT';

          associations[traitIndex][variantIndex] = {
            correlation: Math.abs(association.effectSize) / 100, // Normalize for visualization
            pValue: association.pValue,
            effectSize: association.effectSize,
            significanceLevel
          };
        }
      });
    });

    return {
      traits,
      variants,
      associations
    };
  }

  /**
   * Generate breeding alerts based on variant data
   */
  async generateBreedingAlerts(sireId: string, damId: string): Promise<BreedingAlert[]> {
    const alerts: BreedingAlert[] = [];

    // Mock logic for generating breeding alerts
    const sireGenotypes = this.genotypes.filter(g => g.animalId === sireId);
    const damGenotypes = this.genotypes.filter(g => g.animalId === damId);

    // Check for recessive risks
    sireGenotypes.forEach(sireGeno => {
      const damGeno = damGenotypes.find(d => d.variantId === sireGeno.variantId);
      if (damGeno && sireGeno.zygosity === 'HETEROZYGOUS' && damGeno.zygosity === 'HETEROZYGOUS') {
        const annotation = this.annotations.find(a => a.variantId === sireGeno.variantId);
        if (annotation && (annotation.riskLevel === 'HIGH' || annotation.riskLevel === 'CRITICAL')) {
          alerts.push({
            id: `alert-${Date.now()}-${Math.random()}`,
            type: 'RECESSIVE_RISK',
            severity: annotation.riskLevel,
            sireId,
            damId,
            riskVariants: [sireGeno.variantId],
            description: `Both parents are carriers for ${annotation.traitAssociation}. 25% chance of affected offspring.`,
            recommendation: 'Consider alternative mating to avoid homozygous recessive offspring.',
            probabilityOfIssue: 0.25,
            expectedOutcome: annotation.phenotypeDescription || 'Affected offspring',
            alternativeMates: [],
            generatedDate: new Date(),
            reviewed: false
          });
        }
      }
    });

    return [...alerts, ...this.breedingAlerts];
  }

  /**
   * Export variant data
   */
  async exportVariantData(
    variants: GenomicVariant[], 
    options: VariantExportOptions
  ): Promise<{ data: string; filename: string; mimeType: string }> {
    let data = '';
    let filename = '';
    let mimeType = '';

    switch (options.format) {
      case 'CSV':
        data = this.exportToCSV(variants, options);
        filename = `variants_export_${new Date().toISOString().split('T')[0]}.csv`;
        mimeType = 'text/csv';
        break;
      
      case 'JSON':
        data = this.exportToJSON(variants, options);
        filename = `variants_export_${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
        break;
      
      case 'VCF':
        data = this.exportToVCF(variants, options);
        filename = `variants_export_${new Date().toISOString().split('T')[0]}.vcf`;
        mimeType = 'text/plain';
        break;
      
      default:
        throw new Error(`Export format ${options.format} not supported`);
    }

    return { data, filename, mimeType };
  }

  /**
   * Export to CSV format
   */
  private exportToCSV(variants: GenomicVariant[], options: VariantExportOptions): string {
    const headers = [
      'Variant ID', 'Chromosome', 'Position', 'Ref Allele', 'Alt Allele',
      'Mutation Type', 'Functional Impact', 'Gene Symbol', 'Gene Name',
      'Allele Frequency', 'Affected Animals', 'Quality Score'
    ];

    if (options.includeAnnotations) {
      headers.push('Risk Level', 'Trait Association', 'Comments');
    }

    const rows = variants.map(variant => {
      const row = [
        variant.variantId,
        variant.chromosome,
        variant.position.toString(),
        variant.referenceAllele,
        variant.alternateAllele,
        variant.mutationType,
        variant.functionalImpact,
        variant.geneSymbol || '',
        variant.geneName || '',
        variant.alleleFrequency.toString(),
        variant.affectedAnimalCount.toString(),
        variant.qualityScore.toString()
      ];

      if (options.includeAnnotations) {
        const annotation = this.annotations.find(a => a.variantId === variant.variantId);
        row.push(
          annotation?.riskLevel || '',
          annotation?.traitAssociation || '',
          annotation?.comments || ''
        );
      }

      return row;
    });

    return [headers, ...rows].map(row => 
      row.map(field => `"${field.replace(/"/g, '""')}"`).join(',')
    ).join('\n');
  }

  /**
   * Export to JSON format
   */
  private exportToJSON(variants: GenomicVariant[], options: VariantExportOptions): string {
    const exportData = {
      exportDate: new Date().toISOString(),
      options,
      totalVariants: variants.length,
      variants: variants.map(variant => {
        const exportVariant: any = { ...variant };

        if (options.includeAnnotations) {
          exportVariant.annotation = this.annotations.find(a => a.variantId === variant.variantId);
        }

        if (options.includeTraitAssociations) {
          exportVariant.traitAssociations = this.traitAssociations.filter(ta => ta.variantId === variant.variantId);
        }

        if (options.includeGenotypes) {
          exportVariant.genotypes = this.genotypes.filter(g => g.variantId === variant.variantId);
        }

        return exportVariant;
      })
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Export to VCF format
   */
  private exportToVCF(variants: GenomicVariant[], options: VariantExportOptions): string {
    const header = [
      '##fileformat=VCFv4.2',
      `##fileDate=${new Date().toISOString().split('T')[0]}`,
      '##source=Reprotech Gene/Mutation Explorer',
      '##INFO=<ID=AF,Number=A,Type=Float,Description="Allele Frequency">',
      '##INFO=<ID=AC,Number=A,Type=Integer,Description="Allele Count">',
      '##INFO=<ID=AN,Number=1,Type=Integer,Description="Total Number of Alleles">',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO'
    ].join('\n');

    const records = variants.map(variant => {
      const info = [
        `AF=${variant.alleleFrequency}`,
        `AC=${variant.affectedAnimalCount}`,
        `AN=${variant.totalAnimalsGenotyped * 2}`
      ].join(';');

      return [
        variant.chromosome,
        variant.position.toString(),
        variant.variantId,
        variant.referenceAllele,
        variant.alternateAllele,
        variant.qualityScore.toString(),
        'PASS',
        info
      ].join('\t');
    });

    return header + '\n' + records.join('\n');
  }

  /**
   * Check user permissions
   */
  checkPermission(userRole: string, action: string): boolean {
    const permissions = GENE_EXPLORER_PERMISSIONS[userRole as GeneExplorerPermissionRole];
    if (!permissions) return false;

    switch (action) {
      case 'view':
        return permissions.canView;
      case 'annotate':
        return permissions.canAnnotate;
      case 'export':
        return permissions.canExport;
      case 'admin':
        return permissions.canAdmin;
      case 'linkExternal':
        return permissions.canLinkExternal;
      case 'createAlerts':
        return permissions.canCreateAlerts;
      default:
        return false;
    }
  }

  /**
   * Get all gene regions
   */
  async getGeneRegions(): Promise<GeneRegion[]> {
    return [...this.geneRegions];
  }

  /**
   * Get chromosome information for species
   */
  getChromosomeInfo(species: string) {
    return CHROMOSOME_INFO[species as keyof typeof CHROMOSOME_INFO] || CHROMOSOME_INFO.BOVINE;
  }

  /**
   * Generate external database links for variant
   */
  generateExternalLinks(variant: GenomicVariant): { database: string; url: string; description: string }[] {
    const links = [];

    if (variant.geneSymbol) {
      links.push({
        database: 'Ensembl',
        url: generateExternalUrl('ENSEMBL', variant.geneSymbol, 'GENE'),
        description: `${variant.geneSymbol} gene information`
      });
    }

    links.push({
      database: 'NCBI',
      url: generateExternalUrl('NCBI', variant.variantId, 'VARIANT'),
      description: `${variant.variantId} variant information`
    });

    return links;
  }
}

export default GeneExplorerService; 