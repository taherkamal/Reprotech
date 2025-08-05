import React, { useState, useEffect } from 'react';
import {
  Building,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Settings,
  Wrench,
  AlertCircle,
  CheckCircle,
  Clock,
  Thermometer,
  Droplets,
  Zap,
  Shield,
  FileText,
  BarChart3,
  Calendar,
  MapPin,
  Users,
  Activity,
  DollarSign,
  Save,
  X,
  Download,
  Upload,
  RefreshCw
} from 'lucide-react';
import { Facility, FacilityType, FacilityStatus } from '@/shared/types/farmOperations';
import { Button } from '@/components/ui/Button';

interface FacilitiesManagementProps {
  farmId: string;
  facilities: Facility[];
  onAddFacility: (facility: Partial<Facility>) => Promise<void>;
  onUpdateFacility: (id: string, facility: Partial<Facility>) => Promise<void>;
  onDeleteFacility: (id: string) => Promise<void>;
}

const FacilitiesManagement: React.FC<FacilitiesManagementProps> = ({
  farmId,
  facilities,
  onAddFacility,
  onUpdateFacility,
  onDeleteFacility
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [filters, setFilters] = useState({
    type: 'all' as FacilityType | 'all',
    status: 'all' as FacilityStatus | 'all',
    search: ''
  });

  const filteredFacilities = facilities.filter(facility => {
    if (filters.type !== 'all' && facility.type !== filters.type) return false;
    if (filters.status !== 'all' && facility.status !== filters.status) return false;
    if (filters.search && !facility.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const handleSubmit = async (facilityData: Partial<Facility>) => {
    if (editingFacility) {
      await onUpdateFacility(editingFacility.id, facilityData);
    } else {
      await onAddFacility({ ...facilityData, farmId });
    }
    setShowForm(false);
    setEditingFacility(null);
  };

  const getStatusColor = (status: FacilityStatus) => {
    const colors = {
      OPERATIONAL: 'text-green-600 bg-green-50 border-green-200',
      MAINTENANCE: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      REPAIR: 'text-red-600 bg-red-50 border-red-200',
      OFFLINE: 'text-gray-600 bg-gray-50 border-gray-200',
      PLANNED: 'text-blue-600 bg-blue-50 border-blue-200'
    };
    return colors[status] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getTypeIcon = (type: FacilityType) => {
    const icons = {
      BARN: '🏠',
      MILKING_PARLOR: '🥛',
      FEED_STORAGE: '🌾',
      WATER_SYSTEM: '💧',
      WASTE_MANAGEMENT: '♻️',
      VETERINARY_CLINIC: '🏥',
      LABORATORY: '🔬',
      OFFICE: '🏢',
      WORKSHOP: '🔧',
      STORAGE: '📦'
    };
    return icons[type] || '🏠';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Facilities Management</h2>
          <p className="text-gray-600">Manage farm facilities and infrastructure</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Import
          </Button>
          <Button
            variant="primary"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Facility
          </Button>
        </div>
      </div>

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
                placeholder="Search facilities..."
                className="pl-10 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value as FacilityType | 'all' })}
              className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="BARN">Barn</option>
              <option value="MILKING_PARLOR">Milking Parlor</option>
              <option value="FEED_STORAGE">Feed Storage</option>
              <option value="WATER_SYSTEM">Water System</option>
              <option value="WASTE_MANAGEMENT">Waste Management</option>
              <option value="VETERINARY_CLINIC">Veterinary Clinic</option>
              <option value="LABORATORY">Laboratory</option>
              <option value="OFFICE">Office</option>
              <option value="WORKSHOP">Workshop</option>
              <option value="STORAGE">Storage</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as FacilityStatus | 'all' })}
              className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="OPERATIONAL">Operational</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="REPAIR">Repair</option>
              <option value="OFFLINE">Offline</option>
              <option value="PLANNED">Planned</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilters({ type: 'all', status: 'all', search: '' })}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Clear
            </Button>
          </div>
        </div>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFacilities.map((facility) => (
          <div key={facility.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getTypeIcon(facility.type)}</span>
                    <h3 className="text-lg font-semibold text-gray-900">{facility.name}</h3>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{facility.facilityId}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(facility.status)}`}>
                  {facility.status}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {facility.location}
                </div>
                <div className="flex items-center text-gray-600">
                  <Activity className="w-4 h-4 mr-2" />
                  Capacity: {facility.capacity}
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  Built: {new Date(facility.constructionDate).getFullYear()}
                </div>
                <div className="flex items-center text-gray-600">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Value: ${facility.value.toLocaleString()}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingFacility(facility);
                    setShowForm(true);
                  }}
                  className="flex items-center gap-1"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteFacility(facility.id)}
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

      {filteredFacilities.length === 0 && (
        <div className="text-center py-12">
          <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No facilities found</p>
        </div>
      )}

      {/* Facility Form Modal */}
      {showForm && (
        <FacilityForm
          facility={editingFacility}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingFacility(null);
          }}
        />
      )}
    </div>
  );
};

// Facility Form Component
interface FacilityFormProps {
  facility?: Facility | null;
  onSubmit: (facilityData: Partial<Facility>) => Promise<void>;
  onCancel: () => void;
}

const FacilityForm: React.FC<FacilityFormProps> = ({ facility, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Facility>>({
    name: '',
    facilityId: '',
    type: 'BARN' as FacilityType,
    status: 'OPERATIONAL' as FacilityStatus,
    location: '',
    capacity: '',
    constructionDate: new Date().toISOString().split('T')[0],
    value: 0,
    description: '',
    specifications: {}
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (facility) {
      setFormData(facility);
    }
  }, [facility]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Facility name is required';
    }

    if (!formData.facilityId?.trim()) {
      newErrors.facilityId = 'Facility ID is required';
    }

    if (!formData.location?.trim()) {
      newErrors.location = 'Location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      await onSubmit(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Building className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-900">
              {facility ? 'Edit Facility' : 'Add New Facility'}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facility Name *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter facility name"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facility ID *
              </label>
              <input
                type="text"
                value={formData.facilityId || ''}
                onChange={(e) => setFormData({ ...formData, facilityId: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.facilityId ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter facility ID"
              />
              {errors.facilityId && (
                <p className="text-red-500 text-sm mt-1">{errors.facilityId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type
              </label>
              <select
                value={formData.type || 'BARN'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as FacilityType })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="BARN">Barn</option>
                <option value="MILKING_PARLOR">Milking Parlor</option>
                <option value="FEED_STORAGE">Feed Storage</option>
                <option value="WATER_SYSTEM">Water System</option>
                <option value="WASTE_MANAGEMENT">Waste Management</option>
                <option value="VETERINARY_CLINIC">Veterinary Clinic</option>
                <option value="LABORATORY">Laboratory</option>
                <option value="OFFICE">Office</option>
                <option value="WORKSHOP">Workshop</option>
                <option value="STORAGE">Storage</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status || 'OPERATIONAL'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as FacilityStatus })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="OPERATIONAL">Operational</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="REPAIR">Repair</option>
                <option value="OFFLINE">Offline</option>
                <option value="PLANNED">Planned</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.location ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter location"
              />
              {errors.location && (
                <p className="text-red-500 text-sm mt-1">{errors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Capacity
              </label>
              <input
                type="text"
                value={formData.capacity || ''}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter capacity"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Construction Date
              </label>
              <input
                type="date"
                value={formData.constructionDate || ''}
                onChange={(e) => setFormData({ ...formData, constructionDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Value ($)
              </label>
              <input
                type="number"
                value={formData.value || 0}
                onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter value"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter facility description"
            />
          </div>

          {/* Form Actions */}
          <div className="border-t border-gray-200 pt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {facility ? 'Update Facility' : 'Create Facility'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FacilitiesManagement; 