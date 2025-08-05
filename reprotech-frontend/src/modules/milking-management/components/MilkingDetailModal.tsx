import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Trash2, 
  Calendar, 
  Droplets, 
  Thermometer, 
  Beaker,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  User,
  Settings
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface MilkingSession {
  id: string;
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  breed: string;
  sessionDate: string;
  sessionTime: string;
  milkVolume: number;
  milkingDuration: number;
  milkTemperature: number;
  somaticCellCount: number;
  fatContent: number;
  proteinContent: number;
  lactoseContent: number;
  totalSolids: number;
  milkQuality: 'A' | 'B' | 'C' | 'D';
  technician: string;
  equipmentUsed: string;
  notes: string;
  healthStatus: 'HEALTHY' | 'SICK' | 'RECOVERING' | 'QUARANTINE';
  lactationNumber: number;
  daysInLactation: number;
  createdAt: string;
  updatedAt: string;
}

interface MilkingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: MilkingSession | null;
  onEdit: (session: MilkingSession) => void;
  onDelete: (id: string) => void;
}

const MilkingDetailModal: React.FC<MilkingDetailModalProps> = ({
  isOpen,
  onClose,
  session,
  onEdit,
  onDelete
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen || !session) return null;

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

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'A': return 'text-green-600 bg-green-100';
      case 'B': return 'text-blue-600 bg-blue-100';
      case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const calculateProductionRate = () => {
    return session.milkingDuration > 0 ? (session.milkVolume / session.milkingDuration) : 0;
  };

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(`${date}T${time}`);
    return dateObj.toLocaleString();
  };

  const handleDelete = () => {
    onDelete(session.id);
    setShowDeleteConfirm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Milking Session Details
              </h2>
              <p className="text-gray-600 mt-1">
                {session.animalName} - {session.internalNumber}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(session)}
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
                <p className="text-lg font-semibold text-gray-900">{session.animalId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Animal Name</p>
                <p className="text-lg font-semibold text-gray-900">{session.animalName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Internal Number</p>
                <p className="text-lg font-semibold text-gray-900">{session.internalNumber}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Species</p>
                <p className="text-lg font-semibold text-gray-900">{session.species}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Breed</p>
                <p className="text-lg font-semibold text-gray-900">{session.breed}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Health Status</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getHealthStatusColor(session.healthStatus)}`}>
                  {getHealthStatusIcon(session.healthStatus)}
                  <span className="ml-1">{session.healthStatus}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Session Information */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="mr-2" />
              Session Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Session Date</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(session.sessionDate).toLocaleDateString()}
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Session Time</p>
                <p className="text-lg font-semibold text-gray-900">{session.sessionTime}</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Lactation Number</p>
                <p className="text-lg font-semibold text-gray-900">{session.lactationNumber}</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Days in Lactation</p>
                <p className="text-lg font-semibold text-gray-900">{session.daysInLactation}</p>
              </div>
            </div>
          </div>

          {/* Milk Production */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Droplets className="mr-2" />
              Milk Production
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Milk Volume</p>
                <p className="text-xl font-bold text-green-600">{session.milkVolume} L</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Milking Duration</p>
                <p className="text-xl font-bold text-blue-600">{session.milkingDuration} min</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Production Rate</p>
                <p className="text-xl font-bold text-purple-600">
                  {calculateProductionRate().toFixed(2)} L/min
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Milk Temperature</p>
                <p className="text-lg font-semibold text-gray-900">
                  {session.milkTemperature}°C
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Milk Quality Grade</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${getQualityColor(session.milkQuality)}`}>
                  Grade {session.milkQuality}
                </span>
              </div>
            </div>
          </div>

          {/* Milk Quality Analysis */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Beaker className="mr-2" />
              Milk Quality Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Somatic Cell Count</p>
                <p className="text-lg font-semibold text-gray-900">
                  {session.somaticCellCount.toLocaleString()} cells/mL
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Fat Content</p>
                <p className="text-lg font-semibold text-gray-900">{session.fatContent}%</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Protein Content</p>
                <p className="text-lg font-semibold text-gray-900">{session.proteinContent}%</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Lactose Content</p>
                <p className="text-lg font-semibold text-gray-900">{session.lactoseContent}%</p>
              </div>
            </div>
            
            <div className="mt-4 bg-white p-3 rounded-md">
              <p className="text-sm font-medium text-gray-600">Total Solids</p>
              <p className="text-lg font-bold text-blue-600">{session.totalSolids}%</p>
            </div>
          </div>

          {/* Personnel and Equipment */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="mr-2" />
              Personnel & Equipment
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Technician</p>
                <p className="text-lg font-semibold text-gray-900">{session.technician}</p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Equipment Used</p>
                <p className="text-lg font-semibold text-gray-900">
                  {session.equipmentUsed || 'Not specified'}
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {session.notes && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Info className="mr-2" />
                Notes
              </h3>
              <div className="bg-white p-3 rounded-md">
                <p className="text-gray-900 whitespace-pre-wrap">{session.notes}</p>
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
                  {new Date(session.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-sm text-gray-900">
                  {new Date(session.updatedAt).toLocaleString()}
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
              Are you sure you want to delete this milking session? This action cannot be undone.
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
                Delete Session
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MilkingDetailModal; 