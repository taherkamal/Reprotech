import React, { useState, useEffect } from 'react';
import { User, DollarSign, Calculator, Save, X, Edit3, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { SalaryStructure, CostCenter, PaymentMethod, COST_CENTERS, PAYMENT_METHOD_ICONS } from '../types/payrollTypes';
import { payrollService } from '../services/payrollService';

interface SalaryStructureEditorProps {
  selectedStructure?: SalaryStructure;
  onSave?: (structure: SalaryStructure) => void;
  onCancel?: () => void;
  isEditing?: boolean;
}

const SalaryStructureEditor: React.FC<SalaryStructureEditorProps> = ({
  selectedStructure,
  onSave,
  onCancel,
  isEditing = false
}) => {
  const [structures, setStructures] = useState<SalaryStructure[]>([]);
  const [editingStructure, setEditingStructure] = useState<SalaryStructure | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<SalaryStructure>>({
    employeeId: '',
    employeeName: '',
    department: '',
    position: '',
    costCenter: 'Veterinary',
    effectiveFrom: new Date().toISOString().split('T')[0],
    basicSalary: 0,
    housingAllowance: 0,
    transportationAllowance: 0,
    foodAllowance: 0,
    overtimeRate: 0,
    performanceBonusPercentage: 0,
    commissionRate: 0,
    incomeTaxRate: 10,
    gosiEmployeeRate: 10,
    insurancePremium: 0,
    paymentMethod: 'Bank_Transfer',
    bankAccountNumber: '',
    bankName: '',
    currency: 'SAR',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [showSalaryDetails, setShowSalaryDetails] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    loadStructures();
  }, []);

  useEffect(() => {
    if (selectedStructure) {
      setFormData(selectedStructure);
      setEditingStructure(selectedStructure);
      setShowForm(true);
    }
  }, [selectedStructure]);

  const loadStructures = async () => {
    try {
      const data = await payrollService.getSalaryStructures();
      setStructures(data);
    } catch (error) {
      console.error('Error loading salary structures:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      let savedStructure: SalaryStructure;
      
      if (editingStructure) {
        savedStructure = await payrollService.updateSalaryStructure(editingStructure.id, formData);
      } else {
        savedStructure = await payrollService.createSalaryStructure({
          ...formData,
          createdBy: 'current-user'
        } as Omit<SalaryStructure, 'id' | 'createdAt' | 'updatedAt'>);
      }
      
      await loadStructures();
      setShowForm(false);
      setEditingStructure(null);
      resetForm();
      
      if (onSave) {
        onSave(savedStructure);
      }
    } catch (error) {
      console.error('Error saving salary structure:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (structure: SalaryStructure) => {
    setEditingStructure(structure);
    setFormData(structure);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this salary structure?')) {
      try {
        // Note: Delete functionality would be implemented in the service
        await loadStructures();
      } catch (error) {
        console.error('Error deleting salary structure:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      employeeName: '',
      department: '',
      position: '',
      costCenter: 'Veterinary',
      effectiveFrom: new Date().toISOString().split('T')[0],
      basicSalary: 0,
      housingAllowance: 0,
      transportationAllowance: 0,
      foodAllowance: 0,
      overtimeRate: 0,
      performanceBonusPercentage: 0,
      commissionRate: 0,
      incomeTaxRate: 10,
      gosiEmployeeRate: 10,
      insurancePremium: 0,
      paymentMethod: 'Bank_Transfer',
      bankAccountNumber: '',
      bankName: '',
      currency: 'SAR',
      isActive: true
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStructure(null);
    resetForm();
    if (onCancel) {
      onCancel();
    }
  };

  const calculateTotalSalary = (structure: Partial<SalaryStructure>) => {
    return (structure.basicSalary || 0) + 
           (structure.housingAllowance || 0) + 
           (structure.transportationAllowance || 0) + 
           (structure.foodAllowance || 0);
  };

  const toggleSalaryDetails = (id: string) => {
    setShowSalaryDetails(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (showForm) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingStructure ? 'Edit Salary Structure' : 'Create Salary Structure'}
          </h3>
          <button
            onClick={handleCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">
          {/* Employee Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee ID
              </label>
              <input
                type="text"
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee Name
              </label>
              <input
                type="text"
                value={formData.employeeName}
                onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <input
                type="text"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cost Center
              </label>
              <select
                value={formData.costCenter}
                onChange={(e) => setFormData({ ...formData, costCenter: e.target.value as CostCenter })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {COST_CENTERS.map(center => (
                  <option key={center} value={center}>{center}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Effective From
              </label>
              <input
                type="date"
                value={formData.effectiveFrom}
                onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {/* Salary Components */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Salary Components</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Basic Salary (SAR)
                </label>
                <input
                  type="number"
                  value={formData.basicSalary}
                  onChange={(e) => setFormData({ ...formData, basicSalary: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Housing Allowance (SAR)
                </label>
                <input
                  type="number"
                  value={formData.housingAllowance}
                  onChange={(e) => setFormData({ ...formData, housingAllowance: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transportation Allowance (SAR)
                </label>
                <input
                  type="number"
                  value={formData.transportationAllowance}
                  onChange={(e) => setFormData({ ...formData, transportationAllowance: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Food Allowance (SAR)
                </label>
                <input
                  type="number"
                  value={formData.foodAllowance}
                  onChange={(e) => setFormData({ ...formData, foodAllowance: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Overtime Rate (SAR/hour)
                </label>
                <input
                  type="number"
                  value={formData.overtimeRate}
                  onChange={(e) => setFormData({ ...formData, overtimeRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Performance Bonus (%)
                </label>
                <input
                  type="number"
                  value={formData.performanceBonusPercentage}
                  onChange={(e) => setFormData({ ...formData, performanceBonusPercentage: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="bg-red-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Deductions</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Income Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={formData.incomeTaxRate}
                  onChange={(e) => setFormData({ ...formData, incomeTaxRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  GOSI Employee Rate (%)
                </label>
                <input
                  type="number"
                  value={formData.gosiEmployeeRate}
                  onChange={(e) => setFormData({ ...formData, gosiEmployeeRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Insurance Premium (SAR)
                </label>
                <input
                  type="number"
                  value={formData.insurancePremium}
                  onChange={(e) => setFormData({ ...formData, insurancePremium: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Payment Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(PAYMENT_METHOD_ICONS).map(([method, icon]) => (
                    <option key={method} value={method}>
                      {icon} {method.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Account Number
                </label>
                <input
                  type="text"
                  value={formData.bankAccountNumber}
                  onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Total Salary Preview */}
          <div className="bg-green-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-2">Salary Preview</h4>
            <div className="text-2xl font-bold text-green-600">
              Total Monthly Salary: {calculateTotalSalary(formData).toLocaleString()} SAR
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save Structure'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Salary Structure Management</h3>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Structure</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center">
            <User className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-blue-600">{structures.length}</div>
              <div className="text-sm text-gray-600">Total Structures</div>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-green-600">
                {structures.filter(s => s.isActive).length}
              </div>
              <div className="text-sm text-gray-600">Active Structures</div>
            </div>
          </div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4">
          <div className="flex items-center">
            <Calculator className="w-8 h-8 text-yellow-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {structures.length > 0 ? Math.round(structures.reduce((sum, s) => sum + calculateTotalSalary(s), 0) / structures.length).toLocaleString() : 0}
              </div>
              <div className="text-sm text-gray-600">Avg. Salary (SAR)</div>
            </div>
          </div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center">
            <Edit3 className="w-8 h-8 text-purple-600 mr-3" />
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {structures.reduce((sum, s) => sum + calculateTotalSalary(s), 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Payroll (SAR)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Salary Structures Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-4 py-2 text-left">Employee</th>
              <th className="border border-gray-200 px-4 py-2 text-left">Department</th>
              <th className="border border-gray-200 px-4 py-2 text-left">Cost Center</th>
              <th className="border border-gray-200 px-4 py-2 text-left">Total Salary</th>
              <th className="border border-gray-200 px-4 py-2 text-left">Payment Method</th>
              <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
              <th className="border border-gray-200 px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {structures.map((structure) => (
              <tr key={structure.id} className="hover:bg-gray-50">
                <td className="border border-gray-200 px-4 py-2">
                  <div>
                    <div className="font-medium">{structure.employeeName}</div>
                    <div className="text-sm text-gray-500">{structure.employeeId}</div>
                    <div className="text-sm text-gray-500">{structure.position}</div>
                  </div>
                </td>
                <td className="border border-gray-200 px-4 py-2">{structure.department}</td>
                <td className="border border-gray-200 px-4 py-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {structure.costCenter}
                  </span>
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {calculateTotalSalary(structure).toLocaleString()} SAR
                    </span>
                    <button
                      onClick={() => toggleSalaryDetails(structure.id)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      {showSalaryDetails[structure.id] ? 
                        <EyeOff className="w-4 h-4" /> : 
                        <Eye className="w-4 h-4" />
                      }
                    </button>
                  </div>
                  {showSalaryDetails[structure.id] && (
                    <div className="mt-2 text-sm text-gray-600">
                      <div>Basic: {structure.basicSalary.toLocaleString()} SAR</div>
                      <div>Housing: {structure.housingAllowance.toLocaleString()} SAR</div>
                      <div>Transport: {structure.transportationAllowance.toLocaleString()} SAR</div>
                      <div>Food: {structure.foodAllowance.toLocaleString()} SAR</div>
                      <div>Overtime Rate: {structure.overtimeRate} SAR/hr</div>
                    </div>
                  )}
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  <span className="flex items-center space-x-1">
                    <span>{PAYMENT_METHOD_ICONS[structure.paymentMethod]}</span>
                    <span className="text-sm">{structure.paymentMethod.replace('_', ' ')}</span>
                  </span>
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  <span className={`px-2 py-1 rounded-full text-sm ${
                    structure.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {structure.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(structure)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(structure.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {structures.length === 0 && (
        <div className="text-center py-12">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Salary Structures</h3>
          <p className="text-gray-500 mb-4">Create your first salary structure to get started.</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Create Structure
          </button>
        </div>
      )}
    </div>
  );
};

export default SalaryStructureEditor; 