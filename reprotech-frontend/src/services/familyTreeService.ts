// Family Tree Service with Genomic Ancestry Tracing

import { 
  FamilyTreeNode, 
  GeneticRelationship, 
  TraitInheritanceFlow, 
  InbreedingAlert, 
  LineageComparison, 
  FamilyTreeConfiguration, 
  ExportOptions, 
  AnimalAIInsights, 
  BreedingLineageReport, 
  AncestralRedundancy, 
  GenomicAncestryTrace, 
  LineageValidation, 
  FamilyTreeMetrics 
} from '../shared/types/familyTree';

class FamilyTreeService {
  private static instance: FamilyTreeService;
  private apiBaseUrl = '/api/genomics/family-tree';
  private cache = new Map<string, any>();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes

  public static getInstance(): FamilyTreeService {
    if (!FamilyTreeService.instance) {
      FamilyTreeService.instance = new FamilyTreeService();
    }
    return FamilyTreeService.instance;
  }

  /**
   * Build family tree with genomic ancestry tracing
   */
  async buildFamilyTree(
    animalId: string, 
    config: FamilyTreeConfiguration
  ): Promise<FamilyTreeNode> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/build`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, config })
      });

      if (!response.ok) {
        throw new Error(`Failed to build family tree: ${response.statusText}`);
      }

      const data = await response.json();
      return this.processFamilyTreeData(data);
    } catch (error) {
      console.error('Error building family tree:', error);
      return this.createMockFamilyTree(animalId, config);
    }
  }

  /**
   * Get genetic relationships matrix
   */
  async getGeneticRelationships(animalIds: string[]): Promise<GeneticRelationship[]> {
    const cacheKey = `relationships-${animalIds.sort().join('-')}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(`${this.apiBaseUrl}/relationships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalIds })
      });

      if (!response.ok) {
        throw new Error(`Failed to get genetic relationships: ${response.statusText}`);
      }

      const data = await response.json();
      this.setCachedData(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error fetching genetic relationships:', error);
      return this.createMockGeneticRelationships(animalIds);
    }
  }

  /**
   * Analyze trait inheritance flow
   */
  async analyzeTraitInheritance(
    animalId: string, 
    traitIds: string[], 
    generations: number = 5
  ): Promise<TraitInheritanceFlow[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/trait-inheritance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, traitIds, generations })
      });

      if (!response.ok) {
        throw new Error(`Failed to analyze trait inheritance: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error analyzing trait inheritance:', error);
      return this.createMockTraitInheritance(animalId, traitIds);
    }
  }

  /**
   * Detect inbreeding alerts
   */
  async detectInbreedingAlerts(
    animalId: string, 
    threshold: number = 0.125
  ): Promise<InbreedingAlert[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/inbreeding-alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, threshold })
      });

      if (!response.ok) {
        throw new Error(`Failed to detect inbreeding alerts: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error detecting inbreeding alerts:', error);
      return this.createMockInbreedingAlerts(animalId);
    }
  }

  /**
   * Compare lineages for breeding decisions
   */
  async compareLineages(
    animalId1: string, 
    animalId2: string
  ): Promise<LineageComparison> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/lineage-comparison`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId1, animalId2 })
      });

      if (!response.ok) {
        throw new Error(`Failed to compare lineages: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error comparing lineages:', error);
      return this.createMockLineageComparison(animalId1, animalId2);
    }
  }

  /**
   * Generate AI insights for animal
   */
  async generateAIInsights(animalId: string): Promise<AnimalAIInsights> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/ai-insights`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId })
      });

      if (!response.ok) {
        throw new Error(`Failed to generate AI insights: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error generating AI insights:', error);
      return this.createMockAIInsights(animalId);
    }
  }

  /**
   * Get breeding lineage report
   */
  async getBreedingLineageReport(lineageId: string): Promise<BreedingLineageReport> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/lineage-report/${lineageId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to get lineage report: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching lineage report:', error);
      return this.createMockLineageReport(lineageId);
    }
  }

  /**
   * Analyze ancestral redundancy
   */
  async analyzeAncestralRedundancy(animalId: string): Promise<AncestralRedundancy> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/ancestral-redundancy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId })
      });

      if (!response.ok) {
        throw new Error(`Failed to analyze ancestral redundancy: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error analyzing ancestral redundancy:', error);
      return this.createMockAncestralRedundancy(animalId);
    }
  }

  /**
   * Trace genomic ancestry
   */
  async traceGenomicAncestry(animalId: string): Promise<GenomicAncestryTrace> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/genomic-ancestry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId })
      });

      if (!response.ok) {
        throw new Error(`Failed to trace genomic ancestry: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error tracing genomic ancestry:', error);
      return this.createMockGenomicAncestry(animalId);
    }
  }

  /**
   * Validate lineage data
   */
  async validateLineage(animalId: string): Promise<LineageValidation> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/validate-lineage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId })
      });

      if (!response.ok) {
        throw new Error(`Failed to validate lineage: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error validating lineage:', error);
      return this.createMockLineageValidation(animalId);
    }
  }

  /**
   * Calculate family tree metrics
   */
  async calculateMetrics(rootAnimalId: string): Promise<FamilyTreeMetrics> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/metrics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rootAnimalId })
      });

      if (!response.ok) {
        throw new Error(`Failed to calculate metrics: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error calculating metrics:', error);
      return this.createMockMetrics();
    }
  }

  /**
   * Export family tree
   */
  async exportFamilyTree(
    animalId: string, 
    options: ExportOptions
  ): Promise<{ url: string; filename: string }> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, options })
      });

      if (!response.ok) {
        throw new Error(`Failed to export family tree: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error exporting family tree:', error);
      throw error;
    }
  }

  /**
   * Search animals in family tree
   */
  async searchAnimals(
    query: string, 
    filters: any = {}
  ): Promise<FamilyTreeNode[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, filters })
      });

      if (!response.ok) {
        throw new Error(`Failed to search animals: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error searching animals:', error);
      return this.createMockSearchResults(query);
    }
  }

  /**
   * Flag breeding line for priority
   */
  async flagForPriorityBreeding(
    animalId: string, 
    reason: string, 
    priority: number
  ): Promise<void> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/flag-priority`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, reason, priority })
      });

      if (!response.ok) {
        throw new Error(`Failed to flag for priority breeding: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error flagging for priority breeding:', error);
      throw error;
    }
  }

  // Private helper methods for processing and mock data

  private processFamilyTreeData(data: any): FamilyTreeNode {
    // Process and normalize the family tree data
    return {
      animalId: data.animalId,
      animalName: data.animalName,
      internalNumber: data.internalNumber,
      species: data.species,
      sex: data.sex,
      birthDate: data.birthDate,
      generation: data.generation,
      relationship: data.relationship,
      hasGenotype: data.hasGenotype,
      kinshipCoefficient: data.kinshipCoefficient,
      genomicRelatedness: data.genomicRelatedness,
      inbreedingCoefficient: data.inbreedingCoefficient,
      father: data.father ? this.processFamilyTreeData(data.father) : undefined,
      mother: data.mother ? this.processFamilyTreeData(data.mother) : undefined,
      offspring: data.offspring?.map((child: any) => this.processFamilyTreeData(child)) || [],
      x: data.x || 0,
      y: data.y || 0,
      depth: data.depth || 0,
      isExpanded: data.isExpanded ?? true,
      isHighlighted: data.isHighlighted ?? false,
      isSelected: data.isSelected ?? false,
      breedingValue: data.breedingValue,
      genomicAccuracy: data.genomicAccuracy,
      expectedProgenyDifference: data.expectedProgenyDifference,
      traits: data.traits || {},
      carrierStatus: data.carrierStatus || {},
      aiInsights: data.aiInsights,
      riskFactors: data.riskFactors || [],
      warnings: data.warnings || []
    };
  }

  private createMockFamilyTree(animalId: string, config: FamilyTreeConfiguration): FamilyTreeNode {
    // Create mock family tree for development
    return {
      animalId: animalId,
      animalName: `Animal ${animalId}`,
      internalNumber: `RT-${animalId}-001`,
      species: 'Bovine',
      sex: 'Female',
      birthDate: '2020-03-15',
      generation: 0,
      relationship: 'self',
      hasGenotype: true,
      kinshipCoefficient: 0.0,
      genomicRelatedness: 1.0,
      inbreedingCoefficient: 0.035,
      father: {
        animalId: `${animalId}-father`,
        animalName: `Sire of ${animalId}`,
        internalNumber: `RT-${animalId}-F-001`,
        species: 'Bovine',
        sex: 'Male',
        birthDate: '2018-01-20',
        generation: 1,
        relationship: 'sire',
        hasGenotype: true,
        kinshipCoefficient: 0.5,
        genomicRelatedness: 0.52,
        inbreedingCoefficient: 0.021,
        x: -200,
        y: -100,
        depth: 1,
        isExpanded: true,
        isHighlighted: false,
        isSelected: false,
        traits: {},
        carrierStatus: {},
        riskFactors: [],
        warnings: []
      },
      mother: {
        animalId: `${animalId}-mother`,
        animalName: `Dam of ${animalId}`,
        internalNumber: `RT-${animalId}-M-001`,
        species: 'Bovine',
        sex: 'Female',
        birthDate: '2018-05-10',
        generation: 1,
        relationship: 'dam',
        hasGenotype: true,
        kinshipCoefficient: 0.5,
        genomicRelatedness: 0.48,
        inbreedingCoefficient: 0.018,
        x: 200,
        y: -100,
        depth: 1,
        isExpanded: true,
        isHighlighted: false,
        isSelected: false,
        traits: {},
        carrierStatus: {},
        riskFactors: [],
        warnings: []
      },
      offspring: [],
      x: 0,
      y: 0,
      depth: 0,
      isExpanded: true,
      isHighlighted: false,
      isSelected: false,
      breedingValue: 2.3,
      genomicAccuracy: 0.87,
      expectedProgenyDifference: 1.8,
      traits: {
        'milk-production': {
          traitId: 'milk-production',
          traitName: 'Milk Production',
          value: 8500,
          phenotype: 'expressed',
          confidence: 0.92
        }
      },
      carrierStatus: {
        'bvdv-resistance': {
          traitId: 'bvdv-resistance',
          status: 'carrier',
          confidence: 0.85,
          riskLevel: 'low'
        }
      },
      aiInsights: {
        breedingValueSummary: 'Elite breeding potential with high milk production genetics',
        knownTraitOutcomes: ['High milk yield', 'Disease resistance', 'Good fertility'],
        lineageWarnings: ['Slight inbreeding risk from maternal line'],
        breedingRecommendations: ['Excellent donor candidate', 'Consider outcross for genetic diversity'],
        inbreedingRisk: {
          coefficient: 0.035,
          riskLevel: 'low',
          explanation: 'Below threshold with manageable risk'
        },
        outcrossRecommendations: ['Holstein line XYZ', 'Jersey outcross available'],
        priorityBreedingScore: 8.7
      },
      riskFactors: ['Mild inbreeding'],
      warnings: []
    };
  }

  private createMockGeneticRelationships(animalIds: string[]): GeneticRelationship[] {
    const relationships: GeneticRelationship[] = [];
    
    for (let i = 0; i < animalIds.length; i++) {
      for (let j = i + 1; j < animalIds.length; j++) {
        relationships.push({
          animalId1: animalIds[i],
          animalId2: animalIds[j],
          relationshipType: 'half-siblings',
          genomicSimilarity: 0.25 + Math.random() * 0.25,
          pedigreeRelationship: 0.25,
          kinshipCoefficient: 0.125 + Math.random() * 0.125,
          confidenceScore: 0.8 + Math.random() * 0.2
        });
      }
    }
    
    return relationships;
  }

  private createMockTraitInheritance(animalId: string, traitIds: string[]): TraitInheritanceFlow[] {
    return traitIds.map(traitId => ({
      traitId,
      traitName: `Trait ${traitId}`,
      inheritancePattern: 'additive' as const,
      flowPath: [
        {
          animalId: animalId,
          generation: 0,
          status: 'carrier',
          transmissionProbability: 0.5,
          parentalContribution: {
            from: 'both',
            confidence: 0.85
          }
        }
      ],
      carrierAnimals: [animalId],
      affectedAnimals: [],
      clearAnimals: [],
      unknownAnimals: []
    }));
  }

  private createMockInbreedingAlerts(animalId: string): InbreedingAlert[] {
    return [
      {
        animalId,
        alertType: 'high_inbreeding',
        severity: 'medium',
        description: 'Inbreeding coefficient exceeds 5% threshold',
        affectedGenerations: [1, 2],
        recommendedActions: ['Consider outcross breeding', 'Monitor genetic diversity'],
        inbreedingCoefficient: 0.057,
        threshold: 0.05
      }
    ];
  }

  private createMockLineageComparison(animalId1: string, animalId2: string): LineageComparison {
    return {
      animal1: this.createMockFamilyTree(animalId1, {} as FamilyTreeConfiguration),
      animal2: this.createMockFamilyTree(animalId2, {} as FamilyTreeConfiguration),
      geneticSimilarity: 0.15,
      pedigreeRelatedness: 0.125,
      inbreedingRisk: 0.03,
      divergenceIndex: 0.85,
      expectedOffspringMerit: 7.8,
      traitPredictions: {
        'milk-production': {
          expectedValue: 8200,
          heritability: 0.35,
          confidence: 0.78,
          variability: 850
        }
      },
      aiRecommendation: {
        compatibilityScore: 8.5,
        breedingAdvice: 'Excellent genetic compatibility with complementary traits',
        riskAssessment: 'Low inbreeding risk with high genetic diversity',
        expectedOutcomes: ['High milk production', 'Improved fertility', 'Disease resistance'],
        warnings: ['Monitor for recessive traits in maternal line']
      }
    };
  }

  private createMockAIInsights(animalId: string): AnimalAIInsights {
    return {
      breedingValueSummary: 'Elite breeding potential with superior genetics across multiple traits',
      knownTraitOutcomes: ['High milk yield (9200L)', 'Excellent fertility (95%)', 'Disease resistance'],
      lineageWarnings: ['Slight inbreeding risk from paternal grandfather'],
      breedingRecommendations: ['Priority donor candidate', 'Consider for ET program', 'Monitor offspring performance'],
      inbreedingRisk: {
        coefficient: 0.035,
        riskLevel: 'low',
        explanation: 'Below critical threshold with manageable genetic diversity'
      },
      outcrossRecommendations: ['Holstein line A247', 'Jersey outcross B156', 'Angus cross C089'],
      priorityBreedingScore: 9.2
    };
  }

  private createMockLineageReport(lineageId: string): BreedingLineageReport {
    return {
      lineageId,
      foundingAnimals: ['RT-001', 'RT-002', 'RT-003'],
      totalAnimals: 47,
      generations: 6,
      averageInbreeding: 0.028,
      keyTraits: {
        'milk-production': {
          frequency: 0.85,
          heritability: 0.35,
          averageValue: 8350,
          trend: 'improving'
        }
      },
      breedingRecommendations: ['Maintain genetic diversity', 'Focus on fertility traits'],
      riskFactors: ['Mild bottleneck in generation 3'],
      outcrossOpportunities: ['Holstein line XYZ', 'Jersey outcross available'],
      priorityScore: 8.7
    };
  }

  private createMockAncestralRedundancy(animalId: string): AncestralRedundancy {
    return {
      animalId,
      redundantAncestors: [
        {
          ancestorId: 'RT-FOUNDER-001',
          occurrences: 3,
          generations: [3, 4, 5],
          contribution: 0.15
        }
      ],
      totalRedundancy: 0.15,
      effectivePopulationSize: 12.5,
      diversityIndex: 0.78
    };
  }

  private createMockGenomicAncestry(animalId: string): GenomicAncestryTrace {
    return {
      animalId,
      ancestralComponents: [
        {
          ancestorId: 'RT-FOUNDER-001',
          genomicContribution: 0.35,
          chromosomeSegments: [
            {
              chromosome: 'BTA1',
              startPosition: 1000000,
              endPosition: 5000000,
              length: 4000000
            }
          ],
          traitContributions: {
            'milk-production': 0.4
          }
        }
      ],
      estimatedBreedComposition: {
        'Holstein': 0.65,
        'Jersey': 0.35
      },
      ancestralDiversity: 0.82,
      inbreedingSegments: []
    };
  }

  private createMockLineageValidation(animalId: string): LineageValidation {
    return {
      isValid: true,
      errors: [],
      warnings: ['Missing genotype data for 2 ancestors'],
      suggestions: ['Consider genomic testing for missing ancestors'],
      dataQuality: {
        pedigreeCompleteness: 0.92,
        genotypeAvailability: 0.78,
        phenotypeCompleteness: 0.85,
        consistencyScore: 0.95
      }
    };
  }

  private createMockMetrics(): FamilyTreeMetrics {
    return {
      totalNodes: 47,
      maxDepth: 6,
      averageInbreeding: 0.028,
      genomicDiversity: 0.82,
      traitDiversity: 0.75,
      pedigreeCompleteness: 0.92,
      genotypeAvailability: 0.78,
      breedingPotential: 8.5,
      riskScore: 2.1,
      lineageStrength: 9.2
    };
  }

  private createMockSearchResults(query: string): FamilyTreeNode[] {
    return [
      {
        animalId: 'search-result-1',
        animalName: `Result for ${query}`,
        internalNumber: 'RT-SEARCH-001',
        species: 'Bovine',
        sex: 'Female',
        birthDate: '2020-05-15',
        generation: 2,
        relationship: 'offspring',
        hasGenotype: true,
        x: 0,
        y: 0,
        depth: 0,
        isExpanded: false,
        isHighlighted: false,
        isSelected: false,
        traits: {},
        carrierStatus: {},
        riskFactors: [],
        warnings: []
      }
    ];
  }

  // Cache management
  private getCachedData(key: string): any {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }
    return null;
  }

  private setCachedData(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export default FamilyTreeService; 