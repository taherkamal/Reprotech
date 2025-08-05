import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Plus,
  Search,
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
  Shield
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { 
  AnimalAssignment,
  AssignmentType,
  AssignmentPurpose,
  AssignmentStatus,
  Farm,
  Facility
} from '@/shared/types/farmOperations';

interface AssignmentFormData {
  animalId: string;
  animalName: string;
  animalInternalNumber: string;
  species: string;
  breed: string;
  farmId: string;
  facilityId: string;
  pen?: string;
  position?: string;
  purpose: AssignmentPurpose;
  type: AssignmentType;
  primaryCaretaker: string;
  veterinarian?: string;
  assignedDate: string;
  expectedEndDate?: string;
  notes?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  healthStatus: 'HEALTHY' | 'UNDER_OBSERVATION' | 'TREATMENT' | 'QUARANTINE';
}

interface AssignmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AssignmentFormData) => void;
  editingAssignment?: AnimalAssignment | null;
  farms: Farm[];
  facilities: Facility[];
  animals: Array<{
    id: string;
    name: string;
    internalNumber: string;
    species: string;
    breed: string;
  }>;
  staff: Array<{
    id: string;
    name: string;
    role: string;
  }>;
}

const AssignmentForm: React.FC<AssignmentFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingAssignment,
  farms,
  facilities,
  animals,
  staff
}) => {
  const [formData, setFormData] = useState<AssignmentFormData>({
    animalId: '',
    animalName: '',
    animalInternalNumber: '',
    species: '',
    breed: '',
    farmId: '',
    facilityId: '',
    pen: '',
    position: '',
    purpose: 'PRODUCTION',
    type: 'PERMANENT',
    primaryCaretaker: '',
    veterinarian: '',
    assignedDate: new Date().toISOString().split('T')[0],
    expectedEndDate: '',
    notes: '',
    priority: 'MEDIUM',
    healthStatus: 'HEALTHY'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedAnimal, setSelectedAnimal] = useState<any>(null);
  const [filteredAnimals, setFilteredAnimals] = useState(animals);
  const [animalSearch, setAnimalSearch] = useState('');

  useEffect(() => {
    if (editingAssignment) {
      setFormData({
        animalId: editingAssignment.animalId,
        animalName: editingAssignment.animalName,
        animalInternalNumber: editingAssignment.animalInternalNumber,
        species: editingAssignment.species,
        breed: editingAssignment.breed,
        farmId: editingAssignment.farmId,
        facilityId: editingAssignment.facilityId,
        pen: editingAssignment.pen || '',
        position: editingAssignment.position || '',
        purpose: editingAssignment.purpose,
        type: editingAssignment.type,
        primaryCaretaker: editingAssignment.primaryCaretaker,
        veterinarian: editingAssignment.veterinarian || '',
        assignedDate: editingAssignment.assignedDate,
        expectedEndDate: editingAssignment.expectedEndDate || '',
        notes: editingAssignment.notes || '',
        priority: editingAssignment.priority || 'MEDIUM',
        healthStatus: editingAssignment.healthStatus || 'HEALTHY'
      });
    } else {
      setFormData({
        animalId: '',
        animalName: '',
        animalInternalNumber: '',
        species: '',
        breed: '',
        farmId: '',
        facilityId: '',
        pen: '',
        position: '',
        purpose: 'PRODUCTION',
        type: 'PERMANENT',
        primaryCaretaker: '',
        veterinarian: '',
        assignedDate: new Date().toISOString().split('T')[0],
        expectedEndDate: '',
        notes: '',
        priority: 'MEDIUM',
        healthStatus: 'HEALTHY'
      });
    }
  }, [editingAssignment]);

  useEffect(() => {
    const filtered = animals.filter(animal =>
      animal.name.toLowerCase().includes(animalSearch.toLowerCase()) ||
      animal.internalNumber.toLowerCase().includes(animalSearch.toLowerCase())
    );
    setFilteredAnimals(filtered);
  }, [animalSearch, animals]);

  const handleAnimalSelect = (animal: any) => {
    setSelectedAnimal(animal);
    setFormData(prev => ({
      ...prev,
      animalId: animal.id,
      animalName: animal.name,
      animalInternalNumber: animal.internalNumber,
      species: animal.species,
      breed: animal.breed
    }));
    setAnimalSearch('');
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.animalId) newErrors.animalId = 'Animal is required';
    if (!formData.farmId) newErrors.farmId = 'Farm is required';
    if (!formData.facilityId) newErrors.facilityId = 'Facility is required';
    if (!formData.primaryCaretaker) newErrors.primaryCaretaker = 'Primary caretaker is required';
    if (!formData.assignedDate) newErrors.assignedDate = 'Assigned date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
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

  if (!isOpen) return null;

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
              <h2 className="text-xl font-semibold text-gray-900">
                {editingAssignment ? 'Edit Assignment' : 'New Animal Assignment'}
              </h2>
              <p className="text-sm text-gray-600">
                {editingAssignment ? 'Update animal assignment details' : 'Assign animal to farm and facility'}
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
          {/* Animal Selection */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Animal
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={animalSearch}
                  onChange={(e) => setAnimalSearch(e.target.value)}
                  placeholder="Search by name or ID..."
                  className="pl-10 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              {animalSearch && filteredAnimals.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {filteredAnimals.map((animal) => (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => handleAnimalSelect(animal)}
                      className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3"
                    >
                      <Tag className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{animal.name}</p>
                        <p className="text-sm text-gray-500">{animal.internalNumber} • {animal.species}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              {errors.animalId && (
                <p className="mt-1 text-sm text-red-600">{errors.animalId}</p>
              )}
            </div>

            {/* Selected Animal Info */}
            {selectedAnimal && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <Tag className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-gray-900">{selectedAnimal.name}</p>
                    <p className="text-sm text-gray-600">
                      {selectedAnimal.internalNumber} • {selectedAnimal.species} • {selectedAnimal.breed}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Location Assignment */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Farm
              </label>
              <select
                value={formData.farmId}
                onChange={(e) => setFormData({ ...formData, farmId: e.target.value, facilityId: '' })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Farm</option>
                {farms.map(farm => (
                  <option key={farm.id} value={farm.id}>{farm.name}</option>
                ))}
              </select>
              {errors.farmId && (
                <p className="mt-1 text-sm text-red-600">{errors.farmId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facility
              </label>
              <select
                value={formData.facilityId}
                onChange={(e) => setFormData({ ...formData, facilityId: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!formData.farmId}
              >
                <option value="">Select Facility</option>
                {facilities
                  .filter(facility => !formData.farmId || facility.farmId === formData.farmId)
                  .map(facility => (
                    <option key={facility.id} value={facility.id}>{facility.name}</option>
                  ))}
              </select>
              {errors.facilityId && (
                <p className="mt-1 text-sm text-red-600">{errors.facilityId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pen/Position
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={formData.pen}
                  onChange={(e) => setFormData({ ...formData, pen: e.target.value })}
                  placeholder="Pen"
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="Position"
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Assignment Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purpose
              </label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value as AssignmentPurpose })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PRODUCTION">🥛 Production</option>
                <option value="BREEDING">🐄 Breeding</option>
                <option value="FATTENING">🥩 Fattening</option>
                <option value="QUARANTINE">🏥 Quarantine</option>
                <option value="MEDICAL_CARE">💊 Medical Care</option>
                <option value="RESEARCH">🔬 Research</option>
                <option value="SHOW">🏆 Show</option>
                <option value="TRAINING">📚 Training</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignment Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as AssignmentType })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PERMANENT">Permanent</option>
                <option value="TEMPORARY">Temporary</option>
                <option value="QUARANTINE">Quarantine</option>
                <option value="MEDICAL">Medical</option>
                <option value="BREEDING">Breeding</option>
                <option value="RESEARCH">Research</option>
              </select>
            </div>
          </div>

          {/* Staff Assignment */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Caretaker
              </label>
              <select
                value={formData.primaryCaretaker}
                onChange={(e) => setFormData({ ...formData, primaryCaretaker: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Caretaker</option>
                {staff
                  .filter(s => s.role === 'CARETAKER' || s.role === 'FARM_WORKER')
                  .map(s => (
                    <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                  ))}
              </select>
              {errors.primaryCaretaker && (
                <p className="mt-1 text-sm text-red-600">{errors.primaryCaretaker}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Veterinarian (Optional)
              </label>
              <select
                value={formData.veterinarian}
                onChange={(e) => setFormData({ ...formData, veterinarian: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Veterinarian</option>
                {staff
                  .filter(s => s.role === 'VETERINARIAN')
                  .map(s => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned Date
              </label>
              <input
                type="date"
                value={formData.assignedDate}
                onChange={(e) => setFormData({ ...formData, assignedDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.assignedDate && (
                <p className="mt-1 text-sm text-red-600">{errors.assignedDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected End Date (Optional)
              </label>
              <input
                type="date"
                value={formData.expectedEndDate}
                onChange={(e) => setFormData({ ...formData, expectedEndDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Status and Priority */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Health Status
              </label>
              <select
                value={formData.healthStatus}
                onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value as any })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="HEALTHY">Healthy</option>
                <option value="UNDER_OBSERVATION">Under Observation</option>
                <option value="TREATMENT">Under Treatment</option>
                <option value="QUARANTINE">Quarantine</option>
              </select>
            </div>

            <div className="flex items-end">
              <div className="flex gap-2">
                <span className={`px-3 py-2 text-sm font-medium rounded-md ${getPriorityColor(formData.priority)}`}>
                  {formData.priority} Priority
                </span>
                <span className={`px-3 py-2 text-sm font-medium rounded-md ${getHealthStatusColor(formData.healthStatus)}`}>
                  {formData.healthStatus.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="Additional notes about this assignment..."
              className="px-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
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
              <Save className="w-4 h-4" />
              {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignmentForm; 