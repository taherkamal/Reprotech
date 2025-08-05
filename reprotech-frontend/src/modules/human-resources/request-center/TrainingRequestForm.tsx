import React, { useState } from 'react';
import { BookOpen, Clock, DollarSign, Target, Users, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { 
  RequestFormData, 
  TRAINING_TYPES, 
  PRIORITY_LEVELS 
} from '../types/requestTypes';

interface TrainingRequestFormProps {
  onSubmit: (data: RequestFormData) => void;
  onCancel: () => void;
  employeeId: string;
  initialData?: Partial<RequestFormData>;
}

const TrainingRequestForm: React.FC<TrainingRequestFormProps> = ({
  onSubmit,
  onCancel,
  employeeId,
  initialData
}) => {
  const [formData, setFormData] = useState<RequestFormData>({
    type: 'Training',
    subject: '',
    description: '',
    priority: 'Medium',
    metadata: {
      trainingType: 'Internal',
      provider: '',
      duration: '',
      cost: 0,
      expectedOutcome: ''
    },
    ...initialData
  });

  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showROICalculator, setShowROICalculator] = useState(false);

  const durationOptions = [
    '1 day',
    '2 days',
    '1 week',
    '2 weeks',
    '1 month',
    '2 months',
    '3 months',
    '6 months',
    '1 year',
    'Custom'
  ];

  const currencies = [
    { value: 'SAR', label: 'Saudi Riyal (SAR)' },
    { value: 'USD', label: 'US Dollar (USD)' },
    { value: 'EUR', label: 'Euro (EUR)' },
    { value: 'GBP', label: 'British Pound (GBP)' }
  ];

  const skillCategories = [
    'Technical Skills',
    'Leadership',
    'Management',
    'Communication',
    'Project Management',
    'Compliance',
    'Safety',
    'Quality Assurance',
    'Innovation',
    'Digital Transformation',
    'Other'
  ];

  const businessImpacts = [
    'Increased Productivity',
    'Cost Reduction',
    'Quality Improvement',
    'Compliance Requirements',
    'Career Development',
    'Team Performance',
    'Innovation Enhancement',
    'Risk Mitigation',
    'Customer Satisfaction',
    'Competitive Advantage'
  ];

  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedImpacts, setSelectedImpacts] = useState<string[]>([]);
  const [customDuration, setCustomDuration] = useState('');

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }
    
    if (!formData.metadata?.trainingType) {
      errors.trainingType = 'Training type is required';
    }
    
    if (!formData.metadata?.provider?.trim()) {
      errors.provider = 'Training provider is required';
    }
    
    if (!formData.metadata?.duration?.trim()) {
      errors.duration = 'Duration is required';
    }
    
    if (!formData.metadata?.cost || formData.metadata.cost < 0) {
      errors.cost = 'Cost must be 0 or greater';
    }
    
    if (!formData.metadata?.expectedOutcome?.trim()) {
      errors.expectedOutcome = 'Expected outcome is required';
    }
    
    if (selectedSkills.length === 0) {
      errors.skills = 'At least one skill category must be selected';
    }
    
    if (selectedImpacts.length === 0) {
      errors.impacts = 'At least one business impact must be selected';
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
        formData.subject = `${formData.metadata?.trainingType} Training - ${formData.metadata?.provider}`;
      }
      
      // Include selected skills and impacts in metadata
      const finalFormData = {
        ...formData,
        metadata: {
          ...formData.metadata,
          skills: selectedSkills,
          businessImpacts: selectedImpacts
        }
      };
      
      await onSubmit(finalFormData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkillToggle = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const handleImpactToggle = (impact: string) => {
    setSelectedImpacts(prev => 
      prev.includes(impact) 
        ? prev.filter(i => i !== impact)
        : [...prev, impact]
    );
  };

  const handleDurationChange = (duration: string) => {
    if (duration === 'Custom') {
      setFormData(prev => ({
        ...prev,
        metadata: { ...prev.metadata, duration: customDuration }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        metadata: { ...prev.metadata, duration: duration }
      }));
    }
  };

  const getTrainingTypeDescription = (type: string) => {
    switch (type) {
      case 'Internal':
        return 'Training provided by internal trainers or departments';
      case 'External':
        return 'Training provided by external vendors or institutions';
      case 'Online':
        return 'E-learning, webinars, or online certification programs';
      case 'Certification':
        return 'Professional certification programs with formal credentials';
      default:
        return '';
    }
  };

  const calculateROI = () => {
    const cost = formData.metadata?.cost || 0;
    const estimatedBenefit = cost * 2.5; // Typical training ROI multiplier
    return {
      cost,
      estimatedBenefit,
      roi: cost > 0 ? ((estimatedBenefit - cost) / cost) * 100 : 0
    };
  };

  const roiData = calculateROI();

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-blue-900">Training Request</h3>
        </div>
        <p className="text-sm text-blue-700 mt-1">
          Request training programs to enhance skills and professional development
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
            placeholder="Brief description of the training request"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.subject && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.subject}</p>
          )}
        </div>

        {/* Training Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Training Type *
          </label>
          <div className="space-y-2">
            {TRAINING_TYPES.map(type => (
              <div key={type} className="flex items-center space-x-3">
                <input
                  type="radio"
                  id={type}
                  name="trainingType"
                  value={type}
                  checked={formData.metadata?.trainingType === type}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, trainingType: e.target.value as any }
                  }))}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label htmlFor={type} className="flex-1 cursor-pointer">
                  <span className="text-sm font-medium text-gray-900">{type}</span>
                  <p className="text-xs text-gray-600">
                    {getTrainingTypeDescription(type)}
                  </p>
                </label>
              </div>
            ))}
          </div>
          {validationErrors.trainingType && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.trainingType}</p>
          )}
        </div>

        {/* Provider */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Training Provider *
          </label>
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={formData.metadata?.provider || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, provider: e.target.value }
              }))}
              placeholder="Organization, institution, or individual providing the training"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          {validationErrors.provider && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.provider}</p>
          )}
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={formData.metadata?.duration || ''}
              onChange={(e) => handleDurationChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select duration</option>
              {durationOptions.map(duration => (
                <option key={duration} value={duration}>
                  {duration}
                </option>
              ))}
            </select>
            
            {formData.metadata?.duration === 'Custom' && (
              <input
                type="text"
                value={customDuration}
                onChange={(e) => {
                  setCustomDuration(e.target.value);
                  setFormData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, duration: e.target.value }
                  }));
                }}
                placeholder="Specify custom duration"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            )}
          </div>
          {validationErrors.duration && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.duration}</p>
          )}
        </div>

        {/* Cost */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Training Cost *
            </label>
            <button
              type="button"
              onClick={() => setShowROICalculator(!showROICalculator)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {showROICalculator ? 'Hide' : 'Show'} ROI Calculator
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-gray-400" />
            <input
              type="number"
              value={formData.metadata?.cost || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, cost: parseFloat(e.target.value) || 0 }
              }))}
              placeholder="0.00"
              min="0"
              step="0.01"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <span className="text-sm text-gray-500">SAR</span>
          </div>
          {validationErrors.cost && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.cost}</p>
          )}
          
          {showROICalculator && (
            <div className="mt-4 bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">ROI Estimation</h4>
              <div className="text-sm text-gray-700 space-y-1">
                <div className="flex justify-between">
                  <span>Training Cost:</span>
                  <span>{roiData.cost.toFixed(2)} SAR</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Benefit:</span>
                  <span>{roiData.estimatedBenefit.toFixed(2)} SAR</span>
                </div>
                <div className="flex justify-between border-t pt-1 font-medium">
                  <span>Estimated ROI:</span>
                  <span className="text-green-600">{roiData.roi.toFixed(1)}%</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                * Based on typical training ROI multipliers. Actual results may vary.
              </p>
            </div>
          )}
        </div>

        {/* Skill Categories */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Skill Categories *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {skillCategories.map(skill => (
              <div key={skill} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={skill}
                  checked={selectedSkills.includes(skill)}
                  onChange={() => handleSkillToggle(skill)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor={skill} className="text-sm text-gray-700 cursor-pointer">
                  {skill}
                </label>
              </div>
            ))}
          </div>
          {validationErrors.skills && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.skills}</p>
          )}
        </div>

        {/* Business Impact */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expected Business Impact *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {businessImpacts.map(impact => (
              <div key={impact} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={impact}
                  checked={selectedImpacts.includes(impact)}
                  onChange={() => handleImpactToggle(impact)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor={impact} className="text-sm text-gray-700 cursor-pointer">
                  {impact}
                </label>
              </div>
            ))}
          </div>
          {validationErrors.impacts && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.impacts}</p>
          )}
        </div>

        {/* Expected Outcome */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expected Outcome *
          </label>
          <div className="flex items-start space-x-2">
            <Target className="w-4 h-4 text-gray-400 mt-2" />
            <textarea
              value={formData.metadata?.expectedOutcome || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, expectedOutcome: e.target.value }
              }))}
              rows={4}
              placeholder="Describe the specific skills, knowledge, or competencies you expect to gain, and how they will be applied in your role"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          {validationErrors.expectedOutcome && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.expectedOutcome}</p>
          )}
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
            placeholder="Detailed description of the training program, business justification, and relevance to your current role"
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

        {/* Training Guidelines */}
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-800">
              Training Request Guidelines
            </span>
          </div>
          <div className="text-sm text-green-700 space-y-1">
            <p>✓ Align training with business objectives and career development</p>
            <p>✓ Research provider credentials and course content</p>
            <p>✓ Consider alternative delivery methods (online vs. in-person)</p>
            <p>✓ Plan for knowledge sharing with team members</p>
            <p>✓ Include post-training evaluation and application plan</p>
          </div>
        </div>

        {/* Cost Impact Warning */}
        {formData.metadata?.cost && formData.metadata.cost > 10000 && (
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                High-Cost Training Request
              </span>
            </div>
            <p className="text-sm text-yellow-700 mt-1">
              This training request exceeds 10,000 SAR and may require additional approval levels. 
              Please provide comprehensive business justification and consider alternative options.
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

export default TrainingRequestForm; 