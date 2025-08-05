import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Trash2, 
  Calendar, 
  Scale, 
  TrendingUp, 
  DollarSign,
  MapPin,
  Activity,
  Target,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface FatteningRecord {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed: string;
  startDate: string;
  startWeight: number;
  targetWeight: number;
  currentWeight: number;
  feedType: string;
  feedCost: number;
  dailyFeedIntake: number;
  growthRate: number;
  healthStatus: 'HEALTHY' | 'SICK' | 'RECOVERING' | 'QUARANTINE';
  location: string;
  penNumber: string;
  expectedCompletionDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface FatteningDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: FatteningRecord | null;
  onEdit: (record: FatteningRecord) => void;
  onDelete: (id: string) => void;
}

const FatteningDetailModal: React.FC<FatteningDetailModalProps> = ({
  isOpen,
  onClose,
  record,
  onEdit,
  onDelete
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen || !record) return null;

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'HEALTHY': return 'text-green-600 bg-green-100';
      case 'SICK': return 'text-red-600 bg-red-100';
      case 'RECOVERING': return 'text-yellow-600 bg-yellow-100';
      case 'QUARANTINE': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getHealthStatusIcon = (status: string) => {
    switch (status) {
      case 'HEALTHY': return <CheckCircle size={16} />;
      case 'SICK': return <XCircle size={16} />;
      case 'RECOVERING': return <AlertCircle size={16} />;
      case 'QUARANTINE': return <Info size={16} />;
      default: return <Info size={16} />;
    }
  };

  const calculateProgress = () => {
    const totalGain = record.targetWeight - record.startWeight;
    const currentGain = record.currentWeight - record.startWeight;
    return Math.min(100, Math.max(0, (currentGain / totalGain) * 100));
  };

  const calculateDaysElapsed = () => {
    const start = new Date(record.startDate);
    const now = new Date();
    return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const calculateDaysRemaining = () => {
    if (record.growthRate <= 0) return null;
    const remainingWeight = record.targetWeight - record.currentWeight;
    return Math.ceil(remainingWeight / record.growthRate);
  };

  const calculateTotalFeedCost = () => {
    const daysElapsed = calculateDaysElapsed();
    return record.feedCost * daysElapsed;
  };

  const handleDelete = () => {
    onDelete(record.id);
    setShowDeleteConfirm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Fattening Record Details
              </h2>
              <p className="text-gray-600 mt-1">
                {record.animalName} - {record.internalNumber}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(record)}
                className="flex items-center"
              >
                <Edit size={16} className="mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center text-red-600 hover:text-red-700"
              >
                <Trash2 size={16} className="mr-2" />
                Delete
              </Button>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Animal Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Info className="mr-2" />
              Animal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Animal ID</p>
                <p className="text-lg font-semibold text-gray-900">{record.animalId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Animal Name</p>
                <p className="text-lg font-semibold text-gray-900">{record.animalName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Internal Number</p>
                <p className="text-lg font-semibold text-gray-900">{record.internalNumber}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Species</p>
                <p className="text-lg font-semibold text-gray-900">{record.species}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Breed</p>
                <p className="text-lg font-semibold text-gray-900">{record.breed}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Health Status</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getHealthStatusColor(record.healthStatus)}`}>
                  {getHealthStatusIcon(record.healthStatus)}
                  <span className="ml-1">{record.healthStatus}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Weight Progress */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Scale className="mr-2" />
              Weight Progress
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Start Weight</p>
                <p className="text-xl font-bold text-gray-900">{record.startWeight} kg</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Current Weight</p>
                <p className="text-xl font-bold text-blue-600">{record.currentWeight} kg</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Target Weight</p>
                <p className="text-xl font-bold text-green-600">{record.targetWeight} kg</p>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{calculateProgress().toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${calculateProgress()}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Weight Gain</p>
                <p className="text-lg font-bold text-green-600">
                  {record.currentWeight - record.startWeight} kg
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Growth Rate</p>
                <p className="text-lg font-bold text-blue-600">
                  {record.growthRate} kg/day
                </p>
              </div>
            </div>
          </div>

          {/* Feed Information */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="mr-2" />
              Feed Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Feed Type</p>
                <p className="text-lg font-semibold text-gray-900">{record.feedType}</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Daily Intake</p>
                <p className="text-lg font-semibold text-gray-900">{record.dailyFeedIntake} kg</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Daily Cost</p>
                <p className="text-lg font-semibold text-gray-900">SAR {record.feedCost}</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Total Feed Cost</p>
                <p className="text-lg font-semibold text-gray-900">SAR {calculateTotalFeedCost()}</p>
              </div>
            </div>
          </div>

          {/* Timeline Information */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="mr-2" />
              Timeline Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Start Date</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(record.startDate).toLocaleDateString()}
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Days Elapsed</p>
                <p className="text-lg font-semibold text-blue-600">{calculateDaysElapsed()} days</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Expected Completion</p>
                <p className="text-lg font-semibold text-gray-900">
                  {record.expectedCompletionDate ? 
                    new Date(record.expectedCompletionDate).toLocaleDateString() : 
                    'Not set'
                  }
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Days Remaining</p>
                <p className="text-lg font-semibold text-green-600">
                  {calculateDaysRemaining() ? `${calculateDaysRemaining()} days` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPin className="mr-2" />
              Location Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Location</p>
                <p className="text-lg font-semibold text-gray-900">{record.location || 'Not specified'}</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Pen Number</p>
                <p className="text-lg font-semibold text-gray-900">{record.penNumber || 'Not specified'}</p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {record.notes && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Info className="mr-2" />
                Notes
              </h3>
              <div className="bg-white p-3 rounded-md">
                <p className="text-gray-900 whitespace-pre-wrap">{record.notes}</p>
              </div>
            </div>
          )}

          {/* Record Metadata */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Activity className="mr-2" />
              Record Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Created</p>
                <p className="text-sm text-gray-900">
                  {new Date(record.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-sm text-gray-900">
                  {new Date(record.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex items-center justify-end space-x-4">
            <Button
              variant="outline"
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <AlertCircle className="text-red-500 mr-3" size={24} />
              <h3 className="text-lg font-semibold text-gray-900">Confirm Deletion</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this fattening record? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-4">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
              >
                Delete Record
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FatteningDetailModal; 