import React, { useState, useEffect } from 'react';
import { 
  Save, 
  X, 
  Calendar, 
  Droplets, 
  Thermometer, 
  Beaker,
  AlertCircle,
  CheckCircle,
  Clock,
  Activity,
  Target
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface MilkingFormData {
  id?: string;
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
}

interface MilkingFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MilkingFormData) => void;
  initialData?: MilkingFormData;
  mode: 'create' | 'edit';
}

const MilkingForm: React.FC<MilkingFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  mode
}) => {
  const [formData, setFormData] = useState<MilkingFormData>({
    animalId: '',
    animalName: '',
    internalNumber: '',
    species: '',
    breed: '',
    sessionDate: '',
    sessionTime: '',
    milkVolume: 0,
    milkingDuration: 0,
    milkTemperature: 0,
    somaticCellCount: 0,
    fatContent: 0,
    proteinContent: 0,
    lactoseContent: 0,
    totalSolids: 0,
    milkQuality: 'A',
    technician: '',
    equipmentUsed: '',
    notes: '',
    healthStatus: 'HEALTHY',
    lactationNumber: 1,
    daysInLactation: 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      // Set default date and time for new records
      const now = new Date();
      setFormData(prev => ({
        ...prev,
        sessionDate: now.toISOString().split('T')[0],
        sessionTime: now.toTimeString().split(' ')[0].substring(0, 5)
      }));
    }
  }, [initialData]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.animalId.trim()) {
      newErrors.animalId = 'Animal ID is required';
    }
    if (!formData.animalName.trim()) {
      newErrors.animalName = 'Animal name is required';
    }
    if (!formData.sessionDate) {
      newErrors.sessionDate = 'Session date is required';
    }
    if (!formData.sessionTime) {
      newErrors.sessionTime = 'Session time is required';
    }
    if (formData.milkVolume <= 0) {
      newErrors.milkVolume = 'Milk volume must be greater than 0';
    }
    if (formData.milkingDuration <= 0) {
      newErrors.milkingDuration = 'Milking duration must be greater than 0';
    }
    if (formData.milkTemperature < 0 || formData.milkTemperature > 50) {
      newErrors.milkTemperature = 'Milk temperature must be between 0-50°C';
    }
    if (formData.somaticCellCount < 0) {
      newErrors.somaticCellCount = 'Somatic cell count cannot be negative';
    }
    if (formData.fatContent < 0 || formData.fatContent > 100) {
      newErrors.fatContent = 'Fat content must be between 0-100%';
    }
    if (formData.proteinContent < 0 || formData.proteinContent > 100) {
      newErrors.proteinContent = 'Protein content must be between 0-100%';
    }
    if (formData.lactoseContent < 0 || formData.lactoseContent > 100) {
      newErrors.lactoseContent = 'Lactose content must be between 0-100%';
    }
    if (!formData.technician.trim()) {
      newErrors.technician = 'Technician is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Error submitting milking form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof MilkingFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const calculateTotalSolids = () => {
    const total = formData.fatContent + formData.proteinContent + formData.lactoseContent;
    return Math.min(100, total);
  };

  const determineMilkQuality = () => {
    if (formData.somaticCellCount < 200000 && formData.fatContent >= 3.5) {
      return 'A';
    } else if (formData.somaticCellCount < 400000 && formData.fatContent >= 3.0) {
      return 'B';
    } else if (formData.somaticCellCount < 600000 && formData.fatContent >= 2.5) {
      return 'C';
    } else {
      return 'D';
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {mode === 'create' ? 'Add New Milking Session' : 'Edit Milking Session'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Animal Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Activity className="mr-2" />
              Animal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Animal ID *
                </label>
                <input
                  type="text"
                  value={formData.animalId}
                  onChange={(e) => handleInputChange('animalId', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.animalId ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter animal ID"
                />
                {errors.animalId && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.animalId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Animal Name *
                </label>
                <input
                  type="text"
                  value={formData.animalName}
                  onChange={(e) => handleInputChange('animalName', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.animalName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter animal name"
                />
                {errors.animalName && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.animalName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Internal Number
                </label>
                <input
                  type="text"
                  value={formData.internalNumber}
                  onChange={(e) => handleInputChange('internalNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Auto-generated"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Species
                </label>
                <select
                  value={formData.species}
                  onChange={(e) => handleInputChange('species', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select species</option>
                  <option value="BOVINE">Bovine</option>
                  <option value="CAPRINE">Caprine</option>
                  <option value="OVINE">Ovine</option>
                  <option value="CAMEL">Camel</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Breed
                </label>
                <input
                  type="text"
                  value={formData.breed}
                  onChange={(e) => handleInputChange('breed', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter breed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Health Status
                </label>
                <select
                  value={formData.healthStatus}
                  onChange={(e) => handleInputChange('healthStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="HEALTHY">Healthy</option>
                  <option value="SICK">Sick</option>
                  <option value="RECOVERING">Recovering</option>
                  <option value="QUARANTINE">Quarantine</option>
                </select>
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Date *
                </label>
                <input
                  type="date"
                  value={formData.sessionDate}
                  onChange={(e) => handleInputChange('sessionDate', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.sessionDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.sessionDate && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.sessionDate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Time *
                </label>
                <input
                  type="time"
                  value={formData.sessionTime}
                  onChange={(e) => handleInputChange('sessionTime', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.sessionTime ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.sessionTime && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.sessionTime}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lactation Number
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.lactationNumber}
                  onChange={(e) => handleInputChange('lactationNumber', parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Days in Lactation
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.daysInLactation}
                  onChange={(e) => handleInputChange('daysInLactation', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Milk Production */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Droplets className="mr-2" />
              Milk Production
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Milk Volume (L) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.milkVolume}
                  onChange={(e) => handleInputChange('milkVolume', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.milkVolume ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.milkVolume && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.milkVolume}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Milking Duration (min) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.milkingDuration}
                  onChange={(e) => handleInputChange('milkingDuration', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.milkingDuration ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.milkingDuration && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.milkingDuration}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Milk Temperature (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.milkTemperature}
                  onChange={(e) => handleInputChange('milkTemperature', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.milkTemperature ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.milkTemperature && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.milkTemperature}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 bg-white p-3 rounded-md">
              <p className="text-sm font-medium text-gray-600">Production Rate</p>
              <p className="text-lg font-bold text-green-600">
                {formData.milkingDuration > 0 ? (formData.milkVolume / formData.milkingDuration).toFixed(2) : 0} L/min
              </p>
            </div>
          </div>

          {/* Milk Quality Analysis */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Beaker className="mr-2" />
              Milk Quality Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Somatic Cell Count (cells/mL)
                </label>
                <input
                  type="number"
                  step="1000"
                  value={formData.somaticCellCount}
                  onChange={(e) => handleInputChange('somaticCellCount', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.somaticCellCount ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {errors.somaticCellCount && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.somaticCellCount}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fat Content (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.fatContent}
                  onChange={(e) => handleInputChange('fatContent', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.fatContent ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.fatContent && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.fatContent}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Protein Content (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.proteinContent}
                  onChange={(e) => handleInputChange('proteinContent', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.proteinContent ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.proteinContent && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.proteinContent}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lactose Content (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.lactoseContent}
                  onChange={(e) => handleInputChange('lactoseContent', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.lactoseContent ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.lactoseContent && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.lactoseContent}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Total Solids</p>
                <p className="text-lg font-bold text-blue-600">
                  {calculateTotalSolids().toFixed(1)}%
                </p>
              </div>
              <div className="bg-white p-3 rounded-md">
                <p className="text-sm font-medium text-gray-600">Milk Quality Grade</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${getQualityColor(determineMilkQuality())}`}>
                  Grade {determineMilkQuality()}
                </span>
              </div>
            </div>
          </div>

          {/* Personnel and Equipment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technician *
              </label>
              <input
                type="text"
                value={formData.technician}
                onChange={(e) => handleInputChange('technician', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.technician ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter technician name"
              />
              {errors.technician && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" />
                  {errors.technician}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Equipment Used
              </label>
              <select
                value={formData.equipmentUsed}
                onChange={(e) => handleInputChange('equipmentUsed', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select equipment</option>
                <option value="AUTOMATIC_MILKER">Automatic Milker</option>
                <option value="MANUAL_MILKING">Manual Milking</option>
                <option value="ROBOTIC_MILKER">Robotic Milker</option>
                <option value="PORTABLE_MILKER">Portable Milker</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter any additional notes about the milking session..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} className="mr-2" />
                  {mode === 'create' ? 'Create Session' : 'Update Session'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MilkingForm; 