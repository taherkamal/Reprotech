// Genomic Traceability & Carrier Risk Matrix - Step 3.19
// Comprehensive carrier detection and risk assessment system

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  AlertTriangle, 
  Shield, 
  Users, 
  Activity, 
  TrendingUp, 
  Download, 
  Upload, 
  Search, 
  Filter, 
  Settings, 
  Eye, 
  EyeOff, 
  BarChart3, 
  PieChart, 
  TreePine, 
  Brain, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  HelpCircle,
  Zap,
  Target,
  FileText,
  Globe,
  Layers,
  Grid,
  RefreshCw,
  MousePointer,
  Maximize2,
  Minimize2,
  RotateCcw,
  Save,
  ExternalLink,
  Info,
  Star,
  Heart,
  Dna
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { geneticRiskService } from '@/services/geneticRiskService';

// Import types
import {
  GeneticRisk,
  AnimalRiskProfile,
  FamilyRiskAnalysis,
  MatingRiskAssessment,
  PopulationRiskMetrics,
  RiskAlert,
  RiskPanel,
  RiskFilters
} from '@/shared/types/geneticRisk';

import {
  CarrierMatrix,
  CarrierMatrixAnimal,
  CarrierMatrixSNP,
  CarrierMatrixCell,
  CarrierMatrixFilters,
  CarrierMatrixStats,
  CarrierMatrixDisplayConfig,
  CarrierMatrixSelection,
  CarrierMatrixExport
} from '@/shared/types/carrierMatrix';

interface GenomicTraceabilityProps {
  className?: string;
}

interface AIRiskRecommendation {
  recommendationId: string;
  animalId?: string;
  familyId?: string;
  riskType: 'breeding' | 'testing' | 'monitoring' | 'exclusion';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  reasoning: string;
  confidence: number;
  suggestedActions: string[];
  alternativeOptions: string[];
  potentialRisks: string[];
  expectedBenefit: string;
  timeframe: string;
  followUpRequired: boolean;
  relatedAnimals: string[];
  affectedTraits: string[];
}

interface TraceabilityView {
  viewId: string;
  viewName: string;
  description: string;
  isActive: boolean;
  component: React.ComponentType<any>;
}

const GenomicTraceability: React.FC<GenomicTraceabilityProps> = ({ className = '' }) => {
  // Main state
  const [activeView, setActiveView] = useState<string>('carrier-matrix');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [geneticRisks, setGeneticRisks] = useState<GeneticRisk[]>([]);
  const [carrierMatrix, setCarrierMatrix] = useState<CarrierMatrix | null>(null);
  const [matrixStats, setMatrixStats] = useState<CarrierMatrixStats | null>(null);
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);
  const [selectedSNPs, setSelectedSNPs] = useState<string[]>([]);
  const [animalRiskProfiles, setAnimalRiskProfiles] = useState<Map<string, AnimalRiskProfile>>(new Map());
  const [familyAnalyses, setFamilyAnalyses] = useState<Map<string, FamilyRiskAnalysis>>(new Map());
  const [populationMetrics, setPopulationMetrics] = useState<PopulationRiskMetrics | null>(null);
  const [riskAlerts, setRiskAlerts] = useState<RiskAlert[]>([]);
  const [riskPanels, setRiskPanels] = useState<RiskPanel[]>([]);

  // Filter and configuration state
  const [riskFilters, setRiskFilters] = useState<RiskFilters>({});
  const [matrixFilters, setMatrixFilters] = useState<CarrierMatrixFilters>({});
  const [displayConfig, setDisplayConfig] = useState<CarrierMatrixDisplayConfig>({
    cellSize: 'Medium',
    showGrid: true,
    showTooltips: true,
    showIcons: true,
    colorScheme: 'Default',
    colorMapping: {
      clear: '#4ade80',
      carrier: '#fbbf24',
      affected: '#ef4444',
      unknown: '#94a3b8',
      selected: '#3b82f6',
      highlighted: '#8b5cf6'
    },
    showAnimalImages: false,
    showAnimalDetails: true,
    showRiskScores: true,
    animalSortBy: 'Name',
    showSNPDetails: true,
    showGeneNames: true,
    showFrequencies: true,
    snpSortBy: 'Chromosome',
    enableSelection: true,
    enableMultiSelect: true,
    enableHover: true,
    enableDragSelect: false,
    includeInExport: {
      animalDetails: true,
      snpDetails: true,
      qualityMetrics: true,
      statistics: true
    },
    virtualScrolling: true,
    lazyLoading: true,
    maxVisibleRows: 50,
    maxVisibleColumns: 20
  });

  // Selection and interaction state
  const [matrixSelection, setMatrixSelection] = useState<CarrierMatrixSelection>({
    selectedAnimals: new Set(),
    selectedSNPs: new Set(),
    selectedCells: new Set(),
    selectionStats: {
      animalCount: 0,
      snpCount: 0,
      cellCount: 0,
      statusCounts: { clear: 0, carrier: 0, affected: 0, unknown: 0 },
      riskCounts: { low: 0, moderate: 0, high: 0, critical: 0 }
    },
    lastAction: 'clear',
    actionTimestamp: new Date().toISOString()
  });

  // AI and analysis state
  const [aiRecommendations, setAIRecommendations] = useState<AIRiskRecommendation[]>([]);
  const [analysisLoading, setAnalysisLoading] = useState<boolean>(false);
  const [selectedAnimalForProfile, setSelectedAnimalForProfile] = useState<string | null>(null);
  const [selectedFamilyForAnalysis, setSelectedFamilyForAnalysis] = useState<string | null>(null);
  const [matingAssessmentPair, setMatingAssessmentPair] = useState<{male: string, female: string} | null>(null);

  // UI state
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showAIPanel, setShowAIPanel] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hoveredCell, setHoveredCell] = useState<{animalId: string, snpId: string} | null>(null);

  // Available views
  const views: TraceabilityView[] = [
    {
      viewId: 'carrier-matrix',
      viewName: 'Carrier Risk Matrix',
      description: 'Interactive matrix showing carrier status for all animals and genetic markers',
      isActive: true,
      component: CarrierMatrixView
    },
    {
      viewId: 'risk-dashboard',
      viewName: 'Risk Group Summary',
      description: 'Population-level risk statistics and trends visualization',
      isActive: true,
      component: RiskDashboardView
    },
    {
      viewId: 'animal-profile',
      viewName: 'Individual Animal Profile',
      description: 'Detailed genetic risk assessment for individual animals',
      isActive: true,
      component: AnimalProfileView
    },
    {
      viewId: 'family-lineage',
      viewName: 'Family Lineage Risk',
      description: 'Pedigree visualization with genetic risk tracing',
      isActive: true,
      component: FamilyLineageView
    },
    {
      viewId: 'ai-advisor',
      viewName: 'AI Risk Advisor',
      description: 'AI-powered risk assessment and breeding recommendations',
      isActive: true,
      component: AIRiskAdvisorView
    },
    {
      viewId: 'panel-management',
      viewName: 'Marker Panel Management',
      description: 'Manage and configure genetic risk marker panels',
      isActive: true,
      component: PanelManagementView
    }
  ];

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load genetic risks
      const risks = await geneticRiskService.getGeneticRisks(riskFilters);
      setGeneticRisks(risks);

      // Load risk panels
      const panels = await geneticRiskService.getRiskPanels();
      setRiskPanels(panels);

      // Load risk alerts
      const alerts = await geneticRiskService.getRiskAlerts();
      setRiskAlerts(alerts);

      // Generate initial matrix if animals and SNPs are selected
      if (selectedAnimals.length > 0 && selectedSNPs.length > 0) {
        await generateCarrierMatrix();
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load genetic risk data');
    } finally {
      setLoading(false);
    }
  };

  const generateCarrierMatrix = async () => {
    if (selectedAnimals.length === 0 || selectedSNPs.length === 0) {
      return;
    }

    setLoading(true);
    try {
      const matrix = await geneticRiskService.getCarrierMatrix(selectedAnimals, selectedSNPs);
      setCarrierMatrix(matrix);

      const stats = await geneticRiskService.getCarrierMatrixStats(matrix);
      setMatrixStats(stats);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate carrier matrix');
    } finally {
      setLoading(false);
    }
  };

  // Generate AI recommendations based on current data
  const generateAIRecommendations = async () => {
    setAnalysisLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate AI processing

      const recommendations: AIRiskRecommendation[] = [
        {
          recommendationId: 'AI_REC_001',
          animalId: selectedAnimals[0] || 'ANIMAL_123',
          riskType: 'breeding',
          priority: 'High',
          title: 'Avoid High-Risk Mating',
          description: 'Animal carries lethal CVM syndrome allele. Breeding with other carriers could produce affected offspring.',
          reasoning: 'Based on genetic analysis, this animal is heterozygous for rs137912108 (CVM syndrome). Mating with another carrier has 25% chance of producing affected calves with embryonic lethality.',
          confidence: 0.95,
          suggestedActions: [
            'Test all potential mates for CVM carrier status',
            'Only breed with genetically tested clear animals',
            'Consider this animal for commercial rather than breeding use'
          ],
          alternativeOptions: [
            'Use sexed semen to reduce affected offspring',
            'Implement embryo testing protocols',
            'Consider genetic rescue through gene editing'
          ],
          potentialRisks: [
            'Economic loss from failed pregnancies',
            'Welfare concerns for affected embryos',
            'Reduced genetic progress if removed from breeding'
          ],
          expectedBenefit: 'Elimination of CVM syndrome from offspring, improved pregnancy success rates',
          timeframe: 'Immediate - before next breeding season',
          followUpRequired: true,
          relatedAnimals: ['ANIMAL_456', 'ANIMAL_789'],
          affectedTraits: ['Complex Vertebral Malformation', 'Embryonic Viability']
        },
        {
          recommendationId: 'AI_REC_002',
          riskType: 'testing',
          priority: 'Medium',
          title: 'Expand Respiratory Health Testing',
          description: 'Population shows elevated carrier frequency for respiratory disease susceptibility markers.',
          reasoning: 'Analysis indicates 28% carrier frequency for rs1042713 (respiratory susceptibility), above the 25% threshold. Early intervention through expanded testing could improve herd health outcomes.',
          confidence: 0.82,
          suggestedActions: [
            'Implement routine respiratory health screening',
            'Test all replacement animals before breeding decisions',
            'Monitor environmental factors affecting respiratory health'
          ],
          alternativeOptions: [
            'Focus on improving ventilation systems',
            'Implement vaccination protocols',
            'Consider genomic selection for respiratory resilience'
          ],
          potentialRisks: [
            'Increased respiratory disease incidents',
            'Reduced performance in affected animals',
            'Higher veterinary costs'
          ],
          expectedBenefit: 'Reduced respiratory disease incidence, improved animal welfare, better production efficiency',
          timeframe: '3-6 months for full implementation',
          followUpRequired: true,
          relatedAnimals: [],
          affectedTraits: ['Respiratory Health', 'Disease Resistance']
        },
        {
          recommendationId: 'AI_REC_003',
          riskType: 'monitoring',
          priority: 'Low',
          title: 'Monitor Milk Composition Genetics',
          description: 'Favorable genetics detected for milk fat content optimization.',
          reasoning: 'DGAT1 gene variant (rs43702336) shows beneficial effects on milk fat content. Animals carrying the favorable allele show 0.3% higher fat percentage on average.',
          confidence: 0.78,
          suggestedActions: [
            'Track milk composition in carriers of beneficial alleles',
            'Consider these animals for specialized breeding programs',
            'Monitor economic value of enhanced milk composition'
          ],
          alternativeOptions: [
            'Focus on other economically important traits',
            'Balance fat content with protein content',
            'Consider market demands for specific milk compositions'
          ],
          potentialRisks: [
            'Potential negative correlations with other traits',
            'Market preference changes',
            'Overemphasis on single trait'
          ],
          expectedBenefit: 'Improved milk quality premiums, enhanced product value',
          timeframe: 'Long-term - monitor over 1-2 lactations',
          followUpRequired: false,
          relatedAnimals: [],
          affectedTraits: ['Milk Fat Content', 'Milk Quality']
        }
      ];

      setAIRecommendations(recommendations);
    } catch (err) {
      setError('Failed to generate AI recommendations');
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Export functionality
  const handleExport = async (format: 'CSV' | 'Excel' | 'PDF' | 'JSON') => {
    if (!carrierMatrix) return;

    try {
      const exportOptions: CarrierMatrixExport = {
        exportId: `EXPORT_${Date.now()}`,
        format,
        includeAllData: true,
        includeSelection: false,
        applyFilters: Object.keys(matrixFilters).length > 0,
        includeAnimalMetadata: true,
        includeSNPMetadata: true,
        includeQualityMetrics: true,
        includeStatistics: true,
        includeVisualization: format === 'PDF',
        orientation: 'Landscape',
        paperSize: 'A4',
        fontSize: 10,
        includeHeader: true,
        includeFooter: true,
        includeTimestamp: true,
        colorMode: 'Color',
        resolution: 'High',
        includeGrid: true,
        includeLegend: true,
        title: 'Genomic Traceability Report',
        subtitle: `Carrier Risk Matrix - ${new Date().toLocaleDateString()}`,
        compression: true,
        passwordProtect: false,
        requestedBy: 'current_user',
        requestedAt: new Date().toISOString(),
        estimatedSize: 2048,
        estimatedTime: 5
      };

      const blob = await geneticRiskService.exportCarrierMatrix(carrierMatrix, exportOptions);
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `genomic_traceability_${Date.now()}.${format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (err) {
      setError(`Failed to export data as ${format}`);
    }
  };

  // Get current active view component
  const getCurrentViewComponent = () => {
    const currentView = views.find(v => v.viewId === activeView);
    if (!currentView) return null;

    const ViewComponent = currentView.component;
    return <ViewComponent {...getViewProps()} />;
  };

  // Get props for view components
  const getViewProps = () => ({
    geneticRisks,
    carrierMatrix,
    matrixStats,
    selectedAnimals,
    selectedSNPs,
    animalRiskProfiles,
    familyAnalyses,
    populationMetrics,
    riskAlerts,
    riskPanels,
    aiRecommendations,
    matrixSelection,
    displayConfig,
    loading,
    analysisLoading,
    onAnimalSelect: setSelectedAnimals,
    onSNPSelect: setSelectedSNPs,
    onGenerateMatrix: generateCarrierMatrix,
    onGenerateAI: generateAIRecommendations,
    onSelectionChange: setMatrixSelection,
    onConfigChange: setDisplayConfig,
    onCellHover: setHoveredCell,
    onExport: handleExport
  });

  // Statistics for dashboard
  const dashboardStats = useMemo(() => {
    if (!carrierMatrix || !matrixStats) return null;

    return {
      totalAnimals: matrixStats.totalAnimals,
      totalSNPs: matrixStats.totalSNPs,
      carrierCount: matrixStats.statusDistribution.find(s => s.status === 'Carrier')?.count || 0,
      affectedCount: matrixStats.statusDistribution.find(s => s.status === 'Affected')?.count || 0,
      clearCount: matrixStats.statusDistribution.find(s => s.status === 'Clear')?.count || 0,
      highRiskAnimals: matrixStats.topRiskAnimals.filter(a => a.riskScore > 75).length,
      criticalSNPs: matrixStats.topRiskSNPs.filter(s => s.severity === 'Lethal' || s.severity === 'Severe').length,
      completeness: (matrixStats.completeness * 100).toFixed(1),
      dataQuality: (matrixStats.qualityMetrics.averageConfidence * 100).toFixed(1)
    };
  }, [carrierMatrix, matrixStats]);

  return (
    <div className={`flex flex-col min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Dna className="h-8 w-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Genomic Traceability</h1>
                <p className="text-sm text-gray-500">Carrier Risk Matrix & Genetic Health Management</p>
              </div>
            </div>
            
            {/* Status badges */}
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                STEP 3.19
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                CARRIER DETECTION
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                AI READY
              </span>
              {riskAlerts.filter(a => a.status === 'New').length > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {riskAlerts.filter(a => a.status === 'New').length} ALERTS
                </span>
              )}
            </div>
          </div>

          {/* Header actions */}
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="text-gray-600"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              className="text-gray-600"
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>

            <div className="flex items-center space-x-1 border-l pl-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('CSV')}
                className="text-gray-600"
              >
                <Download className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={loadInitialData}
                className="text-gray-600"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="text-gray-600"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Dashboard stats bar */}
        {dashboardStats && (
          <div className="mt-4 grid grid-cols-8 gap-4">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="text-xs font-medium text-blue-600 uppercase">Total Animals</div>
              <div className="text-lg font-bold text-blue-900">{dashboardStats.totalAnimals}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <div className="text-xs font-medium text-purple-600 uppercase">Genetic Markers</div>
              <div className="text-lg font-bold text-purple-900">{dashboardStats.totalSNPs}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-xs font-medium text-green-600 uppercase">Clear</div>
              <div className="text-lg font-bold text-green-900">{dashboardStats.clearCount}</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3">
              <div className="text-xs font-medium text-yellow-600 uppercase">Carriers</div>
              <div className="text-lg font-bold text-yellow-900">{dashboardStats.carrierCount}</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <div className="text-xs font-medium text-red-600 uppercase">Affected</div>
              <div className="text-lg font-bold text-red-900">{dashboardStats.affectedCount}</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-3">
              <div className="text-xs font-medium text-orange-600 uppercase">High Risk</div>
              <div className="text-lg font-bold text-orange-900">{dashboardStats.highRiskAnimals}</div>
            </div>
            <div className="bg-indigo-50 rounded-lg p-3">
              <div className="text-xs font-medium text-indigo-600 uppercase">Completeness</div>
              <div className="text-lg font-bold text-indigo-900">{dashboardStats.completeness}%</div>
            </div>
            <div className="bg-teal-50 rounded-lg p-3">
              <div className="text-xs font-medium text-teal-600 uppercase">Data Quality</div>
              <div className="text-lg font-bold text-teal-900">{dashboardStats.dataQuality}%</div>
            </div>
          </div>
        )}

        {/* View navigation */}
        <div className="mt-4 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {views.map((view) => (
              <button
                key={view.viewId}
                onClick={() => setActiveView(view.viewId)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeView === view.viewId
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {view.viewName}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex">
        {/* Sidebar with filters and AI panel */}
        <div className={`bg-white border-r border-gray-200 transition-all duration-300 ${
          showFilters || showAIPanel ? 'w-80' : 'w-0'
        } overflow-hidden`}>
          {showFilters && (
            <div className="p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Filters & Selection</h3>
              <FilterPanel
                riskFilters={riskFilters}
                matrixFilters={matrixFilters}
                onRiskFiltersChange={setRiskFilters}
                onMatrixFiltersChange={setMatrixFilters}
                onApplyFilters={loadInitialData}
              />
            </div>
          )}
          
          {showAIPanel && (
            <div className="p-4 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Brain className="h-5 w-5 mr-2 text-purple-600" />
                AI Risk Advisor
              </h3>
              <AIRecommendationsPanel
                recommendations={aiRecommendations}
                loading={analysisLoading}
                onGenerateRecommendations={generateAIRecommendations}
              />
            </div>
          )}
        </div>

        {/* Main view content */}
        <div className="flex-1 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <RefreshCw className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading genetic risk data...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-4" />
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={loadInitialData} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            </div>
          ) : (
            getCurrentViewComponent()
          )}
        </div>
      </div>

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          displayConfig={displayConfig}
          onConfigChange={setDisplayConfig}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* AI Panel toggle */}
      <Button
        onClick={() => setShowAIPanel(!showAIPanel)}
        className={`fixed bottom-4 right-4 z-50 rounded-full w-12 h-12 p-0 shadow-lg ${
          showAIPanel ? 'bg-purple-600' : 'bg-purple-500 hover:bg-purple-600'
        }`}
        title="Toggle AI Risk Advisor"
      >
        <Brain className="h-6 w-6 text-white" />
      </Button>
    </div>
  );
};

// Carrier Matrix View Component
const CarrierMatrixView: React.FC<any> = ({ 
  carrierMatrix, 
  matrixStats, 
  matrixSelection, 
  displayConfig, 
  onSelectionChange, 
  onCellHover,
  onExport 
}) => {
  if (!carrierMatrix) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Grid className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Matrix Generated</h3>
          <p className="text-gray-600 mb-4">Select animals and genetic markers to generate the carrier risk matrix</p>
          <Button variant="outline">
            <Target className="h-4 w-4 mr-2" />
            Configure Selection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Matrix header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-gray-900">Carrier Risk Matrix</h2>
            <p className="text-sm text-gray-500">
              {carrierMatrix.animals.length} animals × {carrierMatrix.snps.length} genetic markers
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded mr-2"></div>
                <span>Clear</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded mr-2"></div>
                <span>Carrier</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-400 rounded mr-2"></div>
                <span>Affected</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-400 rounded mr-2"></div>
                <span>Unknown</span>
              </div>
            </div>
            
            <Button variant="outline" size="sm" onClick={() => onExport('CSV')}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Matrix grid */}
      <div className="flex-1 overflow-auto">
        <CarrierMatrixGrid
          matrix={carrierMatrix}
          selection={matrixSelection}
          displayConfig={displayConfig}
          onSelectionChange={onSelectionChange}
          onCellHover={onCellHover}
        />
      </div>
    </div>
  );
};

// Risk Dashboard View Component
const RiskDashboardView: React.FC<any> = ({ matrixStats, populationMetrics, riskAlerts }) => {
  return (
    <div className="p-6 overflow-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk distribution chart */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <PieChart className="h-5 w-5 mr-2 text-blue-600" />
            Risk Distribution
          </h3>
          <RiskDistributionChart stats={matrixStats} />
        </div>

        {/* Carrier frequency trends */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
            Carrier Frequency Trends
          </h3>
          <CarrierTrendsChart stats={matrixStats} />
        </div>

        {/* Top risk animals */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-orange-600" />
            High-Risk Animals
          </h3>
          <TopRiskAnimalsTable stats={matrixStats} />
        </div>

        {/* Critical SNPs */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Target className="h-5 w-5 mr-2 text-red-600" />
            Critical Genetic Markers
          </h3>
          <CriticalSNPsTable stats={matrixStats} />
        </div>

        {/* Active alerts */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-red-600" />
              Active Risk Alerts
            </h3>
            <RiskAlertsTable alerts={riskAlerts} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Individual Animal Profile View Component
const AnimalProfileView: React.FC<any> = ({ 
  selectedAnimals, 
  animalRiskProfiles, 
  onAnimalSelect 
}) => {
  const [selectedAnimal, setSelectedAnimal] = useState<string>('');
  const [profile, setProfile] = useState<AnimalRiskProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadAnimalProfile = async (animalId: string) => {
    if (!animalId) return;

    setLoading(true);
    try {
      const animalProfile = await geneticRiskService.getAnimalRiskProfile(animalId);
      setProfile(animalProfile);
    } catch (err) {
      console.error('Failed to load animal profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedAnimal) {
      loadAnimalProfile(selectedAnimal);
    }
  }, [selectedAnimal]);

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Users className="h-5 w-5 mr-2 text-blue-600" />
          Individual Animal Risk Profile
        </h3>

        {/* Animal selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Animal
          </label>
          <select
            value={selectedAnimal}
            onChange={(e) => setSelectedAnimal(e.target.value)}
            className="block w-full max-w-md rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500"
          >
            <option value="">Choose an animal...</option>
            {selectedAnimals.map(animalId => (
              <option key={animalId} value={animalId}>
                Animal {animalId.slice(-3)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-purple-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading animal profile...</p>
          </div>
        ) : profile ? (
          <AnimalRiskProfileDisplay profile={profile} />
        ) : (
          <div className="text-center py-8 text-gray-500">
            Select an animal to view its genetic risk profile
          </div>
        )}
      </div>
    </div>
  );
};

// Family Lineage View Component
const FamilyLineageView: React.FC<any> = ({ familyAnalyses }) => {
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <TreePine className="h-5 w-5 mr-2 text-green-600" />
          Family Lineage Risk Visualization
        </h3>
        
        <div className="text-center py-12">
          <TreePine className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">Interactive Pedigree Visualization</h4>
          <p className="text-gray-600 mb-4">
            Family tree visualization with genetic risk tracing will be displayed here
          </p>
          <Button variant="outline">
            <Target className="h-4 w-4 mr-2" />
            Select Family for Analysis
          </Button>
        </div>
      </div>
    </div>
  );
};

// AI Risk Advisor View Component
const AIRiskAdvisorView: React.FC<any> = ({ 
  aiRecommendations, 
  analysisLoading, 
  onGenerateAI 
}) => {
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Brain className="h-5 w-5 mr-2 text-purple-600" />
            AI Risk Advisor
          </h3>
          
          <Button 
            onClick={onGenerateAI}
            disabled={analysisLoading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {analysisLoading ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Zap className="h-4 w-4 mr-2" />
            )}
            Generate AI Analysis
          </Button>
        </div>

        {analysisLoading ? (
          <div className="text-center py-12">
            <Brain className="h-12 w-12 text-purple-600 mx-auto mb-4 animate-pulse" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">AI Analysis in Progress</h4>
            <p className="text-gray-600">Analyzing genetic data and generating recommendations...</p>
          </div>
        ) : aiRecommendations.length > 0 ? (
          <AIRecommendationsList recommendations={aiRecommendations} />
        ) : (
          <div className="text-center py-12">
            <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">AI-Powered Risk Assessment</h4>
            <p className="text-gray-600 mb-4">
              Generate intelligent breeding recommendations and risk management strategies
            </p>
            <Button onClick={onGenerateAI} variant="outline">
              <Zap className="h-4 w-4 mr-2" />
              Start AI Analysis
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// Panel Management View Component
const PanelManagementView: React.FC<any> = ({ riskPanels }) => {
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Layers className="h-5 w-5 mr-2 text-indigo-600" />
            Genetic Risk Panel Management
          </h3>
          
          <Button className="bg-indigo-600 hover:bg-indigo-700">
            <Upload className="h-4 w-4 mr-2" />
            Import Panel
          </Button>
        </div>

        <RiskPanelsTable panels={riskPanels} />
      </div>
    </div>
  );
};

// Supporting Components
const CarrierMatrixGrid: React.FC<any> = ({ matrix, selection, displayConfig, onSelectionChange, onCellHover }) => {
  return (
    <div className="p-4">
      <div className="bg-gray-100 border border-gray-300 rounded-lg overflow-hidden">
        {/* Column headers (SNPs) */}
        <div className="bg-gray-50 border-b border-gray-300 p-2">
          <div className="grid gap-1" style={{ gridTemplateColumns: `200px repeat(${matrix.snps.length}, 40px)` }}>
            <div className="font-medium text-sm text-gray-700 p-2">Animal</div>
            {matrix.snps.map((snp) => (
              <div 
                key={snp.snpId}
                className="text-xs text-gray-600 p-1 rotate-45 transform origin-left h-8 w-8"
                title={`${snp.geneSymbol || snp.snpId} - ${snp.traitAffected}`}
              >
                {snp.geneSymbol || snp.snpId.slice(-6)}
              </div>
            ))}
          </div>
        </div>

        {/* Matrix rows */}
        <div className="max-h-96 overflow-auto">
          {matrix.animals.map((animal, rowIndex) => (
            <div 
              key={animal.animalId}
              className="border-b border-gray-200 hover:bg-gray-50"
            >
              <div className="grid gap-1" style={{ gridTemplateColumns: `200px repeat(${matrix.snps.length}, 40px)` }}>
                {/* Animal info */}
                <div className="p-2 bg-white">
                  <div className="text-sm font-medium text-gray-900">{animal.animalName}</div>
                  <div className="text-xs text-gray-500">{animal.internalNumber}</div>
                </div>

                {/* Carrier status cells */}
                {matrix.snps.map((snp, colIndex) => {
                  const cell = matrix.carrierData[rowIndex][colIndex];
                  return (
                    <div
                      key={`${animal.animalId}-${snp.snpId}`}
                      className={`h-10 w-10 border border-gray-300 flex items-center justify-center cursor-pointer hover:border-gray-600 ${cell.backgroundColor}`}
                      style={{ backgroundColor: cell.backgroundColor }}
                      onMouseEnter={() => onCellHover && onCellHover(animal.animalId, snp.snpId)}
                      title={cell.tooltip}
                    >
                      <span className="text-sm font-bold" style={{ color: cell.textColor }}>
                        {cell.icon}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FilterPanel: React.FC<any> = ({ 
  riskFilters, 
  matrixFilters, 
  onRiskFiltersChange, 
  onMatrixFiltersChange, 
  onApplyFilters 
}) => {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Risk Types</label>
        <div className="space-y-2">
          {['Deleterious', 'Disease_susceptibility', 'Performance_impact', 'Fertility_impact', 'Structural_defect'].map(type => (
            <label key={type} className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
              <span className="ml-2 text-sm text-gray-700">{type.replace('_', ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Severity Levels</label>
        <div className="space-y-2">
          {['Lethal', 'Severe', 'Moderate', 'Mild'].map(severity => (
            <label key={severity} className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
              <span className="ml-2 text-sm text-gray-700">{severity}</span>
            </label>
          ))}
        </div>
      </div>

      <Button onClick={onApplyFilters} className="w-full">
        Apply Filters
      </Button>
    </div>
  );
};

const AIRecommendationsPanel: React.FC<any> = ({ recommendations, loading, onGenerateRecommendations }) => {
  if (loading) {
    return (
      <div className="text-center py-6">
        <RefreshCw className="h-6 w-6 animate-spin text-purple-600 mx-auto mb-2" />
        <p className="text-sm text-gray-600">Generating AI recommendations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recommendations.length === 0 ? (
        <div className="text-center py-6">
          <Brain className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 mb-3">No AI recommendations available</p>
          <Button 
            onClick={onGenerateRecommendations}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700"
          >
            Generate Now
          </Button>
        </div>
      ) : (
        <>
          <Button 
            onClick={onGenerateRecommendations}
            size="sm"
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Recommendations
          </Button>
          
          <div className="space-y-3">
            {recommendations.slice(0, 3).map((rec: AIRiskRecommendation) => (
              <div key={rec.recommendationId} className="bg-purple-50 rounded-lg p-3">
                <div className={`text-xs font-medium mb-1 ${
                  rec.priority === 'Critical' ? 'text-red-600' :
                  rec.priority === 'High' ? 'text-orange-600' :
                  rec.priority === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {rec.priority.toUpperCase()}
                </div>
                <div className="text-sm font-medium text-gray-900 mb-1">{rec.title}</div>
                <div className="text-xs text-gray-600 mb-2">{rec.description}</div>
                <div className="text-xs text-purple-600">
                  Confidence: {(rec.confidence * 100).toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Additional supporting components would be implemented here...
const RiskDistributionChart: React.FC<any> = ({ stats }) => (
  <div className="h-64 flex items-center justify-center text-gray-500">
    <PieChart className="h-16 w-16" />
  </div>
);

const CarrierTrendsChart: React.FC<any> = ({ stats }) => (
  <div className="h-64 flex items-center justify-center text-gray-500">
    <TrendingUp className="h-16 w-16" />
  </div>
);

const TopRiskAnimalsTable: React.FC<any> = ({ stats }) => (
  <div className="text-center py-8 text-gray-500">
    High-risk animals table
  </div>
);

const CriticalSNPsTable: React.FC<any> = ({ stats }) => (
  <div className="text-center py-8 text-gray-500">
    Critical SNPs table
  </div>
);

const RiskAlertsTable: React.FC<any> = ({ alerts }) => (
  <div className="space-y-2">
    {alerts.map((alert) => (
      <div key={alert.alertId} className={`p-3 rounded-lg border-l-4 ${
        alert.severity === 'Critical' ? 'bg-red-50 border-red-400' :
        alert.severity === 'Warning' ? 'bg-yellow-50 border-yellow-400' :
        'bg-blue-50 border-blue-400'
      }`}>
        <div className="text-sm font-medium text-gray-900">{alert.title}</div>
        <div className="text-xs text-gray-600">{alert.description}</div>
      </div>
    ))}
  </div>
);

const AnimalRiskProfileDisplay: React.FC<any> = ({ profile }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="text-sm font-medium text-gray-700">Overall Risk Score</div>
        <div className="text-2xl font-bold text-gray-900">{profile.overallRiskScore}/100</div>
      </div>
      <div>
        <div className="text-sm font-medium text-gray-700">Risk Category</div>
        <div className={`text-lg font-medium ${
          profile.riskCategory === 'Critical' ? 'text-red-600' :
          profile.riskCategory === 'High' ? 'text-orange-600' :
          profile.riskCategory === 'Moderate' ? 'text-yellow-600' : 'text-green-600'
        }`}>
          {profile.riskCategory}
        </div>
      </div>
    </div>
    
    <div className="grid grid-cols-4 gap-4 pt-4 border-t">
      <div className="text-center">
        <div className="text-lg font-bold text-green-600">{profile.clearCount}</div>
        <div className="text-xs text-gray-600">Clear</div>
      </div>
      <div className="text-center">
        <div className="text-lg font-bold text-yellow-600">{profile.carrierCount}</div>
        <div className="text-xs text-gray-600">Carriers</div>
      </div>
      <div className="text-center">
        <div className="text-lg font-bold text-red-600">{profile.affectedCount}</div>
        <div className="text-xs text-gray-600">Affected</div>
      </div>
      <div className="text-center">
        <div className="text-lg font-bold text-gray-600">{profile.unknownCount}</div>
        <div className="text-xs text-gray-600">Unknown</div>
      </div>
    </div>
  </div>
);

const AIRecommendationsList: React.FC<any> = ({ recommendations }) => (
  <div className="space-y-4">
    {recommendations.map((rec: AIRiskRecommendation) => (
      <div key={rec.recommendationId} className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className={`text-xs font-medium mb-1 ${
              rec.priority === 'Critical' ? 'text-red-600' :
              rec.priority === 'High' ? 'text-orange-600' :
              rec.priority === 'Medium' ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {rec.priority.toUpperCase()} PRIORITY
            </div>
            <h4 className="text-lg font-medium text-gray-900">{rec.title}</h4>
          </div>
          <div className="text-sm font-medium text-purple-600">
            {(rec.confidence * 100).toFixed(0)}% confidence
          </div>
        </div>
        
        <p className="text-gray-700 mb-3">{rec.description}</p>
        
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="text-sm font-medium text-gray-700 mb-1">AI Reasoning:</div>
          <div className="text-sm text-gray-600">{rec.reasoning}</div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Suggested Actions:</div>
            <ul className="text-sm text-gray-600 space-y-1">
              {rec.suggestedActions.map((action, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  {action}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Alternative Options:</div>
            <ul className="text-sm text-gray-600 space-y-1">
              {rec.alternativeOptions.map((option, index) => (
                <li key={index} className="flex items-start">
                  <Info className="h-3 w-3 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                  {option}
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Expected benefit: {rec.expectedBenefit}</span>
            <span>Timeframe: {rec.timeframe}</span>
          </div>
        </div>
      </div>
    ))}
  </div>
);

const RiskPanelsTable: React.FC<any> = ({ panels }) => (
  <div className="space-y-4">
    {panels.map((panel: RiskPanel) => (
      <div key={panel.panelId} className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-lg font-medium text-gray-900">{panel.panelName}</h4>
          <span className="text-sm text-gray-500">v{panel.version}</span>
        </div>
        
        <p className="text-gray-600 mb-3">{panel.description}</p>
        
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="font-medium text-gray-700">Total Markers</div>
            <div className="text-lg font-bold text-blue-600">{panel.totalMarkers}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Sensitivity</div>
            <div className="text-lg font-bold text-green-600">{(panel.performance.sensitivity * 100).toFixed(1)}%</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Specificity</div>
            <div className="text-lg font-bold text-green-600">{(panel.performance.specificity * 100).toFixed(1)}%</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Total Tests</div>
            <div className="text-lg font-bold text-purple-600">{panel.usage.totalTests.toLocaleString()}</div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

const SettingsModal: React.FC<any> = ({ displayConfig, onConfigChange, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Display Settings</h3>
        <Button variant="outline" size="sm" onClick={onClose}>
          <XCircle className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Cell Size</label>
          <select 
            value={displayConfig.cellSize}
            onChange={(e) => onConfigChange({...displayConfig, cellSize: e.target.value})}
            className="block w-full rounded-md border-gray-300"
          >
            <option value="Small">Small</option>
            <option value="Medium">Medium</option>
            <option value="Large">Large</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color Scheme</label>
          <select 
            value={displayConfig.colorScheme}
            onChange={(e) => onConfigChange({...displayConfig, colorScheme: e.target.value})}
            className="block w-full rounded-md border-gray-300"
          >
            <option value="Default">Default</option>
            <option value="Colorblind_friendly">Colorblind Friendly</option>
            <option value="High_contrast">High Contrast</option>
            <option value="Grayscale">Grayscale</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <label className="flex items-center">
            <input 
              type="checkbox" 
              checked={displayConfig.showGrid}
              onChange={(e) => onConfigChange({...displayConfig, showGrid: e.target.checked})}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show Grid Lines</span>
          </label>
          
          <label className="flex items-center">
            <input 
              type="checkbox" 
              checked={displayConfig.showTooltips}
              onChange={(e) => onConfigChange({...displayConfig, showTooltips: e.target.checked})}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show Tooltips</span>
          </label>
          
          <label className="flex items-center">
            <input 
              type="checkbox" 
              checked={displayConfig.showIcons}
              onChange={(e) => onConfigChange({...displayConfig, showIcons: e.target.checked})}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show Status Icons</span>
          </label>
        </div>
      </div>
      
      <div className="mt-6 flex justify-end space-x-3">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={onClose}>Save Settings</Button>
      </div>
    </div>
  </div>
);

export default GenomicTraceability; 