import React, { useState, useEffect } from 'react';
import { X, FileText, Save, Download, DollarSign, Calendar, Gift, AlertCircle, Eye } from 'lucide-react';
import { OfferLetterForm, Candidate } from '../types/recruitmentTypes';
import recruitmentService from '../services/recruitmentService';

interface OfferLetterGeneratorProps {
  isOpen: boolean;
  candidateId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const OfferLetterGenerator: React.FC<OfferLetterGeneratorProps> = ({ 
  isOpen, 
  candidateId, 
  onClose, 
  onSuccess 
}) => {
  const [formData, setFormData] = useState<OfferLetterForm>({
    candidateId: '',
    salary: 0,
    currency: 'SAR',
    startDate: '',
    benefits: [],
    terms: '',
    validUntil: ''
  });
  
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [customBenefit, setCustomBenefit] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const currencyOptions = [
    { value: 'SAR', label: 'Saudi Riyal (SAR)' },
    { value: 'USD', label: 'US Dollar (USD)' },
    { value: 'EUR', label: 'Euro (EUR)' },
    { value: 'GBP', label: 'British Pound (GBP)' }
  ];

  const defaultBenefits = [
    'Health Insurance',
    'Dental Insurance',
    'Vision Insurance',
    'Life Insurance',
    'Retirement Plan (401k)',
    'Paid Time Off (PTO)',
    'Sick Leave',
    'Maternity/Paternity Leave',
    'Professional Development',
    'Training Allowance',
    'Transportation Allowance',
    'Housing Allowance',
    'Annual Bonus',
    'Performance Bonus',
    'Flexible Working Hours',
    'Remote Work Options',
    'Gym Membership',
    'Mobile Phone Allowance',
    'Internet Allowance',
    'Visa Sponsorship'
  ];

  const defaultTerms = `This offer is contingent upon:
1. Successful completion of background verification
2. Satisfactory reference checks
3. Medical fitness clearance
4. Valid work authorization
5. Signing of employment contract and company policies

Employment Terms:
- Probationary period: 6 months
- Working hours: 8 hours per day, 5 days per week
- Annual leave: 30 days
- Notice period: 30 days (during probation), 60 days (after probation)
- Reporting to: Department Head`;

  useEffect(() => {
    if (isOpen && candidateId) {
      loadCandidate();
    }
  }, [isOpen, candidateId]);

  const loadCandidate = async () => {
    try {
      const candidateData = await recruitmentService.getCandidateById(candidateId!);
      if (candidateData) {
        setCandidate(candidateData);
        setFormData(prev => ({
          ...prev,
          candidateId: candidateData.id,
          startDate: getDefaultStartDate(),
          validUntil: getDefaultValidUntil(),
          terms: defaultTerms
        }));
      }
    } catch (error) {
      console.error('Error loading candidate:', error);
    }
  };

  const getDefaultStartDate = (): string => {
    const date = new Date();
    date.setDate(date.getDate() + 30); // 30 days from today
    return date.toISOString().split('T')[0];
  };

  const getDefaultValidUntil = (): string => {
    const date = new Date();
    date.setDate(date.getDate() + 7); // 7 days from today
    return date.toISOString().split('T')[0];
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.salary || formData.salary <= 0) {
      newErrors.salary = 'Salary must be greater than 0';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    } else {
      const startDate = new Date(formData.startDate);
      const today = new Date();
      if (startDate <= today) {
        newErrors.startDate = 'Start date must be in the future';
      }
    }

    if (!formData.validUntil) {
      newErrors.validUntil = 'Valid until date is required';
    } else {
      const validUntil = new Date(formData.validUntil);
      const today = new Date();
      if (validUntil <= today) {
        newErrors.validUntil = 'Valid until date must be in the future';
      }
      
      if (formData.startDate && validUntil > new Date(formData.startDate)) {
        newErrors.validUntil = 'Valid until date must be before start date';
      }
    }

    if (selectedBenefits.length === 0) {
      newErrors.benefits = 'At least one benefit must be selected';
    }

    if (!formData.terms.trim()) {
      newErrors.terms = 'Terms and conditions are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const offerData = {
        ...formData,
        benefits: selectedBenefits
      };
      
      await recruitmentService.generateOfferLetter(offerData);
      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error generating offer letter:', error);
      setErrors({ general: 'Failed to generate offer letter. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      candidateId: '',
      salary: 0,
      currency: 'SAR',
      startDate: '',
      benefits: [],
      terms: '',
      validUntil: ''
    });
    setSelectedBenefits([]);
    setCustomBenefit('');
    setErrors({});
    setShowPreview(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'salary' ? Number(value) : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBenefitToggle = (benefit: string) => {
    setSelectedBenefits(prev => {
      if (prev.includes(benefit)) {
        return prev.filter(b => b !== benefit);
      } else {
        return [...prev, benefit];
      }
    });
    
    if (errors.benefits) {
      setErrors(prev => ({
        ...prev,
        benefits: ''
      }));
    }
  };

  const handleAddCustomBenefit = () => {
    if (customBenefit.trim() && !selectedBenefits.includes(customBenefit.trim())) {
      setSelectedBenefits(prev => [...prev, customBenefit.trim()]);
      setCustomBenefit('');
    }
  };

  const handleRemoveCustomBenefit = (benefit: string) => {
    setSelectedBenefits(prev => prev.filter(b => b !== benefit));
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const generateOfferPreview = () => {
    if (!candidate) return '';

    const today = new Date().toLocaleDateString();
    const startDate = formData.startDate ? new Date(formData.startDate).toLocaleDateString() : '[Start Date]';
    const validUntil = formData.validUntil ? new Date(formData.validUntil).toLocaleDateString() : '[Valid Until]';
    
    return `
OFFER LETTER

Date: ${today}

Dear ${candidate.name},

We are pleased to offer you the position of ${candidate.position} at Reprotech Veterinary Biotechnology Company.

POSITION DETAILS:
• Position: ${candidate.position}
• Department: ${candidate.department}
• Start Date: ${startDate}
• Salary: ${formData.salary.toLocaleString()} ${formData.currency} per annum

BENEFITS PACKAGE:
${selectedBenefits.map(benefit => `• ${benefit}`).join('\n')}

TERMS AND CONDITIONS:
${formData.terms}

This offer is valid until ${validUntil}. Please sign and return this letter to confirm your acceptance.

We look forward to having you join our team.

Sincerely,
HR Department
Reprotech Veterinary Biotechnology Company

---
Candidate Acceptance:

I, ${candidate.name}, accept the above offer of employment.

Signature: _________________ Date: _________________
    `.trim();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Generate Offer Letter</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
            >
              <Eye className="h-4 w-4 mr-1" />
              {showPreview ? 'Hide' : 'Show'} Preview
            </button>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex">
          {/* Form */}
          <div className={`${showPreview ? 'w-1/2' : 'w-full'} p-6`}>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* General Error */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-red-700 text-sm">{errors.general}</span>
                  </div>
                </div>
              )}

              {/* Candidate Information */}
              {candidate && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Candidate Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-900">{candidate.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Position</p>
                      <p className="font-medium text-gray-900">{candidate.position}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Department</p>
                      <p className="font-medium text-gray-900">{candidate.department}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{candidate.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Compensation Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Compensation Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Annual Salary *
                    </label>
                    <input
                      type="number"
                      name="salary"
                      value={formData.salary}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.salary ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter annual salary"
                    />
                    {errors.salary && (
                      <p className="text-red-500 text-sm mt-1">{errors.salary}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Currency *
                    </label>
                    <select
                      name="currency"
                      value={formData.currency}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {currencyOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Employment Dates */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Employment Dates
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.startDate ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.startDate && (
                      <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Offer Valid Until *
                    </label>
                    <input
                      type="date"
                      name="validUntil"
                      value={formData.validUntil}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.validUntil ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.validUntil && (
                      <p className="text-red-500 text-sm mt-1">{errors.validUntil}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Benefits Package */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <Gift className="h-5 w-5 mr-2" />
                  Benefits Package
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                  {defaultBenefits.map(benefit => (
                    <label key={benefit} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedBenefits.includes(benefit)}
                        onChange={() => handleBenefitToggle(benefit)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{benefit}</span>
                    </label>
                  ))}
                </div>

                {/* Custom Benefits */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Custom Benefits
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={customBenefit}
                      onChange={(e) => setCustomBenefit(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Add custom benefit"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomBenefit}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Selected Benefits */}
                {selectedBenefits.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Selected Benefits ({selectedBenefits.length})
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selectedBenefits.map(benefit => (
                        <span
                          key={benefit}
                          className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                        >
                          {benefit}
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomBenefit(benefit)}
                            className="ml-1 text-blue-600 hover:text-blue-800"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {errors.benefits && (
                  <p className="text-red-500 text-sm">{errors.benefits}</p>
                )}
              </div>

              {/* Terms and Conditions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Terms and Conditions *
                </label>
                <textarea
                  name="terms"
                  value={formData.terms}
                  onChange={handleInputChange}
                  rows={8}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.terms ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter terms and conditions..."
                />
                {errors.terms && (
                  <p className="text-red-500 text-sm mt-1">{errors.terms}</p>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Generate Offer Letter
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Preview Panel */}
          {showPreview && (
            <div className="w-1/2 border-l border-gray-200 p-6">
              <div className="sticky top-0">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Offer Letter Preview</h3>
                  <button
                    onClick={() => {
                      const preview = generateOfferPreview();
                      const blob = new Blob([preview], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `offer-letter-${candidate?.name || 'candidate'}.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="flex items-center px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </button>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                    {generateOfferPreview()}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfferLetterGenerator; 