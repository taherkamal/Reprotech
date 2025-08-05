import { 
  TraitPanel, 
  TraitPrediction, 
  PredictionResult, 
  AnimalGenotype, 
  PredictionFilter,
  TraitHistory,
  PredictionAnalytics,
  TraitValidation
} from '@/shared/types/traits';
import { mockTraitPanels, mockAnimalGenotypes } from '@/shared/data/traitPanels';

export interface AnimalData {
  id: string;
  name: string;
  internalNumber: string;
  species: string;
  sex: 'Male' | 'Female';
  genotypes?: Record<string, { genotype: string; callRate: number; qualityScore: number }>;
}

export class TraitPredictionService {
  private static instance: TraitPredictionService;
  private predictionHistory: Map<string, TraitPrediction[]> = new Map();
  private validationData: Map<string, TraitValidation> = new Map();

  private constructor() {
    this.initializeMockData();
  }

  static getInstance(): TraitPredictionService {
    if (!TraitPredictionService.instance) {
      TraitPredictionService.instance = new TraitPredictionService();
    }
    return TraitPredictionService.instance;
  }

  private initializeMockData(): void {
    // Initialize with some mock prediction history
    const mockAnimals = ['animal-001', 'animal-002', 'animal-003', 'animal-004', 'animal-005'];
    
    mockAnimals.forEach(animalId => {
      this.predictionHistory.set(animalId, []);
    });
  }

  async getAvailablePanels(): Promise<TraitPanel[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockTraitPanels;
  }

  async getPanelsBySpecies(species: string): Promise<TraitPanel[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return mockTraitPanels.filter(panel => panel.species.includes(species));
  }

  async getValidatedPanels(): Promise<TraitPanel[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return mockTraitPanels.filter(panel => panel.validationStatus === 'validated');
  }

  async getAnimalsWithGenotypes(panelId: string): Promise<AnimalData[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const panel = mockTraitPanels.find(p => p.id === panelId);
    if (!panel) return [];

    // Mock animals with varying genotype coverage
    const mockAnimals: AnimalData[] = [
      {
        id: 'animal-001',
        name: 'Holstein-001',
        internalNumber: 'RT-D-000001',
        species: 'Bovine',
        sex: 'Female',
        genotypes: mockAnimalGenotypes['animal-001']
      },
      {
        id: 'animal-002',
        name: 'Holstein-002', 
        internalNumber: 'RT-D-000002',
        species: 'Bovine',
        sex: 'Male',
        genotypes: mockAnimalGenotypes['animal-002']
      },
      {
        id: 'animal-003',
        name: 'Angus-001',
        internalNumber: 'RT-D-000003',
        species: 'Bovine',
        sex: 'Female',
        genotypes: mockAnimalGenotypes['animal-003']
      },
      {
        id: 'animal-004',
        name: 'Jersey-001',
        internalNumber: 'RT-D-000004',
        species: 'Bovine',
        sex: 'Female',
        genotypes: mockAnimalGenotypes['animal-004']
      },
      {
        id: 'animal-005',
        name: 'Simmental-001',
        internalNumber: 'RT-D-000005',
        species: 'Bovine',
        sex: 'Male',
        genotypes: mockAnimalGenotypes['animal-005']
      }
    ];

    // Filter animals that have compatible species
    return mockAnimals.filter(animal => panel.species.includes(animal.species));
  }

  async predictTraits(panelId: string, animalIds: string[]): Promise<PredictionResult[]> {
    await new Promise(resolve => setTimeout(resolve, 800));

    const panel = mockTraitPanels.find(p => p.id === panelId);
    if (!panel) {
      throw new Error(`Panel ${panelId} not found`);
    }

    const animals = await this.getAnimalsWithGenotypes(panelId);
    const filteredAnimals = animals.filter(animal => animalIds.includes(animal.id));

    const results: PredictionResult[] = [];

    for (const animal of filteredAnimals) {
      const predictions = await this.generatePredictionsForAnimal(animal, panel);
      const coverage = this.calculateCoverage(animal.genotypes || {}, panel);
      const overallScore = this.calculateOverallScore(predictions);

      const result: PredictionResult = {
        animalId: animal.id,
        animalName: animal.name,
        internalNumber: animal.internalNumber,
        species: animal.species,
        sex: animal.sex,
        predictions,
        overallScore,
        matchedSNPs: Object.keys(animal.genotypes || {}).length,
        totalPanelSNPs: panel.totalSNPs,
        coverage,
        lastPredictionDate: new Date().toISOString(),
        predictionHistory: this.predictionHistory.get(animal.id) || []
      };

      results.push(result);

      // Store predictions in history
      this.storePredictionHistory(animal.id, predictions);
    }

    return results;
  }

  private async generatePredictionsForAnimal(
    animal: AnimalData, 
    panel: TraitPanel
  ): Promise<TraitPrediction[]> {
    const predictions: TraitPrediction[] = [];
    const animalGenotypes = animal.genotypes || {};

    // Group SNPs by trait type
    const traitGroups = this.groupSNPsByTrait(panel);

    for (const [traitName, snps] of Object.entries(traitGroups)) {
      const traitPrediction = this.predictSingleTrait(
        animal,
        panel,
        traitName,
        snps,
        animalGenotypes
      );

      if (traitPrediction) {
        predictions.push(traitPrediction);
      }
    }

    return predictions;
  }

  private groupSNPsByTrait(panel: TraitPanel): Record<string, typeof panel.snps> {
    const groups: Record<string, typeof panel.snps> = {};

    panel.snps.forEach(snp => {
      const traitName = this.extractTraitName(snp.traitEffect);
      if (!groups[traitName]) {
        groups[traitName] = [];
      }
      groups[traitName].push(snp);
    });

    return groups;
  }

  private extractTraitName(traitEffect: string): string {
    // Extract trait name from effect description
    if (traitEffect.includes('Milk Production')) return 'Milk Production';
    if (traitEffect.includes('Fertility')) return 'Fertility';
    if (traitEffect.includes('Disease Resistance')) return 'Disease Resistance';
    if (traitEffect.includes('Coat Color')) return 'Coat Color';
    if (traitEffect.includes('Polled')) return 'Polled Status';
    if (traitEffect.includes('Meat Quality')) return 'Meat Quality';
    if (traitEffect.includes('Temperament')) return 'Temperament';
    if (traitEffect.includes('Feed Efficiency')) return 'Feed Efficiency';
    return 'Unknown Trait';
  }

  private predictSingleTrait(
    animal: AnimalData,
    panel: TraitPanel,
    traitName: string,
    snps: typeof panel.snps,
    animalGenotypes: Record<string, { genotype: string; callRate: number; qualityScore: number }>
  ): TraitPrediction | null {
    const genotypesUsed: AnimalGenotype[] = [];
    const traitValues: string[] = [];
    const confidenceScores: number[] = [];

    // Process each SNP for this trait
    for (const snp of snps) {
      const genotypeData = animalGenotypes[snp.snpId];
      if (!genotypeData) continue;

      const genotype = genotypeData.genotype;
      const mapping = snp.genotypeTraitMap.find(m => m.genotype === genotype);
      
      if (mapping) {
        genotypesUsed.push({
          snpId: snp.snpId,
          snpName: snp.snpName,
          genotype,
          callRate: genotypeData.callRate,
          qualityScore: genotypeData.qualityScore,
          platform: 'Illumina BeadChip' // Mock platform
        });

        traitValues.push(mapping.traitValue as string);
        
        // Calculate confidence based on quality and call rate
        const confidence = this.calculateSNPConfidence(
          genotypeData.qualityScore,
          genotypeData.callRate,
          snp.effectSize,
          snp.pValue || 0.001
        );
        confidenceScores.push(confidence);
      }
    }

    if (genotypesUsed.length === 0) return null;

    // Determine final prediction
    const finalPrediction = this.determineFinalPrediction(traitValues, confidenceScores);
    const averageConfidence = confidenceScores.reduce((a, b) => a + b, 0) / confidenceScores.length;

    const prediction: TraitPrediction = {
      id: `pred-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      animalId: animal.id,
      animalName: animal.name,
      internalNumber: animal.internalNumber,
      panelId: panel.id,
      panelName: panel.name,
      traitName,
      predictedValue: finalPrediction.value,
      traitCategory: finalPrediction.category,
      confidenceScore: Math.round(averageConfidence),
      predictionDate: new Date().toISOString(),
      genotypesUsed,
      predictionMethod: 'rule_based',
      status: 'pending'
    };

    return prediction;
  }

  private calculateSNPConfidence(
    qualityScore: number,
    callRate: number,
    effectSize: number,
    pValue: number
  ): number {
    // Weighted confidence calculation
    const qualityWeight = 0.3;
    const callRateWeight = 0.2;
    const effectSizeWeight = 0.3;
    const pValueWeight = 0.2;

    const qualityConfidence = (qualityScore / 100) * 100;
    const callRateConfidence = callRate * 100;
    const effectSizeConfidence = Math.min(effectSize * 200, 100); // Normalize effect size
    const pValueConfidence = Math.max(0, 100 - (pValue * 100000)); // Lower p-value = higher confidence

    const confidence = 
      (qualityConfidence * qualityWeight) +
      (callRateConfidence * callRateWeight) +
      (effectSizeConfidence * effectSizeWeight) +
      (pValueConfidence * pValueWeight);

    return Math.min(100, Math.max(0, confidence));
  }

  private determineFinalPrediction(
    traitValues: string[],
    confidenceScores: number[]
  ): { value: string; category: string } {
    // Count occurrences of each trait value
    const valueCounts: Record<string, { count: number; confidence: number }> = {};

    traitValues.forEach((value, index) => {
      if (!valueCounts[value]) {
        valueCounts[value] = { count: 0, confidence: 0 };
      }
      valueCounts[value].count++;
      valueCounts[value].confidence += confidenceScores[index];
    });

    // Find the most frequent value with highest confidence
    let bestValue = '';
    let bestScore = 0;

    Object.entries(valueCounts).forEach(([value, data]) => {
      const score = data.count * (data.confidence / data.count); // weighted by confidence
      if (score > bestScore) {
        bestScore = score;
        bestValue = value;
      }
    });

    return {
      value: bestValue,
      category: this.categorizeTraitValue(bestValue)
    };
  }

  private categorizeTraitValue(value: string): string {
    const lowerValue = value.toLowerCase();
    
    if (['high', 'excellent', 'superior', 'resistant', 'polled'].includes(lowerValue)) {
      return 'High';
    } else if (['medium', 'good', 'average', 'moderate'].includes(lowerValue)) {
      return 'Medium';
    } else if (['low', 'poor', 'susceptible', 'horned'].includes(lowerValue)) {
      return 'Low';
    } else {
      return value; // Return as-is for color values, etc.
    }
  }

  private calculateCoverage(
    animalGenotypes: Record<string, any>,
    panel: TraitPanel
  ): number {
    const panelSNPs = new Set(panel.snps.map(snp => snp.snpId));
    const animalSNPs = new Set(Object.keys(animalGenotypes));
    
    const intersection = new Set([...panelSNPs].filter(x => animalSNPs.has(x)));
    return (intersection.size / panelSNPs.size) * 100;
  }

  private calculateOverallScore(predictions: TraitPrediction[]): number {
    if (predictions.length === 0) return 0;
    
    const totalConfidence = predictions.reduce((sum, pred) => sum + pred.confidenceScore, 0);
    return Math.round(totalConfidence / predictions.length);
  }

  private storePredictionHistory(animalId: string, predictions: TraitPrediction[]): void {
    const existing = this.predictionHistory.get(animalId) || [];
    const updated = [...existing, ...predictions];
    this.predictionHistory.set(animalId, updated);
  }

  async getTraitHistory(animalId: string): Promise<TraitHistory> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const predictions = this.predictionHistory.get(animalId) || [];
    const panels = [...new Set(predictions.map(p => p.panelName))];
    const traits = [...new Set(predictions.map(p => p.traitName))];
    const averageConfidence = predictions.length > 0 
      ? predictions.reduce((sum, p) => sum + p.confidenceScore, 0) / predictions.length 
      : 0;

    return {
      animalId,
      predictions,
      summary: {
        totalPredictions: predictions.length,
        panels,
        traits,
        averageConfidence: Math.round(averageConfidence),
        lastUpdated: new Date().toISOString()
      }
    };
  }

  async getPredictionAnalytics(panelId: string): Promise<PredictionAnalytics> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const panel = mockTraitPanels.find(p => p.id === panelId);
    if (!panel) {
      throw new Error(`Panel ${panelId} not found`);
    }

    // Mock analytics data
    const totalPredictions = Math.floor(Math.random() * 200) + 50;
    const averageConfidence = Math.floor(Math.random() * 30) + 60;

    return {
      panelId,
      panelName: panel.name,
      totalPredictions,
      accuracy: panel.accuracy,
      confidence: {
        average: averageConfidence,
        distribution: {
          high: Math.floor(totalPredictions * 0.4),
          medium: Math.floor(totalPredictions * 0.45),
          low: Math.floor(totalPredictions * 0.15)
        }
      },
      traitDistribution: {
        'High Production': { count: 45, categories: { 'High': 25, 'Medium': 15, 'Low': 5 } },
        'Fertility': { count: 38, categories: { 'High': 18, 'Medium': 12, 'Low': 8 } },
        'Disease Resistance': { count: 42, categories: { 'Resistant': 22, 'Moderate': 15, 'Susceptible': 5 } }
      },
      speciesBreakdown: {
        'Bovine': totalPredictions * 0.8,
        'Ovine': totalPredictions * 0.15,
        'Caprine': totalPredictions * 0.05
      },
      monthlyTrends: [
        { month: '2024-01', predictions: 25, averageConfidence: 78 },
        { month: '2024-02', predictions: 32, averageConfidence: 81 },
        { month: '2024-03', predictions: 28, averageConfidence: 79 },
        { month: '2024-04', predictions: 35, averageConfidence: 83 },
        { month: '2024-05', predictions: 41, averageConfidence: 85 },
        { month: '2024-06', predictions: 38, averageConfidence: 82 }
      ]
    };
  }

  async exportPredictions(
    predictions: PredictionResult[],
    format: 'csv' | 'excel' | 'json' | 'pdf'
  ): Promise<{ data: string; filename: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `trait_predictions_${timestamp}.${format}`;

    switch (format) {
      case 'csv':
        const csvData = this.generateCSV(predictions);
        return { data: csvData, filename };
      
      case 'json':
        const jsonData = JSON.stringify(predictions, null, 2);
        return { data: jsonData, filename };
      
      default:
        // For Excel and PDF, return placeholder
        return { 
          data: `Export format ${format} not yet implemented`, 
          filename 
        };
    }
  }

  private generateCSV(predictions: PredictionResult[]): string {
    const headers = [
      'Animal ID',
      'Animal Name', 
      'Internal Number',
      'Species',
      'Sex',
      'Trait Name',
      'Predicted Value',
      'Confidence Score',
      'Panel Name',
      'Prediction Date',
      'Coverage %'
    ];

    const rows = [headers.join(',')];

    predictions.forEach(result => {
      result.predictions.forEach(prediction => {
        const row = [
          result.animalId,
          result.animalName,
          result.internalNumber,
          result.species,
          result.sex,
          prediction.traitName,
          prediction.predictedValue,
          prediction.confidenceScore,
          prediction.panelName,
          prediction.predictionDate.split('T')[0],
          result.coverage.toFixed(1)
        ];
        rows.push(row.join(','));
      });
    });

    return rows.join('\n');
  }

  async validatePrediction(
    predictionId: string,
    actualValue: string | number,
    validatedBy: string,
    notes?: string
  ): Promise<TraitValidation> {
    await new Promise(resolve => setTimeout(resolve, 300));

    // Find the prediction (mock implementation)
    const validation: TraitValidation = {
      predictionId,
      actualValue,
      validatedBy,
      validationDate: new Date().toISOString(),
      accuracy: Math.random() * 20 + 80, // Mock accuracy between 80-100%
      notes,
      method: 'phenotype_comparison'
    };

    this.validationData.set(predictionId, validation);
    return validation;
  }

  async searchPredictions(filter: PredictionFilter): Promise<PredictionResult[]> {
    await new Promise(resolve => setTimeout(resolve, 400));

    // Mock search implementation
    const allResults = await this.predictTraits(
      filter.panelId || 'panel-production-001',
      filter.animalIds || ['animal-001', 'animal-002', 'animal-003']
    );

    // Apply filters
    let filteredResults = allResults;

    if (filter.confidenceMin !== undefined) {
      filteredResults = filteredResults.filter(result => 
        result.overallScore >= filter.confidenceMin!
      );
    }

    if (filter.confidenceMax !== undefined) {
      filteredResults = filteredResults.filter(result => 
        result.overallScore <= filter.confidenceMax!
      );
    }

    if (filter.species) {
      filteredResults = filteredResults.filter(result => 
        result.species === filter.species
      );
    }

    return filteredResults;
  }

  // ML Model integration methods (for future use)
  async getAvailableMLModels(): Promise<any[]> {
    // Placeholder for future ML model integration
    return [
      {
        modelId: 'ml-production-v1',
        name: 'Production Traits ML Model',
        version: '1.0',
        accuracy: 0.89,
        status: 'training'
      }
    ];
  }

  async predictWithMLModel(
    modelId: string,
    animalData: any[],
    features: any[]
  ): Promise<any[]> {
    // Placeholder for future ML model predictions
    await new Promise(resolve => setTimeout(resolve, 1000));
    throw new Error('ML models not yet implemented');
  }
}

export const traitPredictionService = TraitPredictionService.getInstance(); 