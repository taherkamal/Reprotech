import React, { useState } from 'react';
import { Plane, MapPin, DollarSign, Calendar, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { 
  RequestFormData, 
  PRIORITY_LEVELS 
} from '../types/requestTypes';

interface TravelRequestFormProps {
  onSubmit: (data: RequestFormData) => void;
  onCancel: () => void;
  employeeId: string;
  initialData?: Partial<RequestFormData>;
}

const TravelRequestForm: React.FC<TravelRequestFormProps> = ({
  onSubmit,
  onCancel,
  employeeId,
  initialData
}) => {
  const [formData, setFormData] = useState<RequestFormData>({
    type: 'Travel',
    subject: '',
    description: '',
    startDate: '',
    endDate: '',
    priority: 'Medium',
    metadata: {
      destination: '',
      purpose: '',
      estimatedCost: 0,
      currency: 'SAR',
      accommodation: '',
      transportation: ''
    },
    ...initialData
  });

  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [calculatedDays, setCalculatedDays] = useState(0);
  const [showCostBreakdown, setShowCostBreakdown] = useState(false);

  const currencies = [
    { value: 'SAR', label: 'Saudi Riyal (SAR)' },
    { value: 'USD', label: 'US Dollar (USD)' },
    { value: 'EUR', label: 'Euro (EUR)' },
    { value: 'GBP', label: 'British Pound (GBP)' },
    { value: 'AED', label: 'UAE Dirham (AED)' }
  ];

  const transportationOptions = [
    'Flight',
    'Ground Transport',
    'Car Rental',
    'Train',
    'Bus',
    'Company Vehicle',
    'Multiple Modes'
  ];

  const accommodationOptions = [
    'Hotel',
    'Serviced Apartment',
    'Guest House',
    'Company Accommodation',
    'Not Required',
    'Other'
  ];

  const purposeOptions = [
    'Conference/Seminar',
    'Client Meeting',
    'Training',
    'Business Development',
    'Site Visit',
    'Partnership Meeting',
    'Research Activity',
    'Other'
  ];

  React.useEffect(() => {
    if (formData.startDate && formData.endDate) {
      calculateTravelDays();
    }
  }, [formData.startDate, formData.endDate]);

  const calculateTravelDays = () => {
    if (!formData.startDate || !formData.endDate) return;
    
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    
    if (start > end) {
      setValidationErrors(prev => ({
        ...prev,
        endDate: 'End date must be after start date'
      }));
      return;
    }
    
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    setCalculatedDays(diffDays);
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }
    
    if (!formData.startDate) {
      errors.startDate = 'Start date is required';
    }
    
    if (!formData.endDate) {
      errors.endDate = 'End date is required';
    }
    
    if (!formData.metadata?.destination?.trim()) {
      errors.destination = 'Destination is required';
    }
    
    if (!formData.metadata?.purpose?.trim()) {
      errors.purpose = 'Purpose is required';
    }
    
    if (!formData.metadata?.estimatedCost || formData.metadata.estimatedCost <= 0) {
      errors.estimatedCost = 'Estimated cost must be greater than 0';
    }
    
    if (!formData.metadata?.transportation?.trim()) {
      errors.transportation = 'Transportation method is required';
    }
    
    if (!formData.metadata?.accommodation?.trim()) {
      errors.accommodation = 'Accommodation type is required';
    }
    
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      
      if (start > end) {
        errors.endDate = 'End date must be after start date';
      }
      
      if (start < new Date()) {
        errors.startDate = 'Start date cannot be in the past';
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      // Generate subject if not provided
      if (!formData.subject.trim()) {
        formData.subject = `Business Travel - ${formData.metadata?.destination}`;
      }
      
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCostEstimationGuidelines = () => {
    const destination = formData.metadata?.destination?.toLowerCase() || '';
    const days = calculatedDays;
    
    if (destination.includes('dubai') || destination.includes('uae')) {
      return {
        accommodation: days * 300,
        meals: days * 150,
        transport: 800,
        total: days * 450 + 800
      };
    } else if (destination.includes('london') || destination.includes('uk')) {
      return {
        accommodation: days * 500,
        meals: days * 200,
        transport: 2000,
        total: days * 700 + 2000
      };
    } else {
      return {
        accommodation: days * 250,
        meals: days * 100,
        transport: 1000,
        total: days * 350 + 1000
      };
    }
  };

  const costGuidelines = getCostEstimationGuidelines();

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center space-x-2">
          <Plane className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-blue-900">Travel Request</h3>
        </div>
        <p className="text-sm text-blue-700 mt-1">
          Submit your business travel request with cost estimation and itinerary details
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject *
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
            placeholder="Brief description of your travel request"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.subject && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.subject}</p>
          )}
        </div>

        {/* Destination */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Destination *
          </label>
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={formData.metadata?.destination || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, destination: e.target.value }
              }))}
              placeholder="City, Country (e.g., Dubai, UAE)"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          {validationErrors.destination && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.destination}</p>
          )}
        </div>

        {/* Purpose */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Purpose *
          </label>
          <select
            value={formData.metadata?.purpose || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              metadata: { ...prev.metadata, purpose: e.target.value }
            }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select purpose</option>
            {purposeOptions.map(purpose => (
              <option key={purpose} value={purpose}>
                {purpose}
              </option>
            ))}
          </select>
          {validationErrors.purpose && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.purpose}</p>
          )}
        </div>

        {/* Date Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date *
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {validationErrors.startDate && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.startDate}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date *
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              min={formData.startDate || new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {validationErrors.endDate && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.endDate}</p>
            )}
          </div>
        </div>

        {/* Travel Duration */}
        {calculatedDays > 0 && (
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                Travel Duration: {calculatedDays} days
              </span>
            </div>
          </div>
        )}

        {/* Transportation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transportation Method *
          </label>
          <select
            value={formData.metadata?.transportation || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              metadata: { ...prev.metadata, transportation: e.target.value }
            }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select transportation</option>
            {transportationOptions.map(transport => (
              <option key={transport} value={transport}>
                {transport}
              </option>
            ))}
          </select>
          {validationErrors.transportation && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.transportation}</p>
          )}
        </div>

        {/* Accommodation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Accommodation Type *
          </label>
          <select
            value={formData.metadata?.accommodation || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              metadata: { ...prev.metadata, accommodation: e.target.value }
            }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select accommodation</option>
            {accommodationOptions.map(accommodation => (
              <option key={accommodation} value={accommodation}>
                {accommodation}
              </option>
            ))}
          </select>
          {validationErrors.accommodation && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.accommodation}</p>
          )}
        </div>

        {/* Cost Estimation */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Estimated Cost *
            </label>
            <button
              type="button"
              onClick={() => setShowCostBreakdown(!showCostBreakdown)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {showCostBreakdown ? 'Hide' : 'Show'} Cost Guidelines
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  value={formData.metadata?.estimatedCost || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, estimatedCost: parseFloat(e.target.value) || 0 }
                  }))}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {validationErrors.estimatedCost && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.estimatedCost}</p>
              )}
            </div>
            
            <div>
              <select
                value={formData.metadata?.currency || 'SAR'}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  metadata: { ...prev.metadata, currency: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {currencies.map(currency => (
                  <option key={currency.value} value={currency.value}>
                    {currency.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {showCostBreakdown && calculatedDays > 0 && (
            <div className="mt-4 bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Cost Estimation Guidelines</h4>
              <div className="text-sm text-gray-700 space-y-1">
                <div className="flex justify-between">
                  <span>Accommodation ({calculatedDays} nights):</span>
                  <span>{costGuidelines.accommodation} SAR</span>
                </div>
                <div className="flex justify-between">
                  <span>Meals ({calculatedDays} days):</span>
                  <span>{costGuidelines.meals} SAR</span>
                </div>
                <div className="flex justify-between">
                  <span>Transportation:</span>
                  <span>{costGuidelines.transport} SAR</span>
                </div>
                <div className="flex justify-between border-t pt-1 font-medium">
                  <span>Estimated Total:</span>
                  <span>{costGuidelines.total} SAR</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                * Guidelines based on destination and duration. Actual costs may vary.
              </p>
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={4}
            placeholder="Detailed description of the travel purpose, agenda, and business justification"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.description && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.description}</p>
          )}
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <select
            value={formData.priority}
            onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {PRIORITY_LEVELS.map(level => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

        {/* Business Justification */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              Business Justification Checklist
            </span>
          </div>
          <div className="text-sm text-blue-700 space-y-1">
            <p>✓ Clear business purpose and objectives</p>
            <p>✓ Expected outcomes and benefits</p>
            <p>✓ Cost-effectiveness analysis</p>
            <p>✓ Alternative solutions considered</p>
            <p>✓ Advance booking for cost savings</p>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TravelRequestForm; 