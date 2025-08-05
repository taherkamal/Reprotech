// Genomic Breeding Index Dashboard - Central Decision-Making Page

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Brain, 
  Users, 
  Search, 
  Filter, 
  Download, 
  Settings, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Star, 
  Award, 
  Target, 
  Zap, 
  Eye, 
  BarChart3, 
  PieChart, 
  Calendar, 
  Clock, 
  Flag, 
  Plus, 
  Minus,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Edit,
  Save,
  X,
  Info,
  Heart,
  GitBranch,
  Atom,
  Shield,
  Lightbulb,
  FileText
} from 'lucide-react';

import { 
  BreedingIndexScore, 
  BreedingPairAnalysis, 
  GeneticOptimizationPlan, 
  BreedingIndexFilters, 
  BreedingIndexMetrics, 
  DashboardState, 
  BreedingIndexConfiguration, 
  ExportOptions 
} from '../../../shared/types/breedingIndex';

import GenomicScoreService from '../../../services/genomicScoreService';
import AIBreedingRecommendationService from '../../../services/aiBreedingRecommendationService';
import { Button } from '../../../components/ui/Button';

interface BreedingIndexDashboardProps {
  className?: string;
  onBreedingDecision?: (animalId: string, decision: string) => void;
  onTriggerMating?: (sireId: string, damId: string) => void;
}

const BreedingIndexDashboard: React.FC<BreedingIndexDashboardProps> = ({
  className = '',
  onBreedingDecision,
  onTriggerMating
}) => {
  // Services
  const genomicScoreService = GenomicScoreService.getInstance();
  const aiRecommendationService = AIBreedingRecommendationService.getInstance();

  // State Management
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dashboard State
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    selectedAnimals: [],
    activeFilters: {},
    sortBy: 'index',
    sortOrder: 'desc',
    viewMode: 'cards',
    selectedPairs: [],
    optimizationPlan: null,
    configuration: {
      weightings: {
        genomicPrediction: 0.4,
        phenotype: 0.3,
        kinshipDiversity: 0.2,
        reproductivePerformance: 0.1
      },
      traitPriorities: {},
      roleThresholds: {
        eliteBreeder: 85,
        moderatePotential: 70,
        riskInbreeding: 50,
        carrierOnly: 40
      },
      inbreedingLimits: {
        maxCoefficient: 0.125,
        warningLevel: 0.08,
        criticalLevel: 0.15
      },
      economicWeights: {}
    }
  });

  // Data State
  const [breedingIndices, setBreedingIndices] = useState<BreedingIndexScore[]>([]);
  const [pairAnalyses, setPairAnalyses] = useState<BreedingPairAnalysis[]>([]);
  const [populationMetrics, setPopulationMetrics] = useState<BreedingIndexMetrics | null>(null);
  const [optimizationPlan, setOptimizationPlan] = useState<GeneticOptimizationPlan | null>(null);

  // UI State
  const [activeTab, setActiveTab] = useState<'overview' | 'animals' | 'pairs' | 'optimization' | 'config'>('overview');
  const [showFilters, setShowFilters] = useState(false);
  const [showPairMatrix, setShowPairMatrix] = useState(false);
  const [editingConfiguration, setEditingConfiguration] = useState(false);
  const [selectedAnimalIds, setSelectedAnimalIds] = useState<string[]>([]);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, [dashboardState.activeFilters, dashboardState.configuration]);

  /**
   * Load dashboard data
   */
  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Load breeding indices
      const mockAnimalIds = Array.from({ length: 20 }, (_, i) => `RT-${String(i + 1).padStart(3, '0')}`);
      const indices = await genomicScoreService.calculateBulkBreedingIndices(
        mockAnimalIds, 
        dashboardState.configuration
      );
      setBreedingIndices(indices);

      // Load population metrics
      const metrics = await genomicScoreService.getPopulationMetrics();
      setPopulationMetrics(metrics);

      // Load optimization plan if available
      if (indices.length > 0) {
        const plan = await aiRecommendationService.generateOptimizationPlan(
          indices.slice(0, 10).map(i => i.animalId),
          ['Increase production', 'Maintain diversity'],
          '1_year'
        );
        setOptimizationPlan(plan);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Filter and sort breeding indices
   */
  const filteredAndSortedIndices = useMemo(() => {
    let filtered = [...breedingIndices];

    // Apply filters
    const filters = dashboardState.activeFilters;
    
    if (filters.species?.length) {
      filtered = filtered.filter(animal => filters.species!.includes(animal.species));
    }
    
    if (filters.sex?.length) {
      filtered = filtered.filter(animal => filters.sex!.includes(animal.sex));
    }
    
    if (filters.breedingStatus?.length) {
      filtered = filtered.filter(animal => filters.breedingStatus!.includes(animal.breedingStatus));
    }
    
    if (filters.priorityLevel?.length) {
      filtered = filtered.filter(animal => filters.priorityLevel!.includes(animal.priorityLevel));
    }
    
    if (filters.breedingRole?.length) {
      filtered = filtered.filter(animal => filters.breedingRole!.includes(animal.breedingRole.role));
    }
    
    if (filters.hasGenotype !== undefined) {
      filtered = filtered.filter(animal => animal.hasGenotype === filters.hasGenotype);
    }
    
    if (filters.minBreedingIndex !== undefined) {
      filtered = filtered.filter(animal => animal.overallIndex >= filters.minBreedingIndex!);
    }
    
    if (filters.maxInbreedingCoefficient !== undefined) {
      filtered = filtered.filter(animal => animal.inbreedingCoefficient <= filters.maxInbreedingCoefficient!);
    }
    
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(animal => 
        animal.animalName.toLowerCase().includes(query) ||
        animal.internalNumber.toLowerCase().includes(query)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (dashboardState.sortBy) {
        case 'index':
          aValue = a.overallIndex;
          bValue = b.overallIndex;
          break;
        case 'name':
          aValue = a.animalName;
          bValue = b.animalName;
          break;
        case 'role':
          aValue = a.breedingRole.role;
          bValue = b.breedingRole.role;
          break;
        case 'inbreeding':
          aValue = a.inbreedingCoefficient;
          bValue = b.inbreedingCoefficient;
          break;
        case 'lastUpdated':
          aValue = new Date(a.lastUpdated);
          bValue = new Date(b.lastUpdated);
          break;
        default:
          aValue = a.overallIndex;
          bValue = b.overallIndex;
      }

      if (typeof aValue === 'string') {
        return dashboardState.sortOrder === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return dashboardState.sortOrder === 'asc' 
        ? aValue - bValue 
        : bValue - aValue;
    });

    return filtered;
  }, [breedingIndices, dashboardState.activeFilters, dashboardState.sortBy, dashboardState.sortOrder]);

  /**
   * Handle animal selection
   */
  const handleAnimalSelect = (animalId: string) => {
    if (selectedAnimalIds.includes(animalId)) {
      setSelectedAnimalIds(prev => prev.filter(id => id !== animalId));
    } else {
      setSelectedAnimalIds(prev => [...prev, animalId]);
    }
  };

  /**
   * Handle pair analysis
   */
  const handlePairAnalysis = async (sireId: string, damId: string) => {
    try {
      const analysis = await aiRecommendationService.analyzePairCompatibility(sireId, damId);
      setPairAnalyses(prev => {
        const existing = prev.findIndex(p => p.sireId === sireId && p.damId === damId);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = analysis;
          return updated;
        }
        return [...prev, analysis];
      });
    } catch (err) {
      console.error('Error analyzing pair:', err);
    }
  };

  /**
   * Handle role override
   */
  const handleRoleOverride = async (animalId: string, newRole: string, justification: string) => {
    try {
      setBreedingIndices(prev => prev.map(animal => {
        if (animal.animalId === animalId) {
          return {
            ...animal,
            breedingRole: {
              ...animal.breedingRole,
              manualOverride: {
                originalRole: animal.breedingRole.role,
                overrideRole: newRole,
                justification,
                overriddenBy: 'Current User',
                overriddenAt: new Date().toISOString()
              }
            }
          };
        }
        return animal;
      }));
    } catch (err) {
      console.error('Error overriding role:', err);
    }
  };

  /**
   * Handle export
   */
  const handleExport = async (options: ExportOptions) => {
    try {
      // Create export data based on options
      const exportData = {
        breedingIndices: options.includeBreedingIndex ? filteredAndSortedIndices : [],
        pairAnalyses: options.includePairingMatrix ? pairAnalyses : [],
        optimizationPlan: options.includeOptimizationPlan ? optimizationPlan : null,
        metrics: populationMetrics,
        exportOptions: options,
        timestamp: new Date().toISOString()
      };

      // Generate download
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `breeding-index-dashboard-${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

    } catch (err) {
      console.error('Error exporting data:', err);
    }
  };

  /**
   * Get role color
   */
  const getRoleColor = (role: string): string => {
    const colors = {
      'Elite_Breeder': 'bg-green-100 text-green-800 border-green-200',
      'Moderate_Potential': 'bg-blue-100 text-blue-800 border-blue-200',
      'Risk_Inbreeding': 'bg-red-100 text-red-800 border-red-200',
      'Carrier_Only': 'bg-orange-100 text-orange-800 border-orange-200',
      'Genetic_Diversity': 'bg-purple-100 text-purple-800 border-purple-200',
      'Research_Only': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[role as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  /**
   * Get priority color
   */
  const getPriorityColor = (priority: string): string => {
    const colors = {
      'Elite': 'text-green-600',
      'High': 'text-blue-600',
      'Medium': 'text-orange-600',
      'Low': 'text-gray-600',
      'Avoid': 'text-red-600'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600';
  };

  /**
   * Render animal summary card
   */
  const renderAnimalCard = (animal: BreedingIndexScore) => (
    <div
      key={animal.animalId}
      className={`bg-white rounded-lg border p-4 hover:shadow-md transition-shadow cursor-pointer ${
        selectedAnimalIds.includes(animal.animalId) ? 'ring-2 ring-blue-500 border-blue-200' : ''
      }`}
      onClick={() => handleAnimalSelect(animal.animalId)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{animal.animalName}</h3>
          <p className="text-sm text-gray-600">{animal.internalNumber}</p>
          <p className="text-xs text-gray-500">{animal.species} • {animal.sex}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">{animal.overallIndex}</div>
          <div className="text-xs text-gray-500">Breeding Index</div>
        </div>
      </div>

      {/* Role and Priority */}
      <div className="flex items-center space-x-2 mb-3">
        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRoleColor(animal.breedingRole.role)}`}>
          {animal.breedingRole.role.replace('_', ' ')}
        </span>
        <span className={`text-xs font-medium ${getPriorityColor(animal.priorityLevel)}`}>
          {animal.priorityLevel}
        </span>
      </div>

      {/* Trait Merit Breakdown */}
      <div className="space-y-2 mb-3">
        <div className="text-xs font-medium text-gray-700">Trait Merit</div>
        <div className="grid grid-cols-2 gap-2">
          {animal.traitMeritBreakdown.slice(0, 4).map(trait => (
            <div key={trait.traitId} className="flex justify-between text-xs">
              <span className="text-gray-600">{trait.traitName}</span>
              <span className="font-medium">{trait.score}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Component Scores */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="text-center">
          <div className="text-sm font-medium text-gray-900">{animal.genomicPredictionScore}</div>
          <div className="text-xs text-gray-600">Genomic</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-medium text-gray-900">{animal.phenotypeScore}</div>
          <div className="text-xs text-gray-600">Phenotype</div>
        </div>
      </div>

      {/* Inbreeding Coefficient */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-600">Inbreeding</span>
        <span className={`text-xs font-medium ${
          animal.inbreedingCoefficient > 0.08 ? 'text-red-600' : 
          animal.inbreedingCoefficient > 0.05 ? 'text-orange-600' : 'text-green-600'
        }`}>
          {(animal.inbreedingCoefficient * 100).toFixed(1)}%
        </span>
      </div>

      {/* AI Recommendation */}
      <div className="border-t pt-2">
        <div className="flex items-center space-x-1 mb-1">
          <Brain className="h-3 w-3 text-purple-600" />
          <span className="text-xs font-medium text-gray-700">AI Recommendation</span>
        </div>
        <div className="text-xs text-gray-600">
          {animal.aiRecommendation.recommendation.replace('_', ' ')}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Confidence: {Math.round(animal.aiRecommendation.confidence * 100)}%
        </div>
      </div>

      {/* Action Icons */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t">
        <div className="flex items-center space-x-2">
          {animal.hasGenotype && (
            <div className="p-1 bg-green-100 rounded" title="Has Genotype">
              <Atom className="h-3 w-3 text-green-600" />
            </div>
          )}
          {animal.riskFactors.length > 0 && (
            <div className="p-1 bg-orange-100 rounded" title="Risk Factors">
              <AlertTriangle className="h-3 w-3 text-orange-600" />
            </div>
          )}
          {animal.priorityLevel === 'Elite' && (
            <div className="p-1 bg-yellow-100 rounded" title="Elite Animal">
              <Star className="h-3 w-3 text-yellow-600" />
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          <button
            className="p-1 hover:bg-gray-100 rounded"
            onClick={(e) => {
              e.stopPropagation();
              // View details
            }}
            title="View Details"
          >
            <Eye className="h-3 w-3 text-gray-600" />
          </button>
          <button
            className="p-1 hover:bg-gray-100 rounded"
            onClick={(e) => {
              e.stopPropagation();
              // Edit role
            }}
            title="Edit Role"
          >
            <Edit className="h-3 w-3 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );

  /**
   * Render sire/donor matching matrix
   */
  const renderPairMatrix = () => {
    const topMales = filteredAndSortedIndices.filter(a => a.sex === 'Male').slice(0, 5);
    const topFemales = filteredAndSortedIndices.filter(a => a.sex === 'Female').slice(0, 5);

    return (
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Sire/Donor Matching Matrix</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowPairMatrix(!showPairMatrix)}
          >
            {showPairMatrix ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>

        {showPairMatrix && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b"></th>
                  {topFemales.map(female => (
                    <th key={female.animalId} className="text-center p-2 border-b text-sm">
                      {female.animalName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topMales.map(male => (
                  <tr key={male.animalId}>
                    <td className="p-2 border-r font-medium text-sm">{male.animalName}</td>
                    {topFemales.map(female => {
                      const compatibilityScore = 65 + Math.random() * 30;
                      const scoreColor = compatibilityScore > 85 ? 'bg-green-100 text-green-800' :
                                       compatibilityScore > 75 ? 'bg-blue-100 text-blue-800' :
                                       compatibilityScore > 65 ? 'bg-orange-100 text-orange-800' :
                                       'bg-red-100 text-red-800';
                      
                      return (
                        <td key={`${male.animalId}-${female.animalId}`} className="p-2 text-center">
                          <button
                            className={`px-2 py-1 rounded text-xs font-medium ${scoreColor} hover:opacity-80`}
                            onClick={() => handlePairAnalysis(male.animalId, female.animalId)}
                          >
                            {Math.round(compatibilityScore)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  /**
   * Render AI genetic optimization panel
   */
  const renderOptimizationPanel = () => (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-purple-600 rounded-lg">
          <Brain className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">AI Genetic Optimization</h3>
          <p className="text-sm text-gray-600">Strategic breeding recommendations and insights</p>
        </div>
      </div>

      {optimizationPlan ? (
        <div className="space-y-4">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-sm text-green-600 font-medium">Expected Gain</div>
              <div className="text-lg font-bold text-green-900">
                +{(optimizationPlan.keyMetrics.expectedGeneticGain * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="text-sm text-blue-600 font-medium">Diversity</div>
              <div className="text-lg font-bold text-blue-900">
                {(optimizationPlan.keyMetrics.diversityMaintenance * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="text-sm text-orange-600 font-medium">Inbreeding</div>
              <div className="text-lg font-bold text-orange-900">
                {(optimizationPlan.keyMetrics.inbreedingControl * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="text-sm text-purple-600 font-medium">Timeframe</div>
              <div className="text-lg font-bold text-purple-900">
                {optimizationPlan.timeframe.replace('_', ' ')}
              </div>
            </div>
          </div>

          {/* Breeding Goals */}
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Breeding Goals</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {optimizationPlan.breedingGoals.map((goal, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-gray-700">{goal}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Animals to Promote */}
          {optimizationPlan.promotedAnimals.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Animals to Promote</h4>
              <div className="space-y-2">
                {optimizationPlan.promotedAnimals.map(animal => (
                  <div key={animal.animalId} className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <div>
                      <span className="font-medium text-green-900">{animal.animalId}</span>
                      <span className="text-sm text-green-700 ml-2">{animal.reason}</span>
                    </div>
                    <div className="text-sm text-green-600">
                      Priority: {animal.priority}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottlenecks */}
          {optimizationPlan.identifiedBottlenecks.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Identified Bottlenecks</h4>
              <div className="space-y-2">
                {optimizationPlan.identifiedBottlenecks.map((bottleneck, index) => (
                  <div key={index} className="p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-1">
                      <AlertTriangle className="h-4 w-4 text-orange-600" />
                      <span className="font-medium text-orange-900">{bottleneck.type}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        bottleneck.impact === 'Critical' ? 'bg-red-100 text-red-800' :
                        bottleneck.impact === 'High' ? 'bg-orange-100 text-orange-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {bottleneck.impact}
                      </span>
                    </div>
                    <p className="text-sm text-orange-700 mb-2">{bottleneck.description}</p>
                    <div className="text-xs text-orange-600">
                      Mitigation: {bottleneck.mitigation.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <Brain className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">AI optimization plan will be generated based on your breeding goals</p>
          <Button onClick={() => loadDashboardData()}>
            <Zap className="h-4 w-4 mr-2" />
            Generate AI Plan
          </Button>
        </div>
      )}
    </div>
  );

  /**
   * Render filters panel
   */
  const renderFiltersPanel = () => (
    <div className="bg-white rounded-lg border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-gray-900">Advanced Filters</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search animals..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={dashboardState.activeFilters.searchQuery || ''}
                onChange={(e) => setDashboardState(prev => ({
                  ...prev,
                  activeFilters: { ...prev.activeFilters, searchQuery: e.target.value }
                }))}
              />
            </div>
          </div>

          {/* Breeding Index Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Breeding Index
            </label>
            <input
              type="number"
              min="0"
              max="100"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={dashboardState.activeFilters.minBreedingIndex || ''}
              onChange={(e) => setDashboardState(prev => ({
                ...prev,
                activeFilters: { 
                  ...prev.activeFilters, 
                  minBreedingIndex: e.target.value ? parseInt(e.target.value) : undefined 
                }
              }))}
            />
          </div>

          {/* Has Genotype */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Genotype Status
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={dashboardState.activeFilters.hasGenotype !== undefined ? String(dashboardState.activeFilters.hasGenotype) : ''}
              onChange={(e) => setDashboardState(prev => ({
                ...prev,
                activeFilters: { 
                  ...prev.activeFilters, 
                  hasGenotype: e.target.value === '' ? undefined : e.target.value === 'true' 
                }
              }))}
            >
              <option value="">All</option>
              <option value="true">Has Genotype</option>
              <option value="false">No Genotype</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );

  // Error state
  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center space-x-2">
          <XCircle className="h-5 w-5 text-red-600" />
          <span className="font-medium text-red-900">Error Loading Dashboard</span>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => {
            setError(null);
            loadDashboardData();
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }

  // Main render
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Genomic Breeding Index Dashboard</h1>
              <p className="text-gray-600">
                Central decision-making platform for genomic breeding optimization
              </p>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => handleExport({
                format: 'JSON',
                includeBreedingIndex: true,
                includeTraitBreakdown: true,
                includeAIRecommendations: true,
                includePairingMatrix: true,
                includeOptimizationPlan: true,
                includeCharts: false
              })}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            
            <Button onClick={() => loadDashboardData()} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        {populationMetrics && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Total Animals</span>
              </div>
              <div className="text-2xl font-bold text-blue-900 mt-1">
                {populationMetrics.totalAnimals}
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Atom className="h-5 w-5 text-green-600" />
                <span className="font-medium">Genotyped</span>
              </div>
              <div className="text-2xl font-bold text-green-900 mt-1">
                {populationMetrics.genotypedAnimals}
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-600" />
                <span className="font-medium">Elite Breeders</span>
              </div>
              <div className="text-2xl font-bold text-yellow-900 mt-1">
                {populationMetrics.eliteBreedersCount}
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                <span className="font-medium">Avg Index</span>
              </div>
              <div className="text-2xl font-bold text-purple-900 mt-1">
                {populationMetrics.averageBreedingIndex.toFixed(1)}
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-orange-600" />
                <span className="font-medium">Diversity</span>
              </div>
              <div className="text-2xl font-bold text-orange-900 mt-1">
                {(populationMetrics.geneticDiversityIndex * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', icon: Activity },
            { key: 'animals', label: 'Animals', icon: Users },
            { key: 'pairs', label: 'Breeding Pairs', icon: GitBranch },
            { key: 'optimization', label: 'AI Optimization', icon: Brain },
            { key: 'config', label: 'Configuration', icon: Settings }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {renderFiltersPanel()}
          {renderPairMatrix()}
          {renderOptimizationPanel()}
        </div>
      )}

      {activeTab === 'animals' && (
        <div className="space-y-6">
          {renderFiltersPanel()}
          
          {/* Animals Grid */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Animal Genomic Summary ({filteredAndSortedIndices.length})
              </h3>
              
              {/* View Mode and Sort */}
              <div className="flex items-center space-x-2">
                <select
                  value={dashboardState.sortBy}
                  onChange={(e) => setDashboardState(prev => ({ ...prev, sortBy: e.target.value as any }))}
                  className="px-3 py-1 border border-gray-300 rounded text-sm"
                >
                  <option value="index">Breeding Index</option>
                  <option value="name">Name</option>
                  <option value="role">Role</option>
                  <option value="inbreeding">Inbreeding</option>
                  <option value="lastUpdated">Last Updated</option>
                </select>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDashboardState(prev => ({ 
                    ...prev, 
                    sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' 
                  }))}
                >
                  {dashboardState.sortOrder === 'asc' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading breeding indices...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredAndSortedIndices.map(animal => renderAnimalCard(animal))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'pairs' && (
        <div className="space-y-6">
          {renderPairMatrix()}
          
          {/* Pair Analyses */}
          {pairAnalyses.length > 0 && (
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Breeding Pair Analyses</h3>
              <div className="space-y-4">
                {pairAnalyses.map((analysis, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="font-medium">{analysis.sireName} × {analysis.damName}</span>
                        <div className="text-sm text-gray-600">
                          Compatibility: <span className="font-medium">{analysis.compatibilityScore}%</span>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        analysis.aiRecommendation === 'Highly_Recommended' ? 'bg-green-100 text-green-800' :
                        analysis.aiRecommendation === 'Recommended' ? 'bg-blue-100 text-blue-800' :
                        analysis.aiRecommendation === 'Acceptable' ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {analysis.aiRecommendation.replace('_', ' ')}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Expected BV:</span>
                        <span className="font-medium ml-1">{analysis.expectedBreedingValue.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Inbreeding Risk:</span>
                        <span className="font-medium ml-1">{(analysis.inbreedingRisk * 100).toFixed(1)}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Economic Merit:</span>
                        <span className="font-medium ml-1">${analysis.economicMerit}</span>
                      </div>
                    </div>
                    
                    {onTriggerMating && (
                      <div className="mt-3 pt-3 border-t">
                        <Button
                          size="sm"
                          onClick={() => onTriggerMating(analysis.sireId, analysis.damId)}
                        >
                          <Heart className="h-4 w-4 mr-2" />
                          Trigger Mating
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'optimization' && (
        <div className="space-y-6">
          {renderOptimizationPanel()}
        </div>
      )}

      {activeTab === 'config' && (
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Breeding Index Configuration</h3>
            <Button
              variant="outline"
              onClick={() => setEditingConfiguration(!editingConfiguration)}
            >
              {editingConfiguration ? <Save className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
              {editingConfiguration ? 'Save' : 'Edit'}
            </Button>
          </div>

          <div className="space-y-6">
            {/* Component Weightings */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Component Weightings</h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(dashboardState.configuration.weightings).map(([component, weight]) => (
                  <div key={component}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {component.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.1"
                      disabled={!editingConfiguration}
                      value={weight}
                      onChange={(e) => {
                        if (editingConfiguration) {
                          setDashboardState(prev => ({
                            ...prev,
                            configuration: {
                              ...prev.configuration,
                              weightings: {
                                ...prev.configuration.weightings,
                                [component]: parseFloat(e.target.value) || 0
                              }
                            }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Role Thresholds */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Role Thresholds</h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(dashboardState.configuration.roleThresholds).map(([role, threshold]) => (
                  <div key={role}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {role.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      disabled={!editingConfiguration}
                      value={threshold}
                      onChange={(e) => {
                        if (editingConfiguration) {
                          setDashboardState(prev => ({
                            ...prev,
                            configuration: {
                              ...prev.configuration,
                              roleThresholds: {
                                ...prev.configuration.roleThresholds,
                                [role]: parseInt(e.target.value) || 0
                              }
                            }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BreedingIndexDashboard; 