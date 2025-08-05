import React from 'react';
import {
  Building,
  MapPin,
  Users,
  Home,
  Activity,
  DollarSign,
  Settings,
  X,
  Edit,
  Trash2,
  Calendar,
  Phone,
  Mail,
  ExternalLink,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Thermometer,
  Droplets,
  Zap,
  Shield,
  FileText,
  BarChart3,
  Eye,
  Heart,
  Wrench
} from 'lucide-react';
import { Farm } from '@/shared/types/farmOperations';
import { Button } from '@/components/ui/Button';

interface FarmDetailModalProps {
  farm: Farm;
  onClose: () => void;
  onEdit: (farm: Farm) => void;
  onDelete: (farm: Farm) => void;
}

const FarmDetailModal: React.FC<FarmDetailModalProps> = ({
  farm,
  onClose,
  onEdit,
  onDelete
}) => {
  const getStatusColor = (status: string) => {
    const colors = {
      ACTIVE: 'text-green-600 bg-green-50 border-green-200',
      INACTIVE: 'text-gray-600 bg-gray-50 border-gray-200',
      MAINTENANCE: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      EXPANSION: 'text-blue-600 bg-blue-50 border-blue-200',
      SUSPENDED: 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[status as keyof typeof colors] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      DAIRY: '🥛',
      FATTENING: '🥩',
      BREEDING: '🐄',
      MIXED: '🏭',
      RESEARCH: '🔬',
      QUARANTINE: '🏥'
    };
    return icons[type as keyof typeof icons] || '🏭';
  };

  const getUtilizationRate = () => {
    const current = farm.operations.currentAnimals.total;
    const capacity = farm.operations.animalCapacity.total;
    return capacity > 0 ? Math.round((current / capacity) * 100) : 0;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{getTypeIcon(farm.type)}</span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{farm.name}</h2>
              <p className="text-gray-600">Farm ID: {farm.farmId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(farm.status)}`}>
              {farm.status}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Current Animals</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {farm.operations.currentAnimals.total.toLocaleString()}
                  </p>
                </div>
                <Heart className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Capacity</p>
                  <p className="text-2xl font-bold text-green-900">
                    {farm.operations.animalCapacity.total.toLocaleString()}
                  </p>
                </div>
                <Home className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Utilization</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {getUtilizationRate()}%
                  </p>
                </div>
                <Activity className="w-8 h-8 text-purple-500" />
              </div>
            </div>

            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Area</p>
                  <p className="text-2xl font-bold text-orange-900">
                    {farm.location.totalArea} ha
                  </p>
                </div>
                <MapPin className="w-8 h-8 text-orange-500" />
              </div>
            </div>
          </div>

          {/* Main Information Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Location Information */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-500" />
                Location Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Address</p>
                  <p className="font-medium">{farm.location.address}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">City</p>
                    <p className="font-medium">{farm.location.city}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Region</p>
                    <p className="font-medium">{farm.location.region}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Country</p>
                  <p className="font-medium">{farm.location.country}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Latitude</p>
                    <p className="font-medium">{farm.location.coordinates.latitude}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Longitude</p>
                    <p className="font-medium">{farm.location.coordinates.longitude}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Management Information */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Management Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Owner</p>
                  <p className="font-medium">{farm.management.owner}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Manager</p>
                  <p className="font-medium">{farm.management.manager || 'Not assigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Established</p>
                  <p className="font-medium">
                    {new Date(farm.management.establishedDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{farm.management.contactInfo.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{farm.management.contactInfo.phone || 'Not provided'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Operations Information */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500" />
                Operations Information
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Current Animals</p>
                    <p className="text-xl font-bold text-gray-900">
                      {farm.operations.currentAnimals.total.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Capacity</p>
                    <p className="text-xl font-bold text-gray-900">
                      {farm.operations.animalCapacity.total.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Utilization Rate</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${getUtilizationRate()}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{getUtilizationRate()}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Facilities</p>
                  <p className="font-medium">{farm.operations.facilities.length} facilities</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Equipment</p>
                  <p className="font-medium">{farm.operations.equipment.length} equipment items</p>
                </div>
              </div>
            </div>

            {/* Financial Information */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-500" />
                Financial Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Annual Revenue</p>
                  <p className="text-xl font-bold text-green-600">
                    ${farm.financials.annualRevenue.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Operating Costs</p>
                  <p className="text-xl font-bold text-red-600">
                    ${farm.financials.operatingCosts.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Profit Margin</p>
                  <p className="text-xl font-bold text-blue-600">
                    {farm.financials.profitMargin}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Net Profit</p>
                  <p className="text-xl font-bold text-green-600">
                    ${(farm.financials.annualRevenue - farm.financials.operatingCosts).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Compliance Status */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-500" />
                Compliance Status
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Health Certificates</span>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Safety Standards</span>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Environmental</span>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                Recent Activities
              </h4>
              <div className="space-y-2">
                <div className="text-sm">
                  <p className="font-medium">Health Check</p>
                  <p className="text-gray-500">2 hours ago</p>
                </div>
                <div className="text-sm">
                  <p className="font-medium">Feed Delivery</p>
                  <p className="text-gray-500">1 day ago</p>
                </div>
                <div className="text-sm">
                  <p className="font-medium">Maintenance</p>
                  <p className="text-gray-500">3 days ago</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-500" />
                Quick Actions
              </h4>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => onEdit(farm)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Farm
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Reports
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => onEdit(farm)}
              className="flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit Farm
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Generate Report
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              variant="destructive"
              onClick={() => onDelete(farm)}
              className="flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete Farm
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmDetailModal; 