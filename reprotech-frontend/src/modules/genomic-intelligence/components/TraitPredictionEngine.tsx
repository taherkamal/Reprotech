import React, { useState, useEffect, useCallback } from 'react';
import {
  Brain,
  Target,
  Users,
  TrendingUp,
  Download,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Calendar,
  BarChart3,
  FileText,
  Heart,
  Zap,
  Activity,
  Award,
  Star,
  Settings,
  Database
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  TraitPanel,
  TraitPrediction,
  PredictionResult,
  TRAIT_CATEGORIES,
  CONFIDENCE_LEVELS,
  TRAIT_ICONS,
  TraitCategory,
  PredictionAnalytics
} from '@/shared/types/traits';
import { traitPredictionService, AnimalData } from '@/services/traitPredictionService';

interface TraitPredictionEngineProps {
  onPredictionComplete?: (results: PredictionResult[]) => void;
  initialPanelId?: string;
}

const TraitPredictionEngine: React.FC<TraitPredictionEngineProps> = ({
  onPredictionComplete,
  initialPanelId
}) => {
  const [activeTab, setActiveTab] = useState<'prediction' | 'history' | 'analytics' | 'export'>('prediction');
  const [selectedPanel, setSelectedPanel] = useState<string>(initialPanelId || '');
  const [availablePanels, setAvailablePanels] = useState<TraitPanel[]>([]);
  const [availableAnimals, setAvailableAnimals] = useState<AnimalData[]>([]);
  const [selectedAnimals, setSelectedAnimals] = useState<Set<string>>(new Set());
  const [predictionResults, setPredictionResults] = useState<PredictionResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAnimals, setIsLoadingAnimals] = useState(false);
  const [analytics, setAnalytics] = useState<PredictionAnalytics | null>(null);
  
  // Filters
  const [speciesFilter, setSpeciesFilter] = useState<string>('');
  const [sexFilter, setSexFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState({ min: 0, max: 100 });
  
  // Load panels on component mount
  useEffect(() => {
    loadAvailablePanels();
  }, []);

  // Load animals when panel changes
  useEffect(() => {
    if (selectedPanel) {
      loadAnimalsForPanel(selectedPanel);
      loadAnalytics(selectedPanel);
    }
  }, [selectedPanel]);

  const loadAvailablePanels = async () => {
    try {
      const panels = await traitPredictionService.getAvailablePanels();
      setAvailablePanels(panels);
      
      // Auto-select first panel if none selected
      if (!selectedPanel && panels.length > 0) {
        setSelectedPanel(panels[0].id);
      }
    } catch (error) {
      console.error('Failed to load panels:', error);
    }
  };

  const loadAnimalsForPanel = async (panelId: string) => {
    if (!panelId) return;
    
    setIsLoadingAnimals(true);
    try {
      const animals = await traitPredictionService.getAnimalsWithGenotypes(panelId);
      setAvailableAnimals(animals);
    } catch (error) {
      console.error('Failed to load animals:', error);
    } finally {
      setIsLoadingAnimals(false);
    }
  };

  const loadAnalytics = async (panelId: string) => {
    try {
      const analyticsData = await traitPredictionService.getPredictionAnalytics(panelId);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  };

  const handlePredictTraits = async () => {
    if (!selectedPanel || selectedAnimals.size === 0) return;

    setIsLoading(true);
    try {
      const results = await traitPredictionService.predictTraits(
        selectedPanel,
        Array.from(selectedAnimals)
      );
      setPredictionResults(results);
      
      if (onPredictionComplete) {
        onPredictionComplete(results);
      }
    } catch (error) {
      console.error('Prediction failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportResults = async (format: 'csv' | 'excel' | 'json' | 'pdf') => {
    if (predictionResults.length === 0) return;

    try {
      const { data, filename } = await traitPredictionService.exportPredictions(
        predictionResults,
        format
      );
      
      // Create download link
      const blob = new Blob([data], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const filteredAnimals = availableAnimals.filter(animal => {
    if (speciesFilter && animal.species !== speciesFilter) return false;
    if (sexFilter && animal.sex !== sexFilter) return false;
    if (searchTerm && !animal.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !animal.internalNumber.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const filteredResults = predictionResults.filter(result => {
    return result.overallScore >= confidenceFilter.min && result.overallScore <= confidenceFilter.max;
  });

  const selectedPanel_obj = availablePanels.find(p => p.id === selectedPanel);

  const getTraitIcon = (traitName: string): string => {
    const lowerName = traitName.toLowerCase();
    if (lowerName.includes('milk') || lowerName.includes('production')) return '🥛';
    if (lowerName.includes('fertility') || lowerName.includes('reproduction')) return '🤱';
    if (lowerName.includes('disease') || lowerName.includes('health')) return '❤️';
    if (lowerName.includes('color') || lowerName.includes('appearance')) return '🎨';
    if (lowerName.includes('polled') || lowerName.includes('horn')) return '🐂';
    if (lowerName.includes('meat') || lowerName.includes('quality')) return '🥩';
    if (lowerName.includes('behavior') || lowerName.includes('temperament')) return '🧠';
    if (lowerName.includes('feed') || lowerName.includes('efficiency')) return '🌾';
    return '🧬';
  };

  const getConfidenceColor = (score: number): string => {
    if (score >= CONFIDENCE_LEVELS.HIGH.min) return 'text-green-600';
    if (score >= CONFIDENCE_LEVELS.MEDIUM.min) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceIcon = (score: number) => {
    if (score >= CONFIDENCE_LEVELS.HIGH.min) return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    if (score >= CONFIDENCE_LEVELS.MEDIUM.min) return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Brain className="w-6 h-6 mr-2 text-purple-600" />
            Trait Prediction Engine
          </h1>
          <p className="text-sm text-gray-600">
            AI-powered genetic trait prediction using SNP panels
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            🤖 AI Simulation
          </span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            Step 3.9
          </span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'prediction', label: 'Trait Prediction', icon: Target },
            { id: 'history', label: 'Prediction History', icon: Calendar },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'export', label: 'Export & Reports', icon: Download }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center pb-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Prediction Tab */}
      {activeTab === 'prediction' && (
        <div className="space-y-6">
          {/* Panel Selection */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              1. Select SNP Panel
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availablePanels.map((panel) => (
                <div
                  key={panel.id}
                  className={`cursor-pointer p-4 border-2 rounded-lg transition-all ${
                    selectedPanel === panel.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPanel(panel.id)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">
                        {TRAIT_ICONS[panel.category]}
                      </span>
                      <div>
                        <h4 className="font-medium text-gray-900">{panel.name}</h4>
                        <p className="text-xs text-gray-500">{TRAIT_CATEGORIES[panel.category]}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        panel.validationStatus === 'validated' 
                          ? 'bg-green-100 text-green-800'
                          : panel.validationStatus === 'experimental'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {panel.validationStatus}
                      </span>
                      <div className="text-xs text-gray-500 mt-1">{panel.accuracy}% accuracy</div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{panel.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{panel.totalSNPs} SNPs</span>
                    <span>{panel.species.join(', ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Animal Selection */}
          {selectedPanel && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                2. Select Animals ({selectedAnimals.size} selected)
              </h3>
              
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search animals..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
                <select
                  value={speciesFilter}
                  onChange={(e) => setSpeciesFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">All Species</option>
                  <option value="Bovine">Bovine</option>
                  <option value="Ovine">Ovine</option>
                  <option value="Caprine">Caprine</option>
                  <option value="Equine">Equine</option>
                </select>
                <select
                  value={sexFilter}
                  onChange={(e) => setSexFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">All Sex</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (selectedAnimals.size === filteredAnimals.length) {
                      setSelectedAnimals(new Set());
                    } else {
                      setSelectedAnimals(new Set(filteredAnimals.map(a => a.id)));
                    }
                  }}
                >
                  {selectedAnimals.size === filteredAnimals.length ? 'Deselect All' : 'Select All'}
                </Button>
              </div>

              {/* Animal Grid */}
              {isLoadingAnimals ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-gray-500" />
                  <span className="ml-2 text-gray-500">Loading animals...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                  {filteredAnimals.map((animal) => (
                    <div
                      key={animal.id}
                      className={`cursor-pointer p-3 border rounded-lg transition-all ${
                        selectedAnimals.has(animal.id)
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => {
                        const newSelected = new Set(selectedAnimals);
                        if (newSelected.has(animal.id)) {
                          newSelected.delete(animal.id);
                        } else {
                          newSelected.add(animal.id);
                        }
                        setSelectedAnimals(newSelected);
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{animal.name}</h4>
                          <p className="text-sm text-gray-500">{animal.internalNumber}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600">{animal.species}</div>
                          <div className="text-xs text-gray-500">{animal.sex}</div>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        {Object.keys(animal.genotypes || {}).length} genotypes available
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Prediction Action */}
          {selectedPanel && selectedAnimals.size > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Brain className="w-5 h-5 mr-2" />
                3. Generate Predictions
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Ready to predict traits for {selectedAnimals.size} animals using {selectedPanel_obj?.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Estimated {selectedPanel_obj?.totalSNPs} SNPs • Rule-based algorithm
                  </p>
                </div>
                <Button
                  onClick={handlePredictTraits}
                  disabled={isLoading}
                  className="px-6 py-3"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Predicting...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Predict Traits
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Results */}
          {predictionResults.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Prediction Results
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    Confidence filter:
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={confidenceFilter.min}
                    onChange={(e) => setConfidenceFilter(prev => ({ ...prev, min: Number(e.target.value) }))}
                    className="w-20"
                  />
                  <span className="text-xs text-gray-500">{confidenceFilter.min}%+</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Animal
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Traits Predicted
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Overall Score
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Coverage
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredResults.map((result) => (
                      <tr key={result.animalId} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div>
                            <div className="font-medium text-gray-900">{result.animalName}</div>
                            <div className="text-sm text-gray-500">{result.internalNumber}</div>
                            <div className="text-xs text-gray-400">{result.species} • {result.sex}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1">
                            {result.predictions.map((prediction) => (
                              <div key={prediction.id} className="flex items-center space-x-2">
                                <span className="text-lg">{getTraitIcon(prediction.traitName)}</span>
                                <span className="text-sm font-medium">{prediction.traitName}:</span>
                                <span className={`text-sm ${getConfidenceColor(prediction.confidenceScore)}`}>
                                  {prediction.predictedValue}
                                </span>
                                {getConfidenceIcon(prediction.confidenceScore)}
                                <span className="text-xs text-gray-500">
                                  ({prediction.confidenceScore}%)
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <div className={`font-medium ${getConfidenceColor(result.overallScore)}`}>
                              {result.overallScore}%
                            </div>
                            <div className="ml-2">
                              {getConfidenceIcon(result.overallScore)}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-900">
                            {result.matchedSNPs}/{result.totalPanelSNPs} SNPs
                          </div>
                          <div className="text-xs text-gray-500">
                            {result.coverage.toFixed(1)}% coverage
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Show detailed view
                              console.log('Show details for:', result);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <Database className="w-5 h-5 text-blue-500 mr-2" />
                <div>
                  <div className="text-sm text-gray-600">Total Predictions</div>
                  <div className="text-2xl font-bold text-gray-900">{analytics.totalPredictions}</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <Star className="w-5 h-5 text-yellow-500 mr-2" />
                <div>
                  <div className="text-sm text-gray-600">Panel Accuracy</div>
                  <div className="text-2xl font-bold text-gray-900">{analytics.accuracy}%</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <Award className="w-5 h-5 text-green-500 mr-2" />
                <div>
                  <div className="text-sm text-gray-600">Avg Confidence</div>
                  <div className="text-2xl font-bold text-gray-900">{analytics.confidence.average}%</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <CheckCircle2 className="w-5 h-5 text-purple-500 mr-2" />
                <div>
                  <div className="text-sm text-gray-600">High Confidence</div>
                  <div className="text-2xl font-bold text-gray-900">{analytics.confidence.distribution.high}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Confidence Distribution */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Confidence Distribution</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                    <span className="text-sm">High Confidence (80%+)</span>
                  </div>
                  <span className="font-medium">{analytics.confidence.distribution.high}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
                    <span className="text-sm">Medium Confidence (50-79%)</span>
                  </div>
                  <span className="font-medium">{analytics.confidence.distribution.medium}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                    <span className="text-sm">Low Confidence ({'<'}50%)</span>
                  </div>
                  <span className="font-medium">{analytics.confidence.distribution.low}</span>
                </div>
              </div>
            </div>

            {/* Species Breakdown */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Species Breakdown</h3>
              <div className="space-y-3">
                {Object.entries(analytics.speciesBreakdown).map(([species, count]) => (
                  <div key={species} className="flex items-center justify-between">
                    <span className="text-sm">{species}</span>
                    <span className="font-medium">{Math.round(count)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Tab */}
      {activeTab === 'export' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Download className="w-5 h-5 mr-2" />
              Export Prediction Results
            </h3>
            
            {predictionResults.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No prediction results available for export</p>
                <p className="text-sm text-gray-400">Run some predictions first</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button
                    variant="outline"
                    onClick={() => handleExportResults('csv')}
                    className="flex flex-col items-center p-4 h-auto"
                  >
                    <FileText className="w-6 h-6 mb-2" />
                    <span>CSV</span>
                    <span className="text-xs text-gray-500">Spreadsheet</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExportResults('excel')}
                    className="flex flex-col items-center p-4 h-auto"
                  >
                    <FileText className="w-6 h-6 mb-2" />
                    <span>Excel</span>
                    <span className="text-xs text-gray-500">Workbook</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExportResults('json')}
                    className="flex flex-col items-center p-4 h-auto"
                  >
                    <Database className="w-6 h-6 mb-2" />
                    <span>JSON</span>
                    <span className="text-xs text-gray-500">Data</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExportResults('pdf')}
                    className="flex flex-col items-center p-4 h-auto"
                  >
                    <FileText className="w-6 h-6 mb-2" />
                    <span>PDF</span>
                    <span className="text-xs text-gray-500">Report</span>
                  </Button>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Export Summary</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Animals:</span>
                      <span className="ml-1 font-medium">{predictionResults.length}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total Predictions:</span>
                      <span className="ml-1 font-medium">
                        {predictionResults.reduce((sum, r) => sum + r.predictions.length, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Panel:</span>
                      <span className="ml-1 font-medium">{selectedPanel_obj?.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <span className="ml-1 font-medium">{new Date().toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TraitPredictionEngine; 