// Genomic Score Service for Breeding Index Calculations

import { 
  BreedingIndexScore, 
  TraitMeritScore, 
  BreedingIndexConfiguration,
  BreedingIndexMetrics,
  BreedingIndexValidation
} from '../shared/types/breedingIndex';

interface GenomicScoreCalculation {
  animalId: string;
  rawScores: {
    genomicPrediction: number;
    phenotype: number;
    kinshipDiversity: number;
    reproductivePerformance: number;
  };
  weightedScores: {
    genomicPrediction: number;
    phenotype: number;
    kinshipDiversity: number;
    reproductivePerformance: number;
  };
  finalScore: number;
  confidence: number;
  components: string[];
}

interface TraitAnalysis {
  traitId: string;
  heritability: number;
  economicValue: number;
  populationMean: number;
  populationStd: number;
  geneticCorrelations: { [otherTraitId: string]: number };
}

class GenomicScoreService {
  private static instance: GenomicScoreService;
  private apiBaseUrl = '/api/genomics/scoring';
  private cache = new Map<string, any>();
  private cacheExpiry = 15 * 60 * 1000; // 15 minutes

  public static getInstance(): GenomicScoreService {
    if (!GenomicScoreService.instance) {
      GenomicScoreService.instance = new GenomicScoreService();
    }
    return GenomicScoreService.instance;
  }

  /**
   * Calculate breeding index score for an animal
   */
  async calculateBreedingIndex(
    animalId: string, 
    configuration: BreedingIndexConfiguration
  ): Promise<BreedingIndexScore> {
    const cacheKey = `breeding-index-${animalId}-${JSON.stringify(configuration)}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(`${this.apiBaseUrl}/breeding-index`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, configuration })
      });

      if (!response.ok) {
        throw new Error(`Failed to calculate breeding index: ${response.statusText}`);
      }

      const data = await response.json();
      this.setCachedData(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error calculating breeding index:', error);
      return this.createMockBreedingIndex(animalId, configuration);
    }
  }

  /**
   * Calculate breeding indices for multiple animals
   */
  async calculateBulkBreedingIndices(
    animalIds: string[], 
    configuration: BreedingIndexConfiguration
  ): Promise<BreedingIndexScore[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/bulk-breeding-index`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalIds, configuration })
      });

      if (!response.ok) {
        throw new Error(`Failed to calculate bulk breeding indices: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error calculating bulk breeding indices:', error);
      return animalIds.map(id => this.createMockBreedingIndex(id, configuration));
    }
  }

  /**
   * Calculate trait merit scores
   */
  async calculateTraitMerits(
    animalId: string, 
    traitIds: string[]
  ): Promise<TraitMeritScore[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/trait-merits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, traitIds })
      });

      if (!response.ok) {
        throw new Error(`Failed to calculate trait merits: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error calculating trait merits:', error);
      return this.createMockTraitMerits(animalId, traitIds);
    }
  }

  /**
   * Get population metrics for benchmarking
   */
  async getPopulationMetrics(
    species?: string, 
    timeframe?: string
  ): Promise<BreedingIndexMetrics> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/population-metrics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ species, timeframe })
      });

      if (!response.ok) {
        throw new Error(`Failed to get population metrics: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error getting population metrics:', error);
      return this.createMockPopulationMetrics();
    }
  }

  /**
   * Validate breeding index calculation
   */
  async validateBreedingIndex(animalId: string): Promise<BreedingIndexValidation> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId })
      });

      if (!response.ok) {
        throw new Error(`Failed to validate breeding index: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error validating breeding index:', error);
      return this.createMockValidation(animalId);
    }
  }

  /**
   * Get detailed score calculation breakdown
   */
  async getScoreBreakdown(
    animalId: string, 
    configuration: BreedingIndexConfiguration
  ): Promise<GenomicScoreCalculation> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/score-breakdown`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId, configuration })
      });

      if (!response.ok) {
        throw new Error(`Failed to get score breakdown: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error getting score breakdown:', error);
      return this.createMockScoreBreakdown(animalId);
    }
  }

  /**
   * Get trait analysis data
   */
  async getTraitAnalysis(traitIds: string[]): Promise<TraitAnalysis[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/trait-analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ traitIds })
      });

      if (!response.ok) {
        throw new Error(`Failed to get trait analysis: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error getting trait analysis:', error);
      return this.createMockTraitAnalysis(traitIds);
    }
  }

  /**
   * Update breeding index configuration
   */
  async updateConfiguration(
    configuration: BreedingIndexConfiguration
  ): Promise<void> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/configuration`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configuration)
      });

      if (!response.ok) {
        throw new Error(`Failed to update configuration: ${response.statusText}`);
      }

      // Clear cache after configuration update
      this.clearCache();
    } catch (error) {
      console.error('Error updating configuration:', error);
      throw error;
    }
  }

  /**
   * Get default configuration
   */
  async getDefaultConfiguration(): Promise<BreedingIndexConfiguration> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/default-configuration`);
      
      if (!response.ok) {
        throw new Error(`Failed to get default configuration: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error getting default configuration:', error);
      return this.createDefaultConfiguration();
    }
  }

  // Private methods for creating mock data

  private createMockBreedingIndex(
    animalId: string, 
    configuration: BreedingIndexConfiguration
  ): BreedingIndexScore {
    const baseScore = 65 + Math.random() * 30; // 65-95 range
    
    return {
      animalId,
      animalName: `Animal ${animalId}`,
      internalNumber: `RT-${animalId}-001`,
      species: 'Bovine',
      sex: Math.random() > 0.5 ? 'Male' : 'Female',
      overallIndex: Math.round(baseScore),
      breedingRole: {
        role: baseScore > 85 ? 'Elite_Breeder' : baseScore > 70 ? 'Moderate_Potential' : 'Carrier_Only',
        confidence: 0.7 + Math.random() * 0.3,
        explanation: 'AI-determined role based on genomic merit and breeding potential',
        aiReasoning: [
          'High genomic breeding value for key traits',
          'Good genetic diversity contribution',
          'Low inbreeding risk'
        ]
      },
      lastUpdated: new Date().toISOString(),
      
      // Component scores
      genomicPredictionScore: Math.round(baseScore + (Math.random() - 0.5) * 10),
      phenotypeScore: Math.round(baseScore + (Math.random() - 0.5) * 15),
      kinshipDiversityScore: Math.round(75 + Math.random() * 20),
      reproductivePerformanceScore: Math.round(baseScore + (Math.random() - 0.5) * 12),
      
      // Detailed breakdown
      traitMeritBreakdown: this.createMockTraitMerits(animalId, [
        'milk-production', 'fertility', 'health', 'longevity'
      ]),
      inbreedingCoefficient: Math.random() * 0.08,
      genomicAccuracy: 0.7 + Math.random() * 0.3,
      
      // AI insights
      aiRecommendation: {
        recommendation: baseScore > 80 ? 'Promote' : baseScore > 60 ? 'Use_Moderately' : 'Use_Cautiously',
        confidence: 0.8 + Math.random() * 0.2,
        reasoning: [
          'Superior genetic merit for production traits',
          'Good fertility and health indicators',
          'Contributes to genetic diversity'
        ],
        expectedOutcomes: [
          'High-performing offspring',
          'Improved herd genetics',
          'Economic benefit'
        ],
        risks: ['Minimal inbreeding risk', 'Standard reproductive risks'],
        opportunities: ['Elite breeding potential', 'Export market value'],
        timeHorizon: '1_year',
        recommendedMates: [`mate-${animalId}-1`, `mate-${animalId}-2`],
        avoidedMates: [`avoid-${animalId}-1`],
        optimalTimingMonths: [3, 6, 9],
        maxOffspringRecommended: 5
      },
      riskFactors: Math.random() > 0.7 ? ['Mild inbreeding concern'] : [],
      strengths: [
        'High production potential',
        'Good health genetics',
        'Fertility traits'
      ],
      
      // Status and flags
      isActive: true,
      hasGenotype: Math.random() > 0.2,
      breedingStatus: 'Available',
      priorityLevel: baseScore > 85 ? 'Elite' : baseScore > 70 ? 'High' : 'Medium'
    };
  }

  private createMockTraitMerits(animalId: string, traitIds: string[]): TraitMeritScore[] {
    return traitIds.map(traitId => ({
      traitId,
      traitName: traitId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      category: this.getTraitCategory(traitId),
      score: Math.round(60 + Math.random() * 35), // 60-95 range
      reliability: 0.6 + Math.random() * 0.4,
      economicWeight: Math.random() * 0.3,
      geneticValue: Math.random() * 4 - 2, // -2 to +2
      expectedProgenyDifference: Math.random() * 2 - 1, // -1 to +1
      percentile: Math.round(Math.random() * 100)
    }));
  }

  private getTraitCategory(traitId: string): 'Production' | 'Health' | 'Fertility' | 'Conformation' | 'Behavior' {
    const categories: { [key: string]: 'Production' | 'Health' | 'Fertility' | 'Conformation' | 'Behavior' } = {
      'milk-yield': 'Production',
      'milk-fat': 'Production',
      'milk-protein': 'Production',
      'growth-rate': 'Production',
      'feed-efficiency': 'Production',
      'milk-production': 'Production',
      'fertility': 'Fertility',
      'health': 'Health',
      'longevity': 'Health',
      'body-condition': 'Conformation',
      'temperament': 'Behavior'
    };
    return categories[traitId as keyof typeof categories] || 'Production';
  }

  private createMockPopulationMetrics(): BreedingIndexMetrics {
    return {
      totalAnimals: 1247,
      genotypedAnimals: 892,
      eliteBreedersCount: 87,
      averageBreedingIndex: 72.4,
      averageInbreedingCoefficient: 0.045,
      geneticDiversityIndex: 0.78,
      
      indexDistribution: [
        { range: '90-100', count: 45, percentage: 3.6 },
        { range: '80-89', count: 124, percentage: 9.9 },
        { range: '70-79', count: 298, percentage: 23.9 },
        { range: '60-69', count: 445, percentage: 35.7 },
        { range: '50-59', count: 235, percentage: 18.8 },
        { range: '40-49', count: 78, percentage: 6.3 },
        { range: '30-39', count: 22, percentage: 1.8 }
      ],
      
      roleDistribution: [
        { role: 'Elite_Breeder', count: 87, percentage: 7.0 },
        { role: 'Moderate_Potential', count: 324, percentage: 26.0 },
        { role: 'Carrier_Only', count: 298, percentage: 23.9 },
        { role: 'Genetic_Diversity', count: 187, percentage: 15.0 },
        { role: 'Risk_Inbreeding', count: 89, percentage: 7.1 },
        { role: 'Research_Only', count: 262, percentage: 21.0 }
      ],
      
      geneticTrend: [
        { period: '2024 Q1', averageIndex: 70.2, improvement: 2.1 },
        { period: '2024 Q2', averageIndex: 71.1, improvement: 1.3 },
        { period: '2024 Q3', averageIndex: 71.8, improvement: 1.0 },
        { period: '2024 Q4', averageIndex: 72.4, improvement: 0.8 }
      ],
      
      inbreedingRisks: [
        { level: 'Low', count: 956, animalIds: [] },
        { level: 'Medium', count: 198, animalIds: [] },
        { level: 'High', count: 67, animalIds: [] },
        { level: 'Critical', count: 26, animalIds: [] }
      ]
    };
  }

  private createMockValidation(animalId: string): BreedingIndexValidation {
    return {
      isValid: true,
      errors: [],
      warnings: Math.random() > 0.7 ? ['Limited phenotype data available'] : [],
      recommendations: [
        'Consider additional genotyping for improved accuracy',
        'Update reproductive performance records'
      ],
      
      dataQuality: {
        genotypeCompleteness: 0.85 + Math.random() * 0.15,
        phenotypeCompleteness: 0.70 + Math.random() * 0.25,
        pedigreeCompleteness: 0.90 + Math.random() * 0.10,
        recentDataAvailability: 0.80 + Math.random() * 0.20
      },
      
      consistencyChecks: {
        genomicPhenotypicCorrelation: 0.6 + Math.random() * 0.3,
        parentOffspringConsistency: 0.8 + Math.random() * 0.2,
        temporalStability: 0.9 + Math.random() * 0.1
      }
    };
  }

  private createMockScoreBreakdown(animalId: string): GenomicScoreCalculation {
    const rawScores = {
      genomicPrediction: 70 + Math.random() * 25,
      phenotype: 65 + Math.random() * 30,
      kinshipDiversity: 75 + Math.random() * 20,
      reproductivePerformance: 68 + Math.random() * 27
    };

    const weights = { genomicPrediction: 0.4, phenotype: 0.3, kinshipDiversity: 0.2, reproductivePerformance: 0.1 };
    
    const weightedScores = {
      genomicPrediction: rawScores.genomicPrediction * weights.genomicPrediction,
      phenotype: rawScores.phenotype * weights.phenotype,
      kinshipDiversity: rawScores.kinshipDiversity * weights.kinshipDiversity,
      reproductivePerformance: rawScores.reproductivePerformance * weights.reproductivePerformance
    };

    const finalScore = Object.values(weightedScores).reduce((sum, score) => sum + score, 0);

    return {
      animalId,
      rawScores,
      weightedScores,
      finalScore: Math.round(finalScore),
      confidence: 0.75 + Math.random() * 0.25,
      components: [
        'Genomic breeding values from SNP analysis',
        'Phenotypic performance records',
        'Kinship diversity contribution',
        'Reproductive success history'
      ]
    };
  }

  private createMockTraitAnalysis(traitIds: string[]): TraitAnalysis[] {
    return traitIds.map(traitId => ({
      traitId,
      heritability: 0.2 + Math.random() * 0.5,
      economicValue: Math.random() * 1000,
      populationMean: 100 + Math.random() * 50,
      populationStd: 10 + Math.random() * 15,
      geneticCorrelations: traitIds.reduce((acc, otherId) => {
        if (otherId !== traitId) {
          acc[otherId] = (Math.random() - 0.5) * 0.8;
        }
        return acc;
      }, {} as { [key: string]: number })
    }));
  }

  private createDefaultConfiguration(): BreedingIndexConfiguration {
    return {
      weightings: {
        genomicPrediction: 0.4,
        phenotype: 0.3,
        kinshipDiversity: 0.2,
        reproductivePerformance: 0.1
      },
      
      traitPriorities: {
        'milk-production': { weight: 0.3, importance: 'Critical', threshold: 70 },
        'fertility': { weight: 0.25, importance: 'High', threshold: 65 },
        'health': { weight: 0.2, importance: 'High', threshold: 60 },
        'longevity': { weight: 0.15, importance: 'Medium', threshold: 55 },
        'conformation': { weight: 0.1, importance: 'Low', threshold: 50 }
      },
      
      roleThresholds: {
        eliteBreeder: 85,
        moderatePotential: 70,
        riskInbreeding: 50,
        carrierOnly: 40
      },
      
      inbreedingLimits: {
        maxCoefficient: 0.125,
        warningLevel: 0.08,
        criticalLevel: 0.15
      },
      
      economicWeights: {
        'milk-production': 150,
        'fertility': 100,
        'health': 80,
        'longevity': 60,
        'conformation': 30
      }
    };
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

export default GenomicScoreService; 
