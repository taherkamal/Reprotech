import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { genomicService } from '@/services/genomics/genomicService';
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

interface GenomicContextType {
  // Data State
  genotypeData: GenotypeRecord[];
  phenotypeData: PhenotypeRecord[];
  availablePanels: SNPPanel[];
  activePanel: SNPPanel | null;
  kinshipMatrix: KinshipMatrix;
  predictionScores: PredictionScore[];
  breedingValues: BreedingValue[];
  genomicSelection: GenomicSelection[];
  parentageResults: ParentageResult[];
  availableTraits: string[];
  
  // Analysis Results
  gwasResults: GWASResult[];
  pcaResults: PCAResult[];
  qcResults: QualityControlMetrics[];
  
  // Loading States
  loading: {
    genotypes: boolean;
    phenotypes: boolean;
    panels: boolean;
    kinship: boolean;
    predictions: boolean;
    parentage: boolean;
    gwas: boolean;
    pca: boolean;
    qc: boolean;
    breeding: boolean;
    relationships: boolean;
  };
  
  // Error States
  errors: {
    genotypes: string | null;
    phenotypes: string | null;
    panels: string | null;
    kinship: string | null;
    predictions: string | null;
    parentage: string | null;
    gwas: string | null;
    pca: string | null;
    qc: string | null;
    breeding: string | null;
    relationships: string | null;
  };
  
  // Selected Data
  selectedAnimals: string[];
  selectedTraits: string[];
  selectedTrait: string | null;
  
  // Filters and Settings
  filters: {
    species: string;
    animalType: string;
    breed: string;
    generation: string;
    gender: string;
    hasPheno: boolean;
    hasGeno: boolean;
    qualityThreshold: number;
  } | null;
  
  analysisSettings: {
    pcaEncoding: string;
    kinshipMethod: string;
    gwasModel: string;
    predictionModel: string;
    confidenceThreshold: number;
    mafThreshold: number;
    missingThreshold: number;
  } | null;
  
  // Actions
  setActivePanel: (panel: SNPPanel | null) => void;
  setSelectedAnimals: (animalIds: string[]) => void;
  setSelectedTraits: (traits: string[]) => void;
  setSelectedTrait: (trait: string | null) => void;
  setFilters: (filters: any) => void;
  setAnalysisSettings: (settings: any) => void;
  
  // Data Loading Functions
  loadGenotypeData: (animalIds: string[], panelId?: string) => Promise<void>;
  loadPhenotypeData: (traitIds?: string[]) => Promise<void>;
  loadPhenotypeByAnimals: (animalIds: string[]) => Promise<void>;
  loadAvailablePanels: () => Promise<void>;
  loadKinshipMatrix: (animalIds: string[]) => Promise<void>;
  loadPredictionScores: (animalIds: string[]) => Promise<void>;
  loadBreedingValues: (animalIds: string[]) => Promise<void>;
  loadGenomicSelection: (animalIds: string[]) => Promise<void>;
  loadParentageResults: (childId: string) => Promise<void>;
  loadAvailableTraits: () => Promise<void>;
  loadGenomicData: (animalIds: string[], panelId?: string) => Promise<void>;
  clearData: () => void;
  
  // Analysis Functions
  runGWAS: (animalIds: string[], trait: string, panelId?: string) => Promise<void>;
  runPCA: (animalIds: string[], panelId?: string) => Promise<void>;
  runQualityControl: (animalIds: string[], panelId?: string) => Promise<void>;
  simulateParentage: (childId: string, possibleParents: string[]) => Promise<ParentageResult>;
  
  // Utility Functions
  clearAllData: () => void;
  clearAnalysisResults: () => void;
  getGenomicSummary: (animalIds: string[]) => Promise<any>;
  exportData: (dataType: string, animalIds: string[], format?: string) => Promise<any>;
}

const GenomicContext = createContext<GenomicContextType | undefined>(undefined);

interface GenomicProviderProps {
  children: ReactNode;
}

export const GenomicProvider: React.FC<GenomicProviderProps> = ({ children }) => {
  // Data State
  const [genotypeData, setGenotypeData] = useState<GenotypeRecord[]>([]);
  const [phenotypeData, setPhenotypeData] = useState<PhenotypeRecord[]>([]);
  const [availablePanels, setAvailablePanels] = useState<SNPPanel[]>([]);
  const [activePanel, setActivePanel] = useState<SNPPanel | null>(null);
  const [kinshipMatrix, setKinshipMatrix] = useState<KinshipMatrix>({});
  
  // Selected Data
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [selectedTrait, setSelectedTrait] = useState<string | null>(null);
  
  // Filters and Settings
  const [filters, setFilters] = useState<any>(null);
  const [analysisSettings, setAnalysisSettings] = useState<any>(null);
  const [predictionScores, setPredictionScores] = useState<PredictionScore[]>([]);
  const [breedingValues, setBreedingValues] = useState<BreedingValue[]>([]);
  const [genomicSelection, setGenomicSelection] = useState<GenomicSelection[]>([]);
  const [parentageResults, setParentageResults] = useState<ParentageResult[]>([]);
  const [availableTraits, setAvailableTraits] = useState<string[]>([]);
  
  // Analysis Results
  const [gwasResults, setGwasResults] = useState<GWASResult[]>([]);
  const [pcaResults, setPcaResults] = useState<PCAResult[]>([]);
  const [qcResults, setQcResults] = useState<QualityControlMetrics[]>([]);
  
  // Loading States
  const [loading, setLoading] = useState({
    genotypes: false,
    phenotypes: false,
    panels: false,
    kinship: false,
    predictions: false,
    parentage: false,
    gwas: false,
    pca: false,
    qc: false,
    breeding: false,
    relationships: false
  });
  
  // Error States
  const [errors, setErrors] = useState({
    genotypes: null as string | null,
    phenotypes: null as string | null,
    panels: null as string | null,
    kinship: null as string | null,
    predictions: null as string | null,
    parentage: null as string | null,
    gwas: null as string | null,
    pca: null as string | null,
    qc: null as string | null,
    breeding: null as string | null,
    relationships: null as string | null
  });
  
  // Helper function to handle async operations with loading and error states
  const handleAsyncOperation = useCallback(async (
    operation: () => Promise<any>,
    loadingKey: keyof typeof loading,
    errorKey: keyof typeof errors
  ) => {
    setLoading(prev => ({ ...prev, [loadingKey]: true }));
    setErrors(prev => ({ ...prev, [errorKey]: null }));
    
    try {
      const result = await operation();
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setErrors(prev => ({ ...prev, [errorKey]: errorMessage }));
      throw error;
    } finally {
      setLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  }, []);
  
  // Data Loading Functions
  const loadGenotypeData = useCallback(async (animalIds: string[], panelId?: string) => {
    const data = await handleAsyncOperation(
      () => genomicService.loadGenotypeData(animalIds, panelId),
      'genotypes',
      'genotypes'
    );
    setGenotypeData(data);
  }, [handleAsyncOperation]);
  
  const loadPhenotypeData = useCallback(async (traitIds?: string[]) => {
    const data = await handleAsyncOperation(
      () => genomicService.loadPhenotypeData(traitIds),
      'phenotypes',
      'phenotypes'
    );
    setPhenotypeData(data);
  }, [handleAsyncOperation]);
  
  const loadPhenotypeByAnimals = useCallback(async (animalIds: string[]) => {
    const data = await handleAsyncOperation(
      () => genomicService.loadPhenotypeByAnimals(animalIds),
      'phenotypes',
      'phenotypes'
    );
    setPhenotypeData(data);
  }, [handleAsyncOperation]);
  
  const loadAvailablePanels = useCallback(async () => {
    const data = await handleAsyncOperation(
      () => genomicService.getAvailablePanels(),
      'panels',
      'panels'
    );
    setAvailablePanels(data);
  }, [handleAsyncOperation]);
  
  const loadKinshipMatrix = useCallback(async (animalIds: string[]) => {
    const data = await handleAsyncOperation(
      () => genomicService.getKinshipMatrix(animalIds),
      'kinship',
      'kinship'
    );
    setKinshipMatrix(data);
  }, [handleAsyncOperation]);
  
  const loadPredictionScores = useCallback(async (animalIds: string[]) => {
    const data = await handleAsyncOperation(
      () => genomicService.getPredictionScores(animalIds),
      'predictions',
      'predictions'
    );
    setPredictionScores(data);
  }, [handleAsyncOperation]);
  
  const loadBreedingValues = useCallback(async (animalIds: string[]) => {
    const data = await handleAsyncOperation(
      () => genomicService.getBreedingValues(animalIds),
      'predictions',
      'predictions'
    );
    setBreedingValues(data);
  }, [handleAsyncOperation]);
  
  const loadGenomicSelection = useCallback(async (animalIds: string[]) => {
    const data = await handleAsyncOperation(
      () => genomicService.getGenomicSelection(animalIds),
      'predictions',
      'predictions'
    );
    setGenomicSelection(data);
  }, [handleAsyncOperation]);
  
  const loadParentageResults = useCallback(async (childId: string) => {
    const data = await handleAsyncOperation(
      () => genomicService.getParentageResult(childId),
      'parentage',
      'parentage'
    );
    if (data) {
      setParentageResults(prev => [...prev.filter(r => r.childId !== childId), data]);
    }
  }, [handleAsyncOperation]);
  
  const loadAvailableTraits = useCallback(async () => {
    const data = await handleAsyncOperation(
      () => genomicService.getAvailableTraits(),
      'phenotypes',
      'phenotypes'
    );
    setAvailableTraits(data);
  }, [handleAsyncOperation]);
  
  // Analysis Functions
  const runGWAS = useCallback(async (animalIds: string[], trait: string, panelId?: string) => {
    const data = await handleAsyncOperation(
      () => genomicService.runGWAS(animalIds, trait, panelId),
      'gwas',
      'gwas'
    );
    setGwasResults(data);
  }, [handleAsyncOperation]);
  
  const runPCA = useCallback(async (animalIds: string[], panelId?: string) => {
    const data = await handleAsyncOperation(
      () => genomicService.runPCA(animalIds, panelId),
      'pca',
      'pca'
    );
    setPcaResults(data);
  }, [handleAsyncOperation]);
  
  const runQualityControl = useCallback(async (animalIds: string[], panelId?: string) => {
    const data = await handleAsyncOperation(
      () => genomicService.runQualityControl(animalIds, panelId),
      'qc',
      'qc'
    );
    setQcResults(data);
  }, [handleAsyncOperation]);
  
  const simulateParentage = useCallback(async (childId: string, possibleParents: string[]) => {
    return await handleAsyncOperation(
      () => genomicService.simulateParentage(childId, possibleParents),
      'parentage',
      'parentage'
    );
  }, [handleAsyncOperation]);
  
  // Utility Functions
  const clearAllData = useCallback(() => {
    setGenotypeData([]);
    setPhenotypeData([]);
    setKinshipMatrix({});
    setPredictionScores([]);
    setBreedingValues([]);
    setGenomicSelection([]);
    setParentageResults([]);
    setGwasResults([]);
    setPcaResults([]);
    setQcResults([]);
    setSelectedAnimals([]);
    setSelectedTraits([]);
  }, []);
  
  const clearAnalysisResults = useCallback(() => {
    setGwasResults([]);
    setPcaResults([]);
    setQcResults([]);
  }, []);
  
  const getGenomicSummary = useCallback(async (animalIds: string[]) => {
    return await genomicService.getGenomicSummary(animalIds);
  }, []);
  
  const exportData = useCallback(async (dataType: string, animalIds: string[], format: string = 'json') => {
    return await genomicService.exportData(dataType, animalIds, format);
  }, []);

  // Combined genomic data loading
  const loadGenomicData = useCallback(async (animalIds: string[], panelId?: string) => {
    await Promise.all([
      loadGenotypeData(animalIds, panelId),
      loadPhenotypeByAnimals(animalIds),
      loadKinshipMatrix(animalIds),
      loadPredictionScores(animalIds),
      loadBreedingValues(animalIds),
      loadGenomicSelection(animalIds)
    ]);
    setSelectedAnimals(animalIds);
  }, [loadGenotypeData, loadPhenotypeByAnimals, loadKinshipMatrix, loadPredictionScores, loadBreedingValues, loadGenomicSelection]);

  // Clear all data
  const clearData = useCallback(() => {
    setGenotypeData([]);
    setPhenotypeData([]);
    setKinshipMatrix({});
    setPredictionScores([]);
    setBreedingValues([]);
    setGenomicSelection([]);
    setParentageResults([]);
    setGwasResults([]);
    setPcaResults([]);
    setQcResults([]);
    setSelectedAnimals([]);
    setSelectedTraits([]);
    setSelectedTrait(null);
    setFilters(null);
    setAnalysisSettings(null);
  }, []);
  
  // Load initial data
  useEffect(() => {
    loadAvailablePanels();
    loadAvailableTraits();
  }, [loadAvailablePanels, loadAvailableTraits]);
  
  // Auto-load data when animals are selected
  useEffect(() => {
    if (selectedAnimals.length > 0) {
      loadGenotypeData(selectedAnimals, activePanel?.id);
      loadPhenotypeByAnimals(selectedAnimals);
      loadPredictionScores(selectedAnimals);
      loadBreedingValues(selectedAnimals);
      loadGenomicSelection(selectedAnimals);
    }
  }, [selectedAnimals, activePanel, loadGenotypeData, loadPhenotypeByAnimals, loadPredictionScores, loadBreedingValues, loadGenomicSelection]);
  
  const contextValue: GenomicContextType = {
    // Data State
    genotypeData,
    phenotypeData,
    availablePanels,
    activePanel,
    kinshipMatrix,
    predictionScores,
    breedingValues,
    genomicSelection,
    parentageResults,
    availableTraits,
    
    // Analysis Results
    gwasResults,
    pcaResults,
    qcResults,
    
    // Loading States
    loading,
    errors,
    
    // Selected Data
    selectedAnimals,
    selectedTraits,
    selectedTrait,
    
    // Filters and Settings
    filters,
    analysisSettings,
    
    // Actions
    setActivePanel,
    setSelectedAnimals,
    setSelectedTraits,
    setSelectedTrait,
    setFilters,
    setAnalysisSettings,
    
    // Data Loading Functions
    loadGenotypeData,
    loadPhenotypeData,
    loadPhenotypeByAnimals,
    loadAvailablePanels,
    loadKinshipMatrix,
    loadPredictionScores,
    loadBreedingValues,
    loadGenomicSelection,
    loadParentageResults,
    loadAvailableTraits,
    loadGenomicData,
    clearData,
    
    // Analysis Functions
    runGWAS,
    runPCA,
    runQualityControl,
    simulateParentage,
    
    // Utility Functions
    clearAllData,
    clearAnalysisResults,
    getGenomicSummary,
    exportData
  };
  
  return (
    <GenomicContext.Provider value={contextValue}>
      {children}
    </GenomicContext.Provider>
  );
};

export const useGenomics = (): GenomicContextType => {
  const context = useContext(GenomicContext);
  if (context === undefined) {
    throw new Error('useGenomics must be used within a GenomicProvider');
  }
  return context;
};

export default GenomicContext; 