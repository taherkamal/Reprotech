// Genomic Lineage Service
// Step 3.13: Genomic Lineage & Evolution Tracker

import {
  LineageAnimal,
  SelectedTrait,
  TraitPanel,
  PedigreeNode,
  PedigreeConnection,
  PedigreeTooltipData,
  DivergenceTimeline,
  DivergenceDataPoint,
  MutationPropagation,
  PropagationStep,
  GenerationSummary,
  BreedingRiskAssessment,
  RiskIndicator,
  BreedingRecommendation,
  UrgentAction,
  LineageFilter,
  LineageSearchResult,
  LineageExportOptions,
  LineageConfiguration,
  BottleneckEvent,
  LineageEvent,
  BreedingEvent,
  MutationStatus,
  LineageNodeType,
  RiskLevel,
  DivergenceMetric,
  PropagationPattern,
  PREDEFINED_TRAIT_PANELS,
  MUTATION_STATUS_COLORS,
  RISK_LEVEL_COLORS,
  LINEAGE_NODE_COLORS,
  DEFAULT_LINEAGE_CONFIG
} from '../shared/types/genomicLineage';

import { MOCK_GENOMIC_VARIANTS } from '../shared/data/mutationAnnotations';

class GenomicLineageService {
  private static instance: GenomicLineageService;
  
  // Mock data stores
  private lineageAnimals: LineageAnimal[] = [];
  private traitPanels: TraitPanel[] = [...PREDEFINED_TRAIT_PANELS];
  private selectedTraits: SelectedTrait[] = [];
  private pedigreeData: PedigreeNode[] = [];
  private configuration: LineageConfiguration = { ...DEFAULT_LINEAGE_CONFIG };

  public static getInstance(): GenomicLineageService {
    if (!GenomicLineageService.instance) {
      GenomicLineageService.instance = new GenomicLineageService();
      GenomicLineageService.instance.initializeMockData();
    }
    return GenomicLineageService.instance;
  }

  /**
   * Initialize mock data for demonstration
   */
  private initializeMockData(): void {
    this.generateMockLineageAnimals();
    this.populateTraitPanels();
  }

  /**
   * Generate mock lineage animals with realistic family relationships
   */
  private generateMockLineageAnimals(): void {
    const breeds = ['Holstein', 'Jersey', 'Angus', 'Simmental', 'Brown Swiss'];
    const founders = this.generateFounders(breeds);
    const generation1 = this.generateOffspring(founders, 1);
    const generation2 = this.generateOffspring(generation1, 2);
    const generation3 = this.generateOffspring(generation2, 3);
    
    this.lineageAnimals = [...founders, ...generation1, ...generation2, ...generation3];
  }

  /**
   * Generate founder animals
   */
  private generateFounders(breeds: string[]): LineageAnimal[] {
    const founders: LineageAnimal[] = [];
    
    for (let i = 0; i < 8; i++) {
      const breed = breeds[i % breeds.length];
      const sex = i % 2 === 0 ? 'MALE' : 'FEMALE';
      const id = `founder-${i + 1}`;
      
      founders.push({
        id,
        animalId: `RT-F-${String(i + 1).padStart(3, '0')}`,
        name: `FOUNDER-${i + 1}`,
        internalNumber: `F-2020-${String(i + 1).padStart(3, '0')}`,
        species: 'BOVINE',
        breed,
        sex,
        birthDate: new Date(2020, i % 12, (i + 1) * 3),
        generation: 0,
        inbreedingCoefficient: 0,
        isActive: true,
        isDead: false,
        
        genotypes: this.generateRandomGenotypes(),
        traitScores: this.generateTraitScores(),
        parentIds: [],
        offspringIds: [],
        
        breedingEvents: [],
        reproductiveStatus: 'ACTIVE',
        totalOffspring: 0,
        successfulBreedings: 0,
        
        geneticValue: 85 + Math.random() * 15,
        diversityScore: 90 + Math.random() * 10,
        riskFactors: [],
        notes: `Foundation animal from ${breed} line`
      });
    }
    
    return founders;
  }

  /**
   * Generate offspring for a generation
   */
  private generateOffspring(parents: LineageAnimal[], generation: number): LineageAnimal[] {
    const offspring: LineageAnimal[] = [];
    const males = parents.filter(p => p.sex === 'MALE');
    const females = parents.filter(p => p.sex === 'FEMALE');
    
    for (let i = 0; i < Math.min(males.length * 2, 12); i++) {
      const sire = males[i % males.length];
      const dam = females[i % females.length];
      
      if (sire.id === dam.id) continue; // Avoid self-breeding
      
      const sex = i % 2 === 0 ? 'MALE' : 'FEMALE';
      const id = `gen${generation}-${i + 1}`;
      const year = 2020 + generation;
      
      const child: LineageAnimal = {
        id,
        animalId: `RT-G${generation}-${String(i + 1).padStart(3, '0')}`,
        name: `GEN${generation}-${i + 1}`,
        internalNumber: `G${generation}-${year}-${String(i + 1).padStart(3, '0')}`,
        species: 'BOVINE',
        breed: Math.random() > 0.5 ? sire.breed : dam.breed,
        sex,
        birthDate: new Date(year, i % 12, (i + 1) * 2),
        generation,
        inbreedingCoefficient: this.calculateInbreedingCoefficient(sire, dam),
        isActive: generation >= 2,
        isDead: false,
        
        genotypes: this.inheritGenotypes(sire, dam),
        traitScores: this.inheritTraitScores(sire, dam),
        parentIds: [sire.id, dam.id],
        offspringIds: [],
        
        breedingEvents: [],
        reproductiveStatus: generation >= 2 ? 'ACTIVE' : 'RETIRED',
        totalOffspring: 0,
        successfulBreedings: 0,
        
        geneticValue: (sire.geneticValue + dam.geneticValue) / 2 + (Math.random() - 0.5) * 10,
        diversityScore: Math.max(50, (sire.diversityScore + dam.diversityScore) / 2 - generation * 2),
        riskFactors: this.assessRiskFactors(sire, dam),
        notes: `Generation ${generation} offspring of ${sire.name} x ${dam.name}`
      };
      
      // Update parent offspring lists
      sire.offspringIds.push(child.id);
      dam.offspringIds.push(child.id);
      sire.totalOffspring++;
      dam.totalOffspring++;
      
      offspring.push(child);
    }
    
    return offspring;
  }

  /**
   * Generate random genotypes for founders
   */
  private generateRandomGenotypes(): { [variantId: string]: MutationStatus } {
    const genotypes: { [variantId: string]: MutationStatus } = {};
    const statuses: MutationStatus[] = ['CLEAR', 'CARRIER', 'AFFECTED', 'UNKNOWN'];
    
    MOCK_GENOMIC_VARIANTS.forEach(variant => {
      // Weight probabilities based on allele frequency
      const freq = variant.alleleFrequency;
      const random = Math.random();
      
      if (random < freq * freq) {
        genotypes[variant.variantId] = 'AFFECTED';
      } else if (random < 2 * freq * (1 - freq)) {
        genotypes[variant.variantId] = 'CARRIER';
      } else {
        genotypes[variant.variantId] = 'CLEAR';
      }
    });
    
    return genotypes;
  }

  /**
   * Inherit genotypes from parents using Mendelian genetics
   */
  private inheritGenotypes(sire: LineageAnimal, dam: LineageAnimal): { [variantId: string]: MutationStatus } {
    const genotypes: { [variantId: string]: MutationStatus } = {};
    
    MOCK_GENOMIC_VARIANTS.forEach(variant => {
      const sireStatus = sire.genotypes[variant.variantId] || 'UNKNOWN';
      const damStatus = dam.genotypes[variant.variantId] || 'UNKNOWN';
      
      genotypes[variant.variantId] = this.mendelianInheritance(sireStatus, damStatus);
    });
    
    return genotypes;
  }

  /**
   * Simple Mendelian inheritance simulation
   */
  private mendelianInheritance(parent1: MutationStatus, parent2: MutationStatus): MutationStatus {
    if (parent1 === 'UNKNOWN' || parent2 === 'UNKNOWN') return 'UNKNOWN';
    
    // Simplified model: CLEAR = 0 alleles, CARRIER = 1 allele, AFFECTED = 2 alleles
    const p1Alleles = parent1 === 'CLEAR' ? 0 : parent1 === 'CARRIER' ? 1 : 2;
    const p2Alleles = parent2 === 'CLEAR' ? 0 : parent2 === 'CARRIER' ? 1 : 2;
    
    // Random inheritance from each parent
    const inheritedAlleles = (Math.random() < 0.5 ? Math.floor(p1Alleles / 2) : Math.ceil(p1Alleles / 2)) +
                           (Math.random() < 0.5 ? Math.floor(p2Alleles / 2) : Math.ceil(p2Alleles / 2));
    
    if (inheritedAlleles === 0) return 'CLEAR';
    if (inheritedAlleles === 1) return 'CARRIER';
    return 'AFFECTED';
  }

  /**
   * Generate trait scores
   */
  private generateTraitScores(): { [traitId: string]: number } {
    return {
      'milk_production': 70 + Math.random() * 30,
      'fertility': 60 + Math.random() * 40,
      'health': 75 + Math.random() * 25,
      'conformation': 65 + Math.random() * 35
    };
  }

  /**
   * Inherit trait scores from parents
   */
  private inheritTraitScores(sire: LineageAnimal, dam: LineageAnimal): { [traitId: string]: number } {
    const scores: { [traitId: string]: number } = {};
    const traitKeys = Object.keys(sire.traitScores);
    
    traitKeys.forEach(trait => {
      const sireScore = sire.traitScores[trait] || 50;
      const damScore = dam.traitScores[trait] || 50;
      const heritability = 0.4; // Moderate heritability
      
      scores[trait] = (sireScore + damScore) / 2 + 
                     (Math.random() - 0.5) * 20 * (1 - heritability);
    });
    
    return scores;
  }

  /**
   * Calculate inbreeding coefficient
   */
  private calculateInbreedingCoefficient(sire: LineageAnimal, dam: LineageAnimal): number {
    // Simplified calculation - in reality would require full pedigree analysis
    const baseInbreeding = (sire.inbreedingCoefficient + dam.inbreedingCoefficient) / 2;
    
    // Check for common ancestors (simplified)
    const sharedAncestors = this.findSharedAncestors(sire, dam);
    const relationshipContribution = sharedAncestors.length * 0.125; // 1/8 for each shared grandparent
    
    return Math.min(0.5, baseInbreeding + relationshipContribution);
  }

  /**
   * Find shared ancestors between two animals
   */
  private findSharedAncestors(animal1: LineageAnimal, animal2: LineageAnimal): string[] {
    const ancestors1 = this.getAncestors(animal1, 3); // 3 generations back
    const ancestors2 = this.getAncestors(animal2, 3);
    
    return ancestors1.filter(id => ancestors2.includes(id));
  }

  /**
   * Get ancestors up to specified generations
   */
  private getAncestors(animal: LineageAnimal, generations: number): string[] {
    if (generations <= 0 || !animal.parentIds.length) return [];
    
    const ancestors = [...animal.parentIds];
    
    animal.parentIds.forEach(parentId => {
      const parent = this.lineageAnimals.find(a => a.id === parentId);
      if (parent) {
        ancestors.push(...this.getAncestors(parent, generations - 1));
      }
    });
    
    return [...new Set(ancestors)]; // Remove duplicates
  }

  /**
   * Assess risk factors based on parents
   */
  private assessRiskFactors(sire: LineageAnimal, dam: LineageAnimal): string[] {
    const risks: string[] = [];
    
    // High inbreeding risk
    if (this.calculateInbreedingCoefficient(sire, dam) > 0.1) {
      risks.push('High Inbreeding Risk');
    }
    
    // Recessive carrier risks
    MOCK_GENOMIC_VARIANTS.forEach(variant => {
      const sireStatus = sire.genotypes[variant.variantId];
      const damStatus = dam.genotypes[variant.variantId];
      
      if ((sireStatus === 'CARRIER' || sireStatus === 'AFFECTED') &&
          (damStatus === 'CARRIER' || damStatus === 'AFFECTED')) {
        risks.push(`Recessive Risk: ${variant.geneSymbol}`);
      }
    });
    
    return risks;
  }

  /**
   * Populate trait panels with variants
   */
  private populateTraitPanels(): void {
    const fertilityVariants = MOCK_GENOMIC_VARIANTS.filter(v => 
      v.geneSymbol && ['GHR', 'LEP'].includes(v.geneSymbol)
    );
    
    const productionVariants = MOCK_GENOMIC_VARIANTS.filter(v => 
      v.geneSymbol && ['DGAT1', 'ABCG2', 'FASN'].includes(v.geneSymbol)
    );
    
    const healthVariants = MOCK_GENOMIC_VARIANTS.filter(v => 
      v.geneSymbol && ['MSTN'].includes(v.geneSymbol)
    );
    
    // Update trait panels
    this.traitPanels = this.traitPanels.map(panel => {
      let variants: any[] = [];
      
      switch (panel.category) {
        case 'FERTILITY':
          variants = fertilityVariants;
          break;
        case 'PRODUCTION':
          variants = productionVariants;
          break;
        case 'HEALTH':
          variants = healthVariants;
          break;
      }
      
      return {
        ...panel,
        traits: variants.map(v => ({
          id: v.id,
          variantId: v.variantId,
          geneSymbol: v.geneSymbol || 'Unknown',
          traitName: this.getTraitName(v.geneSymbol),
          mutationType: v.mutationType === 'DELETION' ? 'INDEL' : 'SNP',
          functionalImpact: this.getFunctionalImpact(v.functionalImpact),
          phenotypeCategory: panel.category as any,
          dominancePattern: this.getDominancePattern(v.geneSymbol),
          prevalenceInPopulation: v.alleleFrequency,
          selected: false
        }))
      };
    });
  }

  /**
   * Get trait name for gene symbol
   */
  private getTraitName(geneSymbol?: string): string {
    const traitMap: { [gene: string]: string } = {
      'DGAT1': 'Milk Fat Percentage',
      'ABCG2': 'Beta-Casein Variant',
      'MSTN': 'Double Muscling',
      'POLLED': 'Horn Development',
      'GHR': 'Growth Rate',
      'FASN': 'Fat Synthesis',
      'LEP': 'Body Condition',
      'MC1R': 'Coat Color'
    };
    
    return traitMap[geneSymbol || ''] || 'Unknown Trait';
  }

  /**
   * Map functional impact to simplified scale
   */
  private getFunctionalImpact(impact: string): 'HIGH' | 'MODERATE' | 'LOW' {
    const highImpact = ['NONSENSE', 'FRAMESHIFT', 'SPLICE_SITE'];
    const moderateImpact = ['MISSENSE', 'REGULATORY'];
    
    if (highImpact.includes(impact)) return 'HIGH';
    if (moderateImpact.includes(impact)) return 'MODERATE';
    return 'LOW';
  }

  /**
   * Get dominance pattern for gene
   */
  private getDominancePattern(geneSymbol?: string): 'DOMINANT' | 'RECESSIVE' | 'CODOMINANT' | 'X_LINKED' {
    const patterns: { [gene: string]: any } = {
      'DGAT1': 'CODOMINANT',
      'ABCG2': 'RECESSIVE',
      'MSTN': 'RECESSIVE',
      'POLLED': 'DOMINANT',
      'GHR': 'CODOMINANT',
      'FASN': 'CODOMINANT',
      'LEP': 'CODOMINANT',
      'MC1R': 'RECESSIVE'
    };
    
    return patterns[geneSymbol || ''] || 'RECESSIVE';
  }

  /**
   * Search for available traits
   */
  async searchTraits(query: string, category?: string): Promise<SelectedTrait[]> {
    const allTraits = this.traitPanels.flatMap(panel => panel.traits);
    
    let filteredTraits = allTraits.filter(trait =>
      trait.traitName.toLowerCase().includes(query.toLowerCase()) ||
      trait.geneSymbol.toLowerCase().includes(query.toLowerCase()) ||
      trait.variantId.toLowerCase().includes(query.toLowerCase())
    );
    
    if (category) {
      filteredTraits = filteredTraits.filter(trait => trait.phenotypeCategory === category);
    }
    
    return filteredTraits;
  }

  /**
   * Get trait panels
   */
  async getTraitPanels(): Promise<TraitPanel[]> {
    return [...this.traitPanels];
  }

  /**
   * Select traits for lineage analysis
   */
  async selectTraits(traitIds: string[]): Promise<void> {
    const allTraits = this.traitPanels.flatMap(panel => panel.traits);
    
    this.selectedTraits = allTraits
      .filter(trait => traitIds.includes(trait.id))
      .map(trait => ({ ...trait, selected: true }));
  }

  /**
   * Get selected traits
   */
  getSelectedTraits(): SelectedTrait[] {
    return [...this.selectedTraits];
  }

  /**
   * Build pedigree tree for selected animals and traits
   */
  async buildPedigreeTree(animalIds: string[], maxGenerations: number = 5): Promise<{
    nodes: PedigreeNode[];
    connections: PedigreeConnection[];
  }> {
    const relevantAnimals = this.findRelevantAnimals(animalIds, maxGenerations);
    const nodes = this.createPedigreeNodes(relevantAnimals);
    const connections = this.createPedigreeConnections(nodes);
    
    // Layout nodes
    this.layoutPedigreeNodes(nodes);
    
    return { nodes, connections };
  }

  /**
   * Find relevant animals for pedigree
   */
  private findRelevantAnimals(startingIds: string[], maxGenerations: number): LineageAnimal[] {
    const relevantAnimals = new Set<LineageAnimal>();
    const queue = [...startingIds];
    const visited = new Set<string>();
    
    while (queue.length > 0) {
      const animalId = queue.shift()!;
      if (visited.has(animalId)) continue;
      
      visited.add(animalId);
      const animal = this.lineageAnimals.find(a => a.id === animalId);
      
      if (!animal || animal.generation > maxGenerations) continue;
      
      relevantAnimals.add(animal);
      
      // Add parents
      animal.parentIds.forEach(parentId => {
        if (!visited.has(parentId)) {
          queue.push(parentId);
        }
      });
      
      // Add offspring
      animal.offspringIds.forEach(offspringId => {
        if (!visited.has(offspringId)) {
          queue.push(offspringId);
        }
      });
    }
    
    return Array.from(relevantAnimals);
  }

  /**
   * Create pedigree nodes
   */
  private createPedigreeNodes(animals: LineageAnimal[]): PedigreeNode[] {
    return animals.map(animal => {
      const nodeType = this.determineNodeType(animal);
      const mutationStatuses = this.getMutationStatuses(animal);
      const riskIndicators = this.generateRiskIndicators(animal);
      
      return {
        id: animal.id,
        animal,
        x: 0,
        y: 0,
        level: animal.generation,
        nodeType,
        
        size: this.calculateNodeSize(animal),
        color: this.getNodeColor(animal, mutationStatuses),
        borderColor: this.getBorderColor(riskIndicators),
        opacity: animal.isActive ? 1.0 : 0.7,
        
        parents: animal.parentIds,
        children: animal.offspringIds,
        connections: [],
        
        mutationStatuses,
        riskIndicators,
        
        displayInfo: {
          primaryLabel: animal.name,
          secondaryLabel: animal.internalNumber,
          tooltipData: this.createTooltipData(animal, mutationStatuses, riskIndicators)
        }
      };
    });
  }

  /**
   * Determine node type based on animal characteristics
   */
  private determineNodeType(animal: LineageAnimal): LineageNodeType {
    if (animal.generation === 0) return 'FOUNDER';
    if (!animal.isActive && animal.offspringIds.length === 0) return 'TERMINATING';
    if (animal.sex === 'MALE' && animal.totalOffspring > 0) return 'BREEDING_MALE';
    if (animal.sex === 'FEMALE' && animal.totalOffspring > 0) return 'BREEDING_FEMALE';
    return 'OFFSPRING';
  }

  /**
   * Get mutation statuses for selected traits
   */
  private getMutationStatuses(animal: LineageAnimal): { [variantId: string]: MutationStatus } {
    const statuses: { [variantId: string]: MutationStatus } = {};
    
    this.selectedTraits.forEach(trait => {
      statuses[trait.variantId] = animal.genotypes[trait.variantId] || 'UNKNOWN';
    });
    
    return statuses;
  }

  /**
   * Generate risk indicators for animal
   */
  private generateRiskIndicators(animal: LineageAnimal): RiskIndicator[] {
    const indicators: RiskIndicator[] = [];
    
    // Inbreeding risk
    if (animal.inbreedingCoefficient > 0.1) {
      indicators.push({
        type: 'INBREEDING',
        severity: animal.inbreedingCoefficient > 0.2 ? 'CRITICAL' : 'HIGH',
        variantIds: [],
        affectedAnimals: [animal.id],
        description: `High inbreeding coefficient: ${(animal.inbreedingCoefficient * 100).toFixed(1)}%`,
        recommendation: 'Consider outcrossing to reduce inbreeding',
        timeframe: 'IMMEDIATE',
        actionRequired: animal.inbreedingCoefficient > 0.2
      });
    }
    
    // Recessive carrier risks
    this.selectedTraits.forEach(trait => {
      const status = animal.genotypes[trait.variantId];
      if (status === 'AFFECTED' && trait.dominancePattern === 'RECESSIVE') {
        indicators.push({
          type: 'RECESSIVE_CARRIER',
          severity: trait.functionalImpact === 'HIGH' ? 'HIGH' : 'MODERATE',
          variantIds: [trait.variantId],
          affectedAnimals: [animal.id],
          description: `Homozygous for recessive variant in ${trait.geneSymbol}`,
          recommendation: 'Monitor breeding decisions carefully',
          timeframe: 'SHORT_TERM',
          actionRequired: trait.functionalImpact === 'HIGH'
        });
      }
    });
    
    return indicators;
  }

  /**
   * Calculate node size based on breeding importance
   */
  private calculateNodeSize(animal: LineageAnimal): number {
    const baseSize = 40;
    const offspringBonus = Math.min(20, animal.totalOffspring * 2);
    const generationPenalty = animal.generation * 2;
    
    return Math.max(20, baseSize + offspringBonus - generationPenalty);
  }

  /**
   * Get node color based on mutation status
   */
  private getNodeColor(animal: LineageAnimal, mutationStatuses: { [variantId: string]: MutationStatus }): string {
    // If multiple traits selected, use most severe status
    const statuses = Object.values(mutationStatuses);
    
    if (statuses.includes('AFFECTED')) return MUTATION_STATUS_COLORS.AFFECTED;
    if (statuses.includes('CARRIER')) return MUTATION_STATUS_COLORS.CARRIER;
    if (statuses.includes('CLEAR')) return MUTATION_STATUS_COLORS.CLEAR;
    
    return MUTATION_STATUS_COLORS.UNKNOWN;
  }

  /**
   * Get border color based on risk level
   */
  private getBorderColor(riskIndicators: RiskIndicator[]): string {
    if (riskIndicators.length === 0) return '#D1D5DB'; // gray
    
    const maxSeverity = Math.max(...riskIndicators.map(r => {
      switch (r.severity) {
        case 'LOW': return 1;
        case 'MODERATE': return 2;
        case 'HIGH': return 3;
        case 'CRITICAL': return 4;
        default: return 0;
      }
    }));
    
    switch (maxSeverity) {
      case 4: return RISK_LEVEL_COLORS.CRITICAL;
      case 3: return RISK_LEVEL_COLORS.HIGH;
      case 2: return RISK_LEVEL_COLORS.MODERATE;
      case 1: return RISK_LEVEL_COLORS.LOW;
      default: return '#D1D5DB';
    }
  }

  /**
   * Create tooltip data for node
   */
  private createTooltipData(
    animal: LineageAnimal, 
    mutationStatuses: { [variantId: string]: MutationStatus },
    riskIndicators: RiskIndicator[]
  ): PedigreeTooltipData {
    return {
      animalInfo: {
        name: animal.name,
        internalNumber: animal.internalNumber,
        breed: animal.breed,
        generation: animal.generation,
        birthDate: animal.birthDate.toLocaleDateString(),
        status: animal.isActive ? 'Active' : animal.isDead ? 'Deceased' : 'Retired'
      },
      geneticInfo: {
        inbreedingCoefficient: animal.inbreedingCoefficient,
        geneticValue: animal.geneticValue,
        diversityScore: animal.diversityScore,
        totalOffspring: animal.totalOffspring
      },
      traitStatuses: this.selectedTraits.map(trait => ({
        variantId: trait.variantId,
        traitName: trait.traitName,
        status: mutationStatuses[trait.variantId] || 'UNKNOWN',
        riskLevel: this.assessTraitRisk(trait, mutationStatuses[trait.variantId])
      })),
      riskFactors: riskIndicators.map(r => r.description),
      breedingRecommendations: this.generateBreedingRecommendations(animal, riskIndicators)
    };
  }

  /**
   * Assess risk level for a trait
   */
  private assessTraitRisk(trait: SelectedTrait, status: MutationStatus): RiskLevel {
    if (status === 'AFFECTED' && trait.functionalImpact === 'HIGH') return 'CRITICAL';
    if (status === 'AFFECTED' && trait.functionalImpact === 'MODERATE') return 'HIGH';
    if (status === 'CARRIER' && trait.dominancePattern === 'RECESSIVE') return 'MODERATE';
    return 'LOW';
  }

  /**
   * Generate breeding recommendations
   */
  private generateBreedingRecommendations(animal: LineageAnimal, riskIndicators: RiskIndicator[]): string[] {
    const recommendations: string[] = [];
    
    if (animal.inbreedingCoefficient > 0.15) {
      recommendations.push('Outcross to unrelated lines');
    }
    
    if (riskIndicators.some(r => r.severity === 'CRITICAL')) {
      recommendations.push('Avoid breeding - seek genetic counseling');
    }
    
    if (animal.diversityScore < 60) {
      recommendations.push('Prioritize genetic diversity in mate selection');
    }
    
    return recommendations;
  }

  /**
   * Create pedigree connections
   */
  private createPedigreeConnections(nodes: PedigreeNode[]): PedigreeConnection[] {
    const connections: PedigreeConnection[] = [];
    
    nodes.forEach(node => {
      // Parent-child connections
      node.parents.forEach(parentId => {
        const parentNode = nodes.find(n => n.id === parentId);
        if (parentNode) {
          connections.push({
            id: `${parentId}-${node.id}`,
            fromNodeId: parentId,
            toNodeId: node.id,
            connectionType: 'PARENT_CHILD',
            strength: 0.5, // 50% genetic contribution
            riskLevel: this.assessConnectionRisk(parentNode, node),
            warningMessages: this.getConnectionWarnings(parentNode, node)
          });
        }
      });
    });
    
    return connections;
  }

  /**
   * Assess risk level for connection
   */
  private assessConnectionRisk(parent: PedigreeNode, child: PedigreeNode): RiskLevel {
    const inbreeding = child.animal.inbreedingCoefficient;
    
    if (inbreeding > 0.2) return 'CRITICAL';
    if (inbreeding > 0.1) return 'HIGH';
    if (inbreeding > 0.05) return 'MODERATE';
    return 'LOW';
  }

  /**
   * Get connection warnings
   */
  private getConnectionWarnings(parent: PedigreeNode, child: PedigreeNode): string[] {
    const warnings: string[] = [];
    
    if (child.animal.inbreedingCoefficient > 0.1) {
      warnings.push('High inbreeding coefficient');
    }
    
    // Check for harmful recessive combinations
    this.selectedTraits.forEach(trait => {
      const parentStatus = parent.mutationStatuses[trait.variantId];
      const childStatus = child.mutationStatuses[trait.variantId];
      
      if (parentStatus === 'CARRIER' && childStatus === 'AFFECTED') {
        warnings.push(`Risk of ${trait.traitName} expression`);
      }
    });
    
    return warnings;
  }

  /**
   * Layout pedigree nodes
   */
  private layoutPedigreeNodes(nodes: PedigreeNode[]): void {
    // Simple generational layout
    const generations = new Map<number, PedigreeNode[]>();
    
    nodes.forEach(node => {
      const gen = node.level;
      if (!generations.has(gen)) {
        generations.set(gen, []);
      }
      generations.get(gen)!.push(node);
    });
    
    const canvasWidth = 1200;
    const canvasHeight = 800;
    const generationHeight = canvasHeight / (generations.size + 1);
    
    generations.forEach((genNodes, generation) => {
      const nodeWidth = canvasWidth / (genNodes.length + 1);
      
      genNodes.forEach((node, index) => {
        node.x = (index + 1) * nodeWidth;
        node.y = (generation + 1) * generationHeight;
      });
    });
  }

  /**
   * Analyze mutation propagation for selected traits
   */
  async analyzeMutationPropagation(variantId: string): Promise<MutationPropagation> {
    const trait = this.selectedTraits.find(t => t.variantId === variantId);
    if (!trait) throw new Error('Trait not selected');
    
    const originAnimal = this.findOriginAnimal(variantId);
    const propagationPath = this.tracePropagationPath(variantId, originAnimal);
    const generationSummary = this.generateGenerationSummary(variantId);
    
    return {
      variantId,
      traitName: trait.traitName,
      originAnimal,
      discoveryGeneration: originAnimal.generation,
      
      propagationPath,
      generationSummary,
      
      currentStatus: this.getCurrentMutationStatus(variantId),
      propagationPattern: this.determinePropagationPattern(generationSummary),
      projectedFuture: this.projectFuturePropagation(variantId, generationSummary),
      riskAssessment: this.assessMutationRisk(variantId, trait)
    };
  }

  /**
   * Find origin animal for mutation
   */
  private findOriginAnimal(variantId: string): LineageAnimal {
    // Find earliest generation with this mutation
    const carriersAndAffected = this.lineageAnimals.filter(animal => 
      animal.genotypes[variantId] === 'CARRIER' || animal.genotypes[variantId] === 'AFFECTED'
    );
    
    return carriersAndAffected.reduce((earliest, current) => 
      current.generation < earliest.generation ? current : earliest
    );
  }

  /**
   * Trace propagation path through generations
   */
  private tracePropagationPath(variantId: string, originAnimal: LineageAnimal): PropagationStep[] {
    const steps: PropagationStep[] = [];
    const maxGeneration = Math.max(...this.lineageAnimals.map(a => a.generation));
    
    for (let gen = originAnimal.generation; gen <= maxGeneration; gen++) {
      const generationAnimals = this.lineageAnimals.filter(a => a.generation === gen);
      const carriers = generationAnimals.filter(a => 
        a.genotypes[variantId] === 'CARRIER' || a.genotypes[variantId] === 'AFFECTED'
      );
      
      if (carriers.length > 0) {
        steps.push({
          generation: gen,
          fromAnimalId: gen === originAnimal.generation ? originAnimal.id : '',
          toAnimalIds: carriers.map(c => c.id),
          transmissionType: 'VERTICAL',
          transmissionRate: carriers.length / generationAnimals.length,
          carrierCount: carriers.filter(c => c.genotypes[variantId] === 'CARRIER').length,
          affectedCount: carriers.filter(c => c.genotypes[variantId] === 'AFFECTED').length,
          newCarriers: gen === originAnimal.generation ? carriers.length : 
                      carriers.length - (steps[steps.length - 1]?.carrierCount || 0),
          lostCarriers: 0 // Simplified - mutations don't typically disappear
        });
      }
    }
    
    return steps;
  }

  /**
   * Generate generation summary for mutation
   */
  private generateGenerationSummary(variantId: string): GenerationSummary[] {
    const summaries: GenerationSummary[] = [];
    const maxGeneration = Math.max(...this.lineageAnimals.map(a => a.generation));
    
    for (let gen = 0; gen <= maxGeneration; gen++) {
      const generationAnimals = this.lineageAnimals.filter(a => a.generation === gen);
      const carriers = generationAnimals.filter(a => a.genotypes[variantId] === 'CARRIER');
      const affected = generationAnimals.filter(a => a.genotypes[variantId] === 'AFFECTED');
      const clear = generationAnimals.filter(a => a.genotypes[variantId] === 'CLEAR');
      
      summaries.push({
        generation: gen,
        year: 2020 + gen,
        totalAnimals: generationAnimals.length,
        carrierCount: carriers.length,
        affectedCount: affected.length,
        clearCount: clear.length,
        carrierFrequency: carriers.length / generationAnimals.length,
        affectedFrequency: affected.length / generationAnimals.length,
        inbreedingCoefficient: generationAnimals.reduce((sum, a) => sum + a.inbreedingCoefficient, 0) / generationAnimals.length,
        effectivePopulationSize: Math.min(generationAnimals.length, Math.floor(generationAnimals.length * 0.8)),
        breedingDecisions: {
          planned: Math.floor(generationAnimals.length * 0.3),
          risky: Math.floor((carriers.length + affected.length) * 0.1),
          preventive: Math.floor(generationAnimals.length * 0.05)
        }
      });
    }
    
    return summaries;
  }

  /**
   * Get current mutation status
   */
  private getCurrentMutationStatus(variantId: string) {
    const allAnimals = this.lineageAnimals;
    const carriers = allAnimals.filter(a => a.genotypes[variantId] === 'CARRIER');
    const affected = allAnimals.filter(a => a.genotypes[variantId] === 'AFFECTED');
    const currentGeneration = Math.max(...allAnimals.map(a => a.generation));
    const currentAnimals = allAnimals.filter(a => a.generation === currentGeneration);
    
    return {
      totalCarriers: carriers.length,
      totalAffected: affected.length,
      currentFrequency: (carriers.length + affected.length * 2) / (allAnimals.length * 2),
      riskLevel: this.assessCurrentRisk(carriers.length, affected.length, allAnimals.length),
      penetrance: affected.length / (carriers.length + affected.length + 1),
      expressivity: 'COMPLETE' as const
    };
  }

  /**
   * Assess current risk level
   */
  private assessCurrentRisk(carriers: number, affected: number, total: number): RiskLevel {
    const frequency = (carriers + affected * 2) / (total * 2);
    
    if (frequency > 0.3) return 'CRITICAL';
    if (frequency > 0.15) return 'HIGH';
    if (frequency > 0.05) return 'MODERATE';
    return 'LOW';
  }

  /**
   * Determine propagation pattern
   */
  private determinePropagationPattern(summaries: GenerationSummary[]): PropagationPattern {
    const frequencies = summaries.map(s => s.carrierFrequency + s.affectedFrequency);
    
    if (frequencies.length < 2) return 'STABLE';
    
    const trend = frequencies[frequencies.length - 1] - frequencies[0];
    
    if (trend > 0.1) return 'INCREASING';
    if (trend < -0.1) return 'DECREASING';
    
    const variance = frequencies.reduce((sum, f, i) => {
      if (i === 0) return 0;
      return sum + Math.abs(f - frequencies[i - 1]);
    }, 0) / (frequencies.length - 1);
    
    return variance > 0.05 ? 'SPORADIC' : 'STABLE';
  }

  /**
   * Project future propagation
   */
  private projectFuturePropagation(variantId: string, summaries: GenerationSummary[]) {
    // Simplified projection - in reality would use population genetics models
    const currentGen = summaries[summaries.length - 1];
    const projections = [];
    
    for (let i = 1; i <= 5; i++) {
      const projectedGen = currentGen.generation + i;
      const projectedYear = currentGen.year + i;
      
      projections.push({
        generation: projectedGen,
        projectedYear,
        scenario: 'CURRENT_TREND' as const,
        
        projectedCounts: {
          carriers: Math.floor(currentGen.carrierCount * 1.1),
          affected: Math.floor(currentGen.affectedCount * 1.05),
          clear: Math.floor(currentGen.clearCount * 0.95),
          total: Math.floor(currentGen.totalAnimals * 1.02)
        },
        
        projectedFrequencies: {
          carrier: currentGen.carrierFrequency * 1.1,
          affected: currentGen.affectedFrequency * 1.05,
          allele: (currentGen.carrierFrequency + currentGen.affectedFrequency * 2) * 1.05
        },
        
        riskMetrics: {
          inbreedingCoefficient: currentGen.inbreedingCoefficient + 0.01 * i,
          diversityScore: Math.max(0.5, 0.9 - 0.02 * i),
          extinctionRisk: Math.min(0.1, 0.01 * i)
        },
        
        confidence: Math.max(0.3, 0.9 - 0.1 * i),
        assumptions: [
          'Current breeding practices continue',
          'No major selection pressure changes',
          'Population size remains stable'
        ]
      });
    }
    
    return projections;
  }

  /**
   * Assess mutation risk
   */
  private assessMutationRisk(variantId: string, trait: SelectedTrait) {
    return {
      inbreedingRisk: trait.functionalImpact === 'HIGH' ? 'HIGH' as RiskLevel : 'MODERATE' as RiskLevel,
      populationRisk: trait.prevalenceInPopulation > 0.2 ? 'HIGH' as RiskLevel : 'MODERATE' as RiskLevel,
      traitLossRisk: 'LOW' as RiskLevel,
      recommendations: [
        'Monitor breeding decisions carefully',
        'Consider genetic testing for breeding animals',
        'Maintain genetic diversity through outcrossing',
        'Implement carrier screening programs'
      ]
    };
  }

  /**
   * Generate comprehensive breeding risk assessment
   */
  async generateBreedingRiskAssessment(): Promise<BreedingRiskAssessment> {
    const riskIndicators = this.generateSystemRiskIndicators();
    const overallRiskLevel = this.calculateOverallRisk(riskIndicators);
    
    return {
      id: `risk-${Date.now()}`,
      assessmentDate: new Date(),
      assessedBy: 'system',
      
      riskIndicators,
      overallRiskLevel,
      
      inbreedingAnalysis: this.analyzeInbreedingTrends(),
      traitAnalysis: this.analyzeTraitRisks(),
      populationAnalysis: this.analyzePopulation(),
      
      recommendations: this.generateSystemRecommendations(riskIndicators),
      urgentActions: this.identifyUrgentActions(riskIndicators)
    };
  }

  /**
   * Generate system-wide risk indicators
   */
  private generateSystemRiskIndicators(): RiskIndicator[] {
    const indicators: RiskIndicator[] = [];
    
    // Population-wide inbreeding analysis
    const avgInbreeding = this.lineageAnimals.reduce((sum, a) => sum + a.inbreedingCoefficient, 0) / this.lineageAnimals.length;
    
    if (avgInbreeding > 0.1) {
      indicators.push({
        type: 'INBREEDING',
        severity: avgInbreeding > 0.2 ? 'CRITICAL' : 'HIGH',
        variantIds: [],
        affectedAnimals: this.lineageAnimals.filter(a => a.inbreedingCoefficient > 0.1).map(a => a.id),
        description: `Population average inbreeding coefficient: ${(avgInbreeding * 100).toFixed(1)}%`,
        recommendation: 'Implement outcrossing program to reduce inbreeding',
        timeframe: 'IMMEDIATE',
        actionRequired: avgInbreeding > 0.15
      });
    }
    
    return indicators;
  }

  /**
   * Calculate overall risk level
   */
  private calculateOverallRisk(indicators: RiskIndicator[]): RiskLevel {
    if (indicators.some(i => i.severity === 'CRITICAL')) return 'CRITICAL';
    if (indicators.some(i => i.severity === 'HIGH')) return 'HIGH';
    if (indicators.some(i => i.severity === 'MODERATE')) return 'MODERATE';
    return 'LOW';
  }

  /**
   * Analyze inbreeding trends
   */
  private analyzeInbreedingTrends() {
    const currentLevel = this.lineageAnimals
      .filter(a => a.generation === Math.max(...this.lineageAnimals.map(x => x.generation)))
      .reduce((sum, a) => sum + a.inbreedingCoefficient, 0) / 
      this.lineageAnimals.filter(a => a.generation === Math.max(...this.lineageAnimals.map(x => x.generation))).length;
    
    return {
      currentLevel,
      trend: 'INCREASING' as const,
      projectedLevel: currentLevel + 0.02,
      riskThreshold: 0.125,
      timeToThreshold: Math.max(0, (0.125 - currentLevel) / 0.02)
    };
  }

  /**
   * Analyze trait risks
   */
  private analyzeTraitRisks() {
    return {
      recessiveRisks: this.selectedTraits.map(trait => ({
        variantId: trait.variantId,
        carrierPairs: this.findCarrierPairs(trait.variantId),
        riskLevel: this.assessTraitPopulationRisk(trait)
      })),
      traitRegression: [],
      newRiskMutations: []
    };
  }

  /**
   * Find carrier pairs for trait
   */
  private findCarrierPairs(variantId: string): { sireId: string; damId: string }[] {
    const carriers = this.lineageAnimals.filter(a => 
      a.genotypes[variantId] === 'CARRIER' || a.genotypes[variantId] === 'AFFECTED'
    );
    
    const males = carriers.filter(a => a.sex === 'MALE');
    const females = carriers.filter(a => a.sex === 'FEMALE');
    
    const pairs: { sireId: string; damId: string }[] = [];
    
    males.forEach(male => {
      females.forEach(female => {
        if (male.id !== female.id) {
          pairs.push({ sireId: male.id, damId: female.id });
        }
      });
    });
    
    return pairs.slice(0, 10); // Limit to first 10 pairs
  }

  /**
   * Assess trait population risk
   */
  private assessTraitPopulationRisk(trait: SelectedTrait): RiskLevel {
    if (trait.functionalImpact === 'HIGH' && trait.prevalenceInPopulation > 0.2) return 'CRITICAL';
    if (trait.functionalImpact === 'MODERATE' && trait.prevalenceInPopulation > 0.3) return 'HIGH';
    if (trait.prevalenceInPopulation > 0.4) return 'MODERATE';
    return 'LOW';
  }

  /**
   * Analyze population structure
   */
  private analyzePopulation() {
    const currentGen = this.lineageAnimals.filter(a => 
      a.generation === Math.max(...this.lineageAnimals.map(x => x.generation))
    );
    
    return {
      effectivePopulationSize: Math.floor(currentGen.length * 0.8),
      geneticDiversity: currentGen.reduce((sum, a) => sum + a.diversityScore, 0) / currentGen.length,
      foundersContribution: this.calculateFounderContribution(),
      bottleneckRisk: currentGen.length < 20 ? 'HIGH' as RiskLevel : 'LOW' as RiskLevel
    };
  }

  /**
   * Calculate founder contribution to current population
   */
  private calculateFounderContribution(): { [founderId: string]: number } {
    const founders = this.lineageAnimals.filter(a => a.generation === 0);
    const contribution: { [founderId: string]: number } = {};
    
    founders.forEach(founder => {
      const descendants = this.getAllDescendants(founder.id);
      contribution[founder.id] = descendants.length / this.lineageAnimals.length;
    });
    
    return contribution;
  }

  /**
   * Get all descendants of an animal
   */
  private getAllDescendants(animalId: string): string[] {
    const descendants: string[] = [];
    const queue = [animalId];
    const visited = new Set<string>();
    
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      
      visited.add(currentId);
      const animal = this.lineageAnimals.find(a => a.id === currentId);
      
      if (animal) {
        animal.offspringIds.forEach(offspringId => {
          if (!visited.has(offspringId)) {
            descendants.push(offspringId);
            queue.push(offspringId);
          }
        });
      }
    }
    
    return descendants;
  }

  /**
   * Generate system recommendations
   */
  private generateSystemRecommendations(indicators: RiskIndicator[]): BreedingRecommendation[] {
    const recommendations: BreedingRecommendation[] = [];
    
    if (indicators.some(i => i.type === 'INBREEDING' && i.severity === 'HIGH')) {
      recommendations.push({
        id: 'outcrossing-program',
        type: 'OUTCROSSING',
        priority: 'HIGH',
        targetAnimals: indicators.filter(i => i.type === 'INBREEDING')[0]?.affectedAnimals || [],
        targetTraits: [],
        description: 'Implement systematic outcrossing program',
        rationale: 'Reduce population-wide inbreeding coefficient',
        expectedOutcome: 'Increased genetic diversity and reduced inbreeding depression',
        implementation: {
          timeframe: '6 months',
          resources: ['Genetic testing', 'Breeding records analysis', 'External genetic material'],
          prerequisites: ['Population genetic analysis', 'Breeding plan development'],
          monitoringPlan: 'Track inbreeding coefficients and genetic diversity metrics'
        },
        riskMitigation: {
          addressedRisks: ['Population inbreeding', 'Genetic bottleneck'],
          residualRisks: ['Introduction of new variants', 'Breeding program disruption'],
          contingencyPlan: 'Gradual introduction with careful monitoring'
        }
      });
    }
    
    return recommendations;
  }

  /**
   * Identify urgent actions
   */
  private identifyUrgentActions(indicators: RiskIndicator[]): UrgentAction[] {
    const urgentActions: UrgentAction[] = [];
    
    const criticalIndicators = indicators.filter(i => i.severity === 'CRITICAL');
    
    if (criticalIndicators.length > 0) {
      urgentActions.push({
        id: 'emergency-assessment',
        type: 'EMERGENCY_TESTING',
        severity: 'CRITICAL',
        affectedAnimals: criticalIndicators.flatMap(i => i.affectedAnimals),
        description: 'Immediate genetic assessment required',
        justification: 'Critical risk levels detected in breeding population',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        implementation: {
          steps: [
            'Halt all breeding activities',
            'Conduct comprehensive genetic testing',
            'Review breeding records',
            'Develop mitigation plan'
          ],
          resources: ['Genetic testing laboratory', 'Breeding consultant', 'Population geneticist'],
          responsible: 'Breeding Manager',
          reportingRequirements: ['Daily status updates', 'Weekly progress reports']
        },
        monitoringCriteria: {
          successMetrics: ['Risk levels reduced', 'Breeding plan approved', 'Testing completed'],
          warningSignals: ['New critical indicators', 'Population decline', 'Health issues'],
          reviewDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
        }
      });
    }
    
    return urgentActions;
  }

  /**
   * Export lineage data
   */
  async exportLineageData(options: LineageExportOptions): Promise<{ data: string; filename: string; mimeType: string }> {
    let data = '';
    let filename = '';
    let mimeType = '';
    
    switch (options.format) {
      case 'PDF':
        data = await this.generatePDFReport(options);
        filename = `lineage_report_${new Date().toISOString().split('T')[0]}.pdf`;
        mimeType = 'application/pdf';
        break;
        
      case 'CSV':
        data = this.generateCSVExport(options);
        filename = `lineage_data_${new Date().toISOString().split('T')[0]}.csv`;
        mimeType = 'text/csv';
        break;
        
      case 'JSON':
        data = this.generateJSONExport(options);
        filename = `lineage_data_${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
        break;
        
      default:
        throw new Error(`Export format ${options.format} not supported`);
    }
    
    return { data, filename, mimeType };
  }

  /**
   * Generate PDF report (mock implementation)
   */
  private async generatePDFReport(options: LineageExportOptions): Promise<string> {
    // In a real implementation, this would generate an actual PDF
    return 'PDF_CONTENT_PLACEHOLDER';
  }

  /**
   * Generate CSV export
   */
  private generateCSVExport(options: LineageExportOptions): string {
    const headers = [
      'Animal ID', 'Name', 'Internal Number', 'Species', 'Breed', 'Sex',
      'Generation', 'Birth Date', 'Inbreeding Coefficient', 'Genetic Value',
      'Diversity Score', 'Total Offspring', 'Status'
    ];
    
    if (options.includeData.mutationTracking) {
      this.selectedTraits.forEach(trait => {
        headers.push(`${trait.traitName} Status`);
      });
    }
    
    const rows = this.lineageAnimals.map(animal => {
      const row = [
        animal.animalId,
        animal.name,
        animal.internalNumber,
        animal.species,
        animal.breed,
        animal.sex,
        animal.generation.toString(),
        animal.birthDate.toISOString().split('T')[0],
        animal.inbreedingCoefficient.toFixed(4),
        animal.geneticValue.toFixed(2),
        animal.diversityScore.toFixed(2),
        animal.totalOffspring.toString(),
        animal.isActive ? 'Active' : animal.isDead ? 'Deceased' : 'Retired'
      ];
      
      if (options.includeData.mutationTracking) {
        this.selectedTraits.forEach(trait => {
          row.push(animal.genotypes[trait.variantId] || 'UNKNOWN');
        });
      }
      
      return row;
    });
    
    return [headers, ...rows]
      .map(row => row.map(field => `"${field.replace(/"/g, '""')}"`).join(','))
      .join('\n');
  }

  /**
   * Generate JSON export
   */
  private generateJSONExport(options: LineageExportOptions): string {
    const exportData = {
      exportDate: new Date().toISOString(),
      options,
      selectedTraits: this.selectedTraits,
      animals: this.lineageAnimals,
      statistics: this.calculatePopulationStatistics()
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Calculate population statistics
   */
  private calculatePopulationStatistics() {
    const activeAnimals = this.lineageAnimals.filter(a => a.isActive);
    const avgInbreeding = this.lineageAnimals.reduce((sum, a) => sum + a.inbreedingCoefficient, 0) / this.lineageAnimals.length;
    const avgDiversity = this.lineageAnimals.reduce((sum, a) => sum + a.diversityScore, 0) / this.lineageAnimals.length;
    
    return {
      totalAnimals: this.lineageAnimals.length,
      activeAnimals: activeAnimals.length,
      generations: Math.max(...this.lineageAnimals.map(a => a.generation)) + 1,
      averageInbreeding: avgInbreeding,
      averageDiversity: avgDiversity,
      foundersCount: this.lineageAnimals.filter(a => a.generation === 0).length,
      breedingAnimals: this.lineageAnimals.filter(a => a.reproductiveStatus === 'ACTIVE').length
    };
  }

  /**
   * Get configuration
   */
  getConfiguration(): LineageConfiguration {
    return { ...this.configuration };
  }

  /**
   * Update configuration
   */
  updateConfiguration(config: Partial<LineageConfiguration>): void {
    this.configuration = { ...this.configuration, ...config };
  }
}

export default GenomicLineageService; 