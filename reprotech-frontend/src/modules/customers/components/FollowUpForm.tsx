import React, { useState, useEffect } from 'react';
import { X, Save, Phone, Mail, Calendar, User, Users, AlertCircle, CheckCircle, Shield, AlertTriangle } from 'lucide-react';
import { CustomerSelector, EmployeeSelector } from '@/shared/components/selectors';
import useEntityAutoFill from '../../../hooks/useEntityAutoFill';
import { entityValidationService, ValidationResult, VALIDATION_CONFIGS } from '../../../services/entityValidationService';
import { ValidationError, ValidationBanner, ValidationIndicator, ValidationSummary } from '../../../components/ui/ValidationStyles';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  city?: string;
  region?: string;
  territory?: string;
}

interface Employee {
  id: string;
  name: string;
  employeeNumber: string;
  position: string;
  department: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  avatar?: string;
  specializations?: string[];
  territory?: string;
}

interface FollowUpFormData {
  customerId: string;
  assignedTo: string;
  followUpType: string;
  priority: string;
  scheduledDate: string;
  scheduledTime: string;
  subject: string;
  description: string;
  notes: string;
  status: string;
  customerNotes: string;
  reminderDate: string;
  expectedDuration: number;
  followUpMethod: string;
  relatedOpportunity: string;
  attachments: string[];
}

interface FollowUpFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (followUp: any) => void;
  followUp?: any;
  mode: 'add' | 'edit';
}

export const FollowUpForm: React.FC<FollowUpFormProps> = ({ isOpen, onClose, onSubmit, followUp, mode }) => {
  const [formData, setFormData] = useState<FollowUpFormData>({
    customerId: '',
    assignedTo: '',
    followUpType: 'GENERAL',
    priority: 'MEDIUM',
    scheduledDate: '',
    scheduledTime: '',
    subject: '',
    description: '',
    notes: '',
    status: 'PENDING',
    customerNotes: '',
    reminderDate: '',
    expectedDuration: 30,
    followUpMethod: 'PHONE',
    relatedOpportunity: '',
    attachments: []
  });

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Validation states
  const [validationResult, setValidationResult] = useState<ValidationResult>({
    isValid: false,
    errors: [],
    warnings: []
  });
  const [isValidating, setIsValidating] = useState(false);
  const [hasValidated, setHasValidated] = useState(false);
  const [selectorErrors, setSelectorErrors] = useState<Record<string, string>>({});
  const [showValidationBanner, setShowValidationBanner] = useState(false);

  // Auto-fill hooks
  const customerAutoFill = useEntityAutoFill('Customer', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });

  const employeeAutoFill = useEntityAutoFill('Employee', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });

  // Comprehensive validation function
  const validateFormData = async (): Promise<ValidationResult> => {
    setIsValidating(true);
    
    try {
      // 1. Validate required selector entities
      const selectorValidation = await entityValidationService.validateFormSelectors(
        {
          customerId: selectedCustomer?.id || '',
          assignedTo: selectedEmployee?.id || ''
        },
        [
          { field: 'customerId', entityType: 'Customer', config: VALIDATION_CONFIGS.required },
          { field: 'assignedTo', entityType: 'Employee', config: VALIDATION_CONFIGS.required }
        ]
      );

      const errors: string[] = [...selectorValidation.errors];
      const warnings: string[] = [...selectorValidation.warnings];
      
      // 2. Validate form-specific requirements
      if (!formData.subject.trim()) errors.push('Subject is required');
      if (!formData.description.trim()) errors.push('Description is required');
      if (!formData.scheduledDate) errors.push('Scheduled date is required');
      if (!formData.scheduledTime) errors.push('Scheduled time is required');
      if (!formData.followUpType) errors.push('Follow-up type is required');
      if (!formData.priority) errors.push('Priority is required');
      if (!formData.followUpMethod) errors.push('Follow-up method is required');
      
      // 3. Validate business logic
      if (formData.scheduledDate && formData.scheduledTime) {
        const scheduledDateTime = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`);
        const now = new Date();
        
        if (scheduledDateTime < now) {
          warnings.push('Scheduled date and time is in the past');
        }
      }

      if (formData.reminderDate) {
        const reminderDateTime = new Date(formData.reminderDate);
        const scheduledDateTime = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`);
        
        if (reminderDateTime >= scheduledDateTime) {
          errors.push('Reminder date must be before scheduled date');
        }
      }

      if (formData.expectedDuration && (formData.expectedDuration < 5 || formData.expectedDuration > 480)) {
        errors.push('Expected duration must be between 5 and 480 minutes');
      }

      // 4. Validate entity relationships
      if (selectedCustomer && selectedEmployee) {
        // Check if employee is assigned to customer's region/territory
        if (selectedCustomer.region && selectedEmployee.territory && 
            selectedCustomer.region !== selectedEmployee.territory) {
          warnings.push('Employee is not assigned to customer\'s region');
        }
      }

      // 5. Update selector-specific errors
      const newSelectorErrors: Record<string, string> = {};
      if (!selectedCustomer) newSelectorErrors.customer = 'Customer selection is required';
      if (!selectedEmployee) newSelectorErrors.assignedTo = 'Employee assignment is required';
      
      // Add entity existence errors
      selectorValidation.errors.forEach(error => {
        if (error.includes('Customer')) newSelectorErrors.customer = error;
        if (error.includes('Employee')) newSelectorErrors.assignedTo = error;
      });

      setSelectorErrors(newSelectorErrors);

      return {
        isValid: errors.length === 0,
        errors,
        warnings
      };

    } catch (error) {
      console.error('Validation error:', error);
      return {
        isValid: false,
        errors: ['Validation failed due to system error. Please try again.'],
        warnings: []
      };
    } finally {
      setIsValidating(false);
    }
  };

  // Real-time validation when selectors change
  useEffect(() => {
    if (hasValidated) {
      validateFormData().then(setValidationResult);
    }
  }, [selectedCustomer, selectedEmployee, formData]);

  useEffect(() => {
    if (followUp && mode === 'edit') {
      setFormData({
        title: followUp.title || '',
        description: followUp.description || '',
        priority: followUp.priority || 'Medium',
        type: followUp.type || 'General',
        method: followUp.method || 'Phone',
        scheduledDate: followUp.scheduledDate || '',
        scheduledTime: followUp.scheduledTime || '',
        expectedOutcome: followUp.expectedOutcome || '',
        notes: followUp.notes || '',
        status: followUp.status || 'Pending'
      });
      setSelectedCustomer(followUp.customer || null);
      setSelectedEmployee(followUp.assignedTo || null);
    }
  }, [followUp, mode]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when field is updated
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedCustomer) {
      newErrors.customer = 'Customer is required';
    }

    if (!selectedEmployee) {
      newErrors.assignedTo = 'Assigned employee is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.scheduledDate) {
      newErrors.scheduledDate = 'Scheduled date is required';
    }

    if (!formData.scheduledTime) {
      newErrors.scheduledTime = 'Scheduled time is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasValidated(true);
    
    // Perform comprehensive validation
    const validation = await validateFormData();
    setValidationResult(validation);
    
    if (!validation.isValid) {
      setShowValidationBanner(true);
      return;
    }

    setLoading(true);
    try {
      const followUpData = {
        ...formData,
        customerId: selectedCustomer?.id || '',
        assignedTo: selectedEmployee?.id || '',
        // Include validation metadata
        validationPassed: true,
        validatedAt: new Date().toISOString(),
        validationWarnings: validation.warnings
      };

      await onSubmit(followUpData);
      onClose();
    } catch (error) {
      console.error('Error submitting follow-up:', error);
      setValidationResult({
        isValid: false,
        errors: ['Failed to submit follow-up. Please try again.'],
        warnings: []
      });
      setShowValidationBanner(true);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-green-600 bg-green-50';
      case 'In Progress': return 'text-blue-600 bg-blue-50';
      case 'Pending': return 'text-yellow-600 bg-yellow-50';
      case 'Cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              📞 {followUp ? 'Edit Follow-Up' : 'Create Follow-Up'}
            </h2>
            <p className="text-gray-600 mt-1">Schedule and manage customer follow-up activities</p>
          </div>
          <div className="flex items-center space-x-4">
            {hasValidated && (
              <ValidationIndicator 
                hasError={!validationResult.isValid}
                hasWarning={validationResult.warnings.length > 0}
                isValid={validationResult.isValid}
              />
            )}
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Validation Banner */}
          {showValidationBanner && !validationResult.isValid && (
            <ValidationBanner
              type="error"
              title="Validation Failed"
              message={`Please fix ${validationResult.errors.length} validation error(s) before submitting.`}
              onClose={() => setShowValidationBanner(false)}
              actions={
                <div className="space-y-1">
                  {validationResult.errors.slice(0, 3).map((error, index) => (
                    <ValidationError key={index} error={error} size="sm" />
                  ))}
                  {validationResult.errors.length > 3 && (
                    <p className="text-xs text-red-600">
                      +{validationResult.errors.length - 3} more errors
                    </p>
                  )}
                </div>
              }
            />
          )}

          {/* Validation Summary */}
          {hasValidated && (
            <ValidationSummary
              totalFields={8} // Customer, Employee, Subject, Description, Date, Time, Type, Priority
              validFields={validationResult.isValid ? 8 : 8 - validationResult.errors.length}
              errorCount={validationResult.errors.length}
              warningCount={validationResult.warnings.length}
              className="mb-6"
            />
          )}

          {/* Customer and Staff Assignment with Enhanced Validation */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <span>Recipients & Assignment</span>
              </h3>
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-700 font-medium">Entity Validation Active</span>
                {isValidating && (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-xs text-blue-600">Validating...</span>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <CustomerSelector
                  onSelect={(customer) => {
                    setSelectedCustomer(customer);
                    if (customer) {
                      customerAutoFill.autoFillFields(customer, formData);
                    }
                  }}
                  defaultValue={selectedCustomer}
                  label="Customer"
                  required
                  placeholder="Select customer for follow-up..."
                  error={selectorErrors.customer}
                />
                {selectorErrors.customer && (
                  <ValidationError error={selectorErrors.customer} className="mt-1" />
                )}
              </div>

              <div>
                <EmployeeSelector
                  onSelect={(employee) => {
                    setSelectedEmployee(employee);
                    if (employee) {
                      employeeAutoFill.autoFillFields(employee, formData);
                    }
                  }}
                  defaultValue={selectedEmployee}
                  label="Assigned To"
                  required
                  placeholder="Select sales representative..."
                  departmentFilter="Sales"
                  error={selectorErrors.assignedTo}
                />
                {selectorErrors.assignedTo && (
                  <ValidationError error={selectorErrors.assignedTo} className="mt-1" />
                )}
              </div>
            </div>
          </div>

          {/* Follow-Up Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-green-600" />
              <span>Follow-Up Details</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter follow-up title"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="General">General</option>
                  <option value="Sales">Sales</option>
                  <option value="Support">Support</option>
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Complaint">Complaint</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter follow-up description"
                />
                {errors.description && (
                  <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Scheduling */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <span>Scheduling</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scheduled Date *
                </label>
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => handleInputChange('scheduledDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.scheduledDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.scheduledDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scheduled Time *
                </label>
                <input
                  type="time"
                  value={formData.scheduledTime}
                  onChange={(e) => handleInputChange('scheduledTime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.scheduledTime && (
                  <p className="text-red-500 text-sm mt-1">{errors.scheduledTime}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Method
                </label>
                <select
                  value={formData.method}
                  onChange={(e) => handleInputChange('method', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Phone">Phone</option>
                  <option value="Email">Email</option>
                  <option value="Video Call">Video Call</option>
                  <option value="In Person">In Person</option>
                  <option value="WhatsApp">WhatsApp</option>
                </select>
              </div>
            </div>
          </div>

          {/* Priority and Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <span>Priority & Status</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(formData.priority)}`}>
                    {formData.priority} Priority
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(formData.status)}`}>
                    {formData.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Additional Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Outcome
                </label>
                <textarea
                  value={formData.expectedOutcome}
                  onChange={(e) => handleInputChange('expectedOutcome', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What do you expect to achieve from this follow-up?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Additional notes or instructions"
                />
              </div>
            </div>
          </div>

          {/* Form Actions with Enhanced Validation */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              {hasValidated && validationResult.warnings.length > 0 && (
                <div className="flex items-center space-x-2 text-yellow-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm">{validationResult.warnings.length} warning(s)</span>
                </div>
              )}
            </div>
            
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || isValidating || (hasValidated && !validationResult.isValid)}
                className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                  loading || isValidating || (hasValidated && !validationResult.isValid)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                {isValidating && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                <Save className="w-4 h-4" />
                <span>
                  {loading ? 'Saving...' : 
                   isValidating ? 'Validating...' : 
                   hasValidated && !validationResult.isValid ? 'Fix Errors to Submit' :
                   followUp ? 'Update Follow-Up' : 'Create Follow-Up'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FollowUpForm; 