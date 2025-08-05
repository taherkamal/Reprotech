// Trait Discovery Explorer Component
// Step 3.14: Trait Discovery via GWAS & SNP Clustering

import React, { useState, useEffect, useCallback } from 'react';
import {
  Database, Search, Filter, Play, TrendingUp, ScatterChart, Brain, 
  FileText, Download, Upload, Settings, ChevronRight, ChevronDown,
  AlertCircle, CheckCircle, Clock, Zap, Target, BarChart3, PieChart,
  LineChart, Activity, Layers, GitBranch, MapPin, BookOpen, Award,
  RefreshCw, Save, Eye, Edit, Trash2, Plus, Minus, MoreHorizontal,
  HelpCircle, Info, ExternalLink, Star, Users, Calendar, FlaskConical
} from 'lucide-react';

import {
  PhenotypeTarget,
  AnalysisFilter,
  GWASConfiguration,
  ClusteringConfiguration,
  GWASResult,
  ClusteringResult,
  AIInsight,
  SNPPanelDraft,
  ExportConfiguration,
  TraitDiscoveryProject,
  PhenotypeType,
  RegressionType,
  ClusteringMethod,
  CorrectionMethod,
  ConfidenceLevel,
  InsightType,
  DEFAULT_GWAS_CONFIG,
  DEFAULT_CLUSTERING_CONFIG,
  ANALYSIS_TEMPLATES
} from '../../../shared/types/traitDiscovery';

import TraitDiscoveryService from '../../../services/traitDiscoveryService';

interface TraitDiscoveryExplorerProps {
  className?: string;
}

type TabType = 'input' | 'gwas' | 'clustering' | 'ai-insights' | 'panel-drafting' | 'export';

const TraitDiscoveryExplorer: React.FC<TraitDiscoveryExplorerProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<TabType>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Service
  const traitDiscoveryService = TraitDiscoveryService.getInstance();

  // Data states
  const [phenotypeTargets, setPhenotypeTargets] = useState<PhenotypeTarget[]>([]);
  const [projects, setProjects] = useState<TraitDiscoveryProject[]>([]);
  const [currentProject, setCurrentProject] = useState<TraitDiscoveryProject | null>(null);
  const [gwasResults, setGwasResults] = useState<GWASResult[]>([]);
  const [clusteringResults, setClusteringResults] = useState<ClusteringResult[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [snpPanelDrafts, setSnpPanelDrafts] = useState<SNPPanelDraft[]>([]);

  // Form states
  const [selectedPhenotypes, setSelectedPhenotypes] = useState<PhenotypeTarget[]>([]);
  const [selectedSNPPanels, setSelectedSNPPanels] = useState<string[]>(['bovine-hd', 'custom-panel-1']);
  const [analysisFilters, setAnalysisFilters] = useState<AnalysisFilter>({
    species: ['BOVINE'],
    breeds: [],
    sexFilter: 'BOTH',
    callRateThreshold: 0.95,
    mafThreshold: 0.05,
    hwePValue: 1e-6
  });
  const [gwasConfig, setGwasConfig] = useState<GWASConfiguration>(DEFAULT_GWAS_CONFIG);
  const [clusteringConfig, setClusteringConfig] = useState<ClusteringConfiguration>(DEFAULT_CLUSTERING_CONFIG);

  // Search and filter states
  const [phenotypeSearchQuery, setPhenotypeSearchQuery] = useState('');
  const [phenotypeFilter, setPhenotypeFilter] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Analysis states
  const [analysisStatus, setAnalysisStatus] = useState<{
    gwas: 'idle' | 'running' | 'completed' | 'error';
    clustering: 'idle' | 'running' | 'completed' | 'error';
    aiGeneration: 'idle' | 'running' | 'completed' | 'error';
  }>({
    gwas: 'idle',
    clustering: 'idle',
    aiGeneration: 'idle'
  });

  // Visualization states
  const [selectedManhattanSNPs, setSelectedManhattanSNPs] = useState<string[]>([]);
  const [selectedClusters, setSelectedClusters] = useState<string[]>([]);
  const [plotSettings, setPlotSettings] = useState({
    manhattanSignificanceThreshold: 5e-8,
    clusterColorScheme: 'VIRIDIS',
    showClusterLabels: true,
    showOutliers: true
  });

  // Panel drafting states
  const [draftPanelName, setDraftPanelName] = useState('');
  const [draftPanelDescription, setDraftPanelDescription] = useState('');
  const [selectedSNPsForPanel, setSelectedSNPsForPanel] = useState<string[]>([]);

  // Export states
  const [exportConfig, setExportConfig] = useState<ExportConfiguration>({
    format: 'PDF',
    includeData: {
      gwasResults: true,
      clusteringResults: true,
      aiInsights: true,
      snpPanelDrafts: true,
      rawData: false,
      plots: true,
      annotations: true,
      metadata: true
    },
    reportSections: {
      executiveSummary: true,
      methodology: true,
      statisticalResults: true,
      biologicalInterpretation: true,
      aiAnalysis: true,
      recommendations: true,
      limitations: true,
      appendices: false
    },
    visualizations: {
      manhattanPlots: true,
      qqPlots: true,
      clusterPlots: true,
      heatmaps: true,
      networkDiagrams: false,
      pathwayDiagrams: false,
      qualityControlPlots: false
    },
    customization: {
      includeConfidential: false,
      anonymizeData: false,
      includeRawSequences: false,
      watermark: true
    }
  });

  /**
   * Initialize component
   */
  useEffect(() => {
    loadInitialData();
  }, []);

  /**
   * Load initial data
   */
  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      const [phenotypes, projectList, insights, drafts] = await Promise.all([
        traitDiscoveryService.getPhenotypeTargets(),
        traitDiscoveryService.getProjects(),
        traitDiscoveryService.getAIInsights(),
        traitDiscoveryService.getSNPPanelDrafts()
      ]);

      setPhenotypeTargets(phenotypes);
      setProjects(projectList);
      setAiInsights(insights);
      setSnpPanelDrafts(drafts);

      // Set current project if available
      if (projectList.length > 0) {
        setCurrentProject(projectList[0]);
        setGwasResults(projectList[0].gwasResults);
        setClusteringResults(projectList[0].clusteringResults);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Failed to load initial data');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Search phenotypes
   */
  const searchPhenotypes = useCallback(async (query: string) => {
    if (!query.trim()) {
      const allPhenotypes = await traitDiscoveryService.getPhenotypeTargets();
      setPhenotypeTargets(allPhenotypes);
      return;
    }

    try {
      const results = await traitDiscoveryService.searchPhenotypeTargets(query, phenotypeFilter);
      setPhenotypeTargets(results);
    } catch (error) {
      console.error('Error searching phenotypes:', error);
    }
  }, [phenotypeFilter]);

  /**
   * Execute GWAS analysis
   */
  const executeGWAS = async () => {
    if (!currentProject || selectedPhenotypes.length === 0) return;

    try {
      setAnalysisStatus(prev => ({ ...prev, gwas: 'running' }));
      setIsLoading(true);

      const result = await traitDiscoveryService.executeGWAS(
        currentProject.id,
        selectedPhenotypes[0].id,
        gwasConfig,
        analysisFilters
      );

      setGwasResults(prev => [...prev, result]);
      setAnalysisStatus(prev => ({ ...prev, gwas: 'completed' }));
    } catch (error) {
      console.error('Error executing GWAS:', error);
      setAnalysisStatus(prev => ({ ...prev, gwas: 'error' }));
      setError('Failed to execute GWAS analysis');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Execute clustering analysis
   */
  const executeClustering = async () => {
    if (!currentProject || selectedPhenotypes.length === 0) return;

    try {
      setAnalysisStatus(prev => ({ ...prev, clustering: 'running' }));
      setIsLoading(true);

      const result = await traitDiscoveryService.executeClusteringAnalysis(
        currentProject.id,
        selectedPhenotypes[0].id,
        clusteringConfig,
        analysisFilters
      );

      setClusteringResults(prev => [...prev, result]);
      setAnalysisStatus(prev => ({ ...prev, clustering: 'completed' }));
    } catch (error) {
      console.error('Error executing clustering:', error);
      setAnalysisStatus(prev => ({ ...prev, clustering: 'error' }));
      setError('Failed to execute clustering analysis');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Generate AI insights
   */
  const generateAIInsights = async () => {
    if (gwasResults.length === 0) return;

    try {
      setAnalysisStatus(prev => ({ ...prev, aiGeneration: 'running' }));
      setIsLoading(true);

      const latestGWAS = gwasResults[gwasResults.length - 1];
      const latestClustering = clusteringResults[clusteringResults.length - 1];

      const insights = await traitDiscoveryService.generateAIInsights(
        latestGWAS,
        latestClustering
      );

      setAiInsights(prev => [...prev, ...insights]);
      setAnalysisStatus(prev => ({ ...prev, aiGeneration: 'completed' }));
    } catch (error) {
      console.error('Error generating AI insights:', error);
      setAnalysisStatus(prev => ({ ...prev, aiGeneration: 'error' }));
      setError('Failed to generate AI insights');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Draft SNP panel
   */
  const draftSNPPanel = async () => {
    if (!draftPanelName.trim() || gwasResults.length === 0) return;

    try {
      setIsLoading(true);
      const latestGWAS = gwasResults[gwasResults.length - 1];
      const latestClustering = clusteringResults[clusteringResults.length - 1];

      const draft = await traitDiscoveryService.draftSNPPanel(
        draftPanelName,
        draftPanelDescription,
        latestGWAS,
        latestClustering
      );

      setSnpPanelDrafts(prev => [...prev, draft]);
      setDraftPanelName('');
      setDraftPanelDescription('');
    } catch (error) {
      console.error('Error drafting SNP panel:', error);
      setError('Failed to draft SNP panel');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Export results
   */
  const exportResults = async () => {
    if (!currentProject) return;

    try {
      setIsLoading(true);
      const exportData = await traitDiscoveryService.exportResults(
        currentProject.id,
        exportConfig
      );

      // Create download link
      const blob = new Blob([exportData.data], { type: exportData.mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = exportData.filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting results:', error);
      setError('Failed to export results');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Render tab navigation
   */
  const renderTabNavigation = () => (
    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
      {[
        { id: 'input', label: 'Input Panel', icon: Database },
        { id: 'gwas', label: 'GWAS Pipeline', icon: TrendingUp },
        { id: 'clustering', label: 'SNP Clustering', icon: ScatterChart },
        { id: 'ai-insights', label: 'AI Insights', icon: Brain },
        { id: 'panel-drafting', label: 'Panel Drafting', icon: FileText },
        { id: 'export', label: 'Export', icon: Download }
      ].map(tab => {
        const TabIcon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
              isActive
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TabIcon size={16} />
            <span className="font-medium">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );

  /**
   * Render input panel
   */
  const renderInputPanel = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
        <div className="flex items-center space-x-3">
          <Database size={24} />
          <div>
            <h2 className="text-xl font-bold">Input Configuration</h2>
            <p className="text-blue-100">Configure phenotypes, SNP panels, and analysis filters</p>
          </div>
        </div>
      </div>

      {/* Phenotype Selection */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Target className="text-blue-500" size={20} />
          <span>Target Phenotype Selection</span>
        </h3>

        {/* Search and Filter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search phenotypes..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={phenotypeSearchQuery}
              onChange={(e) => {
                setPhenotypeSearchQuery(e.target.value);
                searchPhenotypes(e.target.value);
              }}
            />
          </div>
          <select
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={phenotypeFilter}
            onChange={(e) => setPhenotypeFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="PRODUCTION">Production</option>
            <option value="HEALTH">Health</option>
            <option value="REPRODUCTION">Reproduction</option>
            <option value="BEHAVIOR">Behavior</option>
            <option value="CONFORMATION">Conformation</option>
          </select>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center space-x-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            <Filter size={16} />
            <span>Advanced Filters</span>
            {showAdvancedFilters ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Species</label>
                <select
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={analysisFilters.species?.[0] || ''}
                  onChange={(e) => setAnalysisFilters(prev => ({
                    ...prev,
                    species: e.target.value ? [e.target.value] : []
                  }))}
                >
                  <option value="">All Species</option>
                  <option value="BOVINE">Bovine</option>
                  <option value="OVINE">Ovine</option>
                  <option value="CAPRINE">Caprine</option>
                  <option value="EQUINE">Equine</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sex Filter</label>
                <select
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={analysisFilters.sexFilter || 'BOTH'}
                  onChange={(e) => setAnalysisFilters(prev => ({
                    ...prev,
                    sexFilter: e.target.value as 'MALE' | 'FEMALE' | 'BOTH'
                  }))}
                >
                  <option value="BOTH">Both Sexes</option>
                  <option value="MALE">Male Only</option>
                  <option value="FEMALE">Female Only</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Min Call Rate</label>
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={analysisFilters.callRateThreshold || 0.95}
                  onChange={(e) => setAnalysisFilters(prev => ({
                    ...prev,
                    callRateThreshold: parseFloat(e.target.value)
                  }))}
                />
              </div>
            </div>
          </div>
        )}

        {/* Phenotype List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {phenotypeTargets.map(phenotype => (
            <div
              key={phenotype.id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedPhenotypes.find(p => p.id === phenotype.id)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => {
                const isSelected = selectedPhenotypes.find(p => p.id === phenotype.id);
                if (isSelected) {
                  setSelectedPhenotypes(prev => prev.filter(p => p.id !== phenotype.id));
                } else {
                  setSelectedPhenotypes(prev => [...prev, phenotype]);
                }
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{phenotype.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{phenotype.description}</p>
                  
                  <div className="flex items-center space-x-4 mt-3 text-xs text-gray-500">
                    <span className="flex items-center space-x-1">
                      <Users size={12} />
                      <span>{phenotype.recordCount} records</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Activity size={12} />
                      <span>{phenotype.type}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Award size={12} />
                      <span>{(phenotype.qualityMetrics.completeness * 100).toFixed(1)}% complete</span>
                    </span>
                  </div>
                </div>
                
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  phenotype.category === 'PRODUCTION' ? 'bg-green-100 text-green-800' :
                  phenotype.category === 'HEALTH' ? 'bg-red-100 text-red-800' :
                  phenotype.category === 'REPRODUCTION' ? 'bg-purple-100 text-purple-800' :
                  phenotype.category === 'BEHAVIOR' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {phenotype.category}
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedPhenotypes.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-900">
              Selected: {selectedPhenotypes.map(p => p.name).join(', ')}
            </p>
          </div>
        )}
      </div>

      {/* SNP Panel Selection */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Layers className="text-green-500" size={20} />
          <span>SNP Panel Dataset</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'bovine-hd', name: 'Bovine HD SNP Panel', snps: '777K SNPs', description: 'High-density bovine SNP array' },
            { id: 'custom-panel-1', name: 'Custom Production Panel', snps: '50K SNPs', description: 'Custom panel for production traits' },
            { id: 'seq-based', name: 'Sequence-based', snps: '15M variants', description: 'Whole genome sequencing variants' },
            { id: 'low-density', name: 'Low Density Panel', snps: '10K SNPs', description: 'Cost-effective screening panel' }
          ].map(panel => (
            <div
              key={panel.id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedSNPPanels.includes(panel.id)
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => {
                const isSelected = selectedSNPPanels.includes(panel.id);
                if (isSelected) {
                  setSelectedSNPPanels(prev => prev.filter(id => id !== panel.id));
                } else {
                  setSelectedSNPPanels(prev => [...prev, panel.id]);
                }
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{panel.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{panel.description}</p>
                  <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    {panel.snps}
                  </span>
                </div>
                <div className={`w-4 h-4 rounded border-2 ${
                  selectedSNPPanels.includes(panel.id)
                    ? 'bg-green-500 border-green-500'
                    : 'border-gray-300'
                }`}>
                  {selectedSNPPanels.includes(panel.id) && (
                    <CheckCircle className="w-3 h-3 text-white m-0.5" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analysis Templates */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <FlaskConical className="text-purple-500" size={20} />
          <span>Analysis Templates</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(ANALYSIS_TEMPLATES).map(([key, template]) => (
            <div
              key={key}
              className="p-4 border rounded-lg cursor-pointer hover:border-purple-300 transition-colors"
              onClick={() => {
                setGwasConfig(template.gwasConfig);
                setClusteringConfig(template.clusteringConfig);
              }}
            >
              <h4 className="font-medium text-gray-900">{template.name}</h4>
              <p className="text-sm text-gray-600 mt-1">{template.description}</p>
              <div className="mt-3 flex items-center space-x-2">
                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                  {template.gwasConfig.regressionType}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                  {template.clusteringConfig.method}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setActiveTab('gwas')}
          disabled={selectedPhenotypes.length === 0}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Play size={16} />
          <span>Start Analysis</span>
        </button>
        
        <button
          onClick={() => setActiveTab('export')}
          className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Save size={16} />
          <span>Save Configuration</span>
        </button>
      </div>
    </div>
  );

  /**
   * Render GWAS pipeline
   */
  const renderGWASPipeline = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <TrendingUp size={24} />
            <div>
              <h2 className="text-xl font-bold">GWAS Pipeline Execution</h2>
              <p className="text-green-100">Genome-wide association study with statistical analysis</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              analysisStatus.gwas === 'idle' ? 'bg-gray-100 text-gray-800' :
              analysisStatus.gwas === 'running' ? 'bg-yellow-100 text-yellow-800' :
              analysisStatus.gwas === 'completed' ? 'bg-green-100 text-green-800' :
              'bg-red-100 text-red-800'
            }`}>
              {analysisStatus.gwas === 'idle' ? 'Ready' :
               analysisStatus.gwas === 'running' ? 'Running' :
               analysisStatus.gwas === 'completed' ? 'Completed' :
               'Error'}
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Settings className="text-blue-500" size={20} />
          <span>GWAS Configuration</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Regression Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Regression Type</label>
            <select
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={gwasConfig.regressionType}
              onChange={(e) => setGwasConfig(prev => ({
                ...prev,
                regressionType: e.target.value as RegressionType
              }))}
            >
              <option value="LINEAR">Linear Regression</option>
              <option value="LOGISTIC">Logistic Regression</option>
              <option value="MIXED_MODEL">Mixed Model</option>
            </select>
          </div>

          {/* Correction Method */}
          <div>
            <label className="block text-sm font-medium mb-2">Multiple Testing Correction</label>
            <select
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={gwasConfig.correctionMethod}
              onChange={(e) => setGwasConfig(prev => ({
                ...prev,
                correctionMethod: e.target.value as CorrectionMethod
              }))}
            >
              <option value="BONFERRONI">Bonferroni</option>
              <option value="FDR">False Discovery Rate</option>
              <option value="HOLM">Holm-Bonferroni</option>
              <option value="BENJAMINI_HOCHBERG">Benjamini-Hochberg</option>
            </select>
          </div>

          {/* Significance Threshold */}
          <div>
            <label className="block text-sm font-medium mb-2">Significance Threshold</label>
            <input
              type="number"
              step="1e-10"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={gwasConfig.significanceThreshold}
              onChange={(e) => setGwasConfig(prev => ({
                ...prev,
                significanceThreshold: parseFloat(e.target.value)
              }))}
            />
          </div>

          {/* Population Structure */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="populationStructure"
              checked={gwasConfig.populationStructureCorrection}
              onChange={(e) => setGwasConfig(prev => ({
                ...prev,
                populationStructureCorrection: e.target.checked
              }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="populationStructure" className="text-sm font-medium">
              Population Structure Correction
            </label>
          </div>

          {/* Kinship Matrix */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="kinshipMatrix"
              checked={gwasConfig.includeKinshipMatrix}
              onChange={(e) => setGwasConfig(prev => ({
                ...prev,
                includeKinshipMatrix: e.target.checked
              }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="kinshipMatrix" className="text-sm font-medium">
              Include Kinship Matrix
            </label>
          </div>

          {/* Permutation Count */}
          <div>
            <label className="block text-sm font-medium mb-2">Permutation Count</label>
            <input
              type="number"
              min="100"
              max="10000"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={gwasConfig.permutationCount}
              onChange={(e) => setGwasConfig(prev => ({
                ...prev,
                permutationCount: parseInt(e.target.value)
              }))}
            />
          </div>
        </div>
      </div>

      {/* Execution Panel */}
      <div className="bg-white p-6 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Pipeline Execution</h3>
          <button
            onClick={executeGWAS}
            disabled={selectedPhenotypes.length === 0 || analysisStatus.gwas === 'running'}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg hover:from-green-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {analysisStatus.gwas === 'running' ? (
              <>
                <RefreshCw className="animate-spin" size={16} />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play size={16} />
                <span>Execute GWAS</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Indicator */}
        {analysisStatus.gwas === 'running' && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Processing genome-wide associations...</span>
              <span>~2 minutes remaining</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-green-500 to-blue-600 h-2 rounded-full animate-pulse" style={{width: '65%'}}></div>
            </div>
          </div>
        )}

        {/* Results Summary */}
        {gwasResults.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-medium">Analysis Results</h4>
            {gwasResults.map((result, index) => (
              <div key={result.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium">{result.phenotypeTarget.name} - Run {index + 1}</h5>
                  <span className="text-sm text-gray-500">
                    {result.analysisDate.toLocaleDateString()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Total SNPs:</span>
                    <span className="font-medium ml-2">{result.totalSNPs.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Significant:</span>
                    <span className="font-medium ml-2 text-green-600">{result.significantSNPs}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Heritability:</span>
                    <span className="font-medium ml-2">{result.summaryStats.heritabilityEstimate.toFixed(3)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Var. Explained:</span>
                    <span className="font-medium ml-2">{(result.summaryStats.varianceExplained * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Visualization Panel */}
      {gwasResults.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <BarChart3 className="text-purple-500" size={20} />
            <span>Manhattan & QQ Plots</span>
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Manhattan Plot */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">Manhattan Plot</h4>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="mx-auto text-gray-400" size={48} />
                  <p className="text-gray-500 mt-2">Manhattan plot visualization</p>
                  <p className="text-sm text-gray-400">-log10(p-value) vs Chromosome Position</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
                <span>Significance threshold: {plotSettings.manhattanSignificanceThreshold.toExponential(0)}</span>
                <span>{selectedManhattanSNPs.length} SNPs selected</span>
              </div>
            </div>

            {/* QQ Plot */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">QQ Plot</h4>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <LineChart className="mx-auto text-gray-400" size={48} />
                  <p className="text-gray-500 mt-2">QQ plot visualization</p>
                  <p className="text-sm text-gray-400">Expected vs Observed -log10(p-value)</p>
                </div>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <span>Genomic inflation (λ): {gwasResults[0]?.genomicInflation.toFixed(3) || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  /**
   * Render clustering engine
   */
  const renderClusteringEngine = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ScatterChart size={24} />
            <div>
              <h2 className="text-xl font-bold">SNP Clustering Engine</h2>
              <p className="text-purple-100">Unsupervised clustering and dimensionality reduction</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              analysisStatus.clustering === 'idle' ? 'bg-gray-100 text-gray-800' :
              analysisStatus.clustering === 'running' ? 'bg-yellow-100 text-yellow-800' :
              analysisStatus.clustering === 'completed' ? 'bg-green-100 text-green-800' :
              'bg-red-100 text-red-800'
            }`}>
              {analysisStatus.clustering === 'idle' ? 'Ready' :
               analysisStatus.clustering === 'running' ? 'Running' :
               analysisStatus.clustering === 'completed' ? 'Completed' :
               'Error'}
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Settings className="text-purple-500" size={20} />
          <span>Clustering Configuration</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Clustering Method */}
          <div>
            <label className="block text-sm font-medium mb-2">Clustering Method</label>
            <select
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              value={clusteringConfig.method}
              onChange={(e) => setClusteringConfig(prev => ({
                ...prev,
                method: e.target.value as ClusteringMethod
              }))}
            >
              <option value="PCA">Principal Component Analysis</option>
              <option value="TSNE">t-SNE</option>
              <option value="UMAP">UMAP</option>
              <option value="KMEANS">K-Means</option>
              <option value="HIERARCHICAL">Hierarchical</option>
            </select>
          </div>

          {/* Number of Components */}
          <div>
            <label className="block text-sm font-medium mb-2">Number of Components</label>
            <input
              type="number"
              min="2"
              max="10"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              value={clusteringConfig.nComponents || 3}
              onChange={(e) => setClusteringConfig(prev => ({
                ...prev,
                nComponents: parseInt(e.target.value)
              }))}
            />
          </div>

          {/* Number of Clusters */}
          {clusteringConfig.method === 'KMEANS' && (
            <div>
              <label className="block text-sm font-medium mb-2">Number of Clusters</label>
              <input
                type="number"
                min="2"
                max="20"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                value={clusteringConfig.numberOfClusters || 5}
                onChange={(e) => setClusteringConfig(prev => ({
                  ...prev,
                  numberOfClusters: parseInt(e.target.value)
                }))}
              />
            </div>
          )}

          {/* Distance Metric */}
          <div>
            <label className="block text-sm font-medium mb-2">Distance Metric</label>
            <select
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              value={clusteringConfig.clusteringParams.distanceMetric}
              onChange={(e) => setClusteringConfig(prev => ({
                ...prev,
                clusteringParams: {
                  ...prev.clusteringParams,
                  distanceMetric: e.target.value as 'EUCLIDEAN' | 'MANHATTAN' | 'COSINE' | 'HAMMING'
                }
              }))}
            >
              <option value="EUCLIDEAN">Euclidean</option>
              <option value="MANHATTAN">Manhattan</option>
              <option value="COSINE">Cosine</option>
              <option value="HAMMING">Hamming</option>
            </select>
          </div>

          {/* Feature Selection */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="useTopSNPs"
              checked={clusteringConfig.featureSelection.useTopSNPs}
              onChange={(e) => setClusteringConfig(prev => ({
                ...prev,
                featureSelection: {
                  ...prev.featureSelection,
                  useTopSNPs: e.target.checked
                }
              }))}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="useTopSNPs" className="text-sm font-medium">
              Use Top SNPs Only
            </label>
          </div>

          {/* Top SNP Count */}
          {clusteringConfig.featureSelection.useTopSNPs && (
            <div>
              <label className="block text-sm font-medium mb-2">Top SNP Count</label>
              <input
                type="number"
                min="100"
                max="10000"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                value={clusteringConfig.featureSelection.topSNPCount}
                onChange={(e) => setClusteringConfig(prev => ({
                  ...prev,
                  featureSelection: {
                    ...prev.featureSelection,
                    topSNPCount: parseInt(e.target.value)
                  }
                }))}
              />
            </div>
          )}
        </div>
      </div>

      {/* Execution Panel */}
      <div className="bg-white p-6 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Clustering Execution</h3>
          <button
            onClick={executeClustering}
            disabled={selectedPhenotypes.length === 0 || analysisStatus.clustering === 'running'}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {analysisStatus.clustering === 'running' ? (
              <>
                <RefreshCw className="animate-spin" size={16} />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play size={16} />
                <span>Execute Clustering</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Indicator */}
        {analysisStatus.clustering === 'running' && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Processing clustering analysis...</span>
              <span>~3 minutes remaining</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-purple-500 to-pink-600 h-2 rounded-full animate-pulse" style={{width: '40%'}}></div>
            </div>
          </div>
        )}

        {/* Results Summary */}
        {clusteringResults.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-medium">Clustering Results</h4>
            {clusteringResults.map((result, index) => (
              <div key={result.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium">Analysis {index + 1} - {result.configuration.method}</h5>
                  <span className="text-sm text-gray-500">
                    {result.analysisDate.toLocaleDateString()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Animals:</span>
                    <span className="font-medium ml-2">{result.totalAnimals.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Clusters:</span>
                    <span className="font-medium ml-2 text-purple-600">{result.optimalClusterCount}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Silhouette:</span>
                    <span className="font-medium ml-2">{result.validationMetrics.silhouetteScore.toFixed(3)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Explained Var:</span>
                    <span className="font-medium ml-2">{(result.dimensionalityReduction.explainedVariance[0] * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Visualization Panel */}
      {clusteringResults.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <ScatterChart className="text-pink-500" size={20} />
            <span>Cluster Visualization</span>
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Scatter Plot */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">Cluster Scatter Plot</h4>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <ScatterChart className="mx-auto text-gray-400" size={48} />
                  <p className="text-gray-500 mt-2">Interactive scatter plot</p>
                  <p className="text-sm text-gray-400">Clusters colored by phenotype</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
                <span>Color scheme: {plotSettings.clusterColorScheme}</span>
                <span>{selectedClusters.length} clusters selected</span>
              </div>
            </div>

            {/* Cluster Summary */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">Cluster Summary</h4>
              <div className="space-y-2">
                {clusteringResults[0]?.clusters.slice(0, 5).map((cluster, index) => (
                  <div key={cluster.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full`} style={{backgroundColor: ['#e41a1c', '#377eb8', '#4daf4a', '#984ea3', '#ff7f00'][index]}}></div>
                      <span className="font-medium">{cluster.name}</span>
                    </div>
                    <span className="text-sm text-gray-600">{cluster.animalCount} animals</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  /**
   * Render AI insights
   */
  const renderAIInsights = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain size={24} />
            <div>
              <h2 className="text-xl font-bold">AI-Aided Insight Generator</h2>
              <p className="text-indigo-100">Automated interpretation of genomic associations</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              analysisStatus.aiGeneration === 'idle' ? 'bg-gray-100 text-gray-800' :
              analysisStatus.aiGeneration === 'running' ? 'bg-yellow-100 text-yellow-800' :
              analysisStatus.aiGeneration === 'completed' ? 'bg-green-100 text-green-800' :
              'bg-red-100 text-red-800'
            }`}>
              {analysisStatus.aiGeneration === 'idle' ? 'Ready' :
               analysisStatus.aiGeneration === 'running' ? 'Generating' :
               analysisStatus.aiGeneration === 'completed' ? 'Completed' :
               'Error'}
            </div>
          </div>
        </div>
      </div>

      {/* Generation Panel */}
      <div className="bg-white p-6 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Insight Generation</h3>
          <button
            onClick={generateAIInsights}
            disabled={gwasResults.length === 0 || analysisStatus.aiGeneration === 'running'}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {analysisStatus.aiGeneration === 'running' ? (
              <>
                <RefreshCw className="animate-spin" size={16} />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Brain size={16} />
                <span>Generate AI Insights</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Indicator */}
        {analysisStatus.aiGeneration === 'running' && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Analyzing genomic associations and generating insights...</span>
              <span>~5 minutes remaining</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full animate-pulse" style={{width: '30%'}}></div>
            </div>
          </div>
        )}

        {/* Requirements */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Requirements</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li className="flex items-center space-x-2">
              <CheckCircle className={`${gwasResults.length > 0 ? 'text-green-500' : 'text-gray-400'}`} size={16} />
              <span>GWAS results available</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className={`${clusteringResults.length > 0 ? 'text-green-500' : 'text-gray-400'}`} size={16} />
              <span>Clustering results (optional)</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="text-green-500" size={16} />
              <span>AI model access</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Insights Display */}
      {aiInsights.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <BookOpen className="text-purple-500" size={20} />
            <span>Generated Insights</span>
          </h3>

          <div className="space-y-4">
            {aiInsights.map((insight, index) => (
              <div key={insight.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg ${
                      insight.type === 'GENE_ASSOCIATION' ? 'bg-green-100 text-green-600' :
                      insight.type === 'PATHWAY_ENRICHMENT' ? 'bg-blue-100 text-blue-600' :
                      insight.type === 'LITERATURE_LINK' ? 'bg-purple-100 text-purple-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>
                      {insight.type === 'GENE_ASSOCIATION' && <GitBranch size={16} />}
                      {insight.type === 'PATHWAY_ENRICHMENT' && <Activity size={16} />}
                      {insight.type === 'LITERATURE_LINK' && <BookOpen size={16} />}
                      {insight.type === 'NOVEL_DISCOVERY' && <Star size={16} />}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{insight.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      insight.confidence === 'VERY_HIGH' ? 'bg-green-100 text-green-800' :
                      insight.confidence === 'HIGH' ? 'bg-blue-100 text-blue-800' :
                      insight.confidence === 'MODERATE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {insight.confidence}
                    </span>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>

                {/* Gene Associations */}
                {insight.geneAssociations.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-sm mb-2">Gene Associations</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {insight.geneAssociations.map((gene, geneIndex) => (
                        <div key={geneIndex} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium">{gene.geneSymbol}</span>
                            <span className="text-xs text-gray-500">{gene.associationType}</span>
                          </div>
                          <p className="text-sm text-gray-600">{gene.description}</p>
                          <div className="mt-2 flex items-center space-x-2">
                            <span className="text-xs text-gray-500">Evidence: {(gene.evidenceScore * 100).toFixed(0)}%</span>
                            <span className="text-xs text-gray-500">Refs: {gene.literatureReferences.length}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Interpretation */}
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <h5 className="font-medium text-sm mb-2 flex items-center space-x-2">
                    <Brain className="text-blue-600" size={16} />
                    <span>AI Interpretation</span>
                  </h5>
                  <p className="text-sm text-blue-800">{insight.aiInterpretation.rawResponse}</p>
                  <div className="mt-2 flex items-center space-x-4 text-xs text-blue-600">
                    <span>Model: {insight.aiInterpretation.model}</span>
                    <span>Confidence: {(insight.aiInterpretation.uncertaintyMetrics.confidence * 100).toFixed(0)}%</span>
                    <span>Reliability: {(insight.aiInterpretation.uncertaintyMetrics.reliability * 100).toFixed(0)}%</span>
                  </div>
                </div>

                {/* Validation */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {insight.validationStatus.isValidated ? (
                      <CheckCircle className="text-green-500" size={16} />
                    ) : (
                      <Clock className="text-gray-400" size={16} />
                    )}
                    <span className="text-sm text-gray-600">
                      {insight.validationStatus.isValidated ? 'Validated' : 'Pending validation'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="text-sm text-blue-600 hover:text-blue-800">
                      <ExternalLink size={14} className="inline mr-1" />
                      View Details
                    </button>
                    <button className="text-sm text-green-600 hover:text-green-800">
                      <CheckCircle size={14} className="inline mr-1" />
                      Validate
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  /**
   * Render panel drafting
   */
  const renderPanelDrafting = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-6 rounded-lg">
        <div className="flex items-center space-x-3">
          <FileText size={24} />
          <div>
            <h2 className="text-xl font-bold">SNP Panel Drafting Tool</h2>
            <p className="text-teal-100">Create custom SNP panels from discovery results</p>
          </div>
        </div>
      </div>

      {/* Panel Creation */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Plus className="text-teal-500" size={20} />
          <span>Create New Panel</span>
        </h3>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Panel Name</label>
              <input
                type="text"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="e.g., Production Traits Panel v1.0"
                value={draftPanelName}
                onChange={(e) => setDraftPanelName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Target Trait</label>
              <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500">
                <option>Select target trait...</option>
                {selectedPhenotypes.map(phenotype => (
                  <option key={phenotype.id} value={phenotype.id}>{phenotype.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
              rows={3}
              placeholder="Describe the intended use and characteristics of this panel..."
              value={draftPanelDescription}
              onChange={(e) => setDraftPanelDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={draftSNPPanel}
              disabled={!draftPanelName.trim() || gwasResults.length === 0}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:from-teal-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <FileText size={16} />
              <span>Draft Panel</span>
            </button>
            <button className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Upload size={16} />
              <span>Import SNPs</span>
            </button>
          </div>
        </div>
      </div>

      {/* Panel Drafts */}
      {snpPanelDrafts.length > 0 && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FileText className="text-cyan-500" size={20} />
            <span>Panel Drafts</span>
          </h3>

          <div className="space-y-4">
            {snpPanelDrafts.map((draft, index) => (
              <div key={draft.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{draft.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{draft.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      draft.metadata.validationStatus === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' :
                      draft.metadata.validationStatus === 'TESTING' ? 'bg-blue-100 text-blue-800' :
                      draft.metadata.validationStatus === 'VALIDATED' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {draft.metadata.validationStatus}
                    </span>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                  <div>
                    <span className="text-gray-600">SNPs:</span>
                    <span className="font-medium ml-2">{draft.totalSNPs}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Expected Accuracy:</span>
                    <span className="font-medium ml-2">{(draft.metadata.expectedAccuracy * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Coverage:</span>
                    <span className="font-medium ml-2">{(draft.performanceMetrics.genomicCoverage * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Cost/Sample:</span>
                    <span className="font-medium ml-2">${draft.performanceMetrics.costPerSample.toFixed(0)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar size={14} />
                    <span>Created: {draft.metadata.createdDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="text-sm text-blue-600 hover:text-blue-800">
                      <Eye size={14} className="inline mr-1" />
                      View SNPs
                    </button>
                    <button className="text-sm text-green-600 hover:text-green-800">
                      <Download size={14} className="inline mr-1" />
                      Export
                    </button>
                    <button className="text-sm text-purple-600 hover:text-purple-800">
                      <Edit size={14} className="inline mr-1" />
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selection Criteria */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Filter className="text-teal-500" size={20} />
          <span>Selection Criteria</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Min P-Value</label>
            <input
              type="number"
              step="1e-10"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
              placeholder="5e-8"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Min Effect Size</label>
            <input
              type="number"
              step="0.01"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
              placeholder="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">MAF Range</label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                step="0.01"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="0.05"
              />
              <span className="text-gray-500">-</span>
              <input
                type="number"
                step="0.01"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="0.5"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="includeRegulatory"
              className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
            />
            <label htmlFor="includeRegulatory" className="text-sm font-medium">
              Include Regulatory SNPs
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="includeCoding"
              className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
            />
            <label htmlFor="includeCoding" className="text-sm font-medium">
              Include Coding SNPs
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="geoValidation"
              className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
            />
            <label htmlFor="geoValidation" className="text-sm font-medium">
              Geographic Validation
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  /**
   * Render export options
   */
  const renderExportOptions = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-lg">
        <div className="flex items-center space-x-3">
          <Download size={24} />
          <div>
            <h2 className="text-xl font-bold">Export Options</h2>
            <p className="text-orange-100">Generate comprehensive reports and data exports</p>
          </div>
        </div>
      </div>

      {/* Export Configuration */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Settings className="text-orange-500" size={20} />
          <span>Export Configuration</span>
        </h3>

        <div className="space-y-6">
          {/* Format Selection */}
          <div>
            <label className="block text-sm font-medium mb-3">Export Format</label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {['PDF', 'CSV', 'EXCEL', 'JSON', 'DOCX', 'PPTX'].map(format => (
                <button
                  key={format}
                  onClick={() => setExportConfig(prev => ({ ...prev, format: format as any }))}
                  className={`p-3 border rounded-lg text-sm font-medium transition-all ${
                    exportConfig.format === format
                      ? 'border-orange-500 bg-orange-50 text-orange-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {format}
                </button>
              ))}
            </div>
          </div>

          {/* Data Inclusion */}
          <div>
            <label className="block text-sm font-medium mb-3">Include Data</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: 'gwasResults', label: 'GWAS Results' },
                { key: 'clusteringResults', label: 'Clustering Results' },
                { key: 'aiInsights', label: 'AI Insights' },
                { key: 'snpPanelDrafts', label: 'SNP Panel Drafts' },
                { key: 'rawData', label: 'Raw Data' },
                { key: 'plots', label: 'Plots' },
                { key: 'annotations', label: 'Annotations' },
                { key: 'metadata', label: 'Metadata' }
              ].map(item => (
                <label key={item.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportConfig.includeData[item.key as keyof typeof exportConfig.includeData]}
                    onChange={(e) => setExportConfig(prev => ({
                      ...prev,
                      includeData: {
                        ...prev.includeData,
                        [item.key]: e.target.checked
                      }
                    }))}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Report Sections */}
          <div>
            <label className="block text-sm font-medium mb-3">Report Sections</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: 'executiveSummary', label: 'Executive Summary' },
                { key: 'methodology', label: 'Methodology' },
                { key: 'statisticalResults', label: 'Statistical Results' },
                { key: 'biologicalInterpretation', label: 'Biological Interpretation' },
                { key: 'aiAnalysis', label: 'AI Analysis' },
                { key: 'recommendations', label: 'Recommendations' },
                { key: 'limitations', label: 'Limitations' },
                { key: 'appendices', label: 'Appendices' }
              ].map(item => (
                <label key={item.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportConfig.reportSections[item.key as keyof typeof exportConfig.reportSections]}
                    onChange={(e) => setExportConfig(prev => ({
                      ...prev,
                      reportSections: {
                        ...prev.reportSections,
                        [item.key]: e.target.checked
                      }
                    }))}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Visualizations */}
          <div>
            <label className="block text-sm font-medium mb-3">Visualizations</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { key: 'manhattanPlots', label: 'Manhattan Plots' },
                { key: 'qqPlots', label: 'QQ Plots' },
                { key: 'clusterPlots', label: 'Cluster Plots' },
                { key: 'heatmaps', label: 'Heatmaps' },
                { key: 'networkDiagrams', label: 'Network Diagrams' },
                { key: 'pathwayDiagrams', label: 'Pathway Diagrams' }
              ].map(item => (
                <label key={item.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportConfig.visualizations[item.key as keyof typeof exportConfig.visualizations]}
                    onChange={(e) => setExportConfig(prev => ({
                      ...prev,
                      visualizations: {
                        ...prev.visualizations,
                        [item.key]: e.target.checked
                      }
                    }))}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Customization */}
          <div>
            <label className="block text-sm font-medium mb-3">Customization</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: 'includeConfidential', label: 'Include Confidential' },
                { key: 'anonymizeData', label: 'Anonymize Data' },
                { key: 'includeRawSequences', label: 'Include Raw Sequences' },
                { key: 'watermark', label: 'Add Watermark' }
              ].map(item => (
                <label key={item.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={exportConfig.customization[item.key as keyof typeof exportConfig.customization]}
                    onChange={(e) => setExportConfig(prev => ({
                      ...prev,
                      customization: {
                        ...prev.customization,
                        [item.key]: e.target.checked
                      }
                    }))}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Export Actions */}
      <div className="bg-white p-6 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Generate Export</h3>
          <button
            onClick={exportResults}
            disabled={!currentProject || isLoading}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? (
              <>
                <RefreshCw className="animate-spin" size={16} />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Download size={16} />
                <span>Export {exportConfig.format}</span>
              </>
            )}
          </button>
        </div>

        {/* Export Preview */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium mb-2">Export Preview</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Format:</span>
              <span className="font-medium ml-2">{exportConfig.format}</span>
            </div>
            <div>
              <span className="text-gray-600">Data Sections:</span>
              <span className="font-medium ml-2">
                {Object.values(exportConfig.includeData).filter(Boolean).length}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Report Sections:</span>
              <span className="font-medium ml-2">
                {Object.values(exportConfig.reportSections).filter(Boolean).length}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Visualizations:</span>
              <span className="font-medium ml-2">
                {Object.values(exportConfig.visualizations).filter(Boolean).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Error handling
  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-6 ${className}`}>
        <div className="flex items-center space-x-2 text-red-800">
          <AlertCircle size={20} />
          <span className="font-medium">Error Loading Trait Discovery</span>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  // Loading state
  if (isLoading && phenotypeTargets.length === 0) {
    return (
      <div className={`flex items-center justify-center p-12 ${className}`}>
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto text-gray-400" size={48} />
          <p className="text-gray-500 mt-4">Loading trait discovery system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      {renderTabNavigation()}

      {/* Tab Content */}
      {activeTab === 'input' && renderInputPanel()}
      {activeTab === 'gwas' && renderGWASPipeline()}
      {activeTab === 'clustering' && renderClusteringEngine()}
      {activeTab === 'ai-insights' && renderAIInsights()}
      {activeTab === 'panel-drafting' && renderPanelDrafting()}
      {activeTab === 'export' && renderExportOptions()}
    </div>
  );
};

export default TraitDiscoveryExplorer; 