import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Edit, 
  Eye, 
  Trash2,
  Save,
  Copy,
  Share2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  AlertCircle,
  Info,
  Star,
  Settings,
  Target,
  Zap,
  Database,
  Users,
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  Dna,
  Microscope,
  FlaskConical,
  Beaker,
  Brain,
  AlertTriangle,
  CheckCircle,
  Clock,
  Upload,
  FileText,
  FileSpreadsheet,
  Grid,
  List,
  Map,
  Layers,
  GitBranch,
  Network,
  Shuffle,
  Calculator,
  Gauge,
  Crosshair,
  Compass,
  Navigation,
  Award,
  Shield,
  Zap as Lightning,
  Flame,
  Sparkles,
  Lightbulb,
  Cpu,
  HardDrive,
  MemoryStick,
  Wifi,
  Signal,
  Satellite,
  Radar,
  ScanLine,
  Focus,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Move,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Stop,
  SkipForward,
  SkipBack,
  FastForward,
  Rewind
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useGenomics } from '@/context/GenomicContext';
import { 
  SNPMarker, 
  FamilyTriple,
  InheritancePattern,
  MendelianValidation,
  InheritanceAnalysisResult,
  PanelSimulationResult,
  PanelSimulationParameters,
  EnhancedSNPPanel,
  PhenotypeGenotypeAssociation,
  PanelValidationMetrics,
  PanelRecommendation,
  GenomicGap
} from '@/shared/types/genomics';

interface SNPPanelBuilderProProps {
  className?: string;
}

const SNPPanelBuilderPro: React.FC<SNPPanelBuilderProProps> = ({ className = '' }) => {
  const { 
    availablePanels, 
    availableTraits, 
    gwasResults, 
    selectedAnimals,
    genotypeData,
    phenotypeData,
    loading,
    errors 
  } = useGenomics();

  // Main state management
  const [activeSection, setActiveSection] = useState<'selection' | 'inheritance' | 'simulation' | 'editor' | 'linkage'>('selection');
  const [currentPanel, setCurrentPanel] = useState<EnhancedSNPPanel | null>(null);
  const [selectedSNPs, setSelectedSNPs] = useState<Set<string>>(new Set());
  const [availableFamilies, setAvailableFamilies] = useState<FamilyTriple[]>([]);
  const [selectedFamilies, setSelectedFamilies] = useState<Set<string>>(new Set());
  const [inheritanceResults, setInheritanceResults] = useState<InheritanceAnalysisResult | null>(null);
  const [simulationResults, setSimulationResults] = useState<PanelSimulationResult | null>(null);
  const [validationMetrics, setValidationMetrics] = useState<PanelValidationMetrics | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  // SNP Selection State
  const [snpImportSource, setSNPImportSource] = useState<'search' | 'gwas' | 'existing' | 'upload'>('search');
  const [importedSNPs, setImportedSNPs] = useState<SNPMarker[]>([]);
  const [selectionFilters, setSelectionFilters] = useState({
    traitTags: [] as string[],
    chromosomes: [] as string[],
    inheritanceMode: 'all' as 'all' | 'dominant' | 'recessive' | 'polygenic',
    mafMin: 0.05,
    mafMax: 0.5,
    qualityMin: 7.0,
    callRateMin: 0.9
  });

  // Panel Editor State
  const [panelMetadata, setPanelMetadata] = useState({
    name: '',
    description: '',
    version: '1.0',
    traitFocus: [] as string[],
    tags: [] as string[],
    targetAccuracy: 85,
    expectedHeritability: 0.6,
    costConstraints: 10000,
    platform: 'Illumina',
    chemistry: 'SNP Array'
  });

  // Simulation Parameters
  const [simulationParams, setSimulationParams] = useState<PanelSimulationParameters>({
    targetTraits: [],
    referencePopulation: [],
    validationPopulation: [],
    inheritanceModel: 'additive',
    minMAF: 0.05,
    maxMissing: 0.1,
    linkageThreshold: 0.8,
    qualityThreshold: 7.0
  });

  // Linkage Analysis State
  const [linkageMap, setLinkageMap] = useState<PhenotypeGenotypeAssociation[]>([]);
  const [selectedTraitForLinkage, setSelectedTraitForLinkage] = useState<string>('');

  // Mock data for demonstration
  const mockFamilies: FamilyTriple[] = useMemo(() => [
    {
      id: 'family_001',
      sireId: 'AN-RT-S001',
      damId: 'AN-RT-D001', 
      offspringId: 'AN-RT-O001',
      sireName: 'Champion Bull A',
      damName: 'Elite Cow B',
      offspringName: 'Offspring C',
      species: 'BOVINE',
      confidence: 0.95,
      isValidated: true
    },
    {
      id: 'family_002',
      sireId: 'AN-RT-S002',
      damId: 'AN-RT-D002',
      offspringId: 'AN-RT-O002',
      sireName: 'Premier Bull D',
      damName: 'Superior Cow E',
      offspringName: 'Offspring F',
      species: 'BOVINE',
      confidence: 0.88,
      isValidated: true
    },
    {
      id: 'family_003',
      sireId: 'AN-RT-S003',
      damId: 'AN-RT-D003',
      offspringId: 'AN-RT-O003',
      sireName: 'Excellence Bull G',
      damName: 'Outstanding Cow H',
      offspringName: 'Offspring I',
      species: 'BOVINE',
      confidence: 0.92,
      isValidated: true
    }
  ], []);

  const mockSNPMarkers: SNPMarker[] = useMemo(() => [
    {
      id: '1',
      snpId: 'rs123456789',
      chromosome: '1',
      position: 12345678,
      alleles: ['A', 'G'],
      gene: 'GENE1',
      geneName: 'Milk Yield Gene 1',
      trait: 'Milk Yield',
      traitAssociation: ['Milk Yield', 'Protein Content'],
      pValue: 0.00001,
      effect: 0.45,
      maf: 0.25,
      functionalImpact: 'missense',
      panelMembership: ['panel1', 'panel2'],
      species: ['BOVINE'],
      qualityScore: 8.5,
      callRate: 0.95,
      isSignificant: true,
      referenceAllele: 'A',
      alternateAllele: 'G',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      snpId: 'rs987654321',
      chromosome: '2',
      position: 23456789,
      alleles: ['C', 'T'],
      gene: 'GENE2',
      geneName: 'Disease Resistance Gene 2',
      trait: 'Disease Resistance',
      traitAssociation: ['Disease Resistance', 'Immune Response'],
      pValue: 0.001,
      effect: -0.23,
      maf: 0.15,
      functionalImpact: 'synonymous',
      panelMembership: ['panel1', 'panel3'],
      species: ['BOVINE'],
      qualityScore: 9.2,
      callRate: 0.98,
      isSignificant: false,
      referenceAllele: 'C',
      alternateAllele: 'T',
      createdAt: '2024-01-15T11:30:00Z',
      updatedAt: '2024-01-15T11:30:00Z'
    }
  ], []);

  // Mock inheritance analysis
  const runInheritanceAnalysis = useCallback(async () => {
    if (selectedSNPs.size === 0 || selectedFamilies.size === 0) return;

    setIsAnalyzing(true);
    try {
      // Simulate inheritance validation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const validations: MendelianValidation[] = [];
      const snpStats: { [snpId: string]: any } = {};
      const familyStats: { [familyId: string]: any } = {};

      // Generate mock validation results
      Array.from(selectedSNPs).forEach(snpId => {
        Array.from(selectedFamilies).forEach(familyId => {
          const isConsistent = Math.random() > 0.15; // 85% consistency rate
          validations.push({
            snpId,
            familyId,
            sireGenotype: 'AA',
            damGenotype: 'AG',
            offspringGenotype: isConsistent ? 'AG' : 'GG',
            isConsistent,
            expectedGenotypes: ['AA', 'AG'],
            transmissionError: !isConsistent,
            errorType: !isConsistent ? 'non_mendelian' : undefined,
            confidence: isConsistent ? 0.95 : 0.3
          });
        });

        snpStats[snpId] = {
          totalFamilies: selectedFamilies.size,
          consistentFamilies: Math.floor(selectedFamilies.size * 0.85),
          consistencyRate: 0.85,
          minorAlleleCount: 24,
          majorAlleleCount: 76,
          heterozygoteCount: 32,
          callRate: 0.95,
          hardyWeinbergP: 0.65
        };
      });

      Array.from(selectedFamilies).forEach(familyId => {
        familyStats[familyId] = {
          totalSNPs: selectedSNPs.size,
          consistentSNPs: Math.floor(selectedSNPs.size * 0.85),
          consistencyRate: 0.85,
          transmissionErrors: Math.floor(selectedSNPs.size * 0.15),
          qualityScore: 8.5
        };
      });

      const results: InheritanceAnalysisResult = {
        panelId: 'panel_' + Date.now(),
        familyCount: selectedFamilies.size,
        snpCount: selectedSNPs.size,
        validations,
        summary: {
          totalTests: selectedSNPs.size * selectedFamilies.size,
          consistentTests: Math.floor(selectedSNPs.size * selectedFamilies.size * 0.85),
          consistencyRate: 85.2,
          transmissionErrors: Math.floor(selectedSNPs.size * selectedFamilies.size * 0.15),
          errorRate: 14.8,
          qualityScore: 8.5
        },
        snpStatistics: snpStats,
        familyStatistics: familyStats
      };

      setInheritanceResults(results);
    } catch (error) {
      console.error('Inheritance analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [selectedSNPs, selectedFamilies]);

  // Mock panel simulation
  const runPanelSimulation = useCallback(async () => {
    if (selectedSNPs.size === 0) return;

    setIsSimulating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));

      const results: PanelSimulationResult = {
        panelId: 'panel_' + Date.now(),
        simulationId: 'sim_' + Date.now(),
        parameters: simulationParams,
        coverage: {
          genomeWide: 92.5,
          perChromosome: {
            '1': 95.2, '2': 91.8, '3': 89.3, '4': 93.7, '5': 88.9,
            '6': 94.1, '7': 90.6, '8': 92.3, '9': 87.4, '10': 96.1
          },
          gapAnalysis: [
            {
              chromosome: '3',
              startPosition: 45000000,
              endPosition: 48000000,
              length: 3000000,
              priority: 'high',
              suggestedSNPs: ['rs111111', 'rs222222']
            }
          ],
          redundancy: 5.2
        },
        predictivePower: {
          overall: 87.3,
          perTrait: {
            'Milk Yield': 91.2,
            'Disease Resistance': 83.4,
            'Growth Rate': 88.7,
            'Fertility': 85.9
          },
          heritabilityEstimate: 0.64,
          accuracyScore: 89.1,
          robustness: 0.82
        },
        validation: {
          crossValidationR2: 0.78,
          predictiveAccuracy: 0.85,
          bias: 0.03,
          inflation: 1.08
        },
        costBenefit: {
          estimatedCost: 8500,
          expectedReturn: 15600,
          costPerAccuracyPoint: 95.2,
          efficiency: 1.84
        },
        recommendations: [
          {
            type: 'add_snp',
            priority: 'high',
            suggestedSNPs: ['rs333333', 'rs444444'],
            reason: 'Fill coverage gap on chromosome 3',
            expectedImprovement: 3.2,
            confidence: 0.87
          },
          {
            type: 'remove_snp',
            priority: 'medium',
            snpId: 'rs555555',
            reason: 'Low predictive value and high cost',
            expectedImprovement: 1.8,
            confidence: 0.73
          }
        ]
      };

      setSimulationResults(results);
    } catch (error) {
      console.error('Panel simulation error:', error);
    } finally {
      setIsSimulating(false);
    }
  }, [selectedSNPs, simulationParams]);

  // Handle SNP selection
  const handleSNPToggle = useCallback((snpId: string) => {
    setSelectedSNPs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(snpId)) {
        newSet.delete(snpId);
      } else {
        newSet.add(snpId);
      }
      return newSet;
    });
  }, []);

  const handleFamilyToggle = useCallback((familyId: string) => {
    setSelectedFamilies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(familyId)) {
        newSet.delete(familyId);
      } else {
        newSet.add(familyId);
      }
      return newSet;
    });
  }, []);

  // Import SNPs from different sources
  const importSNPsFromSource = useCallback(async (source: string) => {
    switch (source) {
      case 'search':
        // Import from SNP Marker Search results
        setImportedSNPs(mockSNPMarkers);
        break;
      case 'gwas':
        // Import from GWAS results
        const gwasSignificant = mockSNPMarkers.filter(snp => snp.isSignificant);
        setImportedSNPs(gwasSignificant);
        break;
      case 'existing':
        // Import from existing panels
        setImportedSNPs(mockSNPMarkers);
        break;
      case 'upload':
        // Handle file upload
        console.log('File upload not implemented in demo');
        break;
    }
  }, [mockSNPMarkers]);

  // Initialize data
  useEffect(() => {
    setAvailableFamilies(mockFamilies);
    setImportedSNPs(mockSNPMarkers);
  }, [mockFamilies, mockSNPMarkers]);

  // Generate linkage map
  const generateLinkageMap = useCallback(async () => {
    if (!selectedTraitForLinkage || selectedSNPs.size === 0) return;

    const linkageData: PhenotypeGenotypeAssociation[] = [];
    
    // Mock linkage data
    for (let i = 0; i < 20; i++) {
      const animalId = `AN-RT-${String(i + 1).padStart(3, '0')}`;
      const genotypeVector: { [snpId: string]: string } = {};
      const phenotypeValues: { [trait: string]: number } = {};
      const predictedValues: { [trait: string]: number } = {};
      const reliability: { [trait: string]: number } = {};

      Array.from(selectedSNPs).forEach(snpId => {
        genotypeVector[snpId] = ['AA', 'AG', 'GG'][Math.floor(Math.random() * 3)];
      });

      phenotypeValues[selectedTraitForLinkage] = Math.random() * 100;
      predictedValues[selectedTraitForLinkage] = phenotypeValues[selectedTraitForLinkage] + (Math.random() - 0.5) * 20;
      reliability[selectedTraitForLinkage] = 0.7 + Math.random() * 0.3;

      linkageData.push({
        animalId,
        internalNumber: `RT-${animalId.split('-')[2]}`,
        phenotypeValues,
        genotypeVector,
        predictedValues,
        reliability,
        associationStrength: Math.random()
      });
    }

    setLinkageMap(linkageData);
  }, [selectedTraitForLinkage, selectedSNPs]);

  // Save panel
  const savePanel = useCallback(async () => {
    if (!panelMetadata.name || selectedSNPs.size === 0) return;

    try {
      const newPanel: EnhancedSNPPanel = {
        id: 'panel_' + Date.now(),
        name: panelMetadata.name,
        description: panelMetadata.description,
        snpIds: Array.from(selectedSNPs),
        createdBy: 'current_user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        species: ['BOVINE'],
        traitFocus: panelMetadata.traitFocus,
        tags: panelMetadata.tags,
        isPublic: true,
        usageCount: 0,
        status: 'draft',
        version: panelMetadata.version,
        derivationMethod: 'inheritance_validation',
        validationResults: inheritanceResults || undefined,
        simulationResults: simulationResults || undefined,
        validationMetrics: validationMetrics || undefined,
        metadata: {
          targetAccuracy: panelMetadata.targetAccuracy,
          expectedHeritability: panelMetadata.expectedHeritability,
          costConstraints: panelMetadata.costConstraints,
          priorityTraits: panelMetadata.traitFocus,
          excludedRegions: [],
          technicalSpecs: {
            platform: panelMetadata.platform,
            chemistry: panelMetadata.chemistry,
            expectedCallRate: 0.95,
            estimatedCost: 8500
          }
        }
      };

      setCurrentPanel(newPanel);
      console.log('Panel saved:', newPanel);
    } catch (error) {
      console.error('Error saving panel:', error);
    }
  }, [panelMetadata, selectedSNPs, inheritanceResults, simulationResults, validationMetrics]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Dna className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">SNP Panel Builder Pro</h2>
              <p className="text-gray-600">Build, simulate, and validate custom SNP panels with inheritance analysis</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-purple-50 text-purple-700">
              {selectedSNPs.size} SNPs Selected
            </Badge>
            <Badge variant="outline" className="bg-indigo-50 text-indigo-700">
              {selectedFamilies.size} Families
            </Badge>
          </div>
        </div>
      </div>

      {/* Section Navigation */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center border-b border-gray-200">
          <button
            onClick={() => setActiveSection('selection')}
            className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm ${
              activeSection === 'selection'
                ? 'border-purple-500 text-purple-600 bg-purple-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Target className="h-4 w-4" />
            <span>SNP Selection</span>
          </button>
          
          <button
            onClick={() => setActiveSection('inheritance')}
            className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm ${
              activeSection === 'inheritance'
                ? 'border-green-500 text-green-600 bg-green-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <GitBranch className="h-4 w-4" />
            <span>Inheritance</span>
          </button>
          
          <button
            onClick={() => setActiveSection('simulation')}
            className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm ${
              activeSection === 'simulation'
                ? 'border-blue-500 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            <span>Simulation</span>
          </button>
          
          <button
            onClick={() => setActiveSection('editor')}
            className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm ${
              activeSection === 'editor'
                ? 'border-orange-500 text-orange-600 bg-orange-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Edit className="h-4 w-4" />
            <span>Panel Editor</span>
          </button>
          
          <button
            onClick={() => setActiveSection('linkage')}
            className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm ${
              activeSection === 'linkage'
                ? 'border-teal-500 text-teal-600 bg-teal-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Network className="h-4 w-4" />
            <span>Linkage Map</span>
          </button>
        </div>

        {/* Section Content */}
        <div className="p-6">
          {/* SNP Selection Panel */}
          {activeSection === 'selection' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">SNP Selection & Import</h3>
                <div className="flex items-center space-x-2">
                  <select
                    value={snpImportSource}
                    onChange={(e) => setSNPImportSource(e.target.value as any)}
                    className="text-sm border border-gray-300 rounded px-3 py-1"
                  >
                    <option value="search">SNP Search Results</option>
                    <option value="gwas">GWAS Significant</option>
                    <option value="existing">Existing Panels</option>
                    <option value="upload">Upload File</option>
                  </select>
                  
                  <Button
                    size="sm"
                    onClick={() => importSNPsFromSource(snpImportSource)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Import
                  </Button>
                </div>
              </div>

              {/* Selection Filters */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Selection Filters</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Trait Tags</label>
                    <select
                      multiple
                      value={selectionFilters.traitTags}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => option.value);
                        setSelectionFilters(prev => ({ ...prev, traitTags: values }));
                      }}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="milk">Milk Production</option>
                      <option value="disease">Disease Resistance</option>
                      <option value="growth">Growth Rate</option>
                      <option value="fertility">Fertility</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Inheritance Mode</label>
                    <select
                      value={selectionFilters.inheritanceMode}
                      onChange={(e) => setSelectionFilters(prev => ({ ...prev, inheritanceMode: e.target.value as any }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="all">All Patterns</option>
                      <option value="dominant">Dominant</option>
                      <option value="recessive">Recessive</option>
                      <option value="polygenic">Polygenic</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">MAF Range</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        placeholder="Min"
                        min="0"
                        max="0.5"
                        step="0.01"
                        value={selectionFilters.mafMin}
                        onChange={(e) => setSelectionFilters(prev => ({ ...prev, mafMin: parseFloat(e.target.value) }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                      <span className="text-gray-500">-</span>
                      <input
                        type="number"
                        placeholder="Max"
                        min="0"
                        max="0.5"
                        step="0.01"
                        value={selectionFilters.mafMax}
                        onChange={(e) => setSelectionFilters(prev => ({ ...prev, mafMax: parseFloat(e.target.value) }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SNP Selection Table */}
              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">Available SNPs</h4>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedSNPs.size === importedSNPs.length) {
                            setSelectedSNPs(new Set());
                          } else {
                            setSelectedSNPs(new Set(importedSNPs.map(snp => snp.id)));
                          }
                        }}
                      >
                        {selectedSNPs.size === importedSNPs.length ? 'Deselect All' : 'Select All'}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SNP ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chr</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trait</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">P-value</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">MAF</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quality</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {importedSNPs.map((snp, index) => (
                        <tr key={snp.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedSNPs.has(snp.id)}
                              onChange={() => handleSNPToggle(snp.id)}
                              className="h-4 w-4 text-purple-600 border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{snp.snpId}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{snp.chromosome}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{snp.position.toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                              {snp.trait}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {snp.pValue ? snp.pValue.toExponential(2) : 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">{snp.maf.toFixed(3)}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              <div className="text-sm text-gray-900">{snp.qualityScore?.toFixed(1)}</div>
                              <div className="ml-2">
                                {(snp.qualityScore || 0) >= 8 ? (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                ) : (
                                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Inheritance Validator */}
          {activeSection === 'inheritance' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Inheritance Validation</h3>
                <Button
                  onClick={runInheritanceAnalysis}
                  disabled={selectedSNPs.size === 0 || selectedFamilies.size === 0 || isAnalyzing}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isAnalyzing ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <GitBranch className="h-4 w-4 mr-2" />
                  )}
                  Validate Inheritance
                </Button>
              </div>

              {/* Family Selection */}
              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="px-4 py-3 border-b border-gray-200">
                  <h4 className="font-medium text-gray-900">Reference Families</h4>
                </div>

                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableFamilies.map(family => (
                      <div
                        key={family.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedFamilies.has(family.id)
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                        onClick={() => handleFamilyToggle(family.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-gray-900">{family.id}</div>
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={selectedFamilies.has(family.id)}
                              onChange={() => handleFamilyToggle(family.id)}
                              className="h-4 w-4 text-green-600 border-gray-300 rounded"
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-1 text-sm text-gray-600">
                          <div><strong>Sire:</strong> {family.sireName}</div>
                          <div><strong>Dam:</strong> {family.damName}</div>
                          <div><strong>Offspring:</strong> {family.offspringName}</div>
                        </div>
                        
                        <div className="mt-2 flex items-center justify-between">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700">
                            {family.species}
                          </Badge>
                          <div className="flex items-center space-x-1">
                            <Star className="h-3 w-3 text-yellow-500" />
                            <span className="text-xs text-gray-600">{(family.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inheritance Results */}
              {inheritanceResults && (
                <div className="bg-white border border-gray-200 rounded-lg">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">Inheritance Analysis Results</h4>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* Summary Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-green-900">
                          {inheritanceResults.summary.consistencyRate.toFixed(1)}%
                        </div>
                        <div className="text-sm text-green-600">Consistency Rate</div>
                      </div>
                      
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-blue-900">
                          {inheritanceResults.summary.totalTests}
                        </div>
                        <div className="text-sm text-blue-600">Total Tests</div>
                      </div>
                      
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-orange-900">
                          {inheritanceResults.summary.transmissionErrors}
                        </div>
                        <div className="text-sm text-orange-600">Transmission Errors</div>
                      </div>
                      
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-purple-900">
                          {inheritanceResults.summary.qualityScore.toFixed(1)}
                        </div>
                        <div className="text-sm text-purple-600">Quality Score</div>
                      </div>
                    </div>

                    {/* Detailed Results */}
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SNP ID</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Families</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Consistent</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Call Rate</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">HWE P-value</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {Object.entries(inheritanceResults.snpStatistics).slice(0, 10).map(([snpId, stats], index) => (
                            <tr key={snpId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              <td className="px-4 py-3 text-sm font-medium text-gray-900">{snpId}</td>
                              <td className="px-4 py-3 text-sm text-gray-900">{stats.totalFamilies}</td>
                              <td className="px-4 py-3 text-sm text-gray-900">{stats.consistentFamilies}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center">
                                  <div className="text-sm text-gray-900">{(stats.consistencyRate * 100).toFixed(1)}%</div>
                                  <div className="ml-2">
                                    {stats.consistencyRate >= 0.8 ? (
                                      <CheckCircle className="h-4 w-4 text-green-500" />
                                    ) : (
                                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">{(stats.callRate * 100).toFixed(1)}%</td>
                              <td className="px-4 py-3 text-sm text-gray-900">{stats.hardyWeinbergP.toFixed(3)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Panel Simulator */}
          {activeSection === 'simulation' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Panel Simulation</h3>
                <Button
                  onClick={runPanelSimulation}
                  disabled={selectedSNPs.size === 0 || isSimulating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isSimulating ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <FlaskConical className="h-4 w-4 mr-2" />
                  )}
                  Run Simulation
                </Button>
              </div>

              {/* Simulation Parameters */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Simulation Parameters</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Traits</label>
                    <select
                      multiple
                      value={simulationParams.targetTraits}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => option.value);
                        setSimulationParams(prev => ({ ...prev, targetTraits: values }));
                      }}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="Milk Yield">Milk Yield</option>
                      <option value="Disease Resistance">Disease Resistance</option>
                      <option value="Growth Rate">Growth Rate</option>
                      <option value="Fertility">Fertility</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Inheritance Model</label>
                    <select
                      value={simulationParams.inheritanceModel}
                      onChange={(e) => setSimulationParams(prev => ({ ...prev, inheritanceModel: e.target.value as any }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value="additive">Additive</option>
                      <option value="dominance">Dominance</option>
                      <option value="epistatic">Epistatic</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min MAF</label>
                    <input
                      type="number"
                      min="0"
                      max="0.5"
                      step="0.01"
                      value={simulationParams.minMAF}
                      onChange={(e) => setSimulationParams(prev => ({ ...prev, minMAF: parseFloat(e.target.value) }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quality Threshold</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={simulationParams.qualityThreshold}
                      onChange={(e) => setSimulationParams(prev => ({ ...prev, qualityThreshold: parseFloat(e.target.value) }))}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Simulation Results */}
              {simulationResults && (
                <div className="space-y-6">
                  {/* Overall Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-900">
                        {simulationResults.coverage.genomeWide.toFixed(1)}%
                      </div>
                      <div className="text-sm text-blue-600">Genome Coverage</div>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-900">
                        {simulationResults.predictivePower.overall.toFixed(1)}%
                      </div>
                      <div className="text-sm text-green-600">Predictive Power</div>
                    </div>
                    
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-purple-900">
                        {simulationResults.predictivePower.heritabilityEstimate.toFixed(2)}
                      </div>
                      <div className="text-sm text-purple-600">Heritability</div>
                    </div>
                    
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-orange-900">
                        ${simulationResults.costBenefit.estimatedCost.toLocaleString()}
                      </div>
                      <div className="text-sm text-orange-600">Estimated Cost</div>
                    </div>
                  </div>

                  {/* Detailed Results */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Per-Trait Predictive Power */}
                    <div className="bg-white border border-gray-200 rounded-lg">
                      <div className="px-4 py-3 border-b border-gray-200">
                        <h4 className="font-medium text-gray-900">Trait-Specific Performance</h4>
                      </div>
                      <div className="p-4">
                        <div className="space-y-3">
                          {Object.entries(simulationResults.predictivePower.perTrait).map(([trait, power]) => (
                            <div key={trait} className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">{trait}</span>
                              <div className="flex items-center space-x-2">
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full"
                                    style={{ width: `${power}%` }}
                                  />
                                </div>
                                <span className="text-sm font-medium text-gray-900 w-12">
                                  {power.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Coverage by Chromosome */}
                    <div className="bg-white border border-gray-200 rounded-lg">
                      <div className="px-4 py-3 border-b border-gray-200">
                        <h4 className="font-medium text-gray-900">Chromosome Coverage</h4>
                      </div>
                      <div className="p-4">
                        <div className="space-y-2">
                          {Object.entries(simulationResults.coverage.perChromosome).slice(0, 8).map(([chr, coverage]) => (
                            <div key={chr} className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Chr {chr}</span>
                              <div className="flex items-center space-x-2">
                                <div className="w-24 bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${
                                      coverage >= 95 ? 'bg-green-600' :
                                      coverage >= 90 ? 'bg-yellow-600' : 'bg-red-600'
                                    }`}
                                    style={{ width: `${coverage}%` }}
                                  />
                                </div>
                                <span className="text-sm font-medium text-gray-900 w-12">
                                  {coverage.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {simulationResults.recommendations.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg">
                      <div className="px-4 py-3 border-b border-gray-200">
                        <h4 className="font-medium text-gray-900">Optimization Recommendations</h4>
                      </div>
                      <div className="p-4">
                        <div className="space-y-3">
                          {simulationResults.recommendations.map((rec, index) => (
                            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                              <div className="flex-shrink-0">
                                {rec.priority === 'critical' ? (
                                  <AlertTriangle className="h-5 w-5 text-red-500" />
                                ) : rec.priority === 'high' ? (
                                  <AlertCircle className="h-5 w-5 text-orange-500" />
                                ) : (
                                  <Info className="h-5 w-5 text-blue-500" />
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <div className="font-medium text-gray-900 capitalize">
                                    {rec.type.replace('_', ' ')}
                                  </div>
                                  <Badge
                                    variant="outline"
                                    className={`${
                                      rec.priority === 'critical' ? 'bg-red-50 text-red-700' :
                                      rec.priority === 'high' ? 'bg-orange-50 text-orange-700' :
                                      'bg-blue-50 text-blue-700'
                                    }`}
                                  >
                                    {rec.priority}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                                <div className="text-xs text-gray-500 mt-2">
                                  Expected improvement: +{rec.expectedImprovement.toFixed(1)}% 
                                  (Confidence: {(rec.confidence * 100).toFixed(0)}%)
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Panel Editor */}
          {activeSection === 'editor' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Panel Editor</h3>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Copy className="h-4 w-4 mr-2" />
                    Clone Panel
                  </Button>
                  <Button
                    onClick={savePanel}
                    disabled={!panelMetadata.name || selectedSNPs.size === 0}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Panel
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Panel Metadata */}
                <div className="bg-white border border-gray-200 rounded-lg">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">Panel Metadata</h4>
                  </div>
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Panel Name *</label>
                      <input
                        type="text"
                        value={panelMetadata.name}
                        onChange={(e) => setPanelMetadata(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        placeholder="Enter panel name..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        rows={3}
                        value={panelMetadata.description}
                        onChange={(e) => setPanelMetadata(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        placeholder="Describe the panel purpose and features..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Version</label>
                        <input
                          type="text"
                          value={panelMetadata.version}
                          onChange={(e) => setPanelMetadata(prev => ({ ...prev, version: e.target.value }))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Target Accuracy (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={panelMetadata.targetAccuracy}
                          onChange={(e) => setPanelMetadata(prev => ({ ...prev, targetAccuracy: parseInt(e.target.value) }))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Trait Focus</label>
                      <select
                        multiple
                        value={panelMetadata.traitFocus}
                        onChange={(e) => {
                          const values = Array.from(e.target.selectedOptions, option => option.value);
                          setPanelMetadata(prev => ({ ...prev, traitFocus: values }));
                        }}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        <option value="Milk Yield">Milk Yield</option>
                        <option value="Disease Resistance">Disease Resistance</option>
                        <option value="Growth Rate">Growth Rate</option>
                        <option value="Fertility">Fertility</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                      <input
                        type="text"
                        value={panelMetadata.tags.join(', ')}
                        onChange={(e) => setPanelMetadata(prev => ({ 
                          ...prev, 
                          tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
                        }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        placeholder="Enter tags separated by commas..."
                      />
                    </div>
                  </div>
                </div>

                {/* Technical Specifications */}
                <div className="bg-white border border-gray-200 rounded-lg">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">Technical Specifications</h4>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
                        <select
                          value={panelMetadata.platform}
                          onChange={(e) => setPanelMetadata(prev => ({ ...prev, platform: e.target.value }))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        >
                          <option value="Illumina">Illumina</option>
                          <option value="Affymetrix">Affymetrix</option>
                          <option value="ThermoFisher">ThermoFisher</option>
                          <option value="Custom">Custom</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Chemistry</label>
                        <select
                          value={panelMetadata.chemistry}
                          onChange={(e) => setPanelMetadata(prev => ({ ...prev, chemistry: e.target.value }))}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        >
                          <option value="SNP Array">SNP Array</option>
                          <option value="Sequencing">Sequencing</option>
                          <option value="PCR">PCR</option>
                          <option value="Mass Spectrometry">Mass Spectrometry</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Expected Heritability</label>
                      <input
                        type="number"
                        min="0"
                        max="1"
                        step="0.01"
                        value={panelMetadata.expectedHeritability}
                        onChange={(e) => setPanelMetadata(prev => ({ ...prev, expectedHeritability: parseFloat(e.target.value) }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cost Constraints ($)</label>
                      <input
                        type="number"
                        min="0"
                        value={panelMetadata.costConstraints}
                        onChange={(e) => setPanelMetadata(prev => ({ ...prev, costConstraints: parseInt(e.target.value) }))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    {/* Current Panel Summary */}
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <h5 className="font-medium text-gray-900 mb-2">Current Panel Summary</h5>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>SNPs Selected: {selectedSNPs.size}</div>
                        <div>Families Available: {selectedFamilies.size}</div>
                        <div>Inheritance Validated: {inheritanceResults ? 'Yes' : 'No'}</div>
                        <div>Simulation Completed: {simulationResults ? 'Yes' : 'No'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Linkage Map */}
          {activeSection === 'linkage' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Phenotype-Genotype Linkage Map</h3>
                <div className="flex items-center space-x-2">
                  <select
                    value={selectedTraitForLinkage}
                    onChange={(e) => setSelectedTraitForLinkage(e.target.value)}
                    className="text-sm border border-gray-300 rounded px-3 py-1"
                  >
                    <option value="">Select Trait</option>
                    <option value="Milk Yield">Milk Yield</option>
                    <option value="Disease Resistance">Disease Resistance</option>
                    <option value="Growth Rate">Growth Rate</option>
                    <option value="Fertility">Fertility</option>
                  </select>
                  
                  <Button
                    onClick={generateLinkageMap}
                    disabled={!selectedTraitForLinkage || selectedSNPs.size === 0}
                    className="bg-teal-600 hover:bg-teal-700"
                  >
                    <Network className="h-4 w-4 mr-2" />
                    Generate Map
                  </Button>
                </div>
              </div>

              {linkageMap.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">
                      Linkage Heatmap - {selectedTraitForLinkage}
                    </h4>
                  </div>
                  
                  <div className="p-4">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr>
                            <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">Animal</th>
                            <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">Phenotype</th>
                            <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">Predicted</th>
                            <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">Reliability</th>
                            {Array.from(selectedSNPs).slice(0, 8).map(snpId => (
                              <th key={snpId} className="px-2 py-2 text-center text-xs font-medium text-gray-500">
                                {snpId.slice(-6)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {linkageMap.slice(0, 15).map((association, index) => (
                            <tr key={association.animalId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              <td className="px-2 py-2 text-xs text-gray-900">{association.internalNumber}</td>
                              <td className="px-2 py-2 text-xs text-gray-900">
                                {association.phenotypeValues[selectedTraitForLinkage]?.toFixed(1)}
                              </td>
                              <td className="px-2 py-2 text-xs text-gray-900">
                                {association.predictedValues[selectedTraitForLinkage]?.toFixed(1)}
                              </td>
                              <td className="px-2 py-2 text-xs">
                                <div className="flex items-center">
                                  <div className="w-16 bg-gray-200 rounded-full h-1">
                                    <div
                                      className="bg-teal-600 h-1 rounded-full"
                                      style={{ width: `${(association.reliability[selectedTraitForLinkage] || 0) * 100}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              {Array.from(selectedSNPs).slice(0, 8).map(snpId => (
                                <td key={snpId} className="px-2 py-2 text-center text-xs">
                                  <div
                                    className={`w-6 h-6 rounded mx-auto flex items-center justify-center text-white text-xs font-medium ${
                                      association.genotypeVector[snpId] === 'AA' ? 'bg-blue-500' :
                                      association.genotypeVector[snpId] === 'AG' ? 'bg-green-500' :
                                      association.genotypeVector[snpId] === 'GG' ? 'bg-red-500' : 'bg-gray-400'
                                    }`}
                                  >
                                    {association.genotypeVector[snpId] || 'N/A'}
                                  </div>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    <div className="mt-4 flex items-center space-x-4 text-xs text-gray-600">
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-blue-500 rounded"></div>
                        <span>AA</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-green-500 rounded"></div>
                        <span>AG</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-red-500 rounded"></div>
                        <span>GG</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900">Export Options</h4>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Panel CSV
            </Button>
            <Button variant="outline" size="sm">
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Inheritance Results
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Simulation Summary
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SNPPanelBuilderPro; 