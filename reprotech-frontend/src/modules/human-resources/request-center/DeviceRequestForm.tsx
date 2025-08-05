import React, { useState } from 'react';
import { Monitor, AlertCircle, Wrench, Zap, CheckCircle, HelpCircle } from 'lucide-react';
import { 
  RequestFormData, 
  DEVICE_TYPES, 
  PRIORITY_LEVELS 
} from '../types/requestTypes';

interface DeviceRequestFormProps {
  onSubmit: (data: RequestFormData) => void;
  onCancel: () => void;
  employeeId: string;
  initialData?: Partial<RequestFormData>;
}

const DeviceRequestForm: React.FC<DeviceRequestFormProps> = ({
  onSubmit,
  onCancel,
  employeeId,
  initialData
}) => {
  const [formData, setFormData] = useState<RequestFormData>({
    type: 'Device',
    subject: '',
    description: '',
    priority: 'Medium',
    metadata: {
      deviceType: 'Laptop',
      specification: '',
      urgency: 'Standard',
      currentDevice: ''
    },
    ...initialData
  });

  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSpecHelp, setShowSpecHelp] = useState(false);

  const urgencyLevels = [
    { value: 'Standard', label: 'Standard (5-7 business days)', color: 'green' },
    { value: 'Urgent', label: 'Urgent (2-3 business days)', color: 'orange' },
    { value: 'Critical', label: 'Critical (Next business day)', color: 'red' }
  ];

  const deviceSpecs = {
    'Laptop': {
      standard: 'Intel i5, 8GB RAM, 256GB SSD, Windows 11',
      premium: 'Intel i7, 16GB RAM, 512GB SSD, Windows 11 Pro',
      developer: 'Intel i9, 32GB RAM, 1TB SSD, Windows 11 Pro, Dedicated GPU'
    },
    'Mobile': {
      standard: 'Android/iOS, 64GB storage, 4G/5G capable',
      premium: 'Android/iOS, 128GB storage, 5G, Enhanced camera',
      executive: 'Latest model, 256GB storage, Premium features'
    },
    'Desktop': {
      standard: 'Intel i5, 16GB RAM, 512GB SSD, Windows 11',
      premium: 'Intel i7, 32GB RAM, 1TB SSD, Windows 11 Pro',
      workstation: 'Intel i9/Xeon, 64GB RAM, 2TB SSD, Professional GPU'
    },
    'Tablet': {
      standard: 'Android/iPad, 64GB storage, Wi-Fi',
      premium: 'Android/iPad Pro, 128GB storage, Wi-Fi + Cellular',
      enterprise: 'Enterprise tablet, 256GB storage, Security features'
    }
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }
    
    if (!formData.metadata?.deviceType) {
      errors.deviceType = 'Device type is required';
    }
    
    if (!formData.metadata?.specification?.trim()) {
      errors.specification = 'Specification is required';
    }
    
    if (!formData.metadata?.urgency) {
      errors.urgency = 'Urgency level is required';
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
        formData.subject = `${formData.metadata?.deviceType} Request - ${formData.metadata?.urgency}`;
      }
      
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSpecificationSelect = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      metadata: { ...prev.metadata, specification: spec }
    }));
  };

  const getCurrentDeviceSpecs = () => {
    const deviceType = formData.metadata?.deviceType as keyof typeof deviceSpecs;
    return deviceSpecs[deviceType] || {};
  };

  const getUrgencyColor = (urgency: string) => {
    const level = urgencyLevels.find(l => l.value === urgency);
    return level?.color || 'gray';
  };

  const getUrgencyDescription = (urgency: string) => {
    switch (urgency) {
      case 'Standard':
        return 'Normal business operations, planned replacement';
      case 'Urgent':
        return 'Impacting productivity, equipment malfunction';
      case 'Critical':
        return 'Business critical, complete failure, work stoppage';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center space-x-2">
          <Monitor className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-blue-900">Device Request</h3>
        </div>
        <p className="text-sm text-blue-700 mt-1">
          Request new equipment or device replacement with specifications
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
            placeholder="Brief description of your device request"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.subject && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.subject}</p>
          )}
        </div>

        {/* Device Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Device Type *
          </label>
          <select
            value={formData.metadata?.deviceType || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              metadata: { ...prev.metadata, deviceType: e.target.value as any }
            }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {DEVICE_TYPES.map(type => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {validationErrors.deviceType && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.deviceType}</p>
          )}
        </div>

        {/* Urgency Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Urgency Level *
          </label>
          <div className="space-y-2">
            {urgencyLevels.map(level => (
              <div key={level.value} className="flex items-center space-x-3">
                <input
                  type="radio"
                  id={level.value}
                  name="urgency"
                  value={level.value}
                  checked={formData.metadata?.urgency === level.value}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, urgency: e.target.value as any }
                  }))}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label htmlFor={level.value} className="flex-1 cursor-pointer">
                  <div className="flex items-center space-x-2">
                    <span className={`w-3 h-3 rounded-full bg-${level.color}-500`}></span>
                    <span className="text-sm font-medium text-gray-900">{level.label}</span>
                  </div>
                  <p className="text-xs text-gray-600 ml-5">
                    {getUrgencyDescription(level.value)}
                  </p>
                </label>
              </div>
            ))}
          </div>
          {validationErrors.urgency && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.urgency}</p>
          )}
        </div>

        {/* Specification */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Device Specification *
            </label>
            <button
              type="button"
              onClick={() => setShowSpecHelp(!showSpecHelp)}
              className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Specification Help</span>
            </button>
          </div>
          
          {showSpecHelp && (
            <div className="mb-4 bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                Recommended Specifications for {formData.metadata?.deviceType}
              </h4>
              <div className="space-y-2">
                {Object.entries(getCurrentDeviceSpecs()).map(([level, spec]) => (
                  <div key={level} className="flex items-center justify-between p-2 bg-white rounded border">
                    <div>
                      <p className="text-sm font-medium text-gray-900 capitalize">{level}</p>
                      <p className="text-xs text-gray-600">{spec}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSpecificationSelect(spec)}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Use This
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <textarea
            value={formData.metadata?.specification || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              metadata: { ...prev.metadata, specification: e.target.value }
            }))}
            rows={4}
            placeholder="Detailed specifications including processor, RAM, storage, OS, and any special requirements"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.specification && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.specification}</p>
          )}
        </div>

        {/* Current Device */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Device (if replacement)
          </label>
                     <div className="flex items-center space-x-2">
             <Wrench className="w-4 h-4 text-gray-400" />
             <input
              type="text"
              value={formData.metadata?.currentDevice || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, currentDevice: e.target.value }
              }))}
              placeholder="Model, Serial Number, Asset Tag, or description of current device"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Include asset tag or serial number if available for replacement tracking
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description & Justification *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={4}
            placeholder="Detailed reason for the request, business justification, current issues, and expected impact"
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

        {/* Request Guidelines */}
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              Device Request Guidelines
            </span>
          </div>
          <div className="text-sm text-yellow-700 space-y-1">
            <p>• Provide clear business justification for the request</p>
            <p>• Include specific technical requirements and software needs</p>
            <p>• For replacements, include current device issues and asset information</p>
            <p>• Consider environmental impact and device lifecycle</p>
            <p>• Allow adequate time for procurement and setup</p>
          </div>
        </div>

        {/* Urgency Impact */}
        {formData.metadata?.urgency && (
          <div className={`p-4 rounded-lg ${
            formData.metadata.urgency === 'Critical' ? 'bg-red-50' :
            formData.metadata.urgency === 'Urgent' ? 'bg-orange-50' : 'bg-green-50'
          }`}>
            <div className="flex items-center space-x-2">
              <Zap className={`w-5 h-5 ${
                formData.metadata.urgency === 'Critical' ? 'text-red-600' :
                formData.metadata.urgency === 'Urgent' ? 'text-orange-600' : 'text-green-600'
              }`} />
              <span className={`text-sm font-medium ${
                formData.metadata.urgency === 'Critical' ? 'text-red-800' :
                formData.metadata.urgency === 'Urgent' ? 'text-orange-800' : 'text-green-800'
              }`}>
                {formData.metadata.urgency} Request Selected
              </span>
            </div>
            <p className={`text-sm mt-1 ${
              formData.metadata.urgency === 'Critical' ? 'text-red-700' :
              formData.metadata.urgency === 'Urgent' ? 'text-orange-700' : 'text-green-700'
            }`}>
              {getUrgencyDescription(formData.metadata.urgency)}
            </p>
          </div>
        )}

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

export default DeviceRequestForm; 