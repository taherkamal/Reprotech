// Genetic Trend Dashboard Component

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Filter, Download, Calendar, Users, BarChart3, 
  LineChart, Activity, Brain, AlertTriangle, Settings, Eye,
  RefreshCw, Share2, BookOpen, Target, Zap, ChevronDown,
  ChevronRight, ArrowUp, ArrowDown, Minus, Clock
} from 'lucide-react';
import { geneticTrendService } from '../../../services/geneticTrendService';
import {
  GeneticTrendDashboard as TrendDashboardType,
  TrendConfiguration,
  TrendAnalysis,
  AICommentary,
  TrendAlert,
  TrendRecommendation,
  TrendExportOptions,
  PopulationFilters,
  AnalysisSettings,
  VisualizationSettings,
  ChartType
} from '../../../shared/types/geneticTrend';

const GeneticTrendDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState<TrendDashboardType | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  
  // Configuration state
  const [primaryTrait, setPrimaryTrait] = useState('Milk_Yield');
  const [traitType, setTraitType] = useState<'EBV' | 'Genomic_Merit' | 'Phenotype' | 'Combined'>('EBV');
  const [selectedSNPPanel, setSelectedSNPPanel] = useState('');
  const [selectedGenomicModel, setSelectedGenomicModel] = useState('');
  
  // Filter state
  const [populationFilters, setPopulationFilters] = useState<PopulationFilters>({
    species: ['Bovine'],
    sexes: ['Male', 'Female'],
    excludeOutliers: true,
    minGenomicReliability: 0.7
  });
  
  // Time range state
  const [timeRange, setTimeRange] = useState({
    startDate: '2019-01-01',
    endDate: '2024-12-31',
    granularity: 'Yearly' as const
  });
  
  // Analysis settings state
  const [analysisSettings, setAnalysisSettings] = useState<AnalysisSettings>({
    trendMethod: 'Linear_Regression',
    confidenceInterval: 0.95,
    includeHeritability: true,
    calculateGenericVariance: true,
    trackInbreeding: true,
    benchmarkComparison: false,
    previousPeriodComparison: true,
    outlierDetection: 'IQR',
    significanceLevel: 0.05,
    minimumSampleSize: 50,
    decomposeTrends: true,
    predictFutureTrends: true,
    calculateAcceleration: true
  });
  
  // Visualization settings state
  const [visualizationSettings, setVisualizationSettings] = useState<VisualizationSettings>({
    chartTypes: ['Line_Trend', 'Box_Distribution', 'Variance_Trend'],
    colorScheme: 'Blue',
    showDataPoints: true,
    showTrendLines: true,
    showConfidenceIntervals: true,
    groupBy: 'Year',
    enableZoom: true,
    enableTooltips: true,
    enableSelection: true,
    exportResolution: 'High',
    includeWatermark: false
  });
  
  // Data state
  const [availableTraits, setAvailableTraits] = useState<any[]>([]);
  const [snpPanelVersions, setSNPPanelVersions] = useState<any[]>([]);
  const [genomicModels, setGenomicModels] = useState<any[]>([]);
  
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [traits, panels, models] = await Promise.all([
        geneticTrendService.getAvailableTraits(),
        geneticTrendService.getSNPPanelVersions(),
        geneticTrendService.getGenomicModels()
      ]);
      
      setAvailableTraits(traits);
      setSNPPanelVersions(panels);
      setGenomicModels(models);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };

  const runTrendAnalysis = async () => {
    setLoading(true);
    try {
      const config: TrendConfiguration = {
        primaryTrait,
        traitType,
        snpPanelVersion: selectedSNPPanel || undefined,
        genomicModelId: selectedGenomicModel || undefined,
        populationFilters,
        timeRange,
        analysisSettings,
        visualizationSettings
      };
      
      const result = await geneticTrendService.createTrendDashboard(config);
      setDashboard(result);
      setActiveTab('results');
    } catch (error) {
      console.error('Trend analysis failed:', error);
      alert('Trend analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportDashboard = async (format: string) => {
    if (!dashboard) return;
    
    try {
      const exportOptions: TrendExportOptions = {
        format: format as any,
        includeVisualization: true,
        includeData: true,
        includeAnalysis: true,
        includeCommentary: true,
        includeRecommendations: true,
        imageResolution: 'High',
        reportTemplate: 'Comprehensive',
        includeCoverPage: true,
        includeAppendices: true,
        generateShareLink: false,
        requestedBy: 'current_user',
        requestedAt: new Date().toISOString(),
        purpose: 'Genetic trend analysis report'
      };

      const blob = await geneticTrendService.exportTrendData(dashboard.dashboardId, exportOptions);
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `genetic_trend_${dashboard.dashboardName.replace(/\s+/g, '_')}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Activity, color: 'blue' },
    { id: 'configuration', name: 'Configuration', icon: Settings, color: 'gray' },
    { id: 'results', name: 'Trend Analysis', icon: TrendingUp, color: 'green' },
    { id: 'visualizations', name: 'Visualizations', icon: BarChart3, color: 'purple' },
    { id: 'ai-commentary', name: 'AI Commentary', icon: Brain, color: 'amber' },
    { id: 'recommendations', name: 'Recommendations', icon: Target, color: 'red' }
  ];

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-xl p-8">
        <div className="flex items-center space-x-4 mb-4">
          <div className="p-3 bg-blue-600 rounded-lg">
            <TrendingUp className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Genetic Trend Dashboard</h1>
            <p className="text-gray-600 text-lg">Monitor genetic improvement and variation over time</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-2">
              <LineChart className="h-5 w-5 text-blue-600" />
              <span className="font-medium">Trend Analysis</span>
            </div>
            <div className="text-2xl font-bold text-blue-900 mt-1">Ready</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <span className="font-medium">AI Commentary</span>
            </div>
            <div className="text-2xl font-bold text-purple-900 mt-1">Available</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-green-600" />
              <span className="font-medium">Visualizations</span>
            </div>
            <div className="text-2xl font-bold text-green-900 mt-1">Interactive</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-2">
              <Download className="h-5 w-5 text-amber-600" />
              <span className="font-medium">Export Tools</span>
            </div>
            <div className="text-2xl font-bold text-amber-900 mt-1">Multiple</div>
          </div>
        </div>
      </div>

      {/* Quick Analysis Section */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Analysis Setup</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Trait
            </label>
            <select
              value={primaryTrait}
              onChange={(e) => setPrimaryTrait(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableTraits.map(trait => (
                <option key={trait.traitId} value={trait.traitId}>
                  {trait.traitName}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Analysis Type
            </label>
            <select
              value={traitType}
              onChange={(e) => setTraitType(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="EBV">Estimated Breeding Value</option>
              <option value="Genomic_Merit">Genomic Merit Score</option>
              <option value="Phenotype">Phenotype</option>
              <option value="Combined">Combined Analysis</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Granularity
            </label>
            <select
              value={timeRange.granularity}
              onChange={(e) => setTimeRange(prev => ({ ...prev, granularity: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
              <option value="Generation">By Generation</option>
            </select>
          </div>
        </div>
        
        <div className="mt-6 flex justify-center">
          <button
            onClick={runTrendAnalysis}
            disabled={loading}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Trends...
              </>
            ) : (
              <>
                <TrendingUp className="w-5 h-5 mr-2" />
                Run Trend Analysis
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            title: 'Trend Visualizations',
            description: 'Interactive charts showing genetic progress over time',
            icon: LineChart,
            color: 'blue',
            features: ['Line trend charts', 'Scatter plots', 'Box plots', 'Variance trends']
          },
          {
            title: 'AI Commentary',
            description: 'Intelligent analysis and insights generation',
            icon: Brain,
            color: 'purple',
            features: ['Automated insights', 'Trend alerts', 'Performance recommendations', 'Risk assessment']
          },
          {
            title: 'Population Analysis',
            description: 'Comprehensive population structure analysis',
            icon: Users,
            color: 'green',
            features: ['Lineage analysis', 'Diversity tracking', 'Inbreeding monitoring', 'Selection intensity']
          },
          {
            title: 'Export Tools',
            description: 'Multiple export formats for reports and data',
            icon: Download,
            color: 'amber',
            features: ['PDF reports', 'CSV data export', 'PNG visualizations', 'Excel workbooks']
          },
          {
            title: 'Benchmark Comparison',
            description: 'Compare performance against industry standards',
            icon: Target,
            color: 'red',
            features: ['Industry benchmarks', 'Historical comparison', 'Performance ranking', 'Goal tracking']
          },
          {
            title: 'Predictive Analytics',
            description: 'Future trend projections and scenario analysis',
            icon: Zap,
            color: 'indigo',
            features: ['Future projections', 'Scenario modeling', 'Risk predictions', 'Strategy optimization']
          }
        ].map((feature, index) => (
          <div key={index} className="bg-white border rounded-xl p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center space-x-3 mb-4">
              <div className={`p-2 bg-${feature.color}-100 rounded-lg`}>
                <feature.icon className={`h-6 w-6 text-${feature.color}-600`} />
              </div>
              <h3 className="font-semibold text-gray-900">{feature.title}</h3>
            </div>
            
            <p className="text-gray-600 text-sm mb-4">{feature.description}</p>
            
            <div className="space-y-1">
              {feature.features.map((item, idx) => (
                <div key={idx} className="flex items-center space-x-2 text-xs text-gray-500">
                  <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConfiguration = () => (
    <div className="space-y-8">
      {/* Trait Configuration */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Target className="w-5 h-5 mr-2 text-blue-600" />
          Trait Selection
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Trait *
            </label>
            <select
              value={primaryTrait}
              onChange={(e) => setPrimaryTrait(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableTraits.map(trait => (
                <option key={trait.traitId} value={trait.traitId}>
                  {trait.traitName} ({trait.traitType})
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trait Type
            </label>
            <select
              value={traitType}
              onChange={(e) => setTraitType(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="EBV">Estimated Breeding Value</option>
              <option value="Genomic_Merit">Genomic Merit Score</option>
              <option value="Phenotype">Phenotype Data</option>
              <option value="Combined">Combined Analysis</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SNP Panel Version
            </label>
            <select
              value={selectedSNPPanel}
              onChange={(e) => setSelectedSNPPanel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All panels</option>
              {snpPanelVersions.map(panel => (
                <option key={panel.panelId} value={panel.panelId}>
                  {panel.panelName} v{panel.version} ({panel.snpCount.toLocaleString()} SNPs)
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Genomic Model
            </label>
            <select
              value={selectedGenomicModel}
              onChange={(e) => setSelectedGenomicModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Default model</option>
              {genomicModels.map(model => (
                <option key={model.modelId} value={model.modelId}>
                  {model.modelName} ({(model.accuracy * 100).toFixed(1)}% accuracy)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Time Range Configuration */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Calendar className="w-5 h-5 mr-2 text-green-600" />
          Time Range & Granularity
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={timeRange.startDate}
              onChange={(e) => setTimeRange(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={timeRange.endDate}
              onChange={(e) => setTimeRange(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Granularity
            </label>
            <select
              value={timeRange.granularity}
              onChange={(e) => setTimeRange(prev => ({ ...prev, granularity: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
              <option value="Generation">By Generation</option>
            </select>
          </div>
        </div>
      </div>

      {/* Population Filters */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Filter className="w-5 h-5 mr-2 text-purple-600" />
          Population Filters
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Species
            </label>
            <select
              multiple
              value={populationFilters.species || []}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, option => option.value);
                setPopulationFilters(prev => ({ ...prev, species: values }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Bovine">Bovine</option>
              <option value="Ovine">Ovine</option>
              <option value="Caprine">Caprine</option>
              <option value="Equine">Equine</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sex
            </label>
            <select
              multiple
              value={populationFilters.sexes || []}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, option => option.value) as ('Male' | 'Female')[];
                setPopulationFilters(prev => ({ ...prev, sexes: values }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Genomic Reliability
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={populationFilters.minGenomicReliability || 0.7}
              onChange={(e) => setPopulationFilters(prev => ({ 
                ...prev, 
                minGenomicReliability: parseFloat(e.target.value) 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="mt-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={populationFilters.excludeOutliers || false}
              onChange={(e) => setPopulationFilters(prev => ({ 
                ...prev, 
                excludeOutliers: e.target.checked 
              }))}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Exclude statistical outliers</span>
          </label>
        </div>
      </div>

      {/* Run Analysis Button */}
      <div className="flex justify-center">
        <button
          onClick={runTrendAnalysis}
          disabled={loading}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {loading ? (
            <>
              <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
              Running Analysis...
            </>
          ) : (
            <>
              <TrendingUp className="w-5 h-5 mr-2" />
              Run Trend Analysis
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderTrendResults = () => (
    <div className="space-y-6">
      {dashboard && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Overall Change</p>
                  <p className="text-2xl font-bold text-green-900">
                    +{(dashboard.trendAnalysis.overallTrend.percentChange).toFixed(1)}%
                  </p>
                </div>
                <ArrowUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
            
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Trend Strength</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {dashboard.trendAnalysis.overallTrend.trendStrength}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">R² Value</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {dashboard.trendAnalysis.overallTrend.regression.rSquared.toFixed(3)}
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            
            <div className="bg-amber-50 p-6 rounded-lg border border-amber-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">Data Points</p>
                  <p className="text-2xl font-bold text-amber-900">
                    {dashboard.analysisMetrics.dataPoints.toLocaleString()}
                  </p>
                </div>
                <Activity className="w-8 h-8 text-amber-600" />
              </div>
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Trend Statistics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Linear Regression Analysis</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Slope:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.overallTrend.regression.slope.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Intercept:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.overallTrend.regression.intercept.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">P-value:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.overallTrend.regression.pValue.toFixed(6)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Standard Error:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.overallTrend.regression.standardError.toFixed(4)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Genetic Parameters</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Heritability:</span>
                    <span className="font-medium">
                      {dashboard.trendAnalysis.geneticParameters.heritability.estimate.toFixed(2)} ± {dashboard.trendAnalysis.geneticParameters.heritability.standardError.toFixed(3)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Inbreeding Level:</span>
                    <span className={`font-medium ${
                      dashboard.trendAnalysis.geneticParameters.inbreeding.concernLevel === 'Low' ? 'text-green-600' :
                      dashboard.trendAnalysis.geneticParameters.inbreeding.concernLevel === 'Moderate' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {dashboard.trendAnalysis.geneticParameters.inbreeding.concernLevel}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Effective Pop. Size:</span>
                    <span className="font-medium">
                      {dashboard.trendAnalysis.geneticParameters.effectivePopulationSize.current}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Population Status:</span>
                    <span className={`font-medium ${
                      dashboard.trendAnalysis.geneticParameters.effectivePopulationSize.status === 'Adequate' ? 'text-green-600' :
                      dashboard.trendAnalysis.geneticParameters.effectivePopulationSize.status === 'Concern' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {dashboard.trendAnalysis.geneticParameters.effectivePopulationSize.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Population Analysis */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Population Structure</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Overview</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Animals:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.populationAnalysis.totalAnimals.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Generations:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.populationAnalysis.generationsIncluded}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quality Score:</span>
                    <span className="font-medium">{(dashboard.trendAnalysis.populationAnalysis.dataQuality.qualityScore * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Sex Distribution</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Males:</span>
                    <span className="font-medium">
                      {dashboard.trendAnalysis.populationAnalysis.sexDistribution.males.toLocaleString()} 
                      ({dashboard.trendAnalysis.populationAnalysis.sexDistribution.malePercentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Females:</span>
                    <span className="font-medium">
                      {dashboard.trendAnalysis.populationAnalysis.sexDistribution.females.toLocaleString()} 
                      ({dashboard.trendAnalysis.populationAnalysis.sexDistribution.femalePercentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Data Availability</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Genomic Data:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.populationAnalysis.dataQuality.genomicDataAvailable.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phenotype Data:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.populationAnalysis.dataQuality.phenotypeDataAvailable.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Complete Records:</span>
                    <span className="font-medium">{dashboard.trendAnalysis.populationAnalysis.dataQuality.completeRecords.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderVisualizations = () => (
    <div className="space-y-6">
      {dashboard ? (
        <>
          {/* Visualization Controls */}
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Trend Visualizations</h3>
              <div className="flex space-x-2">
                <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50">
                  <Eye className="w-4 h-4 inline mr-1" />
                  Full Screen
                </button>
                <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50">
                  <Download className="w-4 h-4 inline mr-1" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Chart Placeholders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200 h-96">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                <LineChart className="w-5 h-5 mr-2 text-blue-600" />
                Genetic Trend Line Chart
              </h4>
              <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Interactive line chart showing genetic trend over time</p>
                  <p className="text-sm text-gray-400 mt-1">With confidence intervals and regression line</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-200 h-96">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                Distribution by Generation
              </h4>
              <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Box plots showing trait distribution per generation</p>
                  <p className="text-sm text-gray-400 mt-1">With quartiles and outlier detection</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-200 h-96">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-green-600" />
                Variance Components
              </h4>
              <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <Activity className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Genetic and environmental variance trends</p>
                  <p className="text-sm text-gray-400 mt-1">Stacked area chart over time</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-200 h-96">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2 text-amber-600" />
                Lineage Performance Matrix
              </h4>
              <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Heatmap of sire and dam line performance</p>
                  <p className="text-sm text-gray-400 mt-1">Interactive matrix with hover details</p>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Available</h3>
          <p className="text-gray-600">
            Run a trend analysis to see interactive visualizations
          </p>
        </div>
      )}
    </div>
  );

  const renderAICommentary = () => (
    <div className="space-y-6">
      {dashboard?.aiCommentary ? (
        <>
          {/* Summary Section */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Brain className="w-5 h-5 mr-2 text-purple-600" />
              AI Analysis Summary
            </h3>
            
            <div className="prose max-w-none">
              <p className="text-gray-700 mb-4">{dashboard.aiCommentary.overallSummary.trendSummary}</p>
              
              <h4 className="font-medium text-gray-900 mb-2">Key Findings:</h4>
              <ul className="list-disc list-inside space-y-1 mb-4">
                {dashboard.aiCommentary.overallSummary.keyFindings.map((finding, index) => (
                  <li key={index} className="text-gray-700">{finding}</li>
                ))}
              </ul>
              
              {dashboard.aiCommentary.overallSummary.significantChanges.length > 0 && (
                <>
                  <h4 className="font-medium text-gray-900 mb-2">Significant Changes:</h4>
                  <ul className="list-disc list-inside space-y-1 mb-4">
                    {dashboard.aiCommentary.overallSummary.significantChanges.map((change, index) => (
                      <li key={index} className="text-gray-700">{change}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Genetic Gain Analysis</h4>
                <p className="text-gray-700 text-sm">{dashboard.aiCommentary.detailedAnalysis.geneticGainAnalysis}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Variability Analysis</h4>
                <p className="text-gray-700 text-sm">{dashboard.aiCommentary.detailedAnalysis.variabilityAnalysis}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Population Structure</h4>
                <p className="text-gray-700 text-sm">{dashboard.aiCommentary.detailedAnalysis.populationStructureAnalysis}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Lineage Analysis</h4>
                <p className="text-gray-700 text-sm">{dashboard.aiCommentary.detailedAnalysis.lineageAnalysis}</p>
              </div>
            </div>
          </div>

          {/* Alerts */}
          {dashboard.aiCommentary.alerts.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-amber-600" />
                Trend Alerts
              </h3>
              
              <div className="space-y-4">
                {dashboard.aiCommentary.alerts.map((alert) => (
                  <div key={alert.alertId} className={`p-4 rounded-lg border-l-4 ${
                    alert.severity === 'Critical' ? 'bg-red-50 border-red-400' :
                    alert.severity === 'High' ? 'bg-orange-50 border-orange-400' :
                    alert.severity === 'Medium' ? 'bg-yellow-50 border-yellow-400' :
                    'bg-blue-50 border-blue-400'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{alert.title}</h4>
                        <p className="text-gray-700 text-sm mt-1">{alert.description}</p>
                        
                        {alert.suggestedActions.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-900 mb-1">Suggested Actions:</p>
                            <ul className="list-disc list-inside space-y-1">
                              {alert.suggestedActions.map((action, index) => (
                                <li key={index} className="text-gray-700 text-xs">{action}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      
                      <div className="ml-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          alert.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                          alert.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                          alert.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {alert.severity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Future Outlook */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-indigo-600" />
              Future Outlook
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Short-term Projection</h4>
                <p className="text-gray-700 text-sm">{dashboard.aiCommentary.futureOutlook.shortTermProjection}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Long-term Projection</h4>
                <p className="text-gray-700 text-sm">{dashboard.aiCommentary.futureOutlook.longTermProjection}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Risk Factors</h4>
                <ul className="list-disc list-inside space-y-1">
                  {dashboard.aiCommentary.futureOutlook.riskFactors.map((risk, index) => (
                    <li key={index} className="text-gray-700 text-sm">{risk}</li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Opportunities</h4>
                <ul className="list-disc list-inside space-y-1">
                  {dashboard.aiCommentary.futureOutlook.opportunities.map((opportunity, index) => (
                    <li key={index} className="text-gray-700 text-sm">{opportunity}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Confidence Scoring */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Confidence</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Overall Confidence', value: dashboard.aiCommentary.confidence.overallConfidence },
                { label: 'Data Quality', value: dashboard.aiCommentary.confidence.dataQualityScore },
                { label: 'Prediction Reliability', value: dashboard.aiCommentary.confidence.predictionReliability },
                { label: 'Recommendation Strength', value: dashboard.aiCommentary.confidence.recommendationStrength }
              ].map((metric, index) => (
                <div key={index} className="text-center">
                  <p className="text-sm text-gray-600">{metric.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{(metric.value * 100).toFixed(0)}%</p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No AI Commentary Available</h3>
          <p className="text-gray-600">
            Run a trend analysis to get AI-powered insights and recommendations
          </p>
        </div>
      )}
    </div>
  );

  const renderRecommendations = () => (
    <div className="space-y-6">
      {dashboard?.aiCommentary?.recommendations ? (
        <>
          {dashboard.aiCommentary.recommendations.map((recommendation) => (
            <div key={recommendation.recommendationId} className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{recommendation.title}</h3>
                  <p className="text-gray-600 mt-1">{recommendation.description}</p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    recommendation.priority === 'High' ? 'bg-red-100 text-red-800' :
                    recommendation.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {recommendation.priority} Priority
                  </span>
                  
                  <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                    {recommendation.category.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-4">
                <p className="text-gray-700 mb-4">{recommendation.rationale}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Implementation</h4>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm text-gray-600">Timeline:</span>
                        <span className="ml-2 text-sm font-medium">{recommendation.implementation.timeline}</span>
                      </div>
                      
                      <div>
                        <span className="text-sm text-gray-600">Actions:</span>
                        <ul className="ml-2 list-disc list-inside">
                          {recommendation.implementation.actions.map((action, index) => (
                            <li key={index} className="text-sm text-gray-700">{action}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Expected Outcomes</h4>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm text-gray-600">Short-term:</span>
                        <ul className="ml-2 list-disc list-inside">
                          {recommendation.expectedOutcomes.shortTerm.map((outcome, index) => (
                            <li key={index} className="text-sm text-gray-700">{outcome}</li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <span className="text-sm text-gray-600">Long-term:</span>
                        <ul className="ml-2 list-disc list-inside">
                          {recommendation.expectedOutcomes.longTerm.map((outcome, index) => (
                            <li key={index} className="text-sm text-gray-700">{outcome}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                
                {recommendation.risks.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Risk Assessment</h4>
                    <div className="space-y-2">
                      {recommendation.risks.map((risk, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <span className={`px-1 py-0.5 rounded text-xs font-medium ${
                            risk.probability === 'High' ? 'bg-red-100 text-red-600' :
                            risk.probability === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-green-100 text-green-600'
                          }`}>
                            {risk.probability}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{risk.risk}</p>
                            <p className="text-xs text-gray-600">{risk.mitigation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </>
      ) : (
        <div className="text-center py-12">
          <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Available</h3>
          <p className="text-gray-600">
            Run a trend analysis to get AI-powered recommendations for genetic improvement
          </p>
        </div>
      )}
    </div>
  );

  const renderExportSection = () => (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Download className="w-5 h-5 mr-2 text-blue-600" />
        Export Analysis Results
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['CSV', 'Excel', 'PDF', 'PNG', 'JSON', 'Report'].map(format => (
          <button
            key={format}
            onClick={() => exportDashboard(format)}
            disabled={!dashboard}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 mr-2" />
            {format}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <TrendingUp className="w-8 h-8 mr-3 text-blue-600" />
              Genetic Trend Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Monitor genetic improvement and variation over time for traits under selection
            </p>
          </div>
          
          {dashboard && (
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Analysis Status</div>
                <div className="flex items-center text-green-600">
                  <Activity className="w-4 h-4 mr-1" />
                  {dashboard.status}
                </div>
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? 'Hide' : 'Show'} Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isDisabled = tab.id !== 'overview' && tab.id !== 'configuration' && !dashboard;
            
            return (
              <button
                key={tab.id}
                onClick={() => !isDisabled && setActiveTab(tab.id)}
                disabled={isDisabled}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  isActive
                    ? `border-${tab.color}-500 text-${tab.color}-600`
                    : isDisabled
                    ? 'border-transparent text-gray-400 cursor-not-allowed'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'configuration' && renderConfiguration()}
        {activeTab === 'results' && renderTrendResults()}
        {activeTab === 'visualizations' && renderVisualizations()}
        {activeTab === 'ai-commentary' && renderAICommentary()}
        {activeTab === 'recommendations' && renderRecommendations()}
      </div>

      {/* Export Section */}
      {dashboard && (
        <div className="mt-8">
          {renderExportSection()}
        </div>
      )}
    </div>
  );
};

export default GeneticTrendDashboard; 