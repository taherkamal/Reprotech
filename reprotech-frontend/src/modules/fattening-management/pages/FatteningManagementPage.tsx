// Fattening Management Page
// Comprehensive fattening operations management with weight tracking and analytics

import React, { useState, useEffect } from 'react';
import { 
  Weight, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  BarChart3, 
  Users, 
  AlertCircle, 
  Eye,
  Edit,
  Plus,
  Filter,
  Download,
  Search,
  Beef,
  Activity,
  Target,
  Clock,
  Zap,
  CheckCircle,
  XCircle,
  Info
} from 'lucide-react';

import { farmManagementService } from '../../../services/farmManagementService';
import { 
  AnimalAssignment, 
  AnimalPerformanceMetrics, 
  WeightRecord, 
  Farm, 
  Yard, 
  FarmStatistics 
} from '../../../shared/types/farmManagement';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import FatteningForm from '../components/FatteningForm';
import FatteningDetailModal from '../components/FatteningDetailModal';
import FatteningAnalytics from '../components/FatteningAnalytics';

interface FatteningStats {
  totalAnimals: number;
  averageWeight: number;
  averageDailyGain: number;
  feedConversionRatio: number;
  totalFeedCost: number;
  projectedRevenue: number;
  profitMargin: number;
}

interface FatteningAnimal {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed: string;
  currentWeight: number;
  startWeight: number;
  weightGain: number;
  dailyGain: number;
  targetWeight: number;
  daysOnFeed: number;
  expectedSaleDate: string;
  farmName: string;
  yardName: string;
  feedCost: number;
  projectedValue: number;
  profit: number;
  status: 'GAINING' | 'TARGET_REACHED' | 'READY_FOR_SALE' | 'HEALTH_ISSUE';
  lastWeightDate: string;
  feedConversionRatio: number;
  healthScore: number;
}

const FatteningManagementPage: React.FC = () => {
  // State management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Data states
  const [fatteningStats, setFatteningStats] = useState<FatteningStats | null>(null);
  const [fatteningAnimals, setFatteningAnimals] = useState<FatteningAnimal[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [yards, setYards] = useState<Yard[]>([]);
  
  // Filter states
  const [selectedFarm, setSelectedFarm] = useState<string>('all');
  const [selectedYard, setSelectedYard] = useState<string>('all');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [showFatteningForm, setShowFatteningForm] = useState(false);
  const [showFatteningDetail, setShowFatteningDetail] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<FatteningAnimal | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');

  // Initialize data
  useEffect(() => {
    loadFatteningData();
  }, []);

  const loadFatteningData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load farms and yards
      const farmsResponse = await farmManagementService.getFarms();
      if (farmsResponse.success) {
        setFarms(farmsResponse.data?.items || []);
      }

      const yardsResponse = await farmManagementService.getYards();
      if (yardsResponse.success) {
        setYards(yardsResponse.data || []);
      }

      // Generate mock fattening data
      const mockStats = generateMockFatteningStats();
      const mockAnimals = generateMockFatteningAnimals();
      
      setFatteningStats(mockStats);
      setFatteningAnimals(mockAnimals);
    } catch (err) {
      setError('Failed to load fattening data');
      console.error('Error loading fattening data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockFatteningStats = (): FatteningStats => ({
    totalAnimals: 1247,
    averageWeight: 485.5,
    averageDailyGain: 1.42,
    feedConversionRatio: 6.8,
    totalFeedCost: 1285000,
    projectedRevenue: 2450000,
    profitMargin: 31.2
  });

  const generateMockFatteningAnimals = (): FatteningAnimal[] => {
    const animals: FatteningAnimal[] = [];
    const species = ['BOVINE', 'OVINE', 'CAPRINE'];
    const breeds = {
      BOVINE: ['Angus', 'Hereford', 'Charolais', 'Limousin'],
      OVINE: ['Suffolk', 'Dorper', 'Merino', 'Awassi'],
      CAPRINE: ['Boer', 'Nubian', 'Saanen', 'Damascus']
    };
    const statuses: ('GAINING' | 'TARGET_REACHED' | 'READY_FOR_SALE' | 'HEALTH_ISSUE')[] = 
      ['GAINING', 'TARGET_REACHED', 'READY_FOR_SALE', 'HEALTH_ISSUE'];

    for (let i = 1; i <= 50; i++) {
      const animalSpecies = species[Math.floor(Math.random() * species.length)] as 'BOVINE' | 'OVINE' | 'CAPRINE';
      const breed = breeds[animalSpecies][Math.floor(Math.random() * breeds[animalSpecies].length)];
      const startWeight = animalSpecies === 'BOVINE' ? 280 + Math.random() * 120 : 
                         animalSpecies === 'OVINE' ? 35 + Math.random() * 25 : 
                         25 + Math.random() * 20;
      const currentWeight = startWeight + (Math.random() * 150);
      const daysOnFeed = Math.floor(Math.random() * 180) + 30;
      const dailyGain = (currentWeight - startWeight) / daysOnFeed;
      const targetWeight = animalSpecies === 'BOVINE' ? 550 + Math.random() * 100 : 
                          animalSpecies === 'OVINE' ? 70 + Math.random() * 20 : 
                          55 + Math.random() * 15;
      const feedCost = daysOnFeed * (animalSpecies === 'BOVINE' ? 25 : animalSpecies === 'OVINE' ? 8 : 6);
      const projectedValue = animalSpecies === 'BOVINE' ? 18000 + Math.random() * 5000 : 
                            animalSpecies === 'OVINE' ? 3000 + Math.random() * 1000 : 
                            2500 + Math.random() * 800;

      animals.push({
        id: `fat_${i}`,
        animalId: `animal_${i}`,
        animalName: `${breed} ${i.toString().padStart(3, '0')}`,
        internalNumber: `FAT-2025-${i.toString().padStart(4, '0')}`,
        species: animalSpecies,
        breed,
        currentWeight: Math.round(currentWeight),
        startWeight: Math.round(startWeight),
        weightGain: Math.round(currentWeight - startWeight),
        dailyGain: Math.round(dailyGain * 100) / 100,
        targetWeight: Math.round(targetWeight),
        daysOnFeed,
        expectedSaleDate: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        farmName: `Farm ${String.fromCharCode(65 + Math.floor(i / 10))}`,
        yardName: `Fattening Yard ${Math.floor(i / 5) + 1}`,
        feedCost: Math.round(feedCost),
        projectedValue: Math.round(projectedValue),
        profit: Math.round(projectedValue - feedCost - 500),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        lastWeightDate: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        feedConversionRatio: Math.round((5.5 + Math.random() * 2.5) * 100) / 100,
        healthScore: Math.round(75 + Math.random() * 25)
      });
    }

    return animals;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'GAINING': return 'bg-blue-100 text-blue-800';
      case 'TARGET_REACHED': return 'bg-green-100 text-green-800';
      case 'READY_FOR_SALE': return 'bg-purple-100 text-purple-800';
      case 'HEALTH_ISSUE': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'GAINING': return <TrendingUp className="h-4 w-4" />;
      case 'TARGET_REACHED': return <Target className="h-4 w-4" />;
      case 'READY_FOR_SALE': return <CheckCircle className="h-4 w-4" />;
      case 'HEALTH_ISSUE': return <AlertCircle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  // Handler functions for new components
  const handleCreateFattening = () => {
    setFormMode('create');
    setSelectedAnimal(null);
    setShowFatteningForm(true);
  };

  const handleEditFattening = (animal: FatteningAnimal) => {
    setFormMode('edit');
    setSelectedAnimal(animal);
    setShowFatteningForm(true);
  };

  const handleViewFatteningDetail = (animal: FatteningAnimal) => {
    setSelectedAnimal(animal);
    setShowFatteningDetail(true);
  };

  const handleDeleteFattening = (id: string) => {
    setFatteningAnimals(prev => prev.filter(animal => animal.id !== id));
    setShowFatteningDetail(false);
  };

  const handleSubmitFatteningForm = async (formData: any) => {
    try {
      if (formMode === 'create') {
        // Create new fattening record
        const newAnimal: FatteningAnimal = {
          id: `fat_${Date.now()}`,
          animalId: formData.animalId,
          animalName: formData.animalName,
          internalNumber: formData.internalNumber || `FAT-2025-${Date.now()}`,
          species: formData.species,
          breed: formData.breed,
          currentWeight: formData.currentWeight,
          startWeight: formData.startWeight,
          weightGain: formData.currentWeight - formData.startWeight,
          dailyGain: formData.growthRate || 0,
          targetWeight: formData.targetWeight,
          daysOnFeed: Math.floor((Date.now() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24)),
          expectedSaleDate: formData.expectedCompletionDate,
          farmName: 'Default Farm',
          yardName: formData.penNumber || 'Default Yard',
          feedCost: formData.feedCost * 30, // Monthly cost
          projectedValue: formData.targetWeight * 35, // Estimated value
          profit: (formData.targetWeight * 35) - (formData.feedCost * 30),
          status: 'GAINING',
          lastWeightDate: new Date().toISOString().split('T')[0],
          feedConversionRatio: 6.5,
          healthScore: 85
        };
        setFatteningAnimals(prev => [newAnimal, ...prev]);
      } else {
        // Update existing fattening record
        setFatteningAnimals(prev => prev.map(animal => 
          animal.id === selectedAnimal?.id 
            ? { ...animal, ...formData }
            : animal
        ));
      }
      setShowFatteningForm(false);
    } catch (error) {
      console.error('Error submitting fattening form:', error);
    }
  };

  const handleRefreshAnalytics = () => {
    loadFatteningData();
  };

  const filteredAnimals = fatteningAnimals.filter(animal => {
    if (selectedFarm !== 'all' && animal.farmName !== selectedFarm) return false;
    if (selectedYard !== 'all' && animal.yardName !== selectedYard) return false;
    if (selectedSpecies !== 'all' && animal.species !== selectedSpecies) return false;
    if (searchTerm && !animal.animalName.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !animal.internalNumber.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={loadFatteningData}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Weight className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Fattening Management</h1>
                  <p className="text-sm text-gray-600">Weight gain tracking and performance optimization</p>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleCreateFattening}>
                <Plus className="h-4 w-4 mr-2" />
                Add Fattening Record
              </Button>
              <Button variant="outline" onClick={() => setShowAnalytics(true)}>
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </Button>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'animals', label: 'Animals', icon: Beef },
              { id: 'performance', label: 'Performance', icon: TrendingUp },
              { id: 'feeding', label: 'Feeding', icon: Calendar },
              { id: 'analytics', label: 'Analytics', icon: Activity }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-amber-500 text-amber-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Animals</p>
                    <p className="text-2xl font-bold text-gray-900">{fatteningStats?.totalAnimals.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Weight className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Average Weight</p>
                    <p className="text-2xl font-bold text-gray-900">{fatteningStats?.averageWeight} kg</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Daily Gain</p>
                    <p className="text-2xl font-bold text-gray-900">{fatteningStats?.averageDailyGain} kg/day</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DollarSign className="h-8 w-8 text-amber-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Profit Margin</p>
                    <p className="text-2xl font-bold text-gray-900">{fatteningStats?.profitMargin}%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Overview */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Performance Overview</h3>
                <p className="text-sm text-gray-600">Key metrics and trends</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{fatteningStats?.feedConversionRatio}</div>
                    <div className="text-sm text-gray-600">Feed Conversion Ratio</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      ${fatteningStats?.projectedRevenue.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Projected Revenue</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      ${fatteningStats?.totalFeedCost.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Total Feed Cost</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'animals' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-64">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search animals..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>
                <select
                  value={selectedFarm}
                  onChange={(e) => setSelectedFarm(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="all">All Farms</option>
                  {Array.from(new Set(fatteningAnimals.map(a => a.farmName))).map(farm => (
                    <option key={farm} value={farm}>{farm}</option>
                  ))}
                </select>
                <select
                  value={selectedSpecies}
                  onChange={(e) => setSelectedSpecies(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                >
                  <option value="all">All Species</option>
                  <option value="BOVINE">Cattle</option>
                  <option value="OVINE">Sheep</option>
                  <option value="CAPRINE">Goats</option>
                </select>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </div>

            {/* Animals Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Animal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Weight Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Performance
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Economics
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAnimals.map((animal) => (
                      <tr key={animal.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                                <Beef className="h-5 w-5 text-amber-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{animal.animalName}</div>
                              <div className="text-sm text-gray-500">{animal.internalNumber}</div>
                              <div className="text-xs text-gray-400">{animal.species} • {animal.breed}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="font-medium">{animal.currentWeight} kg</div>
                            <div className="text-xs text-gray-500">
                              Start: {animal.startWeight} kg
                            </div>
                            <div className="text-xs text-green-600">
                              +{animal.weightGain} kg gain
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="font-medium">{animal.dailyGain} kg/day</div>
                            <div className="text-xs text-gray-500">
                              FCR: {animal.feedConversionRatio}
                            </div>
                            <div className="text-xs text-blue-600">
                              {animal.daysOnFeed} days on feed
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="font-medium">${animal.projectedValue.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">
                              Feed: ${animal.feedCost.toLocaleString()}
                            </div>
                            <div className="text-xs text-green-600">
                              Profit: ${animal.profit.toLocaleString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(animal.status)}`}>
                            {getStatusIcon(animal.status)}
                            <span className="ml-1">{animal.status.replace('_', ' ')}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewFatteningDetail(animal)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleEditFattening(animal)}>
                              <Edit className="h-4 w-4" />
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
        )}

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">Coming Soon</div>
                  <div className="text-sm text-gray-600 mt-2">Weight gain charts and trends</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">Coming Soon</div>
                  <div className="text-sm text-gray-600 mt-2">Feed conversion analysis</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'feeding' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Feeding Management</h3>
              <div className="text-center p-8 bg-gray-50 rounded-lg">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <div className="text-xl font-medium text-gray-900">Feeding Schedule Management</div>
                <div className="text-sm text-gray-600 mt-2">Plan and track feeding schedules across all farms</div>
                <Button className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Feeding Schedule
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Advanced Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                  <Activity className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                  <div className="font-medium text-gray-900">Predictive Analytics</div>
                  <div className="text-sm text-gray-600 mt-1">AI-powered growth predictions</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                  <Target className="h-8 w-8 text-green-600 mx-auto mb-3" />
                  <div className="font-medium text-gray-900">Optimization</div>
                  <div className="text-sm text-gray-600 mt-1">Feed and cost optimization</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                  <BarChart3 className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                  <div className="font-medium text-gray-900">Benchmarking</div>
                  <div className="text-sm text-gray-600 mt-1">Performance comparisons</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <FatteningAnalytics
            data={{
              totalAnimals: fatteningStats?.totalAnimals || 0,
              activeAnimals: fatteningAnimals.filter(a => a.status === 'GAINING').length,
              completedAnimals: fatteningAnimals.filter(a => a.status === 'READY_FOR_SALE').length,
              averageGrowthRate: fatteningStats?.averageDailyGain || 0,
              averageFeedCost: fatteningStats?.totalFeedCost / (fatteningStats?.totalAnimals || 1),
              totalRevenue: fatteningStats?.projectedRevenue || 0,
              totalCost: fatteningStats?.totalFeedCost || 0,
              profitMargin: fatteningStats?.profitMargin || 0,
              averageCompletionTime: 120,
              speciesDistribution: {
                BOVINE: fatteningAnimals.filter(a => a.species === 'BOVINE').length,
                OVINE: fatteningAnimals.filter(a => a.species === 'OVINE').length,
                CAPRINE: fatteningAnimals.filter(a => a.species === 'CAPRINE').length
              },
              feedTypeDistribution: {
                CONCENTRATE: 45,
                FORAGE: 30,
                MIXED: 25
              },
              monthlyProgress: [
                { month: 'Jan', animals: 120, averageWeight: 450, revenue: 1800000 },
                { month: 'Feb', animals: 135, averageWeight: 470, revenue: 1950000 },
                { month: 'Mar', animals: 142, averageWeight: 485, revenue: 2100000 },
                { month: 'Apr', animals: 138, averageWeight: 500, revenue: 2250000 }
              ],
              topPerformers: fatteningAnimals
                .sort((a, b) => b.dailyGain - a.dailyGain)
                .slice(0, 5)
                .map(animal => ({
                  animalId: animal.animalId,
                  animalName: animal.animalName,
                  growthRate: animal.dailyGain,
                  profit: animal.profit,
                  completionTime: animal.daysOnFeed
                })),
              alerts: [
                {
                  id: '1',
                  type: 'LOW_GROWTH',
                  message: 'Animal FAT-2025-0001 showing below average growth rate',
                  severity: 'MEDIUM',
                  animalId: 'animal_1'
                },
                {
                  id: '2',
                  type: 'HIGH_COST',
                  message: 'Feed costs exceeding budget for Farm A',
                  severity: 'HIGH',
                  animalId: 'farm_a'
                }
              ]
            }}
            onRefresh={handleRefreshAnalytics}
          />
        )}
      </div>

      {/* Modals */}
      <FatteningForm
        isOpen={showFatteningForm}
        onClose={() => setShowFatteningForm(false)}
        onSubmit={handleSubmitFatteningForm}
        initialData={selectedAnimal ? {
          id: selectedAnimal.id,
          animalId: selectedAnimal.animalId,
          animalName: selectedAnimal.animalName,
          internalNumber: selectedAnimal.internalNumber,
          species: selectedAnimal.species,
          breed: selectedAnimal.breed,
          startDate: new Date(Date.now() - selectedAnimal.daysOnFeed * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          startWeight: selectedAnimal.startWeight,
          targetWeight: selectedAnimal.targetWeight,
          currentWeight: selectedAnimal.currentWeight,
          feedType: 'MIXED',
          feedCost: selectedAnimal.feedCost / 30,
          dailyFeedIntake: 8.5,
          growthRate: selectedAnimal.dailyGain,
          healthStatus: selectedAnimal.status === 'HEALTH_ISSUE' ? 'SICK' : 'HEALTHY',
          location: selectedAnimal.farmName,
          penNumber: selectedAnimal.yardName,
          expectedCompletionDate: selectedAnimal.expectedSaleDate,
          notes: ''
        } : undefined}
        mode={formMode}
      />

      <FatteningDetailModal
        isOpen={showFatteningDetail}
        onClose={() => setShowFatteningDetail(false)}
        record={selectedAnimal ? {
          id: selectedAnimal.id,
          animalId: selectedAnimal.animalId,
          animalName: selectedAnimal.animalName,
          internalNumber: selectedAnimal.internalNumber,
          species: selectedAnimal.species,
          breed: selectedAnimal.breed,
          startDate: new Date(Date.now() - selectedAnimal.daysOnFeed * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          startWeight: selectedAnimal.startWeight,
          targetWeight: selectedAnimal.targetWeight,
          currentWeight: selectedAnimal.currentWeight,
          feedType: 'MIXED',
          feedCost: selectedAnimal.feedCost / 30,
          dailyFeedIntake: 8.5,
          growthRate: selectedAnimal.dailyGain,
          healthStatus: selectedAnimal.status === 'HEALTH_ISSUE' ? 'SICK' : 'HEALTHY',
          location: selectedAnimal.farmName,
          penNumber: selectedAnimal.yardName,
          expectedCompletionDate: selectedAnimal.expectedSaleDate,
          notes: '',
          createdAt: new Date(Date.now() - selectedAnimal.daysOnFeed * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        } : null}
        onEdit={handleEditFattening}
        onDelete={handleDeleteFattening}
      />
    </div>
  );
};

export default FatteningManagementPage; 