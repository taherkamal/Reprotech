import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Upload, 
  X, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Tag, 
  Paperclip,
  Save,
  Send,
  Calculator
} from 'lucide-react';
import {
  ExpenseClaimFormData,
  ExpenseCategory,
  ExpensePriority,
  PaymentMethod,
  ExpenseValidationResult,
  ExpenseValidationError,
  ExpenseValidationWarning
} from '../types/expenseClaimTypes';
import { expenseClaimService } from '../services/expenseClaimService';
import { costCenterService } from '../../finance/services/costCenterService';
import { CostCenter } from '../../finance/types/costCenterTypes';

interface ExpenseClaimFormProps {
  onSubmit: (claim: ExpenseClaimFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<ExpenseClaimFormData>;
  isLoading?: boolean;
}

const ExpenseClaimForm: React.FC<ExpenseClaimFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<ExpenseClaimFormData>({
    category: ExpenseCategory.OTHER,
    subcategory: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
    businessPurpose: '',
    location: '',
    projectCode: '',
    clientCode: '',
    taxDeductible: false,
    currencyCode: 'SAR',
    originalAmount: undefined,
    originalCurrency: '',
    exchangeRate: 1,
    costCenterId: '',
    priority: ExpensePriority.NORMAL,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    bankAccountId: '',
    notes: '',
    tags: [],
    attachments: [],
    ...initialData
  });

  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [validation, setValidation] = useState<ExpenseValidationResult>({
    isValid: true,
    errors: [],
    warnings: []
  });
  const [isDraft, setIsDraft] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    loadCostCenters();
  }, []);

  const loadCostCenters = async () => {
    try {
      const centers = await costCenterService.getAllCostCenters();
      setCostCenters(centers);
    } catch (error) {
      console.error('Error loading cost centers:', error);
    }
  };

  const handleInputChange = (field: keyof ExpenseClaimFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...newFiles]
      }));
    }
  };

  const removeFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent, saveAsDraft = false) => {
    e.preventDefault();
    setIsDraft(saveAsDraft);

    try {
      if (!saveAsDraft) {
        // Validate form before final submission
        const validationResult = await validateForm();
        if (!validationResult.isValid) {
          setValidation(validationResult);
          return;
        }
      }

      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const validateForm = async (): Promise<ExpenseValidationResult> => {
    const errors: ExpenseValidationError[] = [];
    const warnings: ExpenseValidationWarning[] = [];

    // Basic validation
    if (!formData.category) {
      errors.push({ field: 'category', message: 'Category is required', code: 'REQUIRED' });
    }

    if (!formData.amount || formData.amount <= 0) {
      errors.push({ field: 'amount', message: 'Amount must be greater than 0', code: 'INVALID_AMOUNT' });
    }

    if (!formData.date) {
      errors.push({ field: 'date', message: 'Date is required', code: 'REQUIRED' });
    }

    if (!formData.description || formData.description.trim().length < 5) {
      errors.push({ field: 'description', message: 'Description must be at least 5 characters', code: 'MIN_LENGTH' });
    }

    if (!formData.businessPurpose || formData.businessPurpose.trim().length < 10) {
      errors.push({ field: 'businessPurpose', message: 'Business purpose must be at least 10 characters', code: 'MIN_LENGTH' });
    }

    // Business rules validation
    const config = expenseClaimService.getConfiguration();
    
    if (formData.amount > config.maxClaimAmount) {
      errors.push({ 
        field: 'amount', 
        message: `Amount cannot exceed ${config.maxClaimAmount} ${config.defaultCurrency}`, 
        code: 'AMOUNT_LIMIT' 
      });
    }

    if (formData.amount >= config.requireReceiptAmount && formData.attachments.length === 0) {
      errors.push({ 
        field: 'attachments', 
        message: `Receipt required for amounts ${config.requireReceiptAmount} ${config.defaultCurrency} and above`, 
        code: 'RECEIPT_REQUIRED' 
      });
    }

    if (config.requireCostCenter && !formData.costCenterId) {
      errors.push({ field: 'costCenterId', message: 'Cost center is required', code: 'REQUIRED' });
    }

    // Warnings
    if (formData.amount > config.autoApprovalAmount) {
      warnings.push({ 
        field: 'amount', 
        message: 'Amount requires manual approval', 
        code: 'MANUAL_APPROVAL',
        suggestion: 'Consider splitting into smaller amounts for faster approval'
      });
    }

    if (formData.date) {
      const expenseDate = new Date(formData.date);
      const daysDiff = Math.floor((Date.now() - expenseDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff > 30) {
        warnings.push({ 
          field: 'date', 
          message: 'Expense is older than 30 days', 
          code: 'OLD_EXPENSE',
          suggestion: 'Provide explanation for delayed submission'
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: formData.currencyCode,
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getErrorMessage = (field: string) => {
    const error = validation.errors.find(e => e.field === field);
    return error?.message;
  };

  const getWarningMessage = (field: string) => {
    const warning = validation.warnings.find(w => w.field === field);
    return warning?.message;
  };

  const hasError = (field: string) => {
    return validation.errors.some(e => e.field === field);
  };

  const hasWarning = (field: string) => {
    return validation.warnings.some(w => w.field === field);
  };

  const subcategoryOptions = {
    [ExpenseCategory.TRAVEL]: ['Flight', 'Hotel', 'Car Rental', 'Taxi', 'Train', 'Bus', 'Other'],
    [ExpenseCategory.MEALS]: ['Business Meal', 'Client Entertainment', 'Conference Meal', 'Team Lunch', 'Other'],
    [ExpenseCategory.SUPPLIES]: ['Office Supplies', 'Lab Equipment', 'Software', 'Books', 'Other'],
    [ExpenseCategory.TRAINING]: ['Course Fee', 'Certification', 'Conference', 'Workshop', 'Online Training', 'Other'],
    [ExpenseCategory.EQUIPMENT]: ['Computer', 'Mobile', 'Furniture', 'Lab Equipment', 'Other'],
    [ExpenseCategory.MEDICAL]: ['Health Insurance', 'Medical Checkup', 'Medication', 'Treatment', 'Other'],
    [ExpenseCategory.OTHER]: ['Miscellaneous']
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Submit Expense Claim</h2>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700 p-1"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value as ExpenseCategory)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                hasError('category') ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              {Object.values(ExpenseCategory).map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {hasError('category') && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {getErrorMessage('category')}
              </p>
            )}
          </div>

          {/* Subcategory */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subcategory
            </label>
            <select
              value={formData.subcategory || ''}
              onChange={(e) => handleInputChange('subcategory', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select subcategory</option>
              {(subcategoryOptions[formData.category] || []).map(sub => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Amount and Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  hasError('amount') ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
            </div>
            {formData.amount > 0 && (
              <p className="mt-1 text-sm text-gray-600">
                {formatCurrency(formData.amount)}
              </p>
            )}
            {hasError('amount') && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {getErrorMessage('amount')}
              </p>
            )}
            {hasWarning('amount') && (
              <p className="mt-1 text-sm text-yellow-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {getWarningMessage('amount')}
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expense Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  hasError('date') ? 'border-red-500' : 'border-gray-300'
                }`}
              />
            </div>
            {hasError('date') && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {getErrorMessage('date')}
              </p>
            )}
            {hasWarning('date') && (
              <p className="mt-1 text-sm text-yellow-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {getWarningMessage('date')}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError('description') ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Brief description of the expense"
          />
          {hasError('description') && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {getErrorMessage('description')}
            </p>
          )}
        </div>

        {/* Business Purpose */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Business Purpose *
          </label>
          <textarea
            value={formData.businessPurpose}
            onChange={(e) => handleInputChange('businessPurpose', e.target.value)}
            rows={3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError('businessPurpose') ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Explain how this expense benefits the business"
          />
          {hasError('businessPurpose') && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {getErrorMessage('businessPurpose')}
            </p>
          )}
        </div>

        {/* Cost Center */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cost Center *
          </label>
          <select
            value={formData.costCenterId || ''}
            onChange={(e) => handleInputChange('costCenterId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError('costCenterId') ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select cost center</option>
            {costCenters.map(center => (
              <option key={center.id} value={center.id}>
                {center.name} - {center.department}
              </option>
            ))}
          </select>
          {hasError('costCenterId') && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {getErrorMessage('costCenterId')}
            </p>
          )}
        </div>

        {/* Priority and Payment Method */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => handleInputChange('priority', e.target.value as ExpensePriority)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.values(ExpensePriority).map(priority => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <select
              value={formData.paymentMethod}
              onChange={(e) => handleInputChange('paymentMethod', e.target.value as PaymentMethod)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.values(PaymentMethod).map(method => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Attachments/Receipts
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center space-y-2"
            >
              <Upload className="w-8 h-8 text-gray-400" />
              <span className="text-sm text-gray-600">
                Click to upload or drag and drop
              </span>
              <span className="text-xs text-gray-500">
                PDF, DOC, JPG, PNG up to 10MB
              </span>
            </label>
          </div>
          
          {formData.attachments.length > 0 && (
            <div className="mt-4 space-y-2">
              {formData.attachments.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {hasError('attachments') && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {getErrorMessage('attachments')}
            </p>
          )}
        </div>

        {/* Advanced Options Toggle */}
        <div className="border-t pt-6">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800"
          >
            <span>Advanced Options</span>
            <div className={`transform transition-transform ${showAdvanced ? 'rotate-180' : ''}`}>
              ▼
            </div>
          </button>
        </div>

        {/* Advanced Options */}
        {showAdvanced && (
          <div className="space-y-6 border-t pt-6">
            {/* Location and Project */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="City, Country"
                  />
                </div>
              </div>

              {/* Project Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Code
                </label>
                <input
                  type="text"
                  value={formData.projectCode || ''}
                  onChange={(e) => handleInputChange('projectCode', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="PRJ-2025-001"
                />
              </div>
            </div>

            {/* Tax Deductible */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="taxDeductible"
                checked={formData.taxDeductible}
                onChange={(e) => handleInputChange('taxDeductible', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="taxDeductible" className="text-sm text-gray-700">
                This expense is tax deductible
              </label>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add tag"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any additional information about this expense"
              />
            </div>
          </div>
        )}

        {/* Validation Summary */}
        {(validation.errors.length > 0 || validation.warnings.length > 0) && (
          <div className="border-t pt-6">
            {validation.errors.length > 0 && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <h4 className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {validation.errors.map((error, index) => (
                    <li key={index} className="flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                      {error.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {validation.warnings.length > 0 && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <h4 className="text-sm font-medium text-yellow-800 mb-2">Warnings:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {validation.warnings.map((warning, index) => (
                    <li key={index} className="flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                      {warning.message}
                      {warning.suggestion && (
                        <span className="ml-2 text-yellow-600">• {warning.suggestion}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-between items-center pt-6 border-t">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={isLoading}
              className="px-4 py-2 text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>
            
            <button
              type="submit"
              disabled={isLoading || !validation.isValid}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>{isLoading ? 'Submitting...' : 'Submit Claim'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ExpenseClaimForm; 