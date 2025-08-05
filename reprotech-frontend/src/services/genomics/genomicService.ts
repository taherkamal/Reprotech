import { 
  GenotypeRecord, 
  PhenotypeRecord, 
  SNPPanel, 
  KinshipMatrix, 
  PredictionScore, 
  ParentageResult,
  BreedingValue,
  GenomicSelection,
  GWASResult,
  PCAResult,
  QualityControlMetrics,
  GenomicAnalysisJob
} from '@/shared/types/genomics';

// Import mock data
import { mockGenotypeData, getGenotypesByPanel, getGenotypesBySpecies, getGenotypesByAnimals } from '@/mocks/genomics/mockGenotypeData';
import { mockPhenotypeData, getPhenotypesByTrait, getPhenotypesBySpecies, getPhenotypesByAnimals, getAvailableTraits } from '@/mocks/genomics/mockPhenotypeData';
import { mockSnpPanels, getPanelsBySpecies, getPanelsByApplication, getPanelById } from '@/mocks/genomics/mockSnpPanels';
import { mockKinshipMatrix, getKinshipMatrixForAnimals, getRelatedAnimals, getCloseRelatives } from '@/mocks/genomics/mockKinshipMatrix';
import { mockParentageResults, getParentageResult, simulateParentageAnalysis, getParentageStatistics } from '@/mocks/genomics/mockParentageResults';
import { mockPredictionData, mockBreedingValues, mockGenomicSelection, getPredictionsByAnimal, getBreedingValuesByAnimal } from '@/mocks/genomics/mockPredictionData';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const genomicService = {
  // Genotype Data Management
  loadGenotypeData: async (animalIds: string[], panelId?: string): Promise<GenotypeRecord[]> => {
    await delay(500);
    let data = mockGenotypeData;
    
    if (animalIds.length > 0) {
      data = getGenotypesByAnimals(animalIds);
    }
    
    if (panelId) {
      data = getGenotypesByPanel(panelId);
    }
    
    return data;
  },

  loadGenotypeBySpecies: async (species: string): Promise<GenotypeRecord[]> => {
    await delay(300);
    return getGenotypesBySpecies(species);
  },

  // Phenotype Data Management
  loadPhenotypeData: async (traitIds?: string[]): Promise<PhenotypeRecord[]> => {
    await delay(400);
    if (traitIds && traitIds.length > 0) {
      return mockPhenotypeData.filter(record => traitIds.includes(record.trait));
    }
    return mockPhenotypeData;
  },

  loadPhenotypeByAnimals: async (animalIds: string[]): Promise<PhenotypeRecord[]> => {
    await delay(300);
    return getPhenotypesByAnimals(animalIds);
  },

  loadPhenotypeByTrait: async (trait: string): Promise<PhenotypeRecord[]> => {
    await delay(300);
    return getPhenotypesByTrait(trait);
  },

  getAvailableTraits: async (): Promise<string[]> => {
    await delay(200);
    return getAvailableTraits();
  },

  // SNP Panel Management
  getAvailablePanels: async (): Promise<SNPPanel[]> => {
    await delay(300);
    return mockSnpPanels;
  },

  getPanelsBySpecies: async (species: string): Promise<SNPPanel[]> => {
    await delay(300);
    return getPanelsBySpecies(species);
  },

  getPanelsByApplication: async (application: string): Promise<SNPPanel[]> => {
    await delay(300);
    return getPanelsByApplication(application);
  },

  getPanelById: async (panelId: string): Promise<SNPPanel | undefined> => {
    await delay(200);
    return getPanelById(panelId);
  },

  // Kinship Analysis
  getKinshipMatrix: async (animalIds: string[]): Promise<KinshipMatrix> => {
    await delay(800);
    return getKinshipMatrixForAnimals(animalIds);
  },

  getRelatedAnimals: async (animalId: string, minCoefficient: number = 0.1): Promise<{ animalId: string; coefficient: number }[]> => {
    await delay(600);
    return getRelatedAnimals(animalId, minCoefficient);
  },

  getCloseRelatives: async (animalId: string): Promise<{ animalId: string; coefficient: number; relationship: string }[]> => {
    await delay(600);
    return getCloseRelatives(animalId);
  },

  // Prediction Services
  getPredictionScores: async (animalIds: string[]): Promise<PredictionScore[]> => {
    await delay(700);
    return mockPredictionData.filter(prediction => animalIds.includes(prediction.animalId));
  },

  getPredictionsByAnimal: async (animalId: string): Promise<PredictionScore[]> => {
    await delay(500);
    return getPredictionsByAnimal(animalId);
  },

  getBreedingValues: async (animalIds: string[]): Promise<BreedingValue[]> => {
    await delay(600);
    return mockBreedingValues.filter(value => animalIds.includes(value.animalId));
  },

  getBreedingValuesByAnimal: async (animalId: string): Promise<BreedingValue[]> => {
    await delay(500);
    return getBreedingValuesByAnimal(animalId);
  },

  getGenomicSelection: async (animalIds: string[]): Promise<GenomicSelection[]> => {
    await delay(600);
    return mockGenomicSelection.filter(selection => animalIds.includes(selection.animalId));
  },

  // Parentage Analysis
  simulateParentage: async (childId: string, possibleParents: string[]): Promise<ParentageResult> => {
    await delay(1000);
    return simulateParentageAnalysis(childId, possibleParents);
  },

  getParentageResult: async (childId: string): Promise<ParentageResult | undefined> => {
    await delay(400);
    return getParentageResult(childId);
  },

  getParentageStatistics: async (): Promise<any> => {
    await delay(300);
    return getParentageStatistics();
  },

  // GWAS Analysis (Mock Implementation)
  runGWAS: async (animalIds: string[], trait: string, panelId?: string): Promise<GWASResult[]> => {
    await delay(2000);
    
    const mockGWASResults: GWASResult[] = [];
    const chromosomes = Array.from({ length: 29 }, (_, i) => (i + 1).toString());
    
    chromosomes.forEach(chr => {
      for (let i = 0; i < 50; i++) {
        const pValue = Math.random() * 0.001;
        mockGWASResults.push({
          snpId: `rs${chr}${String(i).padStart(4, '0')}`,
          chromosome: chr,
          position: Math.floor(Math.random() * 100000000),
          pValue,
          effect: (Math.random() - 0.5) * 2,
          standardError: Math.random() * 0.5,
          trait,
          significance: pValue < 0.00001 ? 'significant' : 
                       pValue < 0.001 ? 'suggestive' : 'non-significant'
        });
      }
    });
    
    return mockGWASResults.sort((a, b) => a.pValue - b.pValue);
  },

  // PCA Analysis (Mock Implementation)
  runPCA: async (animalIds: string[], panelId?: string): Promise<PCAResult[]> => {
    await delay(1500);
    
    return animalIds.map(animalId => {
      const internalNumber = `RT-${animalId.split('-')[1]}-${animalId.split('-')[2]}-${animalId.split('-')[3]}`;
      return {
        animalId,
        internalNumber,
        pc1: -5 + Math.random() * 10,
        pc2: -5 + Math.random() * 10,
        pc3: -5 + Math.random() * 10,
        population: ['Pop1', 'Pop2', 'Pop3'][Math.floor(Math.random() * 3)],
        variance: {
          pc1: 0.3 + Math.random() * 0.2,
          pc2: 0.2 + Math.random() * 0.15,
          pc3: 0.1 + Math.random() * 0.1
        }
      };
    });
  },

  // Quality Control Analysis
  runQualityControl: async (animalIds: string[], panelId?: string): Promise<QualityControlMetrics[]> => {
    await delay(1200);
    
    return animalIds.map(animalId => ({
      animalId,
      callRate: 0.9 + Math.random() * 0.1,
      heterozygosity: 0.25 + Math.random() * 0.1,
      inbreedingCoefficient: -0.05 + Math.random() * 0.1,
      missingGenotypes: Math.floor(Math.random() * 1000),
      duplicateRate: Math.random() * 0.01,
      sexCheck: ['pass', 'fail', 'unknown'][Math.floor(Math.random() * 3)] as 'pass' | 'fail' | 'unknown',
      status: Math.random() > 0.8 ? 'fail' : Math.random() > 0.9 ? 'warning' : 'pass'
    }));
  },

  // Analysis Job Management
  createAnalysisJob: async (type: string, parameters: any): Promise<GenomicAnalysisJob> => {
    await delay(300);
    
    const job: GenomicAnalysisJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: type as any,
      status: 'pending',
      progress: 0,
      parameters,
      startTime: new Date().toISOString()
    };
    
    // Simulate job processing
    setTimeout(() => {
      job.status = 'running';
      job.progress = 50;
    }, 1000);
    
    setTimeout(() => {
      job.status = 'completed';
      job.progress = 100;
      job.endTime = new Date().toISOString();
    }, 3000);
    
    return job;
  },

  getAnalysisJob: async (jobId: string): Promise<GenomicAnalysisJob | undefined> => {
    await delay(200);
    // Mock job status - in real implementation, this would fetch from backend
    return {
      id: jobId,
      type: 'gwas',
      status: 'completed',
      progress: 100,
      parameters: {},
      startTime: new Date(Date.now() - 300000).toISOString(),
      endTime: new Date().toISOString()
    };
  },

  // Utility Functions
  getGenomicSummary: async (animalIds: string[]): Promise<any> => {
    await delay(800);
    
    const genotypes = await genomicService.loadGenotypeData(animalIds);
    const phenotypes = await genomicService.loadPhenotypeByAnimals(animalIds);
    const predictions = await genomicService.getPredictionScores(animalIds);
    
    return {
      totalAnimals: animalIds.length,
      genotypedAnimals: genotypes.length,
      phenotypedAnimals: [...new Set(phenotypes.map(p => p.animalId))].length,
      availableTraits: [...new Set(phenotypes.map(p => p.trait))].length,
      avgCallRate: genotypes.reduce((sum, g) => sum + g.callRate, 0) / genotypes.length,
      avgQCScore: genotypes.reduce((sum, g) => sum + g.qcScore, 0) / genotypes.length,
      totalPredictions: predictions.length,
      avgReliability: predictions.reduce((sum, p) => sum + p.reliability, 0) / predictions.length
    };
  },

  // Export/Import Functions
  exportData: async (dataType: string, animalIds: string[], format: string = 'json'): Promise<any> => {
    await delay(1000);
    
    let data: any = {};
    
    switch (dataType) {
      case 'genotypes':
        data = await genomicService.loadGenotypeData(animalIds);
        break;
      case 'phenotypes':
        data = await genomicService.loadPhenotypeByAnimals(animalIds);
        break;
      case 'predictions':
        data = await genomicService.getPredictionScores(animalIds);
        break;
      case 'kinship':
        data = await genomicService.getKinshipMatrix(animalIds);
        break;
      default:
        throw new Error(`Unsupported data type: ${dataType}`);
    }
    
    // In real implementation, this would format and return downloadable data
    return {
      format,
      data,
      timestamp: new Date().toISOString(),
      animalCount: animalIds.length
    };
  }
};

export default genomicService; 