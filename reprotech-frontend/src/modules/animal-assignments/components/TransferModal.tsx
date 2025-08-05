import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Truck,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Users,
  FileText,
  Move,
  Tag,
  Package,
  UserCheck,
  Shield,
  Navigation,
  ArrowRight,
  ArrowLeftRight,
  Car,
  Plane,
  Ship
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { 
  AnimalAssignment,
  Farm,
  Facility
} from '@/shared/types/farmOperations';

interface TransferData {
  fromFarmId: string;
  fromFacilityId: string;
  toFarmId: string;
  toFacilityId: string;
  transferDate: string;
  expectedArrivalDate: string;
  transferMethod: 'TRUCK' | 'PLANE' | 'SHIP' | 'WALKING' | 'OTHER';
  transporter: string;
  transporterContact: string;
  notes: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  healthCheckRequired: boolean;
  quarantineRequired: boolean;
  quarantineDuration?: number;
}

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TransferData) => void;
  assignment: AnimalAssignment | null;
  farms: Farm[];
  facilities: Facility[];
  staff: Array<{
    id: string;
    name: string;
    role: string;
  }>;
}

const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  assignment,
  farms,
  facilities,
  staff
}) => {
  const [formData, setFormData] = useState<TransferData>({
    fromFarmId: '',
    fromFacilityId: '',
    toFarmId: '',
    toFacilityId: '',
    transferDate: new Date().toISOString().split('T')[0],
    expectedArrivalDate: '',
    transferMethod: 'TRUCK',
    transporter: '',
    transporterContact: '',
    notes: '',
    priority: 'MEDIUM',
    healthCheckRequired: true,
    quarantineRequired: false,
    quarantineDuration: 14
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedToFarm, setSelectedToFarm] = useState<Farm | null>(null);

  useEffect(() => {
    if (assignment) {
      setFormData(prev => ({
        ...prev,
        fromFarmId: assignment.farmId,
        fromFacilityId: assignment.facilityId
      }));
    }
  }, [assignment]);

  useEffect(() => {
    if (formData.toFarmId) {
      const farm = farms.find(f => f.id === formData.toFarmId);
      setSelectedToFarm(farm || null);
    } else {
      setSelectedToFarm(null);
    }
  }, [formData.toFarmId, farms]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.toFarmId) newErrors.toFarmId = 'Destination farm is required';
    if (!formData.toFacilityId) newErrors.toFacilityId = 'Destination facility is required';
    if (!formData.transferDate) newErrors.transferDate = 'Transfer date is required';
    if (!formData.expectedArrivalDate) newErrors.expectedArrivalDate = 'Expected arrival date is required';
    if (!formData.transporter) newErrors.transporter = 'Transporter is required';
    if (!formData.transporterContact) newErrors.transporterContact = 'Transporter contact is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const getTransferMethodIcon = (method: string) => {
    const icons = {
      TRUCK: <Truck className="w-4 h-4" />,
      PLANE: <Plane className="w-4 h-4" />,
      SHIP: <Ship className="w-4 h-4" />,
      WALKING: <Navigation className="w-4 h-4" />,
      OTHER: <Car className="w-4 h-4" />
    };
    return icons[method as keyof typeof icons] || <Car className="w-4 h-4" />;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      LOW: 'text-green-600 bg-green-100',
      MEDIUM: 'text-yellow-600 bg-yellow-100',
      HIGH: 'text-orange-600 bg-orange-100',
      URGENT: 'text-red-600 bg-red-100'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  };

  if (!isOpen || !assignment) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Truck className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Transfer Animal</h2>
              <p className="text-sm text-gray-600">
                {assignment.animalName} • {assignment.animalInternalNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Current Location */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <MapPin className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">Current Location</h3>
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
            </div>
          </div>

          {/* Transfer Route */}
          <div className="flex items-center justify-center py-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="p-3 bg-blue-100 rounded-full">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-sm text-gray-600 mt-2">From</p>
                <p className="font-medium text-gray-900">{assignment.farmName}</p>
              </div>
              <ArrowRight className="w-8 h-8 text-gray-400" />
              <div className="text-center">
                <div className="p-3 bg-green-100 rounded-full">
                  <MapPin className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm text-gray-600 mt-2">To</p>
                <p className="font-medium text-gray-900">
                  {selectedToFarm ? selectedToFarm.name : 'Select Destination'}
                </p>
              </div>
            </div>
          </div>

          {/* Destination Selection */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination Farm
              </label>
              <select
                value={formData.toFarmId}
                onChange={(e) => setFormData({ ...formData, toFarmId: e.target.value, toFacilityId: '' })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Destination Farm</option>
                {farms
                  .filter(farm => farm.id !== assignment.farmId)
                  .map(farm => (
                    <option key={farm.id} value={farm.id}>{farm.name}</option>
                  ))}
              </select>
              {errors.toFarmId && (
                <p className="mt-1 text-sm text-red-600">{errors.toFarmId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination Facility
              </label>
              <select
                value={formData.toFacilityId}
                onChange={(e) => setFormData({ ...formData, toFacilityId: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!formData.toFarmId}
              >
                <option value="">Select Destination Facility</option>
                {facilities
                  .filter(facility => facility.farmId === formData.toFarmId)
                  .map(facility => (
                    <option key={facility.id} value={facility.id}>{facility.name}</option>
                  ))}
              </select>
              {errors.toFacilityId && (
                <p className="mt-1 text-sm text-red-600">{errors.toFacilityId}</p>
              )}
            </div>
          </div>

          {/* Transfer Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Method
              </label>
              <select
                value={formData.transferMethod}
                onChange={(e) => setFormData({ ...formData, transferMethod: e.target.value as any })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="TRUCK">🚛 Truck</option>
                <option value="PLANE">✈️ Plane</option>
                <option value="SHIP">🚢 Ship</option>
                <option value="WALKING">🚶 Walking</option>
                <option value="OTHER">🚗 Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Date
              </label>
              <input
                type="date"
                value={formData.transferDate}
                onChange={(e) => setFormData({ ...formData, transferDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.transferDate && (
                <p className="mt-1 text-sm text-red-600">{errors.transferDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Arrival Date
              </label>
              <input
                type="date"
                value={formData.expectedArrivalDate}
                onChange={(e) => setFormData({ ...formData, expectedArrivalDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.expectedArrivalDate && (
                <p className="mt-1 text-sm text-red-600">{errors.expectedArrivalDate}</p>
              )}
            </div>
          </div>

          {/* Transporter Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transporter
              </label>
              <input
                type="text"
                value={formData.transporter}
                onChange={(e) => setFormData({ ...formData, transporter: e.target.value })}
                placeholder="Transporter name or company"
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.transporter && (
                <p className="mt-1 text-sm text-red-600">{errors.transporter}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transporter Contact
              </label>
              <input
                type="text"
                value={formData.transporterContact}
                onChange={(e) => setFormData({ ...formData, transporterContact: e.target.value })}
                placeholder="Phone or email"
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.transporterContact && (
                <p className="mt-1 text-sm text-red-600">{errors.transporterContact}</p>
              )}
            </div>
          </div>

          {/* Health and Quarantine Requirements */}
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-yellow-600" />
              <h3 className="text-lg font-semibold text-gray-900">Health & Safety Requirements</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="healthCheck"
                  checked={formData.healthCheckRequired}
                  onChange={(e) => setFormData({ ...formData, healthCheckRequired: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <label htmlFor="healthCheck" className="text-sm font-medium text-gray-700">
                  Health Check Required
                </label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="quarantine"
                  checked={formData.quarantineRequired}
                  onChange={(e) => setFormData({ ...formData, quarantineRequired: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <label htmlFor="quarantine" className="text-sm font-medium text-gray-700">
                  Quarantine Required
                </label>
              </div>
            </div>
            {formData.quarantineRequired && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quarantine Duration (days)
                </label>
                <input
                  type="number"
                  value={formData.quarantineDuration}
                  onChange={(e) => setFormData({ ...formData, quarantineDuration: parseInt(e.target.value) || 14 })}
                  min="1"
                  max="90"
                  className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transfer Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="Additional notes about the transfer..."
              className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Summary */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <Navigation className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Transfer Summary</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Method</p>
                <div className="flex items-center gap-2">
                  {getTransferMethodIcon(formData.transferMethod)}
                  <p className="font-medium text-gray-900">{formData.transferMethod}</p>
                </div>
              </div>
              <div>
                <p className="text-gray-600">Priority</p>
                <span className={`px-2 py-1 text-xs font-medium rounded-md ${getPriorityColor(formData.priority)}`}>
                  {formData.priority}
                </span>
              </div>
              <div>
                <p className="text-gray-600">Requirements</p>
                <div className="flex gap-2">
                  {formData.healthCheckRequired && (
                    <span className="px-2 py-1 text-xs font-medium rounded-md bg-green-100 text-green-600">
                      Health Check
                    </span>
                  )}
                  {formData.quarantineRequired && (
                    <span className="px-2 py-1 text-xs font-medium rounded-md bg-yellow-100 text-yellow-600">
                      Quarantine
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex items-center gap-2"
            >
              <Truck className="w-4 h-4" />
              Schedule Transfer
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferModal; 