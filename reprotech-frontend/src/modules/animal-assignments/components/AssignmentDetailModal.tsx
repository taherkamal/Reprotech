import React from 'react';
import {
  X,
  Edit,
  Trash2,
  MapPin,
  Users,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Home,
  Heart,
  FileText,
  Target,
  Move,
  Tag,
  Package,
  Truck,
  UserCheck,
  Shield,
  Activity,
  BarChart3,
  History,
  Download,
  Copy,
  ExternalLink,
  Phone,
  Mail,
  Map,
  Navigation
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { 
  AnimalAssignment,
  AssignmentType,
  AssignmentPurpose,
  AssignmentStatus
} from '@/shared/types/farmOperations';

interface AssignmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: AnimalAssignment | null;
  onEdit: (assignment: AnimalAssignment) => void;
  onDelete: (assignmentId: string) => void;
  onTransfer: (assignment: AnimalAssignment) => void;
}

const AssignmentDetailModal: React.FC<AssignmentDetailModalProps> = ({
  isOpen,
  onClose,
  assignment,
  onEdit,
  onDelete,
  onTransfer
}) => {
  if (!isOpen || !assignment) return null;

  const getStatusColor = (status: AssignmentStatus) => {
    const colors = {
      ACTIVE: 'text-green-600 bg-green-100 border-green-200',
      PENDING: 'text-yellow-600 bg-yellow-100 border-yellow-200',
      COMPLETED: 'text-blue-600 bg-blue-100 border-blue-200',
      CANCELLED: 'text-gray-600 bg-gray-100 border-gray-200',
      TRANSFERRED: 'text-purple-600 bg-purple-100 border-purple-200'
    };
    return colors[status] || 'text-gray-600 bg-gray-100 border-gray-200';
  };

  const getPurposeIcon = (purpose: AssignmentPurpose) => {
    const icons = {
      PRODUCTION: '🥛',
      BREEDING: '🐄',
      FATTENING: '🥩',
      QUARANTINE: '🏥',
      MEDICAL_CARE: '💊',
      RESEARCH: '🔬',
      SHOW: '🏆',
      TRAINING: '📚'
    };
    return icons[purpose] || '📍';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      LOW: 'text-green-600 bg-green-100',
      MEDIUM: 'text-yellow-600 bg-yellow-100',
      HIGH: 'text-red-600 bg-red-100'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  };

  const getHealthStatusColor = (status: string) => {
    const colors = {
      HEALTHY: 'text-green-600 bg-green-100',
      UNDER_OBSERVATION: 'text-yellow-600 bg-yellow-100',
      TREATMENT: 'text-orange-600 bg-orange-100',
      QUARANTINE: 'text-red-600 bg-red-100'
    };
    return colors[status as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateDuration = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Assignment Details</h2>
              <p className="text-sm text-gray-600">
                {assignment.animalName} • {assignment.animalInternalNumber}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(assignment)}
              className="flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onTransfer(assignment)}
              className="flex items-center gap-2"
            >
              <Move className="w-4 h-4" />
              Transfer
            </Button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status and Priority */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(assignment.status)}`}>
                {assignment.status}
              </span>
              <span className={`px-3 py-1 text-sm font-medium rounded-md ${getPriorityColor(assignment.priority || 'MEDIUM')}`}>
                {assignment.priority || 'MEDIUM'} Priority
              </span>
              <span className={`px-3 py-1 text-sm font-medium rounded-md ${getHealthStatusColor(assignment.healthStatus || 'HEALTHY')}`}>
                {assignment.healthStatus?.replace('_', ' ') || 'HEALTHY'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>
                {calculateDuration(assignment.assignedDate, assignment.expectedEndDate)} days
                {assignment.expectedEndDate && ' remaining'}
              </span>
            </div>
          </div>

          {/* Animal Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <Tag className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Animal Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium text-gray-900">{assignment.animalName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Internal Number</p>
                <p className="font-medium text-gray-900">{assignment.animalInternalNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Species</p>
                <p className="font-medium text-gray-900">{assignment.species}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Breed</p>
                <p className="font-medium text-gray-900">{assignment.breed}</p>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <MapPin className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Location Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Farm</p>
                <p className="font-medium text-gray-900">{assignment.farmName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Facility</p>
                <p className="font-medium text-gray-900">{assignment.facilityName}</p>
              </div>
              {assignment.pen && (
                <div>
                  <p className="text-sm text-gray-600">Pen</p>
                  <p className="font-medium text-gray-900">{assignment.pen}</p>
                </div>
              )}
              {assignment.position && (
                <div>
                  <p className="text-sm text-gray-600">Position</p>
                  <p className="font-medium text-gray-900">{assignment.position}</p>
                </div>
              )}
            </div>
          </div>

          {/* Assignment Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <Target className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Assignment Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Purpose</p>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getPurposeIcon(assignment.purpose)}</span>
                  <p className="font-medium text-gray-900">{assignment.purpose}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Type</p>
                <p className="font-medium text-gray-900">{assignment.type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Assigned Date</p>
                <p className="font-medium text-gray-900">{formatDate(assignment.assignedDate)}</p>
              </div>
              {assignment.expectedEndDate && (
                <div>
                  <p className="text-sm text-gray-600">Expected End Date</p>
                  <p className="font-medium text-gray-900">{formatDate(assignment.expectedEndDate)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Staff Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <Users className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-900">Staff Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Primary Caretaker</p>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-green-600" />
                  <p className="font-medium text-gray-900">{assignment.primaryCaretaker}</p>
                </div>
              </div>
              {assignment.veterinarian && (
                <div>
                  <p className="text-sm text-gray-600">Veterinarian</p>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <p className="font-medium text-gray-900">{assignment.veterinarian}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          {assignment.notes && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-orange-600" />
                <h3 className="text-lg font-semibold text-gray-900">Notes</h3>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap">{assignment.notes}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(assignment, null, 2));
                }}
                className="flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy Details
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(assignment.id)}
                className="flex items-center gap-2 text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={onClose}
                className="flex items-center gap-2"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentDetailModal; 