// Genomic-Phenotypic Concordance Analyzer

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  Target,
  Brain,
  Upload,
  Download,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  Search,
  Filter,
  Eye,
  Settings,
  Zap,
  LineChart,
  PieChart,
  Activity,
  Award,
  RefreshCw,
  FileText,
  Database,
  Users,
  Microscope,
  FlaskConical,
  Beaker,
  Calculator,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Star,
  TrendingDown,
  Layers,
  GitBranch,
  Shuffle,
  MoreVertical,
  Plus,
  Trash2
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { genomicConcordanceService } from '../../../services/genomicConcordanceService';
import {
  ConcordanceAnalysis,
  ConcordanceFilters,
  ConcordanceStatistics,
  ConcordanceVisualization,
  ConcordanceInsight,
  SNPPanelFeedback,
  ModelImprovementSuggestion,
  PhenotypeDataset,
  ConcordanceComparison,
  ConcordanceExportOptions
} from '../../../shared/types/genomicConcordance';

interface GenomicPhenotypeConcordanceProps {
  className?: string;
}

type TabType = 'input_selection' | 'analysis_results' | 'visualizations' | 'ai_insights' | 'snp_feedback' | 'model_improvement';

const GenomicPhenotypeConcordance: React.FC<GenomicPhenotypeConcordanceProps> = ({ className = '' }) => {
  // State management
  const [activeTab, setActiveTab] = useState<TabType>('input_selection');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Analysis data
  const [analyses, setAnalyses] = useState<ConcordanceAnalysis[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<ConcordanceAnalysis | null>(null);
  const [phenotypeDatasets, setPhenotypeDatasets] = useState<PhenotypeDataset[]>([]);
  const [comparison, setComparison] = useState<ConcordanceComparison | null>(null);

  // Configuration state
  const [analysisConfig, setAnalysisConfig] = useState({
    analysisName: '',
    traitName: '',
    traitType: 'Continuous' as 'Continuous' | 'Categorical' | 'Binary' | 'Ordinal',
    genomicIndexId: '',
    phenotypeDatasetId: '',
    filters: {} as ConcordanceFilters,
    settings: {
      statisticalMethod: 'Pearson' as 'Pearson' | 'Spearman' | 'Kendall' | 'REML' | 'Bayesian',
      heritabilityMethod: 'REML' as 'REML' | 'Genomic_REML' | 'Sib_Analysis' | 'Parent_Offspring',
      outlierDetection: true,
      outlierThreshold: 2.5,
      crossValidation: true,
      crossValidationFolds: 5
    }
  });

  // UI state
  const [selectedAnalyses, setSelectedAnalyses] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [analysesData, datasetsData] = await Promise.all([
        genomicConcordanceService.getConcordanceAnalyses(),
        genomicConcordanceService.getPhenotypeDatasets()
      ]);
      
      setAnalyses(analysesData);
      setPhenotypeDatasets(datasetsData);
      
      if (analysesData.length > 0) {
        setCurrentAnalysis(analysesData[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Analysis creation and management
  const handleCreateAnalysis = async () => {
    if (!analysisConfig.analysisName || !analysisConfig.traitName || !analysisConfig.genomicIndexId || !analysisConfig.phenotypeDatasetId) {
      setError('Please fill in all required fields');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => Math.min(prev + 20, 90));
      }, 500);

      const analysis = await genomicConcordanceService.createConcordanceAnalysis(analysisConfig);
      
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      
      setAnalyses(prev => [...prev, analysis]);
      setCurrentAnalysis(analysis);
      setActiveTab('analysis_results');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create analysis');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setAnalysisProgress(0), 1000);
    }
  };

  const handleRunAnalysis = async (analysisId: string) => {
    setLoading(true);
    try {
      const analysis = await genomicConcordanceService.runConcordanceAnalysis(analysisId);
      setCurrentAnalysis(analysis);
      setActiveTab('analysis_results');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run analysis');
    } finally {
      setLoading(false);
    }
  };

  // Comparison functionality
  const handleCreateComparison = async () => {
    if (selectedAnalyses.length < 2) {
      setError('Please select at least 2 analyses for comparison');
      return;
    }

    setLoading(true);
    try {
      const comparisonData = await genomicConcordanceService.createConcordanceComparison(selectedAnalyses);
      setComparison(comparisonData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create comparison');
    } finally {
      setLoading(false);
    }
  };

  // File upload handling
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const dataset = await genomicConcordanceService.uploadPhenotypeDataset(file, {
        datasetName: file.name,
        description: 'Uploaded phenotype dataset',
        traitType: 'Continuous'
      });
      
      setPhenotypeDatasets(prev => [...prev, dataset]);
      setShowUploadDialog(false);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload dataset');
    } finally {
      setLoading(false);
    }
  };

  // Export functionality
  const handleExport = async (format: 'PDF' | 'CSV' | 'Excel' | 'Word' | 'PowerPoint') => {
    if (!currentAnalysis) {
      setError('No analysis selected for export');
      return;
    }

    setLoading(true);
    try {
      const exportOptions: ConcordanceExportOptions = {
        format,
        includeStatistics: true,
        includeVisualizations: true,
        includeInsights: true,
        includeSNPFeedback: true,
        includeModelSuggestions: true,
        includeRawData: false,
        reportTitle: `Concordance Analysis: ${currentAnalysis.traitName}`,
        executiveSummary: true,
        detailedResults: true,
        methodologySection: true,
        recommendationsSection: true,
        appendices: false,
        includeCharts: true,
        chartResolution: 'High',
        colorScheme: 'Default',
        anonymizeData: false,
        removeIdentifiers: false,
        confidentialityLevel: 'Internal',
        requestedBy: 'current_user',
        requestedAt: new Date().toISOString(),
        purpose: 'Research analysis',
        estimatedSize: 5 * 1024 * 1024
      };

      const blob = await genomicConcordanceService.exportConcordanceData(currentAnalysis, exportOptions);

      // Download file
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `concordance_analysis_${currentAnalysis.traitName.toLowerCase().replace(/\s+/g, '_')}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export analysis');
    } finally {
      setLoading(false);
    }
  };

  // Filtered data
  const filteredAnalyses = useMemo(() => {
    return analyses.filter(analysis =>
      !searchTerm ||
      analysis.analysisName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.traitName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [analyses, searchTerm]);

  // Get correlation color
  const getCorrelationColor = (correlation: number) => {
    if (correlation >= 0.7) return 'text-green-600 bg-green-50';
    if (correlation >= 0.5) return 'text-blue-600 bg-blue-50';
    if (correlation >= 0.3) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  // Get heritability interpretation
  const getHeritabilityInterpretation = (h2: number) => {
    if (h2 >= 0.4) return { label: 'High', color: 'green' };
    if (h2 >= 0.2) return { label: 'Moderate', color: 'blue' };
    if (h2 >= 0.1) return { label: 'Low', color: 'yellow' };
    return { label: 'Very Low', color: 'red' };
  };

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'input_selection':
        return (
          <div className="space-y-6">
            {/* Input Selection Header */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Target className="h-6 w-6" />
                    Input Selection Interface
                  </h2>
                  <p className="mt-2 opacity-90">Configure genomic-phenotypic concordance analysis parameters</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => setShowUploadDialog(true)}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Dataset
                  </Button>
                  <Button
                    onClick={handleCreateAnalysis}
                    disabled={loading || isAnalyzing || !analysisConfig.analysisName}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    {isAnalyzing ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    {isAnalyzing ? 'Analyzing...' : 'Start Analysis'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Analysis Progress */}
            {isAnalyzing && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Analysis in Progress</h3>
                  <Badge variant="secondary">{analysisProgress}%</Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600">
                  {analysisProgress < 20 && 'Validating input data...'}
                  {analysisProgress >= 20 && analysisProgress < 40 && 'Computing correlations...'}
                  {analysisProgress >= 40 && analysisProgress < 60 && 'Calculating heritability...'}
                  {analysisProgress >= 60 && analysisProgress < 80 && 'Generating visualizations...'}
                  {analysisProgress >= 80 && analysisProgress < 100 && 'Creating insights...'}
                  {analysisProgress >= 100 && 'Analysis complete!'}
                </p>
              </div>
            )}

            {/* Configuration Form */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Configuration */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Settings className="h-5 w-5 text-blue-600" />
                  Basic Configuration
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Analysis Name</label>
                    <input
                      type="text"
                      value={analysisConfig.analysisName}
                      onChange={(e) => setAnalysisConfig(prev => ({ ...prev, analysisName: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Milk Yield Concordance 2024"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Trait Name</label>
                    <select
                      value={analysisConfig.traitName}
                      onChange={(e) => setAnalysisConfig(prev => ({ ...prev, traitName: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select trait...</option>
                      <option value="Milk Yield">Milk Yield</option>
                      <option value="Fertility">Fertility</option>
                      <option value="Disease Resistance">Disease Resistance</option>
                      <option value="Heat Tolerance">Heat Tolerance</option>
                      <option value="Feed Efficiency">Feed Efficiency</option>
                      <option value="Growth Rate">Growth Rate</option>
                      <option value="Coat Color">Coat Color</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Trait Type</label>
                    <select
                      value={analysisConfig.traitType}
                      onChange={(e) => setAnalysisConfig(prev => ({ ...prev, traitType: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Continuous">Continuous</option>
                      <option value="Categorical">Categorical</option>
                      <option value="Binary">Binary</option>
                      <option value="Ordinal">Ordinal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Genomic Index</label>
                    <select
                      value={analysisConfig.genomicIndexId}
                      onChange={(e) => setAnalysisConfig(prev => ({ ...prev, genomicIndexId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select genomic index...</option>
                      <option value="INDEX_001">Fertility Excellence Index</option>
                      <option value="INDEX_002">Milk Production Index</option>
                      <option value="INDEX_003">Disease Resistance Index</option>
                      <option value="INDEX_004">Heat Tolerance Index</option>
                      <option value="INDEX_005">Feed Efficiency Index</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phenotype Dataset</label>
                    <select
                      value={analysisConfig.phenotypeDatasetId}
                      onChange={(e) => setAnalysisConfig(prev => ({ ...prev, phenotypeDatasetId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select phenotype dataset...</option>
                      {phenotypeDatasets.map(dataset => (
                        <option key={dataset.datasetId} value={dataset.datasetId}>
                          {dataset.datasetName} ({dataset.totalRecords} records)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Advanced Settings */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-purple-600" />
                  Statistical Settings
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Statistical Method</label>
                    <select
                      value={analysisConfig.settings.statisticalMethod}
                      onChange={(e) => setAnalysisConfig(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, statisticalMethod: e.target.value as any }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Pearson">Pearson Correlation</option>
                      <option value="Spearman">Spearman Rank Correlation</option>
                      <option value="Kendall">Kendall's Tau</option>
                      <option value="REML">REML</option>
                      <option value="Bayesian">Bayesian Analysis</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Heritability Method</label>
                    <select
                      value={analysisConfig.settings.heritabilityMethod}
                      onChange={(e) => setAnalysisConfig(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, heritabilityMethod: e.target.value as any }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="REML">REML</option>
                      <option value="Genomic_REML">Genomic REML</option>
                      <option value="Sib_Analysis">Sibling Analysis</option>
                      <option value="Parent_Offspring">Parent-Offspring</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">Outlier Detection</label>
                    <input
                      type="checkbox"
                      checked={analysisConfig.settings.outlierDetection}
                      onChange={(e) => setAnalysisConfig(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, outlierDetection: e.target.checked }
                      }))}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Outlier Threshold</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={analysisConfig.settings.outlierThreshold}
                      onChange={(e) => setAnalysisConfig(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, outlierThreshold: parseFloat(e.target.value) }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">Cross-Validation</label>
                    <input
                      type="checkbox"
                      checked={analysisConfig.settings.crossValidation}
                      onChange={(e) => setAnalysisConfig(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, crossValidation: e.target.checked }
                      }))}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">CV Folds</label>
                    <input
                      type="number"
                      min="3"
                      max="10"
                      value={analysisConfig.settings.crossValidationFolds}
                      onChange={(e) => setAnalysisConfig(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, crossValidationFolds: parseInt(e.target.value) }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Available Datasets */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Database className="h-5 w-5 text-green-600" />
                  Available Phenotype Datasets
                </h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {phenotypeDatasets.map(dataset => (
                    <div key={dataset.datasetId} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-medium text-gray-900">{dataset.datasetName}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {dataset.traitType}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{dataset.description}</p>
                      <div className="space-y-1 text-xs text-gray-500">
                        <div>Records: {dataset.totalRecords.toLocaleString()}</div>
                        <div>Completeness: {(dataset.completenessRate * 100).toFixed(1)}%</div>
                        <div>Quality: {(dataset.dataQuality.accuracy * 100).toFixed(1)}%</div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3"
                        onClick={() => setAnalysisConfig(prev => ({ ...prev, phenotypeDatasetId: dataset.datasetId }))}
                      >
                        Select Dataset
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'analysis_results':
        return (
          <div className="space-y-6">
            {/* Analysis Results Header */}
            <div className="bg-gradient-to-r from-green-500 to-teal-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <BarChart3 className="h-6 w-6" />
                    Analysis Results
                  </h2>
                  <p className="mt-2 opacity-90">Statistical concordance analysis output and performance metrics</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => setShowExportDialog(true)}
                    disabled={!currentAnalysis}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Results
                  </Button>
                </div>
              </div>
            </div>

            {currentAnalysis ? (
              <div className="space-y-6">
                {/* Analysis Overview */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{currentAnalysis.analysisName}</h3>
                    <Badge variant="secondary">
                      {currentAnalysis.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-blue-600">
                        {currentAnalysis.statisticalResults.correlationCoefficient.toFixed(3)}
                      </div>
                      <div className="text-sm text-blue-600">Correlation (r)</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-green-600">
                        {(currentAnalysis.statisticalResults.rSquared * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm text-green-600">R² Explained</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-purple-600">
                        {currentAnalysis.statisticalResults.heritability.estimate.toFixed(2)}
                      </div>
                      <div className="text-sm text-purple-600">Heritability (h²)</div>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-orange-600">
                        {currentAnalysis.dataQuality.sampleSize}
                      </div>
                      <div className="text-sm text-orange-600">Sample Size</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Statistical Measures</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Correlation p-value:</span>
                          <span className="font-medium">{currentAnalysis.statisticalResults.correlationPValue.toExponential(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Adjusted R²:</span>
                          <span className="font-medium">{(currentAnalysis.statisticalResults.adjustedRSquared * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">RMSE:</span>
                          <span className="font-medium">{currentAnalysis.statisticalResults.modelPerformance.rmse.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Mean Bias:</span>
                          <span className="font-medium">{currentAnalysis.statisticalResults.modelPerformance.bias.toFixed(3)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Heritability Analysis</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Standard Error:</span>
                          <span className="font-medium">{currentAnalysis.statisticalResults.heritability.standardError.toFixed(3)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">95% CI:</span>
                          <span className="font-medium">
                            {currentAnalysis.statisticalResults.heritability.confidenceInterval.lower.toFixed(2)} - {currentAnalysis.statisticalResults.heritability.confidenceInterval.upper.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Genetic Variance:</span>
                          <span className="font-medium">{currentAnalysis.statisticalResults.heritability.geneticVariance.toFixed(1)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Environmental Variance:</span>
                          <span className="font-medium">{currentAnalysis.statisticalResults.heritability.environmentalVariance.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cross-Validation Results */}
                {currentAnalysis.statisticalResults.crossValidation && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Shuffle className="h-5 w-5 text-blue-600" />
                      Cross-Validation Results
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-lg font-bold text-gray-900">
                          {currentAnalysis.statisticalResults.crossValidation.cvCorrelation.toFixed(3)}
                        </div>
                        <div className="text-sm text-gray-600">CV Correlation</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-lg font-bold text-gray-900">
                          {(currentAnalysis.statisticalResults.crossValidation.cvR2 * 100).toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">CV R²</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-lg font-bold text-gray-900">
                          {currentAnalysis.statisticalResults.crossValidation.cvRMSE.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">CV RMSE</div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fold</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correlation</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">R²</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">RMSE</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {currentAnalysis.statisticalResults.crossValidation.foldResults.map(fold => (
                            <tr key={fold.fold}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Fold {fold.fold}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {fold.correlation.toFixed(3)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {(fold.r2 * 100).toFixed(1)}%
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {fold.rmse.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Data Quality Assessment */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Award className="h-5 w-5 text-yellow-600" />
                    Data Quality Assessment
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Genomic Data</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Completeness:</span>
                          <span className="font-medium">{(currentAnalysis.dataQuality.genomicDataCompleteness * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${currentAnalysis.dataQuality.genomicDataCompleteness * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Phenotype Data</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Completeness:</span>
                          <span className="font-medium">{(currentAnalysis.dataQuality.phenotypeDataCompleteness * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${currentAnalysis.dataQuality.phenotypeDataCompleteness * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Overall Quality</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Quality Score:</span>
                          <span className="font-medium">{(currentAnalysis.dataQuality.dataQualityScore * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full"
                            style={{ width: `${currentAnalysis.dataQuality.dataQualityScore * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">{currentAnalysis.dataQuality.outlierCount}</div>
                      <div className="text-gray-600">Outliers Detected</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">{currentAnalysis.dataQuality.missingDataPoints}</div>
                      <div className="text-gray-600">Missing Data Points</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">{currentAnalysis.dataQuality.sampleSize}</div>
                      <div className="text-gray-600">Total Sample Size</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No Analysis Selected</h3>
                <p className="text-gray-600 mb-6">
                  Select an analysis from the list or create a new one to view results
                </p>
                <Button
                  onClick={() => setActiveTab('input_selection')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Target className="h-4 w-4 mr-2" />
                  Configure New Analysis
                </Button>
              </div>
            )}
          </div>
        );

      case 'visualizations':
        return (
          <div className="space-y-6">
            {/* Visualizations Header */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <LineChart className="h-6 w-6" />
                    Graphical Visualizations
                  </h2>
                  <p className="mt-2 opacity-90">Interactive charts and plots for concordance analysis</p>
                </div>
              </div>
            </div>

            {currentAnalysis ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {currentAnalysis.visualizations.map(viz => (
                  <div key={viz.visualizationId} className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{viz.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {viz.type.replace('_', ' ')}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4">{viz.description}</p>
                    
                    <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        {viz.type === 'Scatter_Plot' && <TrendingUp className="h-12 w-12 text-purple-400 mx-auto mb-2" />}
                        {viz.type === 'Bland_Altman' && <BarChart3 className="h-12 w-12 text-purple-400 mx-auto mb-2" />}
                        {viz.type === 'Heritability_Bar' && <Activity className="h-12 w-12 text-purple-400 mx-auto mb-2" />}
                        <p className="text-gray-600 font-medium">{viz.title}</p>
                        <p className="text-sm text-gray-500">Interactive visualization</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                      <span>Resolution: {viz.resolution}</span>
                      <span>Formats: {viz.exportFormats.join(', ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <LineChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No Visualizations Available</h3>
                <p className="text-gray-600">Run an analysis to generate visualizations</p>
              </div>
            )}
          </div>
        );

      case 'ai_insights':
        return (
          <div className="space-y-6">
            {/* AI Insights Header */}
            <div className="bg-gradient-to-r from-pink-500 to-rose-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Brain className="h-6 w-6" />
                    AI-Generated Insights
                  </h2>
                  <p className="mt-2 opacity-90">Intelligent interpretation and breeding recommendations</p>
                </div>
              </div>
            </div>

            {currentAnalysis && currentAnalysis.aiInsights.length > 0 ? (
              <div className="space-y-4">
                {currentAnalysis.aiInsights.map(insight => (
                  <div key={insight.insightId} className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          insight.type === 'High_Concordance' ? 'bg-green-100 text-green-600' :
                          insight.type === 'Low_Concordance' ? 'bg-red-100 text-red-600' :
                          insight.type === 'Outlier_Detection' ? 'bg-yellow-100 text-yellow-600' :
                          insight.type === 'Model_Improvement' ? 'bg-blue-100 text-blue-600' :
                          insight.type === 'Environmental_Effect' ? 'bg-purple-100 text-purple-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {insight.type === 'High_Concordance' && <CheckCircle2 className="h-5 w-5" />}
                          {insight.type === 'Low_Concordance' && <AlertTriangle className="h-5 w-5" />}
                          {insight.type === 'Outlier_Detection' && <Eye className="h-5 w-5" />}
                          {insight.type === 'Model_Improvement' && <TrendingUp className="h-5 w-5" />}
                          {insight.type === 'Environmental_Effect' && <FlaskConical className="h-5 w-5" />}
                          {insight.type === 'Heritability_Assessment' && <Activity className="h-5 w-5" />}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{insight.title}</h3>
                          <p className="text-gray-600 mt-1">{insight.summary}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={insight.priority === 'Critical' ? 'destructive' : insight.priority === 'High' ? 'default' : 'secondary'}
                        >
                          {insight.priority}
                        </Badge>
                        {insight.aiGenerated && (
                          <Badge variant="outline" className="text-purple-600 border-purple-200">
                            <Brain className="h-3 w-3 mr-1" />
                            AI
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-2">Detailed Explanation</h4>
                      <p className="text-sm text-gray-700 mb-3">{insight.detailedExplanation}</p>
                      <h4 className="font-medium text-gray-900 mb-2">Biological Interpretation</h4>
                      <p className="text-sm text-gray-700">{insight.biologicalInterpretation}</p>
                    </div>

                    {insight.statisticalEvidence.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-medium text-gray-900 mb-3">Supporting Evidence</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {insight.statisticalEvidence.map((evidence, index) => (
                            <div key={index} className="bg-white border border-gray-200 rounded-lg p-3">
                              <div className="text-sm text-gray-600">{evidence.metric}</div>
                              <div className="text-lg font-semibold text-gray-900">{evidence.value}</div>
                              <div className="text-xs text-gray-500">{evidence.context}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {insight.recommendations.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Recommendations</h4>
                        <div className="space-y-3">
                          {insight.recommendations.map((rec, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <h5 className="font-medium text-gray-900">{rec.action}</h5>
                                <Badge variant="outline" className="text-xs">
                                  {rec.difficulty}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{rec.rationale}</p>
                              <div className="flex justify-between text-xs text-gray-500">
                                <span>Expected: {rec.expectedOutcome}</span>
                                <span>Timeline: {rec.timeline}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Confidence: {(insight.confidence * 100).toFixed(0)}%</span>
                        <span>Affected Animals: {insight.affectedAnimals.length}</span>
                        <span>Affected SNPs: {insight.affectedSNPs.length}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No AI Insights Available</h3>
                <p className="text-gray-600">Complete an analysis to generate AI-powered insights</p>
              </div>
            )}
          </div>
        );

      case 'snp_feedback':
        return (
          <div className="space-y-6">
            {/* SNP Feedback Header */}
            <div className="bg-gradient-to-r from-indigo-500 to-blue-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Layers className="h-6 w-6" />
                    SNP Panel Feedback System
                  </h2>
                  <p className="mt-2 opacity-90">Panel optimization and marker contribution analysis</p>
                </div>
              </div>
            </div>

            {currentAnalysis?.snpFeedback ? (
              <div className="space-y-6">
                {/* Panel Overview */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Database className="h-5 w-5 text-indigo-600" />
                    Panel Overview: {currentAnalysis.snpFeedback.panelName}
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-indigo-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-indigo-600">
                        {currentAnalysis.snpFeedback.optimizationSuggestions.currentMarkerCount}
                      </div>
                      <div className="text-sm text-indigo-600">Current Markers</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-green-600">
                        {currentAnalysis.snpFeedback.optimizationSuggestions.recommendedMarkerCount}
                      </div>
                      <div className="text-sm text-green-600">Recommended</div>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-blue-600">
                        {(currentAnalysis.snpFeedback.performancePredictions.currentAccuracy * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm text-blue-600">Current Accuracy</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-purple-600">
                        {(currentAnalysis.snpFeedback.performancePredictions.projectedAccuracy * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm text-purple-600">Projected Accuracy</div>
                    </div>
                  </div>
                </div>

                {/* SNP Contributions */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">SNP Marker Contributions</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SNP ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gene</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">R²</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Effect Size</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contribution</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recommendation</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {currentAnalysis.snpFeedback.snpContributions.slice(0, 10).map(snp => (
                          <tr key={snp.snpId}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {snp.snpId}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {snp.geneSymbol || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              Chr{snp.chromosome}:{snp.position.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {snp.individualR2.toFixed(4)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {snp.effectSize.toFixed(3)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={snp.contribution === 'High' ? 'default' : snp.contribution === 'Medium' ? 'secondary' : 'outline'}
                                className={`text-xs ${
                                  snp.contribution === 'High' ? 'bg-green-100 text-green-800' :
                                  snp.contribution === 'Medium' ? 'bg-blue-100 text-blue-800' :
                                  snp.contribution === 'Low' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}
                              >
                                {snp.contribution}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  snp.recommendation === 'Keep' || snp.recommendation === 'Priority_Keep' ? 'border-green-200 text-green-700' :
                                  snp.recommendation === 'Optimize_Weight' ? 'border-blue-200 text-blue-700' :
                                  snp.recommendation === 'Consider_Removal' ? 'border-red-200 text-red-700' :
                                  'border-yellow-200 text-yellow-700'
                                }`}
                              >
                                {snp.recommendation.replace('_', ' ')}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Optimization Suggestions */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Optimization Suggestions
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Markers to Remove</h4>
                      <div className="space-y-2">
                        {currentAnalysis.snpFeedback.optimizationSuggestions.markersToRemove.map((markerId, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded border border-red-200">
                            <span className="text-sm font-medium text-red-800">{markerId}</span>
                            <Badge variant="outline" className="text-xs border-red-300 text-red-700">
                              Remove
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Markers to Add</h4>
                      <div className="space-y-2">
                        {currentAnalysis.snpFeedback.optimizationSuggestions.markersToAdd.map((marker, index) => (
                          <div key={index} className="p-3 bg-green-50 rounded border border-green-200">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-green-800">{marker.snpId}</span>
                              <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                                +{marker.expectedImprovement.toFixed(3)}
                              </Badge>
                            </div>
                            <p className="text-xs text-green-700">{marker.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-3">Performance Predictions</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Improvement Potential:</span>
                          <span className="ml-2 font-medium">+{(currentAnalysis.snpFeedback.performancePredictions.improvementPotential * 100).toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Cost-Benefit Ratio:</span>
                          <span className="ml-2 font-medium">{currentAnalysis.snpFeedback.performancePredictions.costBenefitRatio.toFixed(1)}:1</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Implementation:</span>
                          <span className="ml-2 font-medium">{currentAnalysis.snpFeedback.performancePredictions.implementationDifficulty}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Layers className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No SNP Feedback Available</h3>
                <p className="text-gray-600">Run a concordance analysis to generate SNP panel feedback</p>
              </div>
            )}
          </div>
        );

      case 'model_improvement':
        return (
          <div className="space-y-6">
            {/* Model Improvement Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Zap className="h-6 w-6" />
                    Model Improvement Suggestions
                  </h2>
                  <p className="mt-2 opacity-90">AI-powered recommendations for enhancing genomic prediction models</p>
                </div>
              </div>
            </div>

            {currentAnalysis && currentAnalysis.modelSuggestions.length > 0 ? (
              <div className="space-y-4">
                {currentAnalysis.modelSuggestions.map(suggestion => (
                  <div key={suggestion.suggestionId} className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          suggestion.type === 'Weight_Adjustment' ? 'bg-blue-100 text-blue-600' :
                          suggestion.type === 'Marker_Addition' ? 'bg-green-100 text-green-600' :
                          suggestion.type === 'Marker_Removal' ? 'bg-red-100 text-red-600' :
                          suggestion.type === 'Algorithm_Change' ? 'bg-purple-100 text-purple-600' :
                          suggestion.type === 'Data_Collection' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {suggestion.type === 'Weight_Adjustment' && <TrendingUp className="h-5 w-5" />}
                          {suggestion.type === 'Marker_Addition' && <Plus className="h-5 w-5" />}
                          {suggestion.type === 'Marker_Removal' && <Trash2 className="h-5 w-5" />}
                          {suggestion.type === 'Algorithm_Change' && <Settings className="h-5 w-5" />}
                          {suggestion.type === 'Data_Collection' && <Database className="h-5 w-5" />}
                          {suggestion.type === 'Environmental_Correction' && <FlaskConical className="h-5 w-5" />}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{suggestion.title}</h3>
                          <p className="text-gray-600 mt-1">{suggestion.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={suggestion.priority === 'Critical' ? 'destructive' : suggestion.priority === 'High' ? 'default' : 'secondary'}
                        >
                          {suggestion.priority}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {suggestion.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-2">Rationale</h4>
                      <p className="text-sm text-gray-700">{suggestion.rationale}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Expected Impact</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Accuracy Improvement:</span>
                            <span className="font-medium">+{(suggestion.expectedImpact.accuracyImprovement * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Correlation Improvement:</span>
                            <span className="font-medium">+{(suggestion.expectedImpact.correlationImprovement * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Bias Reduction:</span>
                            <span className="font-medium">-{(suggestion.expectedImpact.biasReduction * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Variance Reduction:</span>
                            <span className="font-medium">-{(suggestion.expectedImpact.varianceReduction * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Implementation Details</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Difficulty:</span>
                            <Badge variant="outline" className="text-xs">
                              {suggestion.implementation.difficulty}
                            </Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Time Required:</span>
                            <span className="font-medium">{suggestion.implementation.timeRequired}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Resources Needed:</span>
                            <div className="mt-1">
                              {suggestion.implementation.resourcesNeeded.map((resource, index) => (
                                <Badge key={index} variant="outline" className="text-xs mr-1 mb-1">
                                  {resource}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <h4 className="font-medium text-gray-900 mb-3">Implementation Steps</h4>
                      <div className="space-y-2">
                        {suggestion.implementationSteps.map((step, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-medium">
                              {index + 1}
                            </div>
                            <p className="text-sm text-gray-700">{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Validation Plan</h4>
                      <div className="text-sm text-gray-700 space-y-1">
                        <p><strong>Method:</strong> {suggestion.validationPlan.validationMethod}</p>
                        <p><strong>Success Criteria:</strong> {suggestion.validationPlan.successCriteria.join(', ')}</p>
                        <p><strong>Expected Outcome:</strong> {suggestion.validationPlan.expectedOutcome}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                      <div className="text-sm text-gray-500">
                        Status: {suggestion.status}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
                        {suggestion.status === 'Pending' && (
                          <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Implement
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Zap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No Improvement Suggestions</h3>
                <p className="text-gray-600">Complete a concordance analysis to receive model improvement recommendations</p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg">
                <Target className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Genomic-Phenotypic Concordance Analyzer</h1>
                <p className="text-sm text-gray-600">Statistical comparison and model validation system</p>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="hidden md:flex items-center gap-6">
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{analyses.length}</div>
                <div className="text-xs text-gray-600">Analyses</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{phenotypeDatasets.length}</div>
                <div className="text-xs text-gray-600">Datasets</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {currentAnalysis ? (currentAnalysis.statisticalResults.correlationCoefficient * 100).toFixed(0) : '--'}%
                </div>
                <div className="text-xs text-gray-600">Correlation</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {[
              { id: 'input_selection', name: 'Input Selection', icon: Target, color: 'blue' },
              { id: 'analysis_results', name: 'Analysis Results', icon: BarChart3, color: 'green' },
              { id: 'visualizations', name: 'Visualizations', icon: LineChart, color: 'purple' },
              { id: 'ai_insights', name: 'AI Insights', icon: Brain, color: 'pink' },
              { id: 'snp_feedback', name: 'SNP Feedback', icon: Layers, color: 'indigo' },
              { id: 'model_improvement', name: 'Model Improvement', icon: Zap, color: 'orange' }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`${
                    isActive
                      ? `border-${tab.color}-500 text-${tab.color}-600`
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && activeTab !== 'input_selection' && (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading...</span>
          </div>
        )}
        
        {renderTabContent()}
      </div>

      {/* Upload Dialog */}
      {showUploadDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Phenotype Dataset</h3>
            <div className="space-y-4">
              <input
                type="file"
                accept=".csv,.xlsx,.txt"
                onChange={handleFileUpload}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-sm text-gray-600">
                Supported formats: CSV, Excel, TXT
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => setShowUploadDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Analysis Results</h3>
            <div className="space-y-3">
              <Button
                onClick={() => {
                  handleExport('PDF');
                  setShowExportDialog(false);
                }}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export as PDF Report
              </Button>
              <Button
                onClick={() => {
                  handleExport('CSV');
                  setShowExportDialog(false);
                }}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export as CSV Data
              </Button>
              <Button
                onClick={() => {
                  handleExport('Excel');
                  setShowExportDialog(false);
                }}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export as Excel Workbook
              </Button>
              <Button
                onClick={() => {
                  handleExport('Word');
                  setShowExportDialog(false);
                }}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export as Word Document
              </Button>
            </div>
            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => setShowExportDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenomicPhenotypeConcordance; 