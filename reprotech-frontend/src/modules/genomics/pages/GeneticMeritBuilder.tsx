// Genetic Merit Builder - SNP Health Index & Merit Scoring System

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Calculator,
  TrendingUp,
  Target,
  BarChart3,
  Radar,
  Users,
  Brain,
  Download,
  Upload,
  Settings,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  Star,
  Trophy,
  Zap,
  Filter,
  Search,
  Eye,
  Edit,
  Trash2,
  Plus,
  Save,
  RefreshCw,
  LineChart,
  PieChart,
  Activity,
  Award,
  Crown,
  Shield,
  ThermometerSun,
  Wheat,
  Heart,
  MoreVertical
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { geneticMeritService } from '../../../services/geneticMeritService';
import {
  GeneticMeritIndex,
  AnimalMeritScore,
  MeritComparison,
  MeritInsight,
  MeritIndexTemplate,
  MeritFilters,
  MeritExportOptions,
  SNPMarker,
  MeritIndexBuilder,
  PopulationMeritAnalysis
} from '../../../shared/types/geneticMerit';

interface GeneticMeritBuilderProps {
  className?: string;
}

type TabType = 'index_builder' | 'score_table' | 'visualization' | 'ai_insights' | 'templates' | 'analysis';

const GeneticMeritBuilder: React.FC<GeneticMeritBuilderProps> = ({ className = '' }) => {
  // State management
  const [activeTab, setActiveTab] = useState<TabType>('index_builder');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Merit indices and scoring
  const [meritIndices, setMeritIndices] = useState<GeneticMeritIndex[]>([]);
  const [animalScores, setAnimalScores] = useState<AnimalMeritScore[]>([]);
  const [comparison, setComparison] = useState<MeritComparison | null>(null);
  const [insights, setInsights] = useState<MeritInsight[]>([]);
  const [templates, setTemplates] = useState<MeritIndexTemplate[]>([]);
  const [populationAnalysis, setPopulationAnalysis] = useState<PopulationMeritAnalysis | null>(null);
  
  // Index builder
  const [indexBuilder, setIndexBuilder] = useState<MeritIndexBuilder | null>(null);
  const [newIndexData, setNewIndexData] = useState<Partial<GeneticMeritIndex>>({
    indexName: '',
    traitCategory: 'Custom',
    description: '',
    scoringModel: 'Additive',
    normalizationMethod: 'Z_Score',
    scoreRange: { min: 0, max: 100 },
    snpMarkers: []
  });
  
  // Selection and filtering
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<string[]>([]);
  const [filters, setFilters] = useState<MeritFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  
  // UI state
  const [showIndexForm, setShowIndexForm] = useState(false);
  const [showTemplateImport, setShowTemplateImport] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [builderProgress, setBuilderProgress] = useState(0);
  const [isBuilding, setIsBuilding] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [indicesData, templatesData] = await Promise.all([
        geneticMeritService.getMeritIndices(filters),
        geneticMeritService.getMeritIndexTemplates()
      ]);
      
      setMeritIndices(indicesData);
      setTemplates(templatesData);
      
      // Load sample scores for demonstration
      if (indicesData.length > 0) {
        const sampleAnimals = Array.from({ length: 20 }, (_, i) => `ANIMAL_${i + 1}`);
        const sampleIndices = indicesData.slice(0, 3).map(idx => idx.indexId);
        const scores = await geneticMeritService.calculateAnimalMeritScores(sampleAnimals, sampleIndices);
        setAnimalScores(scores);
        setSelectedAnimals(sampleAnimals.slice(0, 5));
        setSelectedIndices(sampleIndices);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Merit index creation
  const handleCreateIndex = async () => {
    if (!newIndexData.indexName?.trim()) {
      setError('Index name is required');
      return;
    }

    setLoading(true);
    try {
      const newIndex = await geneticMeritService.createMeritIndex(newIndexData);
      setMeritIndices(prev => [...prev, newIndex]);
      setNewIndexData({
        indexName: '',
        traitCategory: 'Custom',
        description: '',
        scoringModel: 'Additive',
        normalizationMethod: 'Z_Score',
        scoreRange: { min: 0, max: 100 },
        snpMarkers: []
      });
      setShowIndexForm(false);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create index');
    } finally {
      setLoading(false);
    }
  };

  // Score calculation
  const handleCalculateScores = async () => {
    if (selectedAnimals.length === 0 || selectedIndices.length === 0) {
      setError('Please select animals and indices');
      return;
    }

    setLoading(true);
    try {
      const scores = await geneticMeritService.calculateAnimalMeritScores(selectedAnimals, selectedIndices);
      setAnimalScores(scores);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate scores');
    } finally {
      setLoading(false);
    }
  };

  // Comparison and insights
  const handleCreateComparison = async () => {
    if (selectedAnimals.length < 2 || selectedIndices.length === 0) {
      setError('Please select at least 2 animals and 1 index');
      return;
    }

    setLoading(true);
    try {
      const comparisonData = await geneticMeritService.createMeritComparison(selectedAnimals, selectedIndices);
      setComparison(comparisonData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create comparison');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInsights = async () => {
    if (selectedAnimals.length === 0 || selectedIndices.length === 0) {
      setError('Please select animals and indices');
      return;
    }

    setLoading(true);
    try {
      const insightsData = await geneticMeritService.generateMeritInsights(selectedAnimals, selectedIndices);
      setInsights(insightsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insights');
    } finally {
      setLoading(false);
    }
  };

  // Population analysis
  const handleLoadPopulationAnalysis = async () => {
    setLoading(true);
    try {
      const analysis = await geneticMeritService.getPopulationMeritAnalysis('MAIN_POPULATION');
      setPopulationAnalysis(analysis);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load population analysis');
    } finally {
      setLoading(false);
    }
  };

  // Index builder functions
  const handleStartIndexBuilder = async () => {
    setLoading(true);
    try {
      const builder = await geneticMeritService.createMeritIndexBuilder({
        builderName: `Custom Index ${Date.now()}`,
        targetTrait: 'Custom Trait'
      });
      setIndexBuilder(builder);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start index builder');
    } finally {
      setLoading(false);
    }
  };

  const handleRunIndexBuilder = async () => {
    if (!indexBuilder) return;

    setIsBuilding(true);
    setBuilderProgress(0);
    
    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setBuilderProgress(prev => Math.min(prev + 10, 90));
      }, 300);

      const result = await geneticMeritService.runMeritIndexBuilder(indexBuilder.builderId);
      
      clearInterval(progressInterval);
      setBuilderProgress(100);
      setIndexBuilder(result);
      
      // Convert builder result to new index
      if (result.buildResults) {
        const newIndex = await geneticMeritService.createMeritIndex({
          indexName: `${result.builderName} (Generated)`,
          traitCategory: 'Custom',
          description: `Auto-generated index: ${result.targetTrait}`,
          scoringModel: result.modelType === 'Linear_Additive' ? 'Additive' : 'Custom_Formula'
        });
        setMeritIndices(prev => [...prev, newIndex]);
      }
      
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build index');
    } finally {
      setIsBuilding(false);
    }
  };

  // Template import
  const handleImportTemplate = async (template: MeritIndexTemplate) => {
    setLoading(true);
    try {
      const newIndex = await geneticMeritService.importMeritIndexTemplate(template);
      setMeritIndices(prev => [...prev, newIndex]);
      setShowTemplateImport(false);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import template');
    } finally {
      setLoading(false);
    }
  };

  // Export functionality
  const handleExport = async (format: 'PDF' | 'CSV' | 'Excel' | 'JSON') => {
    setLoading(true);
    try {
      const exportOptions: MeritExportOptions = {
        format,
        includeAnimalScores: true,
        includeIndexDetails: true,
        includeComparisons: !!comparison,
        includeVisualizations: true,
        includeRecommendations: true,
        includeStatistics: true,
        chartTypes: ['Radar', 'Bar', 'Scatter'],
        chartResolution: 'High',
        includeInteractiveCharts: false,
        includeHeader: true,
        includeFooter: true,
        includeMetadata: true,
        includeDisclaimer: true,
        orientation: 'Portrait',
        pageSize: 'A4',
        fontSize: 12,
        includeColorCoding: true,
        anonymizeData: false,
        removeIdentifiers: false,
        passwordProtect: false,
        requestedBy: 'current_user',
        requestedAt: new Date().toISOString(),
        estimatedSize: 1024 * 1024,
        estimatedTime: 30
      };

      const blob = await geneticMeritService.exportMeritData({
        indices: meritIndices,
        scores: animalScores,
        comparison,
        insights
      }, exportOptions);

      // Download file
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `genetic_merit_report.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export data');
    } finally {
      setLoading(false);
    }
  };

  // Filtered and sorted data
  const filteredIndices = useMemo(() => {
    return meritIndices.filter(index => 
      !searchTerm || 
      index.indexName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      index.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [meritIndices, searchTerm]);

  const filteredScores = useMemo(() => {
    return animalScores.filter(score =>
      !searchTerm ||
      score.animalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      score.internalNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [animalScores, searchTerm]);

  // Get trait category icon
  const getTraitIcon = (category: string) => {
    const icons = {
      'Fertility': Heart,
      'Milk_Production': Wheat,
      'Growth': TrendingUp,
      'Disease_Resistance': Shield,
      'Heat_Tolerance': ThermometerSun,
      'Feed_Efficiency': Activity,
      'Longevity': Crown,
      'Reproduction': Heart,
      'Conformation': Award,
      'Custom': Star
    };
    return icons[category as keyof typeof icons] || Star;
  };

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'index_builder':
        return (
          <div className="space-y-6">
            {/* Index Builder Header */}
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Calculator className="h-6 w-6" />
                    Merit Index Builder
                  </h2>
                  <p className="mt-2 opacity-90">Design custom genetic indices with SNP markers and scoring models</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => setShowIndexForm(!showIndexForm)}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Index
                  </Button>
                  <Button
                    onClick={handleStartIndexBuilder}
                    disabled={loading}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Auto Builder
                  </Button>
                </div>
              </div>
            </div>

            {/* New Index Form */}
            {showIndexForm && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Create New Merit Index</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Index Name</label>
                    <input
                      type="text"
                      value={newIndexData.indexName || ''}
                      onChange={(e) => setNewIndexData(prev => ({ ...prev, indexName: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., Custom Fertility Index"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Trait Category</label>
                    <select
                      value={newIndexData.traitCategory || 'Custom'}
                      onChange={(e) => setNewIndexData(prev => ({ ...prev, traitCategory: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Fertility">Fertility</option>
                      <option value="Milk_Production">Milk Production</option>
                      <option value="Growth">Growth</option>
                      <option value="Disease_Resistance">Disease Resistance</option>
                      <option value="Heat_Tolerance">Heat Tolerance</option>
                      <option value="Feed_Efficiency">Feed Efficiency</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={newIndexData.description || ''}
                      onChange={(e) => setNewIndexData(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Describe the purpose and characteristics of this index..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Scoring Model</label>
                    <select
                      value={newIndexData.scoringModel || 'Additive'}
                      onChange={(e) => setNewIndexData(prev => ({ ...prev, scoringModel: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Additive">Additive</option>
                      <option value="Dominant">Dominant</option>
                      <option value="Recessive">Recessive</option>
                      <option value="Heterosis">Heterosis</option>
                      <option value="Custom_Formula">Custom Formula</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Normalization</label>
                    <select
                      value={newIndexData.normalizationMethod || 'Z_Score'}
                      onChange={(e) => setNewIndexData(prev => ({ ...prev, normalizationMethod: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Linear">Linear</option>
                      <option value="Z_Score">Z-Score</option>
                      <option value="Percentile">Percentile</option>
                      <option value="Min_Max">Min-Max</option>
                      <option value="Log_Transform">Log Transform</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <Button
                    onClick={() => setShowIndexForm(false)}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateIndex}
                    disabled={loading || !newIndexData.indexName?.trim()}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {loading ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Create Index
                  </Button>
                </div>
              </div>
            )}

            {/* Index Builder Progress */}
            {indexBuilder && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Auto Index Builder: {indexBuilder.builderName}</h3>
                  <Badge variant="secondary" className="text-xs">
                    {indexBuilder.buildingStatus}
                  </Badge>
                </div>
                
                {indexBuilder.buildingStatus === 'Not_Started' && (
                  <div className="text-center py-8">
                    <div className="mb-4">
                      <Zap className="h-12 w-12 text-purple-500 mx-auto" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">Ready to Build Index</h4>
                    <p className="text-gray-600 mb-6">AI will analyze markers and create an optimized scoring model</p>
                    <Button
                      onClick={handleRunIndexBuilder}
                      disabled={loading || isBuilding}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {isBuilding ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Building...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Start Building
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {indexBuilder.buildingStatus === 'In_Progress' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Progress: {indexBuilder.progress.currentStep}</span>
                      <span className="text-gray-600">
                        {indexBuilder.progress.stepsCompleted}/{indexBuilder.progress.totalSteps} steps
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${builderProgress}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-500">
                      Estimated time remaining: {Math.ceil(indexBuilder.progress.estimatedTimeRemaining / 1000)}s
                    </div>
                  </div>
                )}

                {indexBuilder.buildingStatus === 'Completed' && indexBuilder.buildResults && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="font-medium">Index Successfully Built!</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-xs text-gray-500 uppercase tracking-wide">Accuracy</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {(indexBuilder.buildResults.finalAccuracy * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-xs text-gray-500 uppercase tracking-wide">CV Accuracy</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {(indexBuilder.buildResults.crossValidationAccuracy * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-xs text-gray-500 uppercase tracking-wide">Markers</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {indexBuilder.buildResults.selectedMarkerCount}
                        </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-xs text-gray-500 uppercase tracking-wide">R²</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {indexBuilder.buildResults.performanceMetrics.r2.toFixed(3)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Existing Indices */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Existing Merit Indices</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {filteredIndices.length} indices available
                </p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredIndices.map((index) => {
                    const TraitIcon = getTraitIcon(index.traitCategory);
                    return (
                      <div key={index.indexId} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <TraitIcon className="h-5 w-5 text-purple-600" />
                            <h4 className="font-medium text-gray-900">{index.indexName}</h4>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            v{index.version}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{index.description}</p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Accuracy:</span>
                            <span className="font-medium">{(index.validationMetrics.accuracy * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Markers:</span>
                            <span className="font-medium">{index.totalMarkers}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Applied:</span>
                            <span className="font-medium">{index.usage.timesApplied.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-4">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 text-xs"
                            onClick={() => setSelectedIndices(prev => 
                              prev.includes(index.indexId) 
                                ? prev.filter(id => id !== index.indexId)
                                : [...prev, index.indexId]
                            )}
                          >
                            {selectedIndices.includes(index.indexId) ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Selected
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3 mr-1" />
                                Select
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="px-2"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      case 'score_table':
        return (
          <div className="space-y-6">
            {/* Score Table Header */}
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <BarChart3 className="h-6 w-6" />
                    Merit Score Table
                  </h2>
                  <p className="mt-2 opacity-90">View and analyze animal genetic merit scores across indices</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleCalculateScores}
                    disabled={loading || selectedAnimals.length === 0 || selectedIndices.length === 0}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Calculator className="h-4 w-4 mr-2" />
                    Calculate Scores
                  </Button>
                  <Button
                    onClick={() => setShowExportDialog(true)}
                    disabled={animalScores.length === 0}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </div>

            {/* Selection Summary */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-sm text-gray-500">Selected Animals:</span>
                    <span className="ml-2 font-semibold text-gray-900">{selectedAnimals.length}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Selected Indices:</span>
                    <span className="ml-2 font-semibold text-gray-900">{selectedIndices.length}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Computed Scores:</span>
                    <span className="ml-2 font-semibold text-gray-900">{animalScores.length}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search animals..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Scores Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Animal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Overall Merit
                      </th>
                      {selectedIndices.map(indexId => {
                        const index = meritIndices.find(idx => idx.indexId === indexId);
                        return (
                          <th key={indexId} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {index?.indexName || indexId}
                          </th>
                        );
                      })}
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quality
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredScores.map((animalScore) => (
                      <tr key={animalScore.animalId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {animalScore.animalName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {animalScore.internalNumber} • {animalScore.breed} • {animalScore.sex}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(animalScore.overallMeritScore)}`}>
                              {animalScore.overallMeritScore.toFixed(1)}
                            </div>
                            <div className="ml-3 text-xs text-gray-500">
                              {animalScore.overallPercentile}th percentile
                            </div>
                          </div>
                        </td>
                        {selectedIndices.map(indexId => {
                          const indexScore = animalScore.indexScores.find(score => score.indexId === indexId);
                          return (
                            <td key={indexId} className="px-6 py-4 whitespace-nowrap">
                              {indexScore ? (
                                <div className="flex items-center">
                                  <div className={`px-2 py-1 rounded text-xs font-medium ${getScoreColor(indexScore.score)}`}>
                                    {indexScore.score.toFixed(1)}
                                  </div>
                                  <div className="ml-2 text-xs text-gray-400">
                                    {(indexScore.reliability * 100).toFixed(0)}%
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-400 text-sm">-</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="text-sm text-gray-900">
                              {(animalScore.genotypeQuality.callRate * 100).toFixed(1)}%
                            </div>
                            {animalScore.genotypeQuality.callRate > 0.95 ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 ml-2" />
                            ) : animalScore.genotypeQuality.callRate > 0.90 ? (
                              <AlertTriangle className="h-4 w-4 text-yellow-500 ml-2" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-red-500 ml-2" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {filteredScores.length === 0 && (
                <div className="text-center py-12">
                  <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Scores Available</h3>
                  <p className="text-gray-600 mb-6">Select animals and indices, then calculate scores to see results</p>
                  <Button
                    onClick={handleCalculateScores}
                    disabled={selectedAnimals.length === 0 || selectedIndices.length === 0}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Calculator className="h-4 w-4 mr-2" />
                    Calculate Scores
                  </Button>
                </div>
              )}
            </div>
          </div>
        );

      case 'visualization':
        return (
          <div className="space-y-6">
            {/* Visualization Header */}
            <div className="bg-gradient-to-r from-green-500 to-teal-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Radar className="h-6 w-6" />
                    Merit Visualization Dashboard
                  </h2>
                  <p className="mt-2 opacity-90">Interactive charts and comparisons of genetic merit data</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleCreateComparison}
                    disabled={loading || selectedAnimals.length < 2 || selectedIndices.length === 0}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Create Comparison
                  </Button>
                  <Button
                    onClick={() => setShowExportDialog(true)}
                    disabled={!comparison}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Charts
                  </Button>
                </div>
              </div>
            </div>

            {/* Visualization Content */}
            {comparison ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Radar Chart */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Radar className="h-5 w-5 text-green-600" />
                    Merit Profile Comparison
                  </h3>
                  <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <PieChart className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">Radar Chart Visualization</p>
                      <p className="text-sm text-gray-500">
                        {comparison.animals.length} animals × {comparison.indices.length} indices
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bar Chart */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    Score Distribution
                  </h3>
                  <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">Bar Chart Visualization</p>
                      <p className="text-sm text-gray-500">
                        Statistical distribution analysis
                      </p>
                    </div>
                  </div>
                </div>

                {/* Statistics Summary */}
                <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-600" />
                    Statistical Summary
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {comparison.statistics.map((stat) => {
                      const index = meritIndices.find(idx => idx.indexId === stat.indexId);
                      return (
                        <div key={stat.indexId} className="bg-gray-50 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900 mb-3">{index?.indexName}</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Mean:</span>
                              <span className="font-medium">{stat.mean.toFixed(1)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Median:</span>
                              <span className="font-medium">{stat.median.toFixed(1)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Std Dev:</span>
                              <span className="font-medium">{stat.standardDeviation.toFixed(1)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Range:</span>
                              <span className="font-medium">
                                {stat.range.min.toFixed(1)} - {stat.range.max.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Radar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No Comparison Data</h3>
                <p className="text-gray-600 mb-6">
                  Select at least 2 animals and 1 index to create visualizations
                </p>
                <div className="space-y-2 text-sm text-gray-500 mb-6">
                  <p>Selected Animals: {selectedAnimals.length}</p>
                  <p>Selected Indices: {selectedIndices.length}</p>
                </div>
                <Button
                  onClick={handleCreateComparison}
                  disabled={selectedAnimals.length < 2 || selectedIndices.length === 0}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Create Comparison
                </Button>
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
                  <p className="mt-2 opacity-90">Intelligent breeding recommendations and genetic analysis</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleGenerateInsights}
                    disabled={loading || selectedAnimals.length === 0 || selectedIndices.length === 0}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Brain className="h-4 w-4 mr-2" />
                    Generate Insights
                  </Button>
                  <Button
                    onClick={handleLoadPopulationAnalysis}
                    disabled={loading}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Population Analysis
                  </Button>
                </div>
              </div>
            </div>

            {/* Insights Content */}
            {insights.length > 0 ? (
              <div className="space-y-4">
                {insights.map((insight) => (
                  <div key={insight.insightId} className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          insight.type === 'Strength' ? 'bg-green-100 text-green-600' :
                          insight.type === 'Weakness' ? 'bg-red-100 text-red-600' :
                          insight.type === 'Opportunity' ? 'bg-blue-100 text-blue-600' :
                          insight.type === 'Risk' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-purple-100 text-purple-600'
                        }`}>
                          {insight.type === 'Strength' && <Trophy className="h-5 w-5" />}
                          {insight.type === 'Weakness' && <AlertTriangle className="h-5 w-5" />}
                          {insight.type === 'Opportunity' && <Target className="h-5 w-5" />}
                          {insight.type === 'Risk' && <Shield className="h-5 w-5" />}
                          {insight.type === 'Recommendation' && <Brain className="h-5 w-5" />}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{insight.title}</h3>
                          <p className="text-gray-600 mt-1">{insight.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={insight.priority === 'High' ? 'destructive' : insight.priority === 'Medium' ? 'default' : 'secondary'}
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
                      <h4 className="font-medium text-gray-900 mb-2">Explanation</h4>
                      <p className="text-sm text-gray-700">{insight.explanation}</p>
                    </div>

                    {insight.supportingData.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-medium text-gray-900 mb-3">Supporting Data</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {insight.supportingData.map((data, index) => (
                            <div key={index} className="bg-white border border-gray-200 rounded-lg p-3">
                              <div className="text-sm text-gray-600">{data.metric}</div>
                              <div className="text-lg font-semibold text-gray-900">{data.value}</div>
                              <div className="text-xs text-gray-500">{data.context}</div>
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
                                  {rec.timeline}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{rec.expectedImpact}</p>
                              <div className="flex flex-wrap gap-1">
                                {rec.resources.map((resource, resIndex) => (
                                  <Badge key={resIndex} variant="secondary" className="text-xs">
                                    {resource}
                                  </Badge>
                                ))}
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
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No Insights Generated</h3>
                <p className="text-gray-600 mb-6">
                  Select animals and indices to generate AI-powered breeding insights
                </p>
                <Button
                  onClick={handleGenerateInsights}
                  disabled={selectedAnimals.length === 0 || selectedIndices.length === 0}
                  className="bg-pink-600 hover:bg-pink-700"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  Generate Insights
                </Button>
              </div>
            )}

            {/* Population Analysis */}
            {populationAnalysis && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Population Merit Analysis
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-600">{populationAnalysis.totalAnimals}</div>
                    <div className="text-sm text-blue-600">Total Animals</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-600">{populationAnalysis.composition.males}</div>
                    <div className="text-sm text-green-600">Males</div>
                  </div>
                  <div className="bg-pink-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-pink-600">{populationAnalysis.composition.females}</div>
                    <div className="text-sm text-pink-600">Females</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-purple-600">
                      {(populationAnalysis.dataQuality.qualityScore * 100).toFixed(0)}%
                    </div>
                    <div className="text-sm text-purple-600">Data Quality</div>
                  </div>
                </div>

                {populationAnalysis.populationRecommendations.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Population Recommendations</h4>
                    <div className="space-y-3">
                      {populationAnalysis.populationRecommendations.slice(0, 3).map((rec, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-medium text-gray-900">{rec.recommendation}</h5>
                            <Badge 
                              variant={rec.priority === 'High' ? 'destructive' : rec.priority === 'Medium' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {rec.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{rec.rationale}</p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>Category: {rec.category}</span>
                            <span>Timeline: {rec.timeline}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 'templates':
        return (
          <div className="space-y-6">
            {/* Templates Header */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Settings className="h-6 w-6" />
                    Merit Index Templates
                  </h2>
                  <p className="mt-2 opacity-90">Pre-configured indices and standardized breeding values</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => setShowTemplateImport(!showTemplateImport)}
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Import Template
                  </Button>
                </div>
              </div>
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <div key={template.templateId} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{template.templateName}</h3>
                      <p className="text-sm text-gray-600 mt-1">{template.category}</p>
                    </div>
                    <Badge 
                      variant={template.source === 'International' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {template.source}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-4 line-clamp-3">{template.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Expected Accuracy:</span>
                      <span className="font-medium">{(template.expectedAccuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Usage Count:</span>
                      <span className="font-medium">{template.usageCount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">User Rating:</span>
                      <div className="flex items-center">
                        <span className="font-medium mr-1">{template.userRating.toFixed(1)}</span>
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Downloads:</span>
                      <span className="font-medium">{template.downloadCount.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <div className="text-sm text-gray-600 mb-2">Validated Populations:</div>
                    <div className="flex flex-wrap gap-1">
                      {template.validatedPopulations.slice(0, 3).map((pop, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {pop}
                        </Badge>
                      ))}
                      {template.validatedPopulations.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{template.validatedPopulations.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                      onClick={() => handleImportTemplate(template)}
                      disabled={loading}
                    >
                      <Upload className="h-3 w-3 mr-1" />
                      Import
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="px-3"
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'analysis':
        return (
          <div className="space-y-6">
            {/* Analysis Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <LineChart className="h-6 w-6" />
                    Advanced Merit Analysis
                  </h2>
                  <p className="mt-2 opacity-90">In-depth statistical analysis and trend visualization</p>
                </div>
              </div>
            </div>

            {/* Analysis coming soon */}
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <LineChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">Advanced Analysis</h3>
              <p className="text-gray-600 mb-6">
                Comprehensive statistical analysis, genetic trends, and predictive modeling coming soon
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="text-center">
                  <TrendingUp className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900">Genetic Trends</h4>
                  <p className="text-sm text-gray-600">Multi-generational progress tracking</p>
                </div>
                <div className="text-center">
                  <Activity className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900">Selection Response</h4>
                  <p className="text-sm text-gray-600">Predicted genetic gain analysis</p>
                </div>
                <div className="text-center">
                  <Target className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900">Breeding Goals</h4>
                  <p className="text-sm text-gray-600">Multi-trait optimization models</p>
                </div>
              </div>
            </div>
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
              <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg">
                <Calculator className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Genetic Merit Builder</h1>
                <p className="text-sm text-gray-600">SNP Health Index & Merit Scoring System</p>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="hidden md:flex items-center gap-6">
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{meritIndices.length}</div>
                <div className="text-xs text-gray-600">Indices</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{animalScores.length}</div>
                <div className="text-xs text-gray-600">Scored Animals</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">{templates.length}</div>
                <div className="text-xs text-gray-600">Templates</div>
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
              { id: 'index_builder', name: 'Index Builder', icon: Calculator, color: 'purple' },
              { id: 'score_table', name: 'Score Table', icon: BarChart3, color: 'blue' },
              { id: 'visualization', name: 'Visualization', icon: Radar, color: 'green' },
              { id: 'ai_insights', name: 'AI Insights', icon: Brain, color: 'pink' },
              { id: 'templates', name: 'Templates', icon: Settings, color: 'indigo' },
              { id: 'analysis', name: 'Analysis', icon: LineChart, color: 'orange' }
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
                  {tab.id === 'ai_insights' && insights.length > 0 && (
                    <Badge variant="destructive" className="ml-1 text-xs">
                      {insights.length}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && activeTab !== 'index_builder' && (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
            <span className="ml-3 text-gray-600">Loading...</span>
          </div>
        )}
        
        {renderTabContent()}
      </div>

      {/* Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Merit Data</h3>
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
                  handleExport('JSON');
                  setShowExportDialog(false);
                }}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export as JSON Data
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

export default GeneticMeritBuilder; 