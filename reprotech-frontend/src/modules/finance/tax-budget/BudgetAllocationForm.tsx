import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Building2, 
  Truck, 
  Calendar, 
  Save, 
  X, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Calculator
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { budgetService } from '../services/budgetService';
import { costCenterService } from '../services/costCenterService';
import { 
  BudgetAllocation, 
  BudgetCreateRequest, 
  BudgetValidationError, 
  BudgetValidationWarning 
} from '../types/budgetTypes';

interface BudgetAllocationFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (budget: BudgetAllocation) => void;
  editingBudget?: BudgetAllocation | null;
  mode?: 'create' | 'edit';
}

interface FormData {
  entityType: 'Supplier' | 'CostCenter';
  entityId: string;
  entityName: string;
  period: 'Monthly' | 'Yearly';
  month?: string;
  year: number;
  amount: number;
  notes: string;
}

export const BudgetAllocationForm: React.FC<BudgetAllocationFormProps> = ({
  isOpen,
  onClose,
  onSave,
  editingBudget,
  mode = 'create'
}) => {
  const [formData, setFormData] = useState<FormData>({
    entityType: 'CostCenter',
    entityId: '',
    entityName: '',
    period: 'Monthly',
    month: new Date().toISOString().slice(0, 7),
    year: new Date().getFullYear(),
    amount: 0,
    notes: ''
  });

  const [costCenters, setCostCenters] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<BudgetValidationError[]>([]);
  const [warnings, setWarnings] = useState<BudgetValidationWarning[]>([]);
  const [showValidation, setShowValidation] = useState(false);

  // Mock suppliers data - in real app this would come from suppliers service
  const mockSuppliers = [
    { id: 'SUP-001', name: 'VetTech Supplies Ltd', category: 'Medical Equipment' },
    { id: 'SUP-002', name: 'Saudi Pharmaceuticals Co', category: 'Pharmaceuticals' },
    { id: 'SUP-003', name: 'Gulf Lab Equipment', category: 'Laboratory' },
    { id: 'SUP-004', name: 'Reprotech Solutions Inc', category: 'Software & Services' },
    { id: 'SUP-005', name: 'Al-Riyadh Veterinary Supplies', category: 'General Supplies' }
  ];

  useEffect(() => {
    if (isOpen) {
      loadData();
      if (editingBudget && mode === 'edit') {
        setFormData({
          entityType: editingBudget.entityType,
          entityId: editingBudget.entityId,
          entityName: editingBudget.entityName,
          period: editingBudget.period,
          month: editingBudget.month,
          year: editingBudget.year,
          amount: editingBudget.amount,
          notes: editingBudget.notes || ''
        });
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingBudget, mode]);

  const loadData = async () => {
    try {
      const [costCenterData] = await Promise.all([
        costCenterService.getActiveCostCenters()
      ]);
      setCostCenters(costCenterData);
      setSuppliers(mockSuppliers);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      entityType: 'CostCenter',
      entityId: '',
      entityName: '',
      period: 'Monthly',
      month: new Date().toISOString().slice(0, 7),
      year: new Date().getFullYear(),
      amount: 0,
      notes: ''
    });
    setErrors([]);
    setWarnings([]);
    setShowValidation(false);
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-update entity name when entity is selected
    if (field === 'entityId') {
      const entities = formData.entityType === 'CostCenter' ? costCenters : suppliers;
      const selectedEntity = entities.find(e => e.id === value);
      if (selectedEntity) {
        setFormData(prev => ({ ...prev, entityName: selectedEntity.name }));
      }
    }
    
    // Clear month when period is yearly
    if (field === 'period' && value === 'Yearly') {
      setFormData(prev => ({ ...prev, month: undefined }));
    }
    
    // Set current month when period is monthly
    if (field === 'period' && value === 'Monthly') {
      setFormData(prev => ({ ...prev, month: new Date().toISOString().slice(0, 7) }));
    }
    
    // Clear validation when user makes changes
    if (showValidation) {
      setErrors([]);
      setWarnings([]);
      setShowValidation(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: BudgetValidationError[] = [];
    
    if (!formData.entityId) {
      newErrors.push({
        budgetId: '',
        entityName: '',
        message: 'Please select an entity',
        errorCode: 'MISSING_ENTITY',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      });
    }
    
    if (!formData.amount || formData.amount <= 0) {
      newErrors.push({
        budgetId: '',
        entityName: '',
        message: 'Budget amount must be greater than 0',
        errorCode: 'INVALID_AMOUNT',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      });
    }
    
    if (formData.period === 'Monthly' && !formData.month) {
      newErrors.push({
        budgetId: '',
        entityName: '',
        message: 'Month is required for monthly budgets',
        errorCode: 'MISSING_MONTH',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      });
    }
    
    if (!formData.year || formData.year < 2020 || formData.year > 2030) {
      newErrors.push({
        budgetId: '',
        entityName: '',
        message: 'Please enter a valid year (2020-2030)',
        errorCode: 'INVALID_YEAR',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      });
    }
    
    // Warnings
    const newWarnings: BudgetValidationWarning[] = [];
    
    if (formData.amount > 100000) {
      newWarnings.push({
        budgetId: '',
        entityName: '',
        message: 'Large budget amount - consider manager approval',
        severity: 'Medium',
        threshold: 100000,
        impact: formData.amount
      });
    }
    
    if (formData.amount > 500000) {
      newWarnings.push({
        budgetId: '',
        entityName: '',
        message: 'Very large budget amount - requires executive approval',
        severity: 'High',
        threshold: 500000,
        impact: formData.amount
      });
    }
    
    setErrors(newErrors);
    setWarnings(newWarnings);
    setShowValidation(true);
    
    return newErrors.length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      if (mode === 'edit' && editingBudget) {
        // In a real app, this would call budgetService.updateBudget
        const updatedBudget: BudgetAllocation = {
          ...editingBudget,
          entityType: formData.entityType,
          entityId: formData.entityId,
          entityName: formData.entityName,
          period: formData.period,
          month: formData.month,
          year: formData.year,
          amount: formData.amount,
          remaining: formData.amount - editingBudget.committed,
          notes: formData.notes,
          updatedAt: new Date().toISOString(),
          updatedBy: 'current-user'
        };
        onSave(updatedBudget);
      } else {
        const request: BudgetCreateRequest = {
          entityType: formData.entityType,
          entityId: formData.entityId,
          period: formData.period,
          month: formData.month,
          year: formData.year,
          amount: formData.amount,
          notes: formData.notes
        };
        
        const response = await budgetService.createBudget(request);
        
        if (response.success && response.budget) {
          onSave(response.budget);
        } else {
          setErrors(response.errors || []);
          setWarnings(response.warnings || []);
          setShowValidation(true);
          setIsLoading(false);
          return;
        }
      }
      
      onClose();
    } catch (error) {
      console.error('Error saving budget:', error);
      setErrors([{
        budgetId: '',
        entityName: '',
        message: 'Failed to save budget. Please try again.',
        errorCode: 'SAVE_ERROR',
        impact: 0,
        canOverride: false,
        requiresApproval: false
      }]);
      setShowValidation(true);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {mode === 'edit' ? 'Edit Budget Allocation' : 'Create Budget Allocation'}
              </h2>
              <p className="text-sm text-gray-600">
                {mode === 'edit' ? 'Update existing budget allocation' : 'Assign budget to supplier or cost center'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Entity Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Budget Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleInputChange('entityType', 'CostCenter')}
                className={`p-4 border-2 rounded-lg flex items-center gap-3 transition-all ${
                  formData.entityType === 'CostCenter'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Building2 className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Cost Center</div>
                  <div className="text-sm text-gray-500">Department or service unit</div>
                </div>
              </button>
              
              <button
                type="button"
                onClick={() => handleInputChange('entityType', 'Supplier')}
                className={`p-4 border-2 rounded-lg flex items-center gap-3 transition-all ${
                  formData.entityType === 'Supplier'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Truck className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Supplier</div>
                  <div className="text-sm text-gray-500">External vendor or service provider</div>
                </div>
              </button>
            </div>
          </div>

          {/* Entity Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {formData.entityType === 'CostCenter' ? 'Cost Center' : 'Supplier'}
            </label>
            <select
              value={formData.entityId}
              onChange={(e) => handleInputChange('entityId', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select {formData.entityType === 'CostCenter' ? 'cost center' : 'supplier'}</option>
              {(formData.entityType === 'CostCenter' ? costCenters : suppliers).map((entity) => (
                <option key={entity.id} value={entity.id}>
                  {entity.name} {entity.code ? `(${entity.code})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Period Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Budget Period
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleInputChange('period', 'Monthly')}
                className={`p-3 border-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
                  formData.period === 'Monthly'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Calendar className="h-4 w-4" />
                Monthly
              </button>
              
              <button
                type="button"
                onClick={() => handleInputChange('period', 'Yearly')}
                className={`p-3 border-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
                  formData.period === 'Yearly'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Calendar className="h-4 w-4" />
                Yearly
              </button>
            </div>
          </div>

          {/* Date Selection */}
          <div className="grid grid-cols-2 gap-4">
            {formData.period === 'Monthly' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Month
                </label>
                <input
                  type="month"
                  value={formData.month || ''}
                  onChange={(e) => handleInputChange('month', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => handleInputChange('year', parseInt(e.target.value) || new Date().getFullYear())}
                min="2020"
                max="2030"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Budget Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Budget Amount (SAR)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="number"
                value={formData.amount || ''}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                min="0"
                step="100"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            {formData.amount > 0 && (
              <p className="text-sm text-gray-500 mt-1">
                Formatted: {formatCurrency(formData.amount)}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Add any additional notes or comments about this budget allocation..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Validation Messages */}
          {showValidation && (errors.length > 0 || warnings.length > 0) && (
            <div className="space-y-3">
              {/* Errors */}
              {errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-800">Please fix the following errors:</h4>
                      <ul className="mt-2 space-y-1">
                        {errors.map((error, index) => (
                          <li key={index} className="text-sm text-red-700">• {error.message}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Warnings */}
              {warnings.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Please note:</h4>
                      <ul className="mt-2 space-y-1">
                        {warnings.map((warning, index) => (
                          <li key={index} className="text-sm text-yellow-700">• {warning.message}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Budget Summary */}
          {formData.amount > 0 && formData.entityName && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Calculator className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800">Budget Summary</h4>
                  <div className="mt-2 space-y-1 text-sm text-blue-700">
                    <div>Entity: <span className="font-medium">{formData.entityName}</span></div>
                    <div>Period: <span className="font-medium">{formData.period}</span></div>
                    {formData.period === 'Monthly' && formData.month && (
                      <div>Month: <span className="font-medium">{new Date(formData.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span></div>
                    )}
                    {formData.period === 'Yearly' && (
                      <div>Year: <span className="font-medium">{formData.year}</span></div>
                    )}
                    <div>Amount: <span className="font-medium">{formatCurrency(formData.amount)}</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <Button
            onClick={onClose}
            variant="secondary"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            disabled={isLoading || (!formData.entityId || !formData.amount)}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {mode === 'edit' ? 'Update Budget' : 'Create Budget'}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BudgetAllocationForm; 