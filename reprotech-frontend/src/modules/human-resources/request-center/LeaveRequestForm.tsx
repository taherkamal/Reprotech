import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, AlertCircle, CheckCircle, X } from 'lucide-react';
import { requestService } from '../services/requestService';
import { 
  RequestFormData, 
  LeaveBalance, 
  LEAVE_TYPES, 
  PRIORITY_LEVELS 
} from '../types/requestTypes';

interface LeaveRequestFormProps {
  onSubmit: (data: RequestFormData) => void;
  onCancel: () => void;
  employeeId: string;
  initialData?: Partial<RequestFormData>;
}

const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({
  onSubmit,
  onCancel,
  employeeId,
  initialData
}) => {
  const [formData, setFormData] = useState<RequestFormData>({
    type: 'Leave',
    subject: '',
    description: '',
    startDate: '',
    endDate: '',
    priority: 'Medium',
    metadata: {
      leaveType: 'Annual',
      totalDays: 0,
      remainingBalance: 0,
      coveringEmployee: ''
    },
    ...initialData
  });

  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [calculatedDays, setCalculatedDays] = useState(0);
  const [isWeekend, setIsWeekend] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBalanceDetails, setShowBalanceDetails] = useState(false);

  useEffect(() => {
    loadLeaveBalances();
  }, [employeeId]);

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      calculateLeaveDays();
    }
  }, [formData.startDate, formData.endDate]);

  const loadLeaveBalances = async () => {
    try {
      const balances = await requestService.getLeaveBalance(employeeId);
      setLeaveBalances(balances);
      
      // Update remaining balance for current leave type
      const currentBalance = balances.find(b => b.leaveType === formData.metadata?.leaveType);
      if (currentBalance) {
        setFormData(prev => ({
          ...prev,
          metadata: {
            ...prev.metadata,
            remainingBalance: currentBalance.remaining
          }
        }));
      }
    } catch (error) {
      console.error('Error loading leave balances:', error);
    }
  };

  const calculateLeaveDays = () => {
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
    
    // Calculate business days (excluding weekends)
    let businessDays = 0;
    const current = new Date(start);
    
    while (current <= end) {
      const dayOfWeek = current.getDay();
      // Saudi weekend is Friday (5) and Saturday (6)
      if (dayOfWeek !== 5 && dayOfWeek !== 6) {
        businessDays++;
      }
      current.setDate(current.getDate() + 1);
    }
    
    setCalculatedDays(businessDays);
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        totalDays: businessDays
      }
    }));
    
    // Check for weekend dates
    const startDayOfWeek = start.getDay();
    const endDayOfWeek = end.getDay();
    setIsWeekend(startDayOfWeek === 5 || startDayOfWeek === 6 || endDayOfWeek === 5 || endDayOfWeek === 6);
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
    
    if (!formData.metadata?.leaveType) {
      errors.leaveType = 'Leave type is required';
    }
    
    // Check leave balance
    const currentBalance = leaveBalances.find(b => b.leaveType === formData.metadata?.leaveType);
    if (currentBalance && calculatedDays > currentBalance.remaining) {
      errors.totalDays = `Insufficient balance. Available: ${currentBalance.remaining} days`;
    }
    
    // Advanced leave validation for certain types
    if (formData.metadata?.leaveType === 'Maternity' && calculatedDays > 90) {
      errors.totalDays = 'Maternity leave cannot exceed 90 days';
    }
    
    if (formData.metadata?.leaveType === 'Paternity' && calculatedDays > 3) {
      errors.totalDays = 'Paternity leave cannot exceed 3 days';
    }
    
    if (formData.metadata?.leaveType === 'Hajj' && calculatedDays > 21) {
      errors.totalDays = 'Hajj leave cannot exceed 21 days';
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
        const leaveTypeLabel = LEAVE_TYPES.find(t => t.value === formData.metadata?.leaveType)?.label;
        formData.subject = `${leaveTypeLabel} - ${formData.startDate} to ${formData.endDate}`;
      }
      
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeaveTypeChange = (leaveType: string) => {
    const balance = leaveBalances.find(b => b.leaveType === leaveType);
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        leaveType: leaveType as any,
        remainingBalance: balance?.remaining || 0
      }
    }));
  };

  const getCurrentBalance = () => {
    return leaveBalances.find(b => b.leaveType === formData.metadata?.leaveType);
  };

  const getLeaveTypeInfo = (leaveType: string) => {
    return LEAVE_TYPES.find(t => t.value === leaveType);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-blue-900">Leave Request</h3>
        </div>
        <p className="text-sm text-blue-700 mt-1">
          Submit your leave request with automatic balance calculation
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Leave Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Leave Type *
          </label>
          <select
            value={formData.metadata?.leaveType || ''}
            onChange={(e) => handleLeaveTypeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {LEAVE_TYPES.map(type => (
              <option key={type.value} value={type.value}>
                {type.label} ({type.allowance} days max)
              </option>
            ))}
          </select>
          {validationErrors.leaveType && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.leaveType}</p>
          )}
        </div>

        {/* Balance Information */}
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                Balance Information
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowBalanceDetails(!showBalanceDetails)}
              className="text-sm text-green-600 hover:text-green-700"
            >
              {showBalanceDetails ? 'Hide' : 'Show'} Details
            </button>
          </div>
          
          {(() => {
            const balance = getCurrentBalance();
            const typeInfo = getLeaveTypeInfo(formData.metadata?.leaveType || '');
            
            return (
              <div className="mt-2 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-green-700">Available Balance:</span>
                  <span className="font-medium text-green-800">
                    {balance?.remaining || 0} days
                  </span>
                </div>
                
                {showBalanceDetails && balance && (
                  <div className="text-sm text-green-700 space-y-1">
                    <div className="flex justify-between">
                      <span>Total Entitlement:</span>
                      <span>{balance.totalEntitlement} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Used:</span>
                      <span>{balance.used} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Carry Over:</span>
                      <span>{balance.carryOver} days</span>
                    </div>
                  </div>
                )}
                
                {typeInfo && (
                  <div className="text-sm text-green-700">
                    <span>Maximum Allowance: {typeInfo.allowance} days</span>
                  </div>
                )}
              </div>
            );
          })()}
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

        {/* Calculated Days */}
        {calculatedDays > 0 && (
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                Calculated Leave Days: {calculatedDays}
              </span>
            </div>
            
            {isWeekend && (
              <div className="mt-2 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-yellow-700">
                  Note: Selected dates include weekend days (Friday/Saturday)
                </span>
              </div>
            )}
            
            {validationErrors.totalDays && (
              <div className="mt-2 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-600">
                  {validationErrors.totalDays}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject *
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
            placeholder="Brief description of your leave request"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.subject && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.subject}</p>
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
            placeholder="Detailed reason for leave and any additional information"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {validationErrors.description && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.description}</p>
          )}
        </div>

        {/* Covering Employee */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Covering Employee
          </label>
          <div className="flex items-center space-x-2">
            <User className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={formData.metadata?.coveringEmployee || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, coveringEmployee: e.target.value }
              }))}
              placeholder="Name of colleague covering your responsibilities"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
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

export default LeaveRequestForm; 