import React, { useState, useEffect } from 'react';
import { 
  Save, 
  X, 
  Calendar, 
  Scale, 
  TrendingUp, 
  DollarSign,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface FatteningFormData {
  id?: string;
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
}

interface FatteningFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: FatteningFormData) => void;
  initialData?: FatteningFormData;
  mode: 'create' | 'edit';
}

const FatteningForm: React.FC<FatteningFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  mode
}) => {
  const [formData, setFormData] = useState<FatteningFormData>({
    animalId: '',
    animalName: '',
    internalNumber: '',
    species: '',
    breed: '',
    startDate: '',
    startWeight: 0,
    targetWeight: 0,
    currentWeight: 0,
    feedType: '',
    feedCost: 0,
    dailyFeedIntake: 0,
    growthRate: 0,
    healthStatus: 'HEALTHY',
    location: '',
    penNumber: '',
    expectedCompletionDate: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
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
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }
    if (formData.startWeight <= 0) {
      newErrors.startWeight = 'Start weight must be greater than 0';
    }
    if (formData.targetWeight <= formData.startWeight) {
      newErrors.targetWeight = 'Target weight must be greater than start weight';
    }
    if (formData.currentWeight < formData.startWeight) {
      newErrors.currentWeight = 'Current weight cannot be less than start weight';
    }
    if (!formData.feedType.trim()) {
      newErrors.feedType = 'Feed type is required';
    }
    if (formData.feedCost < 0) {
      newErrors.feedCost = 'Feed cost cannot be negative';
    }
    if (formData.dailyFeedIntake <= 0) {
      newErrors.dailyFeedIntake = 'Daily feed intake must be greater than 0';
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
      console.error('Error submitting fattening form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof FatteningFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const calculateGrowthRate = () => {
    if (formData.startWeight > 0 && formData.currentWeight > 0) {
      const daysElapsed = Math.max(1, Math.floor((Date.now() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24)));
      return ((formData.currentWeight - formData.startWeight) / daysElapsed).toFixed(2);
    }
    return 0;
  };

  const calculateExpectedCompletion = () => {
    if (formData.growthRate > 0 && formData.targetWeight > formData.currentWeight) {
      const daysRemaining = Math.ceil((formData.targetWeight - formData.currentWeight) / formData.growthRate);
      const completionDate = new Date();
      completionDate.setDate(completionDate.getDate() + daysRemaining);
      return completionDate.toISOString().split('T')[0];
    }
    return '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {mode === 'create' ? 'Add New Fattening Record' : 'Edit Fattening Record'}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <option value="OVINE">Ovine</option>
                <option value="CAPRINE">Caprine</option>
                <option value="EQUINE">Equine</option>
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

          {/* Weight Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Scale className="mr-2" />
              Weight Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.startWeight}
                  onChange={(e) => handleInputChange('startWeight', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.startWeight ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.startWeight && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.startWeight}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.currentWeight}
                  onChange={(e) => handleInputChange('currentWeight', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.currentWeight ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.currentWeight && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.currentWeight}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.targetWeight}
                  onChange={(e) => handleInputChange('targetWeight', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.targetWeight ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.targetWeight && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.targetWeight}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-3 rounded-md">
                <p className="text-sm font-medium text-blue-900">Growth Rate</p>
                <p className="text-lg font-bold text-blue-700">
                  {calculateGrowthRate()} kg/day
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-md">
                <p className="text-sm font-medium text-green-900">Weight Gain</p>
                <p className="text-lg font-bold text-green-700">
                  {formData.currentWeight - formData.startWeight} kg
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feed Type *
                </label>
                <select
                  value={formData.feedType}
                  onChange={(e) => handleInputChange('feedType', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.feedType ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select feed type</option>
                  <option value="CONCENTRATE">Concentrate</option>
                  <option value="FORAGE">Forage</option>
                  <option value="MIXED">Mixed</option>
                  <option value="CUSTOM">Custom</option>
                </select>
                {errors.feedType && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.feedType}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Feed Intake (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.dailyFeedIntake}
                  onChange={(e) => handleInputChange('dailyFeedIntake', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.dailyFeedIntake ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                />
                {errors.dailyFeedIntake && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.dailyFeedIntake}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feed Cost per Day (SAR) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.feedCost}
                  onChange={(e) => handleInputChange('feedCost', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.feedCost ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.feedCost && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.feedCost}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Location and Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter location"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pen Number
              </label>
              <input
                type="text"
                value={formData.penNumber}
                onChange={(e) => handleInputChange('penNumber', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter pen number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.startDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle size={14} className="mr-1" />
                  {errors.startDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Completion Date
              </label>
              <input
                type="date"
                value={formData.expectedCompletionDate}
                onChange={(e) => handleInputChange('expectedCompletionDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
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
              placeholder="Enter any additional notes..."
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
                  {mode === 'create' ? 'Create Record' : 'Update Record'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FatteningForm; 