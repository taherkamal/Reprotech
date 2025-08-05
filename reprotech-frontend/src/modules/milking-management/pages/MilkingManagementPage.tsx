// Milking Management Page
// Comprehensive milking operations management with production tracking and quality control

import React, { useState, useEffect } from 'react';
import { 
  Milk, 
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
  Droplets,
  Activity,
  Target,
  Clock,
  Zap,
  CheckCircle,
  XCircle,
  Info,
  Thermometer,
  Beaker,
  Shield,
  Award
} from 'lucide-react';

import { farmManagementService } from '../../../services/farmManagementService';
import { 
  AnimalAssignment, 
  AnimalPerformanceMetrics, 
  MilkProductionRecord, 
  MilkQuality, 
  Farm, 
  Yard, 
  FarmStatistics 
} from '../../../shared/types/farmManagement';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import MilkingForm from '../components/MilkingForm';
import MilkingDetailModal from '../components/MilkingDetailModal';
import MilkingAnalytics from '../components/MilkingAnalytics';

interface MilkingStats {
  totalMilkingAnimals: number;
  dailyMilkProduction: number;
  averageYieldPerAnimal: number;
  milkQualityGrade: string;
  totalRevenue: number;
  profitMargin: number;
  lactationEfficiency: number;
}

interface MilkingAnimal {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed: string;
  currentLactation: number;
  daysSinceFreshening: number;
  dailyMilkYield: number;
  weeklyAverage: number;
  monthlyAverage: number;
  lactationTotal: number;
  milkingTimes: string[];
  lastMilkingTime: string;
  milkQuality: MilkQuality;
  farmName: string;
  yardName: string;
  feedCost: number;
  milkValue: number;
  profit: number;
  status: 'ACTIVE' | 'DRY' | 'FRESH' | 'SICK' | 'CULLED';
  healthScore: number;
  somaticCellCount: number;
  predictedPeakYield: number;
  daysToExpectedDry: number;
}

interface MilkingSession {
  id: string;
  animalId: string;
  animalName: string;
  sessionDate: string;
  sessionTime: string;
  milkVolume: number;
  milkingDuration: number;
  milkQuality: MilkQuality;
  technician: string;
  notes?: string;
  equipmentUsed: string;
}

const MilkingManagementPage: React.FC = () => {
  // State management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Data states
  const [milkingStats, setMilkingStats] = useState<MilkingStats | null>(null);
  const [milkingAnimals, setMilkingAnimals] = useState<MilkingAnimal[]>([]);
  const [milkingSessions, setMilkingSessions] = useState<MilkingSession[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [yards, setYards] = useState<Yard[]>([]);
  
  // Filter states
  const [selectedFarm, setSelectedFarm] = useState<string>('all');
  const [selectedYard, setSelectedYard] = useState<string>('all');
  const [selectedSpecies, setSelectedSpecies] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [showMilkingForm, setShowMilkingForm] = useState(false);
  const [showMilkingDetail, setShowMilkingDetail] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<MilkingAnimal | null>(null);
  const [selectedSession, setSelectedSession] = useState<MilkingSession | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');

  // Initialize data
  useEffect(() => {
    loadMilkingData();
  }, []);

  const loadMilkingData = async () => {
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

      // Generate mock milking data
      const mockStats = generateMockMilkingStats();
      const mockAnimals = generateMockMilkingAnimals();
      const mockSessions = generateMockMilkingSessions();
      
      setMilkingStats(mockStats);
      setMilkingAnimals(mockAnimals);
      setMilkingSessions(mockSessions);
    } catch (err) {
      setError('Failed to load milking data');
      console.error('Error loading milking data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockMilkingStats = (): MilkingStats => ({
    totalMilkingAnimals: 847,
    dailyMilkProduction: 18420,
    averageYieldPerAnimal: 21.8,
    milkQualityGrade: 'A',
    totalRevenue: 2650000,
    profitMargin: 35.6,
    lactationEfficiency: 88.2
  });

  const generateMockMilkingAnimals = (): MilkingAnimal[] => {
    const animals: MilkingAnimal[] = [];
    const species = ['BOVINE', 'CAPRINE'];
    const breeds = {
      BOVINE: ['Holstein', 'Jersey', 'Guernsey', 'Brown Swiss'],
      CAPRINE: ['Saanen', 'Nubian', 'Alpine', 'Toggenburg']
    };
    const statuses: ('ACTIVE' | 'DRY' | 'FRESH' | 'SICK' | 'CULLED')[] = 
      ['ACTIVE', 'DRY', 'FRESH', 'SICK', 'CULLED'];

    for (let i = 1; i <= 50; i++) {
      const animalSpecies = species[Math.floor(Math.random() * species.length)] as 'BOVINE' | 'CAPRINE';
      const breed = breeds[animalSpecies][Math.floor(Math.random() * breeds[animalSpecies].length)];
      const currentLactation = Math.floor(Math.random() * 5) + 1;
      const daysSinceFreshening = Math.floor(Math.random() * 300) + 1;
      const dailyYield = animalSpecies === 'BOVINE' ? 
        15 + Math.random() * 25 : 
        2 + Math.random() * 6;
      const weeklyAverage = dailyYield * (0.9 + Math.random() * 0.2);
      const monthlyAverage = weeklyAverage * (0.85 + Math.random() * 0.3);
      const lactationTotal = monthlyAverage * (daysSinceFreshening / 30);
      const feedCost = animalSpecies === 'BOVINE' ? 15 + Math.random() * 10 : 3 + Math.random() * 4;
      const milkValue = dailyYield * (animalSpecies === 'BOVINE' ? 0.85 : 1.20);
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      animals.push({
        id: `milk_${i}`,
        animalId: `animal_${i}`,
        animalName: `${breed} ${i.toString().padStart(3, '0')}`,
        internalNumber: `MILK-2025-${i.toString().padStart(4, '0')}`,
        species: animalSpecies,
        breed,
        currentLactation,
        daysSinceFreshening,
        dailyMilkYield: Math.round(dailyYield * 100) / 100,
        weeklyAverage: Math.round(weeklyAverage * 100) / 100,
        monthlyAverage: Math.round(monthlyAverage * 100) / 100,
        lactationTotal: Math.round(lactationTotal),
        milkingTimes: animalSpecies === 'BOVINE' ? ['05:00', '13:00', '21:00'] : ['06:00', '18:00'],
        lastMilkingTime: new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000).toISOString(),
        milkQuality: {
          fatPercentage: 3.2 + Math.random() * 1.5,
          proteinPercentage: 2.8 + Math.random() * 1.0,
          lactosePercentage: 4.5 + Math.random() * 0.8,
          somaticCellCount: 100000 + Math.random() * 300000,
          bacterialCount: 10000 + Math.random() * 50000,
          temperature: 3.5 + Math.random() * 2.0,
          pH: 6.4 + Math.random() * 0.6,
          grade: Math.random() > 0.8 ? 'A' : Math.random() > 0.6 ? 'B' : 'C'
        },
        farmName: `Farm ${String.fromCharCode(65 + Math.floor(i / 10))}`,
        yardName: `Milking Yard ${Math.floor(i / 8) + 1}`,
        feedCost: Math.round(feedCost * 100) / 100,
        milkValue: Math.round(milkValue * 100) / 100,
        profit: Math.round((milkValue - feedCost) * 100) / 100,
        status: status,
        healthScore: Math.round(75 + Math.random() * 25),
        somaticCellCount: Math.round(100000 + Math.random() * 300000),
        predictedPeakYield: Math.round((dailyYield * 1.2) * 100) / 100,
        daysToExpectedDry: Math.max(0, 305 - daysSinceFreshening)
      });
    }

    return animals;
  };

  const generateMockMilkingSessions = (): MilkingSession[] => {
    const sessions: MilkingSession[] = [];
    const technicians = ['Ahmed Al-Rashid', 'Fatima Al-Zahra', 'Omar Al-Mutairi', 'Noor Al-Hassan'];
    const equipment = ['Parlor A', 'Parlor B', 'Portable Unit 1', 'Portable Unit 2'];

    for (let i = 1; i <= 30; i++) {
      const animalSpecies = Math.random() > 0.7 ? 'CAPRINE' : 'BOVINE';
      const volume = animalSpecies === 'BOVINE' ? 
        10 + Math.random() * 20 : 
        1 + Math.random() * 4;
      
      sessions.push({
        id: `session_${i}`,
        animalId: `animal_${Math.floor(Math.random() * 50) + 1}`,
        animalName: `${animalSpecies === 'BOVINE' ? 'Holstein' : 'Saanen'} ${i.toString().padStart(3, '0')}`,
        sessionDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        sessionTime: ['05:00', '13:00', '21:00'][Math.floor(Math.random() * 3)],
        milkVolume: Math.round(volume * 100) / 100,
        milkingDuration: Math.round((3 + Math.random() * 7) * 10) / 10,
        milkQuality: {
          fatPercentage: 3.2 + Math.random() * 1.5,
          proteinPercentage: 2.8 + Math.random() * 1.0,
          lactosePercentage: 4.5 + Math.random() * 0.8,
          somaticCellCount: 100000 + Math.random() * 300000,
          bacterialCount: 10000 + Math.random() * 50000,
          temperature: 3.5 + Math.random() * 2.0,
          pH: 6.4 + Math.random() * 0.6,
          grade: Math.random() > 0.8 ? 'A' : Math.random() > 0.6 ? 'B' : 'C'
        },
        technician: technicians[Math.floor(Math.random() * technicians.length)],
        notes: Math.random() > 0.7 ? 'Normal milking session' : undefined,
        equipmentUsed: equipment[Math.floor(Math.random() * equipment.length)]
      });
    }

    return sessions;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'DRY': return 'bg-yellow-100 text-yellow-800';
      case 'FRESH': return 'bg-blue-100 text-blue-800';
      case 'SICK': return 'bg-red-100 text-red-800';
      case 'CULLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle className="h-4 w-4" />;
      case 'DRY': return <Clock className="h-4 w-4" />;
      case 'FRESH': return <Zap className="h-4 w-4" />;
      case 'SICK': return <AlertCircle className="h-4 w-4" />;
      case 'CULLED': return <XCircle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getQualityGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'bg-green-100 text-green-800';
      case 'B': return 'bg-yellow-100 text-yellow-800';
      case 'C': return 'bg-orange-100 text-orange-800';
      case 'REJECT': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Handler functions for new components
  const handleCreateMilkingSession = () => {
    setFormMode('create');
    setSelectedSession(null);
    setShowMilkingForm(true);
  };

  const handleEditMilkingSession = (session: MilkingSession) => {
    setFormMode('edit');
    setSelectedSession(session);
    setShowMilkingForm(true);
  };

  const handleViewMilkingDetail = (session: MilkingSession) => {
    setSelectedSession(session);
    setShowMilkingDetail(true);
  };

  const handleDeleteMilkingSession = (id: string) => {
    setMilkingSessions(prev => prev.filter(session => session.id !== id));
    setShowMilkingDetail(false);
  };

  const handleSubmitMilkingForm = async (formData: any) => {
    try {
      if (formMode === 'create') {
        // Create new milking session
        const newSession: MilkingSession = {
          id: `session_${Date.now()}`,
          animalId: formData.animalId,
          animalName: formData.animalName,
          sessionDate: formData.sessionDate,
          sessionTime: formData.sessionTime,
          milkVolume: formData.milkVolume,
          milkingDuration: formData.milkingDuration,
          milkQuality: {
            grade: formData.milkQuality,
            somaticCellCount: formData.somaticCellCount,
            fatContent: formData.fatContent,
            proteinContent: formData.proteinContent,
            lactoseContent: formData.lactoseContent,
            totalSolids: formData.totalSolids
          },
          technician: formData.technician,
          notes: formData.notes,
          equipmentUsed: formData.equipmentUsed
        };
        setMilkingSessions(prev => [newSession, ...prev]);
      } else {
        // Update existing milking session
        setMilkingSessions(prev => prev.map(session => 
          session.id === selectedSession?.id 
            ? { ...session, ...formData }
            : session
        ));
      }
      setShowMilkingForm(false);
    } catch (error) {
      console.error('Error submitting milking form:', error);
    }
  };

  const handleRefreshAnalytics = () => {
    loadMilkingData();
  };

  const filteredAnimals = milkingAnimals.filter(animal => {
    if (selectedFarm !== 'all' && animal.farmName !== selectedFarm) return false;
    if (selectedYard !== 'all' && animal.yardName !== selectedYard) return false;
    if (selectedSpecies !== 'all' && animal.species !== selectedSpecies) return false;
    if (selectedStatus !== 'all' && animal.status !== selectedStatus) return false;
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
          <Button onClick={loadMilkingData}>Try Again</Button>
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
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Milk className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Milking Management</h1>
                  <p className="text-sm text-gray-600">Milk production tracking and quality control</p>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleCreateMilkingSession}>
                <Plus className="h-4 w-4 mr-2" />
                Add Milking Session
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
              { id: 'animals', label: 'Milking Animals', icon: Milk },
              { id: 'sessions', label: 'Milking Sessions', icon: Clock },
              { id: 'quality', label: 'Quality Control', icon: Beaker },
              { id: 'analytics', label: 'Analytics', icon: Activity }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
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
                    <p className="text-sm font-medium text-gray-500">Milking Animals</p>
                    <p className="text-2xl font-bold text-gray-900">{milkingStats?.totalMilkingAnimals.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Droplets className="h-8 w-8 text-cyan-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Daily Production</p>
                    <p className="text-2xl font-bold text-gray-900">{milkingStats?.dailyMilkProduction.toLocaleString()} L</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Avg Yield/Animal</p>
                    <p className="text-2xl font-bold text-gray-900">{milkingStats?.averageYieldPerAnimal} L</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Award className="h-8 w-8 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Quality Grade</p>
                    <p className="text-2xl font-bold text-gray-900">Grade {milkingStats?.milkQualityGrade}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Overview */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Production Overview</h3>
                <p className="text-sm text-gray-600">Key metrics and performance indicators</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      ${milkingStats?.totalRevenue.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Total Revenue</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{milkingStats?.profitMargin}%</div>
                    <div className="text-sm text-gray-600">Profit Margin</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{milkingStats?.lactationEfficiency}%</div>
                    <div className="text-sm text-gray-600">Lactation Efficiency</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Today's Milking Schedule */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Today's Milking Schedule</h3>
                <p className="text-sm text-gray-600">Scheduled milking sessions for today</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">05:00</div>
                    <div className="text-sm text-gray-600">Morning Milking</div>
                    <div className="text-xs text-gray-500">287 animals</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">13:00</div>
                    <div className="text-sm text-gray-600">Afternoon Milking</div>
                    <div className="text-xs text-gray-500">287 animals</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">21:00</div>
                    <div className="text-sm text-gray-600">Evening Milking</div>
                    <div className="text-xs text-gray-500">287 animals</div>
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
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <select
                  value={selectedFarm}
                  onChange={(e) => setSelectedFarm(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Farms</option>
                  {Array.from(new Set(milkingAnimals.map(a => a.farmName))).map(farm => (
                    <option key={farm} value={farm}>{farm}</option>
                  ))}
                </select>
                <select
                  value={selectedSpecies}
                  onChange={(e) => setSelectedSpecies(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Species</option>
                  <option value="BOVINE">Cattle</option>
                  <option value="CAPRINE">Goats</option>
                </select>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="DRY">Dry</option>
                  <option value="FRESH">Fresh</option>
                  <option value="SICK">Sick</option>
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
                        Milk Production
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quality
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lactation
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
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <Milk className="h-5 w-5 text-blue-600" />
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
                            <div className="font-medium">{animal.dailyMilkYield} L/day</div>
                            <div className="text-xs text-gray-500">
                              Weekly: {animal.weeklyAverage} L
                            </div>
                            <div className="text-xs text-blue-600">
                              Total: {animal.lactationTotal} L
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getQualityGradeColor(animal.milkQuality.grade)}`}>
                            Grade {animal.milkQuality.grade}
                          </span>
                          <div className="text-xs text-gray-500 mt-1">
                            SCC: {animal.somaticCellCount.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="font-medium">Lactation {animal.currentLactation}</div>
                            <div className="text-xs text-gray-500">
                              {animal.daysSinceFreshening} days fresh
                            </div>
                            <div className="text-xs text-purple-600">
                              {animal.daysToExpectedDry} days to dry
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(animal.status)}`}>
                            {getStatusIcon(animal.status)}
                            <span className="ml-1">{animal.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleCreateMilkingSession()}>
                              <Milk className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => setShowAnalytics(true)}>
                              <BarChart3 className="h-4 w-4" />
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

        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Milking Sessions</h3>
              <div className="space-y-3">
                {milkingSessions.slice(0, 10).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <Clock className="h-5 w-5 text-gray-400" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{session.animalName}</div>
                        <div className="text-xs text-gray-500">
                          {session.sessionDate} at {session.sessionTime}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{session.milkVolume} L</div>
                      <div className="text-xs text-gray-500">
                        Grade {session.milkQuality.grade}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'quality' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quality Control Dashboard</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-600">87%</div>
                  <div className="text-sm text-gray-600">Grade A Milk</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Thermometer className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-600">4.2°C</div>
                  <div className="text-sm text-gray-600">Avg Temperature</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <Beaker className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-600">6.7</div>
                  <div className="text-sm text-gray-600">Average pH</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Award className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-600">98.5%</div>
                  <div className="text-sm text-gray-600">Pass Rate</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <MilkingAnalytics
            data={{
              totalSessions: milkingSessions.length,
              totalMilkVolume: milkingStats?.dailyMilkProduction || 0,
              averageYieldPerSession: milkingStats?.averageYieldPerAnimal || 0,
              averageYieldPerAnimal: milkingStats?.averageYieldPerAnimal || 0,
              totalRevenue: milkingStats?.totalRevenue || 0,
              totalCost: (milkingStats?.totalRevenue || 0) * 0.65, // Estimated cost
              profitMargin: milkingStats?.profitMargin || 0,
              averageQuality: milkingStats?.milkQualityGrade || 'A',
              averageSomaticCellCount: 250000,
              speciesDistribution: {
                BOVINE: milkingAnimals.filter(a => a.species === 'BOVINE').length,
                CAPRINE: milkingAnimals.filter(a => a.species === 'CAPRINE').length
              },
              qualityDistribution: {
                A: milkingSessions.filter(s => s.milkQuality.grade === 'A').length,
                B: milkingSessions.filter(s => s.milkQuality.grade === 'B').length,
                C: milkingSessions.filter(s => s.milkQuality.grade === 'C').length,
                D: milkingSessions.filter(s => s.milkQuality.grade === 'REJECT').length
              },
              monthlyProduction: [
                { month: 'Jan', sessions: 120, totalVolume: 2500, averageQuality: 'A', revenue: 180000 },
                { month: 'Feb', sessions: 135, totalVolume: 2800, averageQuality: 'A', revenue: 195000 },
                { month: 'Mar', sessions: 142, totalVolume: 3000, averageQuality: 'A', revenue: 210000 },
                { month: 'Apr', sessions: 138, totalVolume: 2900, averageQuality: 'A', revenue: 225000 }
              ],
              topPerformers: milkingAnimals
                .sort((a, b) => b.dailyMilkYield - a.dailyMilkYield)
                .slice(0, 5)
                .map(animal => ({
                  animalId: animal.animalId,
                  animalName: animal.animalName,
                  totalVolume: animal.lactationTotal,
                  averageYield: animal.dailyMilkYield,
                  qualityGrade: animal.milkQuality.grade,
                  sessions: Math.floor(animal.daysSinceFreshening / 2) // Assuming 2 sessions per day
                })),
              alerts: [
                {
                  id: '1',
                  type: 'LOW_YIELD',
                  message: 'Animal MILK-2025-0001 showing below average milk yield',
                  severity: 'MEDIUM',
                  animalId: 'animal_1'
                },
                {
                  id: '2',
                  type: 'HIGH_SCC',
                  message: 'High somatic cell count detected in Farm A',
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
      <MilkingForm
        isOpen={showMilkingForm}
        onClose={() => setShowMilkingForm(false)}
        onSubmit={handleSubmitMilkingForm}
        initialData={selectedSession ? {
          id: selectedSession.id,
          animalId: selectedSession.animalId,
          animalName: selectedSession.animalName,
          internalNumber: '',
          species: '',
          breed: '',
          sessionDate: selectedSession.sessionDate,
          sessionTime: selectedSession.sessionTime,
          milkVolume: selectedSession.milkVolume,
          milkingDuration: selectedSession.milkingDuration,
          milkTemperature: 4.2,
          somaticCellCount: selectedSession.milkQuality.somaticCellCount,
          fatContent: selectedSession.milkQuality.fatContent,
          proteinContent: selectedSession.milkQuality.proteinContent,
          lactoseContent: selectedSession.milkQuality.lactoseContent,
          totalSolids: selectedSession.milkQuality.totalSolids,
          milkQuality: selectedSession.milkQuality.grade as 'A' | 'B' | 'C' | 'D',
          technician: selectedSession.technician,
          equipmentUsed: selectedSession.equipmentUsed,
          notes: selectedSession.notes || '',
          healthStatus: 'HEALTHY',
          lactationNumber: 1,
          daysInLactation: 0
        } : undefined}
        mode={formMode}
      />

      <MilkingDetailModal
        isOpen={showMilkingDetail}
        onClose={() => setShowMilkingDetail(false)}
        session={selectedSession ? {
          id: selectedSession.id,
          animalId: selectedSession.animalId,
          animalName: selectedSession.animalName,
          internalNumber: '',
          species: '',
          breed: '',
          sessionDate: selectedSession.sessionDate,
          sessionTime: selectedSession.sessionTime,
          milkVolume: selectedSession.milkVolume,
          milkingDuration: selectedSession.milkingDuration,
          milkTemperature: 4.2,
          somaticCellCount: selectedSession.milkQuality.somaticCellCount,
          fatContent: selectedSession.milkQuality.fatContent,
          proteinContent: selectedSession.milkQuality.proteinContent,
          lactoseContent: selectedSession.milkQuality.lactoseContent,
          totalSolids: selectedSession.milkQuality.totalSolids,
          milkQuality: selectedSession.milkQuality.grade as 'A' | 'B' | 'C' | 'D',
          technician: selectedSession.technician,
          equipmentUsed: selectedSession.equipmentUsed,
          notes: selectedSession.notes || '',
          healthStatus: 'HEALTHY',
          lactationNumber: 1,
          daysInLactation: 0,
          createdAt: new Date(selectedSession.sessionDate + 'T' + selectedSession.sessionTime).toISOString(),
          updatedAt: new Date().toISOString()
        } : null}
        onEdit={handleEditMilkingSession}
        onDelete={handleDeleteMilkingSession}
      />
    </div>
  );
};

export default MilkingManagementPage; 