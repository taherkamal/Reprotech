// Phenotype Catalog Service
// Comprehensive service for managing phenotypic traits and GWAS analysis

import {
  PhenotypeTrait,
  PhenotypeMeasurement,
  GWASAnalysis,
  GWASResult,
  BreedingValue,
  TraitAssociation,
  PhenotypeDashboardData,
  PhenotypeServiceResponse,
  GWASJobSubmission,
  PhenotypeSearch,
  PhenotypeFilter,
  PhenotypeCatalogConfig,
  TraitCategory,
  TraitDataType,
  TraitImportance,
  ValidationStatus,
  GWASModel,
  AnalysisStatus,
  AnalysisQuality,
  MeasurementFrequency,
  CorrelationType,
  EffectSize,
  ExportFormat
} from '../shared/types/phenotypeCatalog';

class PhenotypeCatalogService {
  private baseUrl = '/v1/phenotypes';
  private mockMode = false; // Using real API now

  // ============================================
  // TRAIT MANAGEMENT
  // ============================================

  async getTraits(filters?: PhenotypeFilter): Promise<PhenotypeServiceResponse<PhenotypeTrait[]>> {
    if (this.mockMode) {
      return {
        success: true,
        data: this.generateMockTraits(filters),
        metadata: {
          totalCount: 150,
          pageCount: 15,
          currentPage: 1,
          hasNext: true,
          hasPrevious: false
        }
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/traits`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch traits'
      };
    }
  }

  async getTrait(id: string): Promise<PhenotypeServiceResponse<PhenotypeTrait>> {
    if (this.mockMode) {
      const trait = this.generateMockTraits().find(t => t.id === id);
      return {
        success: !!trait,
        data: trait,
        error: trait ? undefined : 'Trait not found'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/traits/${id}`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch trait'
      };
    }
  }

  async createTrait(trait: Omit<PhenotypeTrait, 'id' | 'lastUpdated'>): Promise<PhenotypeServiceResponse<PhenotypeTrait>> {
    if (this.mockMode) {
      const newTrait: PhenotypeTrait = {
        ...trait,
        id: `trait_${Date.now()}`,
        lastUpdated: new Date().toISOString()
      };
      return {
        success: true,
        data: newTrait,
        message: 'Trait created successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/traits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trait)
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to create trait'
      };
    }
  }

  async updateTrait(id: string, updates: Partial<PhenotypeTrait>): Promise<PhenotypeServiceResponse<PhenotypeTrait>> {
    if (this.mockMode) {
      const existingTrait = this.generateMockTraits().find(t => t.id === id);
      if (!existingTrait) {
        return {
          success: false,
          error: 'Trait not found'
        };
      }

      const updatedTrait = {
        ...existingTrait,
        ...updates,
        lastUpdated: new Date().toISOString()
      };

      return {
        success: true,
        data: updatedTrait,
        message: 'Trait updated successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/traits/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to update trait'
      };
    }
  }

  // ============================================
  // PHENOTYPE MEASUREMENTS
  // ============================================

  async getMeasurements(animalId?: string, traitId?: string): Promise<PhenotypeServiceResponse<PhenotypeMeasurement[]>> {
    if (this.mockMode) {
      return {
        success: true,
        data: this.generateMockMeasurements(animalId, traitId),
        metadata: {
          totalCount: 2850,
          pageCount: 29,
          currentPage: 1,
          hasNext: true,
          hasPrevious: false
        }
      };
    }

    try {
      const params = new URLSearchParams();
      if (animalId) params.append('animalId', animalId);
      if (traitId) params.append('traitId', traitId);

      const response = await fetch(`${this.baseUrl}/measurements?${params}`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch measurements'
      };
    }
  }

  async createMeasurement(measurement: Omit<PhenotypeMeasurement, 'id' | 'createdAt' | 'updatedAt'>): Promise<PhenotypeServiceResponse<PhenotypeMeasurement>> {
    if (this.mockMode) {
      const newMeasurement: PhenotypeMeasurement = {
        ...measurement,
        id: `meas_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1
      };
      return {
        success: true,
        data: newMeasurement,
        message: 'Measurement recorded successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/measurements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(measurement)
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to create measurement'
      };
    }
  }

  // ============================================
  // GWAS ANALYSIS
  // ============================================

  async getGWASAnalyses(traitId?: string): Promise<PhenotypeServiceResponse<GWASAnalysis[]>> {
    if (this.mockMode) {
      return {
        success: true,
        data: this.generateMockGWASAnalyses(traitId),
        metadata: {
          totalCount: 45,
          pageCount: 5,
          currentPage: 1,
          hasNext: true,
          hasPrevious: false
        }
      };
    }

    try {
      const params = new URLSearchParams();
      if (traitId) params.append('traitId', traitId);

      const response = await fetch(`${this.baseUrl}/gwas-analyses?${params}`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch GWAS analyses'
      };
    }
  }

  async submitGWASJob(job: GWASJobSubmission): Promise<PhenotypeServiceResponse<GWASAnalysis>> {
    if (this.mockMode) {
      const analysis: GWASAnalysis = {
        id: `gwas_${Date.now()}`,
        name: job.analysisName,
        description: job.description,
        traitId: job.traitId,
        traitName: `Mock Trait for ${job.traitId}`,
        analysisDate: new Date().toISOString(),
        software: 'GEMMA',
        version: '0.98.5',
        model: job.model,
        covariates: job.covariates,
        populationStructure: job.populationStructure,
        kinshipCorrection: job.kinshipCorrection,
        sampleSize: Math.floor(Math.random() * 500) + 200,
        snpCount: Math.floor(Math.random() * 50000) + 25000,
        mafThreshold: job.filters.mafThreshold,
        callRateThreshold: job.filters.callRateThreshold,
        hweThreshold: job.filters.hweThreshold,
        significantAssociations: Math.floor(Math.random() * 50) + 5,
        genomicInflationFactor: 1.02 + Math.random() * 0.08,
        heritability: Math.random() * 0.8 + 0.1,
        geneticVariance: Math.random() * 100 + 20,
        analysisQuality: AnalysisQuality.GOOD,
        validationMethod: 'Cross-validation',
        crossValidationR2: Math.random() * 0.3 + 0.6,
        resultsFile: `results_${Date.now()}.txt`,
        manhattanPlot: `manhattan_${Date.now()}.png`,
        qqPlot: `qq_${Date.now()}.png`,
        summaryReport: `summary_${Date.now()}.pdf`,
        status: AnalysisStatus.PENDING
      };

      return {
        success: true,
        data: analysis,
        message: 'GWAS analysis job submitted successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/gwas-analyses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(job)
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to submit GWAS job'
      };
    }
  }

  async getGWASResults(analysisId: string, significantOnly: boolean = false): Promise<PhenotypeServiceResponse<GWASResult[]>> {
    if (this.mockMode) {
      return {
        success: true,
        data: this.generateMockGWASResults(analysisId, significantOnly),
        metadata: {
          totalCount: significantOnly ? 28 : 75000,
          pageCount: significantOnly ? 1 : 750,
          currentPage: 1,
          hasNext: !significantOnly,
          hasPrevious: false
        }
      };
    }

    try {
      const params = new URLSearchParams();
      if (significantOnly) params.append('significantOnly', 'true');

      const response = await fetch(`${this.baseUrl}/gwas-analyses/${analysisId}/results?${params}`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch GWAS results'
      };
    }
  }

  // ============================================
  // BREEDING VALUES
  // ============================================

  async getBreedingValues(animalId?: string, traitId?: string): Promise<PhenotypeServiceResponse<BreedingValue[]>> {
    if (this.mockMode) {
      return {
        success: true,
        data: this.generateMockBreedingValues(animalId, traitId),
        metadata: {
          totalCount: 1250,
          pageCount: 13,
          currentPage: 1,
          hasNext: true,
          hasPrevious: false
        }
      };
    }

    try {
      const params = new URLSearchParams();
      if (animalId) params.append('animalId', animalId);
      if (traitId) params.append('traitId', traitId);

      const response = await fetch(`${this.baseUrl}/breeding-values?${params}`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch breeding values'
      };
    }
  }

  // ============================================
  // STATISTICAL ANALYSIS
  // ============================================

  async calculateTraitCorrelations(traitIds: string[]): Promise<PhenotypeServiceResponse<TraitAssociation[]>> {
    if (this.mockMode) {
      const correlations: TraitAssociation[] = [];
      
      for (let i = 0; i < traitIds.length; i++) {
        for (let j = i + 1; j < traitIds.length; j++) {
          const correlation = (Math.random() - 0.5) * 2; // -1 to 1
          const pValue = Math.random() * 0.1;
          
          correlations.push({
            id: `corr_${traitIds[i]}_${traitIds[j]}`,
            trait1Id: traitIds[i],
            trait2Id: traitIds[j],
            correlationType: CorrelationType.GENETIC,
            correlation,
            pValue,
            confidenceInterval: {
              lower: correlation - 0.15,
              upper: correlation + 0.15
            },
            sampleSize: Math.floor(Math.random() * 300) + 100,
            adjustedPValue: pValue * traitIds.length,
            effectSize: Math.abs(correlation) > 0.7 ? EffectSize.LARGE : 
                       Math.abs(correlation) > 0.5 ? EffectSize.MEDIUM : 
                       Math.abs(correlation) > 0.3 ? EffectSize.SMALL : EffectSize.NEGLIGIBLE,
            biologicalBasis: 'Computed from genomic and phenotypic data',
            literature: []
          });
        }
      }

      return {
        success: true,
        data: correlations,
        message: 'Trait correlations calculated successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/correlations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ traitIds })
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to calculate correlations'
      };
    }
  }

  async calculateHeritability(traitId: string): Promise<PhenotypeServiceResponse<number>> {
    if (this.mockMode) {
      // Simulate heritability calculation based on trait type
      const heritability = Math.random() * 0.8 + 0.1; // 0.1 to 0.9
      
      return {
        success: true,
        data: heritability,
        message: 'Heritability calculated successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/traits/${traitId}/heritability`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to calculate heritability'
      };
    }
  }

  // ============================================
  // SEARCH AND FILTERING
  // ============================================

  async searchTraits(search: PhenotypeSearch): Promise<PhenotypeServiceResponse<PhenotypeTrait[]>> {
    if (this.mockMode) {
      let traits = this.generateMockTraits();
      
      // Apply search filters
      if (search.searchTerm) {
        const term = search.searchTerm.toLowerCase();
        traits = traits.filter(trait => 
          trait.name.toLowerCase().includes(term) ||
          trait.description.toLowerCase().includes(term)
        );
      }

      if (search.categories.length > 0) {
        traits = traits.filter(trait => search.categories.includes(trait.category));
      }

      if (search.species.length > 0) {
        traits = traits.filter(trait => 
          trait.species.some(species => search.species.includes(species))
        );
      }

      if (search.dataTypes.length > 0) {
        traits = traits.filter(trait => search.dataTypes.includes(trait.dataType));
      }

      if (search.importance.length > 0) {
        traits = traits.filter(trait => search.importance.includes(trait.traitImportance));
      }

      return {
        success: true,
        data: traits,
        metadata: {
          totalCount: traits.length,
          pageCount: Math.ceil(traits.length / 10),
          currentPage: 1,
          hasNext: traits.length > 10,
          hasPrevious: false
        }
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(search)
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to search traits'
      };
    }
  }

  // ============================================
  // DASHBOARD AND ANALYTICS
  // ============================================

  async getDashboardData(): Promise<PhenotypeServiceResponse<PhenotypeDashboardData>> {
    if (this.mockMode) {
      const dashboardData: PhenotypeDashboardData = {
        totalTraits: 156,
        totalMeasurements: 28450,
        totalAnimals: 2180,
        completedGWAS: 45,
        recentMeasurements: this.generateMockMeasurements().slice(0, 10),
        recentAnalyses: this.generateMockGWASAnalyses().slice(0, 5),
        pendingAnalyses: 3,
        dataQualityScore: 94.2,
        measurementReliability: 96.8,
        outlierPercentage: 2.1,
        missingDataPercentage: 1.8,
        traitsByCategory: {
          [TraitCategory.PRODUCTION]: 35,
          [TraitCategory.REPRODUCTION]: 28,
          [TraitCategory.HEALTH]: 22,
          [TraitCategory.CONFORMATION]: 18,
          [TraitCategory.BEHAVIOR]: 12,
          [TraitCategory.FEED_EFFICIENCY]: 15,
          [TraitCategory.DISEASE_RESISTANCE]: 8,
          [TraitCategory.MILK_COMPOSITION]: 6,
          [TraitCategory.MEAT_QUALITY]: 4,
          [TraitCategory.WOOL_FIBER]: 3,
          [TraitCategory.EGG_PRODUCTION]: 2,
          [TraitCategory.GROWTH]: 2,
          [TraitCategory.LONGEVITY]: 1,
          [TraitCategory.ENVIRONMENTAL_ADAPTATION]: 0
        },
        measurementsBySpecies: {
          'BOVINE': 12500,
          'CAMEL': 8200,
          'OVINE': 4800,
          'EQUINE': 2950
        },
        significantAssociations: 287,
        averageHeritability: 0.42,
        topAssociatedTraits: [
          { traitId: 'milk_yield', traitName: 'Milk Yield', associationCount: 45 },
          { traitId: 'growth_rate', traitName: 'Growth Rate', associationCount: 38 },
          { traitId: 'disease_resistance', traitName: 'Disease Resistance', associationCount: 32 },
          { traitId: 'fertility', traitName: 'Fertility Index', associationCount: 28 },
          { traitId: 'feed_conversion', traitName: 'Feed Conversion', associationCount: 24 }
        ],
        monthlyMeasurements: [
          { month: 'Jan', count: 2850 },
          { month: 'Feb', count: 2950 },
          { month: 'Mar', count: 3100 },
          { month: 'Apr', count: 2980 },
          { month: 'May', count: 3200 },
          { month: 'Jun', count: 3150 }
        ],
        qualityTrends: [
          { month: 'Jan', reliability: 95.2, accuracy: 94.8 },
          { month: 'Feb', reliability: 95.8, accuracy: 95.1 },
          { month: 'Mar', reliability: 96.1, accuracy: 95.5 },
          { month: 'Apr', reliability: 96.3, accuracy: 95.8 },
          { month: 'May', reliability: 96.8, accuracy: 96.2 },
          { month: 'Jun', reliability: 97.1, accuracy: 96.5 }
        ]
      };

      return {
        success: true,
        data: dashboardData,
        message: 'Dashboard data loaded successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/dashboard`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch dashboard data'
      };
    }
  }

  // ============================================
  // EXPORT FUNCTIONALITY
  // ============================================

  async exportData(format: ExportFormat, filters?: any): Promise<PhenotypeServiceResponse<Blob>> {
    if (this.mockMode) {
      // Generate mock export data
      let content = '';
      
      switch (format) {
        case ExportFormat.CSV:
          content = 'Trait ID,Trait Name,Category,Heritability,Measurements\n';
          const traits = this.generateMockTraits();
          traits.forEach(trait => {
            content += `${trait.id},${trait.name},${trait.category},${trait.heritability || 'N/A'},${Math.floor(Math.random() * 100)}\n`;
          });
          break;
        case ExportFormat.JSON:
          content = JSON.stringify(this.generateMockTraits(), null, 2);
          break;
        default:
          content = 'Export format not supported in mock mode';
      }

      const blob = new Blob([content], { type: 'text/plain' });
      
      return {
        success: true,
        data: blob,
        message: 'Data exported successfully'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, filters })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        return {
          success: true,
          data: blob
        };
      } else {
        return {
          success: false,
          error: 'Export failed'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Failed to export data'
      };
    }
  }

  // ============================================
  // MOCK DATA GENERATORS
  // ============================================

  private generateMockTraits(filters?: PhenotypeFilter): PhenotypeTrait[] {
    const traits: PhenotypeTrait[] = [
      {
        id: 'milk_yield',
        name: 'Milk Yield',
        category: TraitCategory.PRODUCTION,
        subcategory: 'Lactation Performance',
        description: 'Total milk production per lactation period',
        unit: 'liters',
        dataType: TraitDataType.CONTINUOUS,
        valueRange: { min: 2000, max: 12000 },
        measurementMethod: 'Daily milk recording',
        measurementFrequency: MeasurementFrequency.DAILY,
        measurementTiming: ['Morning', 'Evening'],
        ageAtMeasurement: { min: 24, max: 120, unit: 'months' },
        heritability: 0.35,
        geneticVariance: 850000,
        environmentalVariance: 1580000,
        breedingValue: 156.8,
        measurementPrecision: 0.95,
        repeatability: 0.85,
        reliability: 0.92,
        traitImportance: TraitImportance.CRITICAL,
        economicValue: 2500,
        breedingObjective: true,
        selectionIndex: 0.85,
        species: ['BOVINE', 'CAMEL'],
        breeds: ['Holstein', 'Jersey', 'Dromedary'],
        standardReference: 'ICAR Guidelines 2023',
        lastUpdated: '2024-01-15T10:30:00Z',
        createdBy: 'Dr. Sarah Johnson',
        validationStatus: ValidationStatus.VALIDATED
      },
      {
        id: 'growth_rate',
        name: 'Average Daily Gain',
        category: TraitCategory.GROWTH,
        subcategory: 'Weight Gain',
        description: 'Average daily weight gain from birth to weaning',
        unit: 'kg/day',
        dataType: TraitDataType.CONTINUOUS,
        valueRange: { min: 0.5, max: 2.5 },
        measurementMethod: 'Weekly weighing',
        measurementFrequency: MeasurementFrequency.WEEKLY,
        measurementTiming: ['Morning before feeding'],
        ageAtMeasurement: { min: 1, max: 8, unit: 'months' },
        heritability: 0.42,
        geneticVariance: 0.028,
        environmentalVariance: 0.039,
        measurementPrecision: 0.98,
        repeatability: 0.78,
        reliability: 0.89,
        traitImportance: TraitImportance.HIGH,
        economicValue: 1800,
        breedingObjective: true,
        selectionIndex: 0.72,
        species: ['BOVINE', 'OVINE', 'CAMEL'],
        breeds: ['Angus', 'Hereford', 'Merino'],
        standardReference: 'BIF Guidelines 2023',
        lastUpdated: '2024-01-10T14:20:00Z',
        createdBy: 'Dr. Ahmed Al-Rashid',
        validationStatus: ValidationStatus.VALIDATED
      },
      {
        id: 'fertility_index',
        name: 'Fertility Index',
        category: TraitCategory.REPRODUCTION,
        subcategory: 'Reproductive Performance',
        description: 'Composite fertility score based on conception rate and calving interval',
        unit: 'index',
        dataType: TraitDataType.SCORE,
        valueRange: { min: 0, max: 100 },
        measurementMethod: 'Breeding record analysis',
        measurementFrequency: MeasurementFrequency.YEARLY,
        measurementTiming: ['Post-calving assessment'],
        ageAtMeasurement: { min: 18, max: 180, unit: 'months' },
        heritability: 0.15,
        geneticVariance: 125,
        environmentalVariance: 708,
        measurementPrecision: 0.88,
        repeatability: 0.65,
        reliability: 0.82,
        traitImportance: TraitImportance.CRITICAL,
        economicValue: 3200,
        breedingObjective: true,
        selectionIndex: 0.68,
        species: ['BOVINE', 'EQUINE', 'CAMEL'],
        breeds: ['Holstein', 'Arabian', 'Dromedary'],
        standardReference: 'INTERBULL 2023',
        lastUpdated: '2024-01-08T09:15:00Z',
        createdBy: 'Dr. Fatima Al-Zahra',
        validationStatus: ValidationStatus.VALIDATED
      },
      {
        id: 'disease_resistance',
        name: 'Disease Resistance Score',
        category: TraitCategory.DISEASE_RESISTANCE,
        subcategory: 'Immune Response',
        description: 'Composite score for resistance to common diseases',
        unit: 'score',
        dataType: TraitDataType.ORDINAL,
        valueRange: { min: 1, max: 5 },
        measurementMethod: 'Clinical assessment and antibody titers',
        measurementFrequency: MeasurementFrequency.YEARLY,
        measurementTiming: ['Annual health check'],
        ageAtMeasurement: { min: 12, max: 120, unit: 'months' },
        heritability: 0.28,
        geneticVariance: 0.68,
        environmentalVariance: 1.75,
        measurementPrecision: 0.85,
        repeatability: 0.72,
        reliability: 0.78,
        traitImportance: TraitImportance.HIGH,
        economicValue: 2100,
        breedingObjective: true,
        selectionIndex: 0.55,
        species: ['BOVINE', 'OVINE', 'CAMEL'],
        breeds: ['Holstein', 'Merino', 'Dromedary'],
        standardReference: 'WHO Animal Health 2023',
        lastUpdated: '2024-01-12T16:45:00Z',
        createdBy: 'Dr. Mohammed Hassan',
        validationStatus: ValidationStatus.VALIDATED
      },
      {
        id: 'feed_conversion',
        name: 'Feed Conversion Ratio',
        category: TraitCategory.FEED_EFFICIENCY,
        subcategory: 'Feed Utilization',
        description: 'Ratio of feed consumed to weight gain',
        unit: 'kg feed/kg gain',
        dataType: TraitDataType.RATIO,
        valueRange: { min: 4.0, max: 12.0 },
        measurementMethod: 'Individual feed intake measurement',
        measurementFrequency: MeasurementFrequency.DAILY,
        measurementTiming: ['Feed weighing'],
        ageAtMeasurement: { min: 3, max: 24, unit: 'months' },
        heritability: 0.38,
        geneticVariance: 1.2,
        environmentalVariance: 2.0,
        measurementPrecision: 0.92,
        repeatability: 0.88,
        reliability: 0.91,
        traitImportance: TraitImportance.HIGH,
        economicValue: 1950,
        breedingObjective: true,
        selectionIndex: 0.64,
        species: ['BOVINE', 'OVINE'],
        breeds: ['Angus', 'Suffolk'],
        standardReference: 'NFACC Guidelines 2023',
        lastUpdated: '2024-01-14T11:30:00Z',
        createdBy: 'Dr. Sarah Johnson',
        validationStatus: ValidationStatus.VALIDATED
      }
    ];

    // Apply filters if provided
    if (filters) {
      return traits.filter(trait => {
        if (filters.categories.length > 0 && !filters.categories.includes(trait.category)) return false;
        if (filters.species.length > 0 && !trait.species.some(s => filters.species.includes(s))) return false;
        if (filters.importanceLevel.length > 0 && !filters.importanceLevel.includes(trait.traitImportance)) return false;
        if (filters.validationStatus.length > 0 && !filters.validationStatus.includes(trait.validationStatus)) return false;
        return true;
      });
    }

    return traits;
  }

  private generateMockMeasurements(animalId?: string, traitId?: string): PhenotypeMeasurement[] {
    const measurements: PhenotypeMeasurement[] = [];
    const animalIds = animalId ? [animalId] : Array.from({ length: 20 }, (_, i) => `animal_${i + 1}`);
    const traitIds = traitId ? [traitId] : ['milk_yield', 'growth_rate', 'fertility_index', 'disease_resistance', 'feed_conversion'];

    animalIds.forEach(aId => {
      traitIds.forEach(tId => {
        for (let i = 0; i < Math.floor(Math.random() * 10) + 1; i++) {
          const measurementDate = new Date();
          measurementDate.setDate(measurementDate.getDate() - Math.floor(Math.random() * 365));

          measurements.push({
            id: `meas_${aId}_${tId}_${i}`,
            animalId: aId,
            traitId: tId,
            value: this.generateTraitValue(tId),
            measurementDate: measurementDate.toISOString(),
            ageAtMeasurement: Math.floor(Math.random() * 60) + 12,
            ageUnit: 'months',
            measurementConditions: {
              environment: Math.random() > 0.5 ? 'Indoor' : 'Pasture',
              season: ['Spring', 'Summer', 'Autumn', 'Winter'][Math.floor(Math.random() * 4)],
              temperature: Math.floor(Math.random() * 30) + 15,
              humidity: Math.floor(Math.random() * 40) + 40,
              feedingStatus: Math.random() > 0.5 ? 'Fed' : 'Fasted'
            },
            measurementAccuracy: 0.85 + Math.random() * 0.15,
            measurementReliability: 0.80 + Math.random() * 0.20,
            outlierFlag: Math.random() < 0.05,
            validationNotes: '',
            measuredBy: ['Dr. Johnson', 'Dr. Hassan', 'Tech. Smith'][Math.floor(Math.random() * 3)],
            equipment: ['Scale-A', 'Meter-B', 'Device-C'][Math.floor(Math.random() * 3)],
            methodology: 'Standard protocol',
            notes: '',
            createdAt: measurementDate.toISOString(),
            updatedAt: measurementDate.toISOString(),
            version: 1
          });
        }
      });
    });

    return measurements.slice(0, 100); // Limit for performance
  }

  private generateMockGWASAnalyses(traitId?: string): GWASAnalysis[] {
    const traitIds = traitId ? [traitId] : ['milk_yield', 'growth_rate', 'fertility_index', 'disease_resistance', 'feed_conversion'];
    const analyses: GWASAnalysis[] = [];

    traitIds.forEach(tId => {
      for (let i = 0; i < 3; i++) {
        const analysisDate = new Date();
        analysisDate.setDate(analysisDate.getDate() - Math.floor(Math.random() * 90));

        analyses.push({
          id: `gwas_${tId}_${i}`,
          name: `GWAS Analysis ${i + 1} for ${tId}`,
          description: `Genome-wide association study for ${tId} trait`,
          traitId: tId,
          traitName: tId.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
          analysisDate: analysisDate.toISOString(),
          software: ['GEMMA', 'GCTA', 'PLINK'][Math.floor(Math.random() * 3)],
          version: '1.0.0',
          model: [GWASModel.LINEAR_MIXED, GWASModel.GEMMA, GWASModel.GCTA][Math.floor(Math.random() * 3)],
          covariates: ['Age', 'Sex', 'Farm'],
          populationStructure: Math.random() > 0.5,
          kinshipCorrection: Math.random() > 0.3,
          sampleSize: Math.floor(Math.random() * 500) + 200,
          snpCount: Math.floor(Math.random() * 50000) + 25000,
          mafThreshold: 0.05,
          callRateThreshold: 0.95,
          hweThreshold: 0.001,
          significantAssociations: Math.floor(Math.random() * 50) + 5,
          genomicInflationFactor: 1.0 + Math.random() * 0.15,
          heritability: Math.random() * 0.8 + 0.1,
          geneticVariance: Math.random() * 100 + 20,
          analysisQuality: [AnalysisQuality.EXCELLENT, AnalysisQuality.GOOD, AnalysisQuality.ACCEPTABLE][Math.floor(Math.random() * 3)],
          validationMethod: 'Cross-validation',
          crossValidationR2: Math.random() * 0.3 + 0.6,
          resultsFile: `results_${tId}_${i}.txt`,
          manhattanPlot: `manhattan_${tId}_${i}.png`,
          qqPlot: `qq_${tId}_${i}.png`,
          summaryReport: `summary_${tId}_${i}.pdf`,
          status: [AnalysisStatus.COMPLETED, AnalysisStatus.RUNNING, AnalysisStatus.PENDING][Math.floor(Math.random() * 3)],
          completedAt: Math.random() > 0.3 ? analysisDate.toISOString() : undefined
        });
      }
    });

    return analyses;
  }

  private generateMockGWASResults(analysisId: string, significantOnly: boolean): GWASResult[] {
    const results: GWASResult[] = [];
    const chromosomes = Array.from({ length: 29 }, (_, i) => (i + 1).toString());
    const resultCount = significantOnly ? 28 : 100;

    for (let i = 0; i < resultCount; i++) {
      const chromosome = chromosomes[Math.floor(Math.random() * chromosomes.length)];
      const position = Math.floor(Math.random() * 100000000);
      const pValue = significantOnly ? Math.random() * 0.00001 : Math.random();
      const beta = (Math.random() - 0.5) * 2;

      results.push({
        id: `result_${analysisId}_${i}`,
        analysisId,
        chromosome,
        position,
        snpId: `rs${Math.floor(Math.random() * 10000000)}`,
        alleleA: ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)],
        alleleB: ['A', 'T', 'G', 'C'][Math.floor(Math.random() * 4)],
        maf: Math.random() * 0.5,
        beta,
        standardError: Math.random() * 0.5,
        pValue,
        adjustedPValue: pValue * 100,
        effectSize: Math.abs(beta),
        confidenceInterval: {
          lower: beta - 0.2,
          upper: beta + 0.2
        },
        tStatistic: beta / (Math.random() * 0.5),
        degreesOfFreedom: Math.floor(Math.random() * 100) + 50,
        geneId: Math.random() > 0.7 ? `GENE${Math.floor(Math.random() * 10000)}` : undefined,
        geneName: Math.random() > 0.7 ? `GeneName${Math.floor(Math.random() * 1000)}` : undefined,
        geneDistance: Math.floor(Math.random() * 50000),
        callRate: 0.95 + Math.random() * 0.05,
        hweP: Math.random() * 0.1
      });
    }

    return results;
  }

  private generateMockBreedingValues(animalId?: string, traitId?: string): BreedingValue[] {
    const values: BreedingValue[] = [];
    const animalIds = animalId ? [animalId] : Array.from({ length: 50 }, (_, i) => `animal_${i + 1}`);
    const traitIds = traitId ? [traitId] : ['milk_yield', 'growth_rate', 'fertility_index', 'disease_resistance', 'feed_conversion'];

    animalIds.forEach(aId => {
      traitIds.forEach(tId => {
        const ebv = (Math.random() - 0.5) * 200;
        const accuracy = Math.random() * 0.4 + 0.6;

        values.push({
          id: `bv_${aId}_${tId}`,
          animalId: aId,
          traitId: tId,
          estimatedBreedingValue: ebv,
          accuracy,
          reliability: accuracy * 0.9,
          confidenceInterval: {
            lower: ebv - 50,
            upper: ebv + 50
          },
          genomicBreedingValue: ebv + (Math.random() - 0.5) * 20,
          genomicAccuracy: accuracy + Math.random() * 0.1,
          model: ['BLUP', 'GBLUP', 'ssGBLUP'][Math.floor(Math.random() * 3)],
          evaluationDate: new Date().toISOString(),
          dataPoints: Math.floor(Math.random() * 20) + 5,
          relatives: Math.floor(Math.random() * 100) + 10,
          percentileRank: Math.random() * 100,
          breed: ['Holstein', 'Angus', 'Merino'][Math.floor(Math.random() * 3)],
          contemporary: 'Contemporary Group 1',
          economicValue: ebv * (Math.random() * 10 + 5),
          selectionIndex: Math.random() * 100
        });
      });
    });

    return values.slice(0, 100); // Limit for performance
  }

  private generateTraitValue(traitId: string): number {
    switch (traitId) {
      case 'milk_yield':
        return Math.floor(Math.random() * 8000) + 3000; // 3000-11000 liters
      case 'growth_rate':
        return Math.round((Math.random() * 1.8 + 0.7) * 100) / 100; // 0.7-2.5 kg/day
      case 'fertility_index':
        return Math.floor(Math.random() * 80) + 20; // 20-100 index
      case 'disease_resistance':
        return Math.floor(Math.random() * 5) + 1; // 1-5 score
      case 'feed_conversion':
        return Math.round((Math.random() * 6 + 5) * 100) / 100; // 5-11 kg feed/kg gain
      default:
        return Math.random() * 100;
    }
  }
}

export const phenotypeCatalogService = new PhenotypeCatalogService(); 