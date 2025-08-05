import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Download,
  Upload,
  BarChart3,
  TrendingUp,
  Dna,
  Activity,
  Target,
  FileText,
  Settings,
  Eye,
  Edit,
  Trash2,
  Play,
  Calendar,
  Users,
  Zap,
  Brain,
  Award,
  Microscope,
  LineChart,
  PieChart,
  Beaker,
  Clipboard,
  Clock,
  CheckCircle,
  AlertTriangle,
  Info,
  X,
  ChevronDown,
  ChevronRight,
  Star,
  Heart,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  PhenotypeTrait,
  PhenotypeMeasurement,
  GWASAnalysis,
  GWASResult,
  BreedingValue,
  PhenotypeDashboardData,
  TraitCategory,
  TraitDataType,
  TraitImportance,
  ValidationStatus,
  AnalysisStatus,
  AnalysisQuality,
  GWASModel,
  ExportFormat,
  PhenotypeFilter,
  PhenotypeSearch
} from '../../../shared/types/phenotypeCatalog';
import { phenotypeCatalogService } from '../../../services/phenotypeCatalogService';

interface PhenotypeCatalogProps {
  className?: string;
}

const PhenotypeCatalog: React.FC<PhenotypeCatalogProps> = ({ className = '' }) => {
  // State Management
  const [activeTab, setActiveTab] = useState<'dashboard' | 'traits' | 'measurements' | 'gwas' | 'breeding-values'>('dashboard');
  const [loading, setLoading] = useState({
    traits: false,
    measurements: false,
    gwas: false,
    breedingValues: false,
    dashboard: false
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Data State
  const [traits, setTraits] = useState<PhenotypeTrait[]>([]);
  const [measurements, setMeasurements] = useState<PhenotypeMeasurement[]>([]);
  const [gwasAnalyses, setGwasAnalyses] = useState<GWASAnalysis[]>([]);
  const [gwasResults, setGwasResults] = useState<GWASResult[]>([]);
  const [breedingValues, setBreedingValues] = useState<BreedingValue[]>([]);
  const [dashboardData, setDashboardData] = useState<PhenotypeDashboardData | null>(null);

  // Selection State
  const [selectedTrait, setSelectedTrait] = useState<PhenotypeTrait | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<GWASAnalysis | null>(null);
  const [selectedAnimals, setSelectedAnimals] = useState<Set<string>>(new Set());

  // Filter State
  const [filters, setFilters] = useState<PhenotypeFilter>({
    categories: [],
    species: [],
    breeds: [],
    validationStatus: [],
    importanceLevel: [],
    hasBreedingValues: false,
    hasGWASData: false,
    measurementCount: { min: 0, max: 1000 },
    lastMeasuredDays: 365
  });

  // Modal States
  const [showTraitModal, setShowTraitModal] = useState(false);
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);
  const [showGWASModal, setShowGWASModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
    loadTraits();
    loadGWASAnalyses();
  }, []);

  const loadDashboardData = async () => {
    setLoading(prev => ({ ...prev, dashboard: true }));
    try {
      const response = await phenotypeCatalogService.getDashboardData();
      if (response.success && response.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(prev => ({ ...prev, dashboard: false }));
    }
  };

  const loadTraits = async () => {
    setLoading(prev => ({ ...prev, traits: true }));
    try {
      const response = await phenotypeCatalogService.getTraits(filters);
      if (response.success && response.data) {
        setTraits(response.data);
      }
    } catch (error) {
      console.error('Failed to load traits:', error);
    } finally {
      setLoading(prev => ({ ...prev, traits: false }));
    }
  };

  const loadMeasurements = async (animalId?: string, traitId?: string) => {
    setLoading(prev => ({ ...prev, measurements: true }));
    try {
      const response = await phenotypeCatalogService.getMeasurements(animalId, traitId);
      if (response.success && response.data) {
        setMeasurements(response.data);
      }
    } catch (error) {
      console.error('Failed to load measurements:', error);
    } finally {
      setLoading(prev => ({ ...prev, measurements: false }));
    }
  };

  const loadGWASAnalyses = async (traitId?: string) => {
    setLoading(prev => ({ ...prev, gwas: true }));
    try {
      const response = await phenotypeCatalogService.getGWASAnalyses(traitId);
      if (response.success && response.data) {
        setGwasAnalyses(response.data);
      }
    } catch (error) {
      console.error('Failed to load GWAS analyses:', error);
    } finally {
      setLoading(prev => ({ ...prev, gwas: false }));
    }
  };

  const loadBreedingValues = async (animalId?: string, traitId?: string) => {
    setLoading(prev => ({ ...prev, breedingValues: true }));
    try {
      const response = await phenotypeCatalogService.getBreedingValues(animalId, traitId);
      if (response.success && response.data) {
        setBreedingValues(response.data);
      }
    } catch (error) {
      console.error('Failed to load breeding values:', error);
    } finally {
      setLoading(prev => ({ ...prev, breedingValues: false }));
    }
  };

  // Filtered data
  const filteredTraits = useMemo(() => {
    return traits.filter(trait => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!trait.name.toLowerCase().includes(query) && 
            !trait.description.toLowerCase().includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [traits, searchQuery]);

  // Utility functions
  const getCategoryIcon = (category: TraitCategory) => {
    switch (category) {
      case TraitCategory.PRODUCTION: return <TrendingUp className="h-4 w-4" />;
      case TraitCategory.REPRODUCTION: return <Heart className="h-4 w-4" />;
      case TraitCategory.HEALTH: return <Activity className="h-4 w-4" />;
      case TraitCategory.GROWTH: return <BarChart3 className="h-4 w-4" />;
      case TraitCategory.FEED_EFFICIENCY: return <Target className="h-4 w-4" />;
      case TraitCategory.DISEASE_RESISTANCE: return <Shield className="h-4 w-4" />;
      default: return <Microscope className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: TraitCategory) => {
    switch (category) {
      case TraitCategory.PRODUCTION: return 'bg-green-100 text-green-800 border-green-200';
      case TraitCategory.REPRODUCTION: return 'bg-pink-100 text-pink-800 border-pink-200';
      case TraitCategory.HEALTH: return 'bg-blue-100 text-blue-800 border-blue-200';
      case TraitCategory.GROWTH: return 'bg-purple-100 text-purple-800 border-purple-200';
      case TraitCategory.FEED_EFFICIENCY: return 'bg-orange-100 text-orange-800 border-orange-200';
      case TraitCategory.DISEASE_RESISTANCE: return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getImportanceColor = (importance: TraitImportance) => {
    switch (importance) {
      case TraitImportance.CRITICAL: return 'bg-red-500 text-white';
      case TraitImportance.HIGH: return 'bg-orange-500 text-white';
      case TraitImportance.MEDIUM: return 'bg-yellow-500 text-white';
      case TraitImportance.LOW: return 'bg-green-500 text-white';
      case TraitImportance.RESEARCH: return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getAnalysisStatusIcon = (status: AnalysisStatus) => {
    switch (status) {
      case AnalysisStatus.COMPLETED: return <CheckCircle className="h-4 w-4 text-green-600" />;
      case AnalysisStatus.RUNNING: return <Clock className="h-4 w-4 text-blue-600" />;
      case AnalysisStatus.PENDING: return <Clock className="h-4 w-4 text-yellow-600" />;
      case AnalysisStatus.FAILED: return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case AnalysisStatus.CANCELLED: return <X className="h-4 w-4 text-gray-600" />;
      default: return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatPValue = (pValue: number) => {
    if (pValue < 0.001) return pValue.toExponential(2);
    if (pValue < 0.01) return pValue.toFixed(4);
    return pValue.toFixed(3);
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return value.toLocaleString(undefined, { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  // Tab content components
  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Traits</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.totalTraits.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-blue-100 rounded-lg p-3">
              <Dna className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Across {Object.keys(dashboardData?.traitsByCategory || {}).length} categories
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Measurements</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.totalMeasurements.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-green-100 rounded-lg p-3">
              <Clipboard className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            From {dashboardData?.totalAnimals.toLocaleString() || 0} animals
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">GWAS Analyses</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.completedGWAS || 0}
              </p>
            </div>
            <div className="bg-purple-100 rounded-lg p-3">
              <Brain className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            {dashboardData?.significantAssociations || 0} significant associations
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Data Quality</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.dataQualityScore.toFixed(1) || 0}%
              </p>
            </div>
            <div className="bg-emerald-100 rounded-lg p-3">
              <Award className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            {dashboardData?.measurementReliability.toFixed(1) || 0}% reliability
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trait Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Traits by Category</h3>
            <PieChart className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {Object.entries(dashboardData?.traitsByCategory || {}).map(([category, count]) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(category as TraitCategory)}
                  <span className="text-sm text-gray-700">{category.replace('_', ' ')}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Measurements</h3>
            <LineChart className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {dashboardData?.monthlyMeasurements.map((data) => (
              <div key={data.month} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{data.month}</span>
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-200 rounded-full h-2 w-16 relative">
                    <div 
                      className="bg-blue-600 rounded-full h-2 absolute left-0 top-0"
                      style={{ width: `${Math.min(100, (data.count / 3500) * 100)}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900">{data.count.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Measurements */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Measurements</h3>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {dashboardData?.recentMeasurements.slice(0, 5).map((measurement) => (
              <div key={measurement.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{measurement.traitId}</p>
                  <p className="text-xs text-gray-500">Animal: {measurement.animalId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{measurement.value}</p>
                  <p className="text-xs text-gray-500">{new Date(measurement.measurementDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Analyses */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent GWAS Analyses</h3>
            <Brain className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {dashboardData?.recentAnalyses.slice(0, 5).map((analysis) => (
              <div key={analysis.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{analysis.name}</p>
                  <p className="text-xs text-gray-500">{analysis.traitName}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {getAnalysisStatusIcon(analysis.status)}
                  <span className="text-xs text-gray-500">{analysis.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTraits = () => (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900">Phenotype Traits</h2>
          <Badge variant="secondary">{filteredTraits.length} traits</Badge>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            size="sm"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button
            onClick={() => setShowTraitModal(true)}
            size="sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Trait
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search traits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select 
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  onChange={(e) => {
                    const category = e.target.value as TraitCategory;
                    setFilters(prev => ({
                      ...prev,
                      categories: category ? [category] : []
                    }));
                  }}
                >
                  <option value="">All Categories</option>
                  {Object.values(TraitCategory).map(category => (
                    <option key={category} value={category}>
                      {category.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Species</label>
                <select 
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  onChange={(e) => {
                    const species = e.target.value;
                    setFilters(prev => ({
                      ...prev,
                      species: species ? [species] : []
                    }));
                  }}
                >
                  <option value="">All Species</option>
                  <option value="BOVINE">Bovine</option>
                  <option value="CAMEL">Camel</option>
                  <option value="OVINE">Ovine</option>
                  <option value="EQUINE">Equine</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Importance</label>
                <select 
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  onChange={(e) => {
                    const importance = e.target.value as TraitImportance;
                    setFilters(prev => ({
                      ...prev,
                      importanceLevel: importance ? [importance] : []
                    }));
                  }}
                >
                  <option value="">All Levels</option>
                  {Object.values(TraitImportance).map(level => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Traits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTraits.map((trait) => (
          <div
            key={trait.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setSelectedTrait(trait)}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(trait.category)}
                  <h3 className="font-semibold text-gray-900">{trait.name}</h3>
                </div>
                <Badge className={getImportanceColor(trait.traitImportance)} size="sm">
                  {trait.traitImportance}
                </Badge>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{trait.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Category:</span>
                  <Badge className={getCategoryColor(trait.category)} variant="outline" size="sm">
                    {trait.category.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Data Type:</span>
                  <span className="text-gray-900">{trait.dataType}</span>
                </div>
                {trait.heritability && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Heritability:</span>
                    <span className="text-gray-900">{trait.heritability.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  {trait.species.map(species => (
                    <Badge key={species} variant="outline" size="sm">
                      {species}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center space-x-1">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTraits.length === 0 && !loading.traits && (
        <div className="text-center py-12">
          <Dna className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No traits found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
          <Button onClick={() => setShowTraitModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add New Trait
          </Button>
        </div>
      )}
    </div>
  );

  const renderGWAS = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900">GWAS Analyses</h2>
          <Badge variant="secondary">{gwasAnalyses.length} analyses</Badge>
        </div>
        <Button
          onClick={() => setShowGWASModal(true)}
          size="sm"
        >
          <Play className="h-4 w-4 mr-2" />
          Run GWAS
        </Button>
      </div>

      {/* Analyses Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Analysis
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trait
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sample Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Significant SNPs
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Heritability
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {gwasAnalyses.map((analysis) => (
                <tr key={analysis.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{analysis.name}</div>
                      <div className="text-sm text-gray-500">{new Date(analysis.analysisDate).toLocaleDateString()}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{analysis.traitName}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getAnalysisStatusIcon(analysis.status)}
                      <span className="text-sm text-gray-900">{analysis.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{analysis.model}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{analysis.sampleSize.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{analysis.significantAssociations}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{analysis.heritability.toFixed(3)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedAnalysis(analysis)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Phenotype Catalog</h1>
          <p className="text-gray-600 mt-1">
            Comprehensive phenotypic trait management and GWAS analysis platform
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setShowExportModal(true)}
            variant="outline"
            size="sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'traits', label: 'Traits', icon: Dna },
            { id: 'measurements', label: 'Measurements', icon: Clipboard },
            { id: 'gwas', label: 'GWAS Analysis', icon: Brain },
            { id: 'breeding-values', label: 'Breeding Values', icon: Award }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`group inline-flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className={`mr-2 h-5 w-5 ${
                activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
              }`} />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="py-6">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'traits' && renderTraits()}
        {activeTab === 'gwas' && renderGWAS()}
        {activeTab === 'measurements' && (
          <div className="text-center py-12">
            <Clipboard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Measurements Management</h3>
            <p className="text-gray-600">Coming soon - Comprehensive measurement recording and analysis</p>
          </div>
        )}
        {activeTab === 'breeding-values' && (
          <div className="text-center py-12">
            <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Breeding Values</h3>
            <p className="text-gray-600">Coming soon - Genomic and traditional breeding value estimation</p>
          </div>
        )}
      </div>

      {/* Loading Overlay */}
      {(loading.traits || loading.dashboard || loading.gwas) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="text-gray-900">Loading...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhenotypeCatalog; 