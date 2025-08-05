import React, { useState, useEffect } from 'react';
import {
  Building,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  MapPin,
  Users,
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Calendar,
  DollarSign,
  Thermometer,
  Droplets,
  Zap,
  Shield,
  BarChart3,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Home,
  Wrench,
  Heart,
  FileText,
  Clock,
  ChevronRight,
  Info,
  X,
  Save,
  Copy,
  ExternalLink
} from 'lucide-react';
import FarmForm from '../components/FarmForm';
import FarmDetailModal from '../components/FarmDetailModal';
import FacilitiesManagement from '../components/FacilitiesManagement';
import StaffManagement from '../components/StaffManagement';
import FarmAnalytics from '../components/FarmAnalytics';
import { 
  Farm, 
  FarmType, 
  FarmStatus,
  FarmDashboard,
  Facility,
  StaffMember,
  FarmKPI
} from '@/shared/types/farmOperations';
import { farmOperationsService } from '@/services/farmOperationsService';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface FarmFilters {
  type: FarmType | 'all';
  status: FarmStatus | 'all';
  region: string;
  search: string;
}

const FarmManagementPage: React.FC = () => {
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'farms' | 'facilities' | 'staff' | 'analytics'>('dashboard');
  
  // Data states
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [dashboard, setDashboard] = useState<FarmDashboard | null>(null);
  const [analytics, setAnalytics] = useState<{ kpis: FarmKPI[]; trends: any[] } | null>(null);
  
  // Filter states
  const [filters, setFilters] = useState<FarmFilters>({
    type: 'all',
    status: 'all',
    region: '',
    search: ''
  });
  
  // Modal states
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load dashboard data
      const dashboardResponse = await farmOperationsService.getFarmDashboard();
      if (dashboardResponse.success) {
        setDashboard(dashboardResponse.data);
      }

      // Load farms
      await loadFarms();
    } catch (err) {
      setError('Failed to load farm data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadFarms = async () => {
    const farmsResponse = await farmOperationsService.getFarms(
      filters.type !== 'all' || filters.status !== 'all' || filters.region || filters.search
        ? {
            type: filters.type !== 'all' ? filters.type : undefined,
            status: filters.status !== 'all' ? filters.status : undefined,
            region: filters.region || undefined,
            search: filters.search || undefined
          }
        : undefined
    );
    
    if (farmsResponse.success) {
      setFarms(farmsResponse.data);
    }
  };

  const handleCreateFarm = () => {
    setEditingFarm(null);
    setShowFarmModal(true);
  };

  const handleEditFarm = (farm: Farm) => {
    setEditingFarm(farm);
    setShowFarmModal(true);
  };

  const handleViewFarm = (farm: Farm) => {
    setSelectedFarm(farm);
    setShowDetailModal(true);
  };

  const handleDeleteFarm = async (farm: Farm) => {
    if (window.confirm(`Are you sure you want to delete ${farm.name}?`)) {
      const response = await farmOperationsService.deleteFarm(farm.id);
      if (response.success) {
        await loadFarms();
      }
    }
  };

  const getStatusColor = (status: FarmStatus) => {
    const colors = {
      ACTIVE: 'text-green-600 bg-green-50',
      INACTIVE: 'text-gray-600 bg-gray-50',
      MAINTENANCE: 'text-yellow-600 bg-yellow-50',
      EXPANSION: 'text-blue-600 bg-blue-50',
      SUSPENDED: 'text-red-600 bg-red-50'
    };
    return colors[status] || 'text-gray-600 bg-gray-50';
  };

  const getTypeIcon = (type: FarmType) => {
    const icons = {
      DAIRY: '🥛',
      FATTENING: '🥩',
      BREEDING: '🐄',
      MIXED: '🏭',
      RESEARCH: '🔬',
      QUARANTINE: '🏥'
    };
    return icons[type] || '🏭';
  };

  const renderDashboard = () => {
    if (!dashboard) return null;

    return (
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Farms</p>
                <p className="text-2xl font-bold text-gray-900">{dashboard.overview.totalFarms}</p>
                <p className="text-sm text-green-600 mt-1">
                  {dashboard.overview.activeFarms} Active
                </p>
              </div>
              <Building className="w-12 h-12 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Animals</p>
                <p className="text-2xl font-bold text-gray-900">{dashboard.overview.totalAnimals.toLocaleString()}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {dashboard.overview.utilizationRate}% Capacity
                </p>
              </div>
              <Heart className="w-12 h-12 text-pink-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Staff</p>
                <p className="text-2xl font-bold text-gray-900">{dashboard.overview.totalStaff}</p>
                <p className="text-sm text-gray-500 mt-1">Across all farms</p>
              </div>
              <Users className="w-12 h-12 text-purple-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overall Health</p>
                <p className="text-2xl font-bold text-gray-900">{dashboard.overview.overallHealth}</p>
                <div className="flex items-center mt-1">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">All systems operational</span>
                </div>
              </div>
              <Activity className="w-12 h-12 text-green-500" />
            </div>
          </div>
        </div>

        {/* Real-time Metrics */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Real-time Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border-l-4 border-orange-500 pl-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Temperature</p>
                  <p className="text-xl font-bold">{dashboard.realTimeMetrics.temperature.average}°C</p>
                  <p className="text-xs text-gray-500">
                    {dashboard.realTimeMetrics.temperature.min}° - {dashboard.realTimeMetrics.temperature.max}°
                  </p>
                </div>
                <Thermometer className="w-8 h-8 text-orange-500" />
              </div>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Humidity</p>
                  <p className="text-xl font-bold">{dashboard.realTimeMetrics.humidity.average}%</p>
                  <p className="text-xs text-green-600">Optimal range</p>
                </div>
                <Droplets className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="border-l-4 border-green-500 pl-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Feed Consumption</p>
                  <p className="text-xl font-bold">{dashboard.realTimeMetrics.feedConsumption.today.toLocaleString()} kg</p>
                  <p className="text-xs text-gray-500">Today</p>
                </div>
                <Activity className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="border-l-4 border-purple-500 pl-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Water Usage</p>
                  <p className="text-xl font-bold">{dashboard.realTimeMetrics.waterConsumption.today.toLocaleString()} L</p>
                  <p className="text-xs text-gray-500">Today</p>
                </div>
                <Droplets className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Weather Widget */}
        {dashboard.weather && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Weather Conditions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Current</h4>
                <div className="flex items-center space-x-4">
                  <div className="text-3xl font-bold text-gray-900">
                    {dashboard.weather.current.temperature}°C
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>{dashboard.weather.current.conditions}</p>
                    <p>Humidity: {dashboard.weather.current.humidity}%</p>
                    <p>Wind: {dashboard.weather.current.windSpeed} km/h</p>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Forecast</h4>
                <div className="space-y-2">
                  {dashboard.weather.forecast.slice(0, 2).map((day, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                      <span className="font-medium">
                        {day.tempMin}° - {day.tempMax}°
                      </span>
                      <span className="text-gray-500">{day.conditions}</span>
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

  const renderFarmsList = () => {
    return (
      <div className="space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Search farms..."
                  className="pl-10 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value as FarmType | 'all' })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="DAIRY">Dairy</option>
                <option value="FATTENING">Fattening</option>
                <option value="BREEDING">Breeding</option>
                <option value="MIXED">Mixed</option>
                <option value="RESEARCH">Research</option>
                <option value="QUARANTINE">Quarantine</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value as FarmStatus | 'all' })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="EXPANSION">Expansion</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
              <input
                type="text"
                value={filters.region}
                onChange={(e) => setFilters({ ...filters, region: e.target.value })}
                placeholder="Filter by region..."
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-between items-center mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadFarms()}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Apply Filters
            </Button>

            <Button
              variant="primary"
              onClick={handleCreateFarm}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add New Farm
            </Button>
          </div>
        </div>

        {/* Farms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farms.map((farm) => (
            <div key={farm.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getTypeIcon(farm.type)}</span>
                      <h3 className="text-lg font-semibold text-gray-900">{farm.name}</h3>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{farm.farmId}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(farm.status)}`}>
                    {farm.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    {farm.location.city}, {farm.location.region}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    {farm.operations.currentAnimals.total} animals
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Home className="w-4 h-4 mr-2" />
                    {farm.location.totalArea} hectares
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Activity className="w-4 h-4 mr-2" />
                    {farm.operations.animalCapacity.total} capacity
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewFarm(farm)}
                    className="flex items-center gap-1"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditFarm(farm)}
                    className="flex items-center gap-1"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteFarm(farm)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {farms.length === 0 && (
          <div className="text-center py-12">
            <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No farms found</p>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Farm Management</h1>
            <p className="text-gray-600 mt-1">Comprehensive farm operations and facility management</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Import
            </Button>
            <Button variant="outline" size="sm" onClick={loadData} className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'farms', label: 'Farms', icon: Building },
              { id: 'facilities', label: 'Facilities', icon: Home },
              { id: 'staff', label: 'Staff', icon: Users },
              { id: 'analytics', label: 'Analytics', icon: TrendingUp }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm
                  ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'farms' && renderFarmsList()}
      {activeTab === 'facilities' && (
        <FacilitiesManagement
          farmId={selectedFarm?.id || ''}
          facilities={selectedFarm?.operations.facilities || []}
          onAddFacility={async (facility) => {
            // Mock implementation - in real app would call API
            console.log('Adding facility:', facility);
          }}
          onUpdateFacility={async (id, facility) => {
            // Mock implementation - in real app would call API
            console.log('Updating facility:', id, facility);
          }}
          onDeleteFacility={async (id) => {
            // Mock implementation - in real app would call API
            console.log('Deleting facility:', id);
          }}
        />
      )}
      {activeTab === 'staff' && (
        <StaffManagement
          farmId={selectedFarm?.id || ''}
          staff={[]} // Mock staff data - in real app would come from API
          onAddStaff={async (staff) => {
            // Mock implementation - in real app would call API
            console.log('Adding staff:', staff);
          }}
          onUpdateStaff={async (id, staff) => {
            // Mock implementation - in real app would call API
            console.log('Updating staff:', id, staff);
          }}
          onDeleteStaff={async (id) => {
            // Mock implementation - in real app would call API
            console.log('Deleting staff:', id);
          }}
        />
      )}
      {activeTab === 'analytics' && (
        <FarmAnalytics
          farms={farms}
          dashboard={dashboard}
        />
      )}

      {/* Modals */}
      {showFarmModal && (
        <FarmForm
          farm={editingFarm}
          onSubmit={async (farmData) => {
            if (editingFarm) {
              const response = await farmOperationsService.updateFarm(editingFarm.id, farmData);
              if (response.success) {
                await loadFarms();
              }
            } else {
              const response = await farmOperationsService.createFarm(farmData);
              if (response.success) {
                await loadFarms();
              }
            }
            setShowFarmModal(false);
            setEditingFarm(null);
          }}
          onCancel={() => {
            setShowFarmModal(false);
            setEditingFarm(null);
          }}
          loading={false}
        />
      )}

      {showDetailModal && selectedFarm && (
        <FarmDetailModal
          farm={selectedFarm}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedFarm(null);
          }}
          onEdit={(farm) => {
            setEditingFarm(farm);
            setShowDetailModal(false);
            setShowFarmModal(true);
          }}
          onDelete={handleDeleteFarm}
        />
      )}
    </div>
  );
};

export default FarmManagementPage; 