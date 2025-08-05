import React, { useState, useEffect } from 'react';
import {
  Calculator,
  User,
  Calendar,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Plus,
  Minus,
  Edit,
  Save,
  RefreshCw,
  FileText,
  Eye,
  TrendingUp,
  TrendingDown,
  Info,
  Building,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  PiggyBank,
  Target,
  Award,
  Users,
  Briefcase,
  Home,
  Car,
  Smartphone,
  Coffee,
  Star,
  AlertTriangle,
  Ban
} from 'lucide-react';
import { payrollService } from '../services/payrollService';
import {
  SalaryStructure,
  PayrollRun,
  PayrollCalculation,
  PayrollAdjustment,
  PayrollValidation,
  GOSI_RATES,
  SAUDI_ALLOWANCE_TYPES
} from '../types/payrollTypes';

interface PayrollProcessorProps {
  employeeId?: string;
  period?: string;
  onPayrollProcessed?: (payrollRun: PayrollRun) => void;
  onViewPayslip?: (payrollRun: PayrollRun) => void;
}

const PayrollProcessor: React.FC<PayrollProcessorProps> = ({
  employeeId: initialEmployeeId,
  period: initialPeriod,
  onPayrollProcessed,
  onViewPayslip
}) => {
  const [employeeId, setEmployeeId] = useState(initialEmployeeId || '');
  const [period, setPeriod] = useState(initialPeriod || '2025-01');
  const [salaryStructure, setSalaryStructure] = useState<SalaryStructure | null>(null);
  const [calculation, setCalculation] = useState<PayrollCalculation | null>(null);
  const [adjustments, setAdjustments] = useState<PayrollAdjustment[]>([]);
  const [validations, setValidations] = useState<PayrollValidation[]>([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showAdjustmentForm, setShowAdjustmentForm] = useState(false);
  const [newAdjustment, setNewAdjustment] = useState({
    type: 'Bonus' as const,
    category: '',
    amount: 0,
    reason: '',
    description: ''
  });
  const [employees, setEmployees] = useState<SalaryStructure[]>([]);

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (employeeId) {
      calculatePayroll();
    }
  }, [employeeId, period]);

  const loadEmployees = async () => {
    try {
      const structures = await payrollService.getAllSalaryStructures();
      setEmployees(structures);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const calculatePayroll = async () => {
    if (!employeeId) return;

    setLoading(true);
    try {
      const [structure, calc, validationResults] = await Promise.all([
        payrollService.getSalaryStructure(employeeId),
        payrollService.calculatePayroll(employeeId, period),
        payrollService.validatePayroll(employeeId, period)
      ]);

      setSalaryStructure(structure);
      setCalculation(calc);
      setValidations(validationResults);
    } catch (error) {
      console.error('Error calculating payroll:', error);
      alert('Error calculating payroll. Please check attendance and salary structure data.');
    } finally {
      setLoading(false);
    }
  };

  const processPayroll = async () => {
    if (!employeeId || !calculation) return;

    setProcessing(true);
    try {
      const payrollRun = await payrollService.generatePayroll(employeeId, period);
      
      // Apply adjustments if any
      if (adjustments.length > 0) {
        payrollRun.adjustments = [...adjustments];
        // Recalculate with adjustments
        const adjustmentTotal = adjustments.reduce((sum, adj) => {
          return adj.type === 'Bonus' || adj.type === 'Allowance' || adj.type === 'Reimbursement'
            ? sum + adj.amount
            : sum - adj.amount;
        }, 0);
        
        payrollRun.calculation.netSalary += adjustmentTotal;
      }

      onPayrollProcessed?.(payrollRun);
      alert('Payroll processed successfully!');
      
      // Reset form
      setCalculation(null);
      setAdjustments([]);
      setValidations([]);
      
    } catch (error) {
      console.error('Error processing payroll:', error);
      alert('Error processing payroll');
    } finally {
      setProcessing(false);
    }
  };

  const addAdjustment = () => {
    if (!newAdjustment.category || !newAdjustment.amount) return;

    const adjustment: PayrollAdjustment = {
      id: `ADJ-${Date.now()}`,
      employeeId,
      type: newAdjustment.type,
      category: newAdjustment.category,
      amount: newAdjustment.amount,
      reason: newAdjustment.reason,
      description: newAdjustment.description,
      isRecurring: false,
      approvedBy: 'HR Admin',
      createdAt: new Date().toISOString()
    };

    setAdjustments([...adjustments, adjustment]);
    setNewAdjustment({
      type: 'Bonus',
      category: '',
      amount: 0,
      reason: '',
      description: ''
    });
    setShowAdjustmentForm(false);
  };

  const removeAdjustment = (adjustmentId: string) => {
    setAdjustments(adjustments.filter(adj => adj.id !== adjustmentId));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getValidationIcon = (type: 'Error' | 'Warning' | 'Info') => {
    switch (type) {
      case 'Error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'Warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'Info':
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const calculateAdjustmentTotal = () => {
    return adjustments.reduce((sum, adj) => {
      return adj.type === 'Bonus' || adj.type === 'Allowance' || adj.type === 'Reimbursement'
        ? sum + adj.amount
        : sum - adj.amount;
    }, 0);
  };

  const getFinalNetPay = () => {
    if (!calculation) return 0;
    return calculation.netSalary + calculateAdjustmentTotal();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payroll Processor</h1>
            <p className="text-gray-600">Process individual employee payroll with attendance integration</p>
          </div>
          <div className="flex items-center space-x-4">
            <Calculator className="h-8 w-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Employee and Period Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Employee Selection</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.employeeName} - {emp.department}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pay Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="2025-01">January 2025</option>
              <option value="2024-12">December 2024</option>
              <option value="2024-11">November 2024</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex space-x-4">
          <button
            onClick={calculatePayroll}
            disabled={!employeeId || loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Calculate Payroll</span>
          </button>
        </div>
      </div>

      {/* Validations */}
      {validations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Validation Results</h2>
          <div className="space-y-2">
            {validations.map((validation, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                {getValidationIcon(validation.validationType)}
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{validation.message}</p>
                  {validation.suggestedAction && (
                    <p className="text-sm text-gray-600 mt-1">{validation.suggestedAction}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Employee Information */}
      {salaryStructure && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Employee Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{salaryStructure.employeeName}</p>
                <p className="text-sm text-gray-600">{salaryStructure.employeeId}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Building className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{salaryStructure.department}</p>
                <p className="text-sm text-gray-600">{salaryStructure.position}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Briefcase className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{salaryStructure.contractType}</p>
                <p className="text-sm text-gray-600">Contract Type</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Salary Calculation */}
      {calculation && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Salary Calculation</h2>
          
          {/* Earnings */}
          <div className="mb-6">
            <h3 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <TrendingUp className="h-5 w-5 text-green-500 mr-2" />
              Earnings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-900">Basic Salary</span>
                </div>
                <span className="text-sm font-bold text-green-600">{formatCurrency(calculation.baseSalary)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Home className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-900">Housing Allowance</span>
                </div>
                <span className="text-sm font-bold text-blue-600">{formatCurrency(calculation.housingAllowance)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Car className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium text-gray-900">Transport</span>
                </div>
                <span className="text-sm font-bold text-purple-600">{formatCurrency(calculation.transportAllowance)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Smartphone className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm font-medium text-gray-900">Mobile</span>
                </div>
                <span className="text-sm font-bold text-indigo-600">{formatCurrency(calculation.mobileAllowance)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Coffee className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm font-medium text-gray-900">Meal</span>
                </div>
                <span className="text-sm font-bold text-yellow-600">{formatCurrency(calculation.mealAllowance)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-medium text-gray-900">Overtime</span>
                </div>
                <span className="text-sm font-bold text-emerald-600">{formatCurrency(calculation.overtimePay)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4 text-pink-600" />
                  <span className="text-sm font-medium text-gray-900">Bonuses</span>
                </div>
                <span className="text-sm font-bold text-pink-600">{formatCurrency(calculation.bonuses)}</span>
              </div>
            </div>
            <div className="mt-4 p-4 bg-green-100 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-green-800">Gross Salary</span>
                <span className="text-lg font-bold text-green-800">{formatCurrency(calculation.grossSalary)}</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="mb-6">
            <h3 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <TrendingDown className="h-5 w-5 text-red-500 mr-2" />
              Deductions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-gray-900">GOSI Employee</span>
                </div>
                <span className="text-sm font-bold text-red-600">{formatCurrency(calculation.gosiEmployee)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <PiggyBank className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium text-gray-900">Medical Insurance</span>
                </div>
                <span className="text-sm font-bold text-orange-600">{formatCurrency(calculation.medicalInsurance)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Award className="h-4 w-4 text-cyan-600" />
                  <span className="text-sm font-medium text-gray-900">Life Insurance</span>
                </div>
                <span className="text-sm font-bold text-cyan-600">{formatCurrency(calculation.lifeInsurance)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">Late Penalties</span>
                </div>
                <span className="text-sm font-bold text-gray-600">{formatCurrency(calculation.latePenalties)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Ban className="h-4 w-4 text-stone-600" />
                  <span className="text-sm font-medium text-gray-900">Absent Deduction</span>
                </div>
                <span className="text-sm font-bold text-stone-600">{formatCurrency(calculation.absentDeductions)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Minus className="h-4 w-4 text-slate-600" />
                  <span className="text-sm font-medium text-gray-900">Leave Deduction</span>
                </div>
                <span className="text-sm font-bold text-slate-600">{formatCurrency(calculation.leaveDeductions)}</span>
              </div>
            </div>
            <div className="mt-4 p-4 bg-red-100 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-red-800">Total Deductions</span>
                <span className="text-lg font-bold text-red-800">{formatCurrency(calculation.totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Working Days Summary */}
          <div className="mb-6">
            <h3 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <Calendar className="h-5 w-5 text-blue-500 mr-2" />
              Working Days Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{calculation.totalWorkingDays}</div>
                <div className="text-sm text-gray-600">Total Working Days</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{calculation.workedDays}</div>
                <div className="text-sm text-gray-600">Worked Days</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{Math.round(calculation.workingDaysRatio * 100)}%</div>
                <div className="text-sm text-gray-600">Attendance Rate</div>
              </div>
            </div>
          </div>

          {/* Net Salary */}
          <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Net Salary</h3>
                  <p className="text-sm text-gray-600">After all deductions</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">{formatCurrency(calculation.netSalary)}</div>
                <div className="text-sm text-gray-600">SAR</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Adjustments */}
      {calculation && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Adjustments</h2>
            <button
              onClick={() => setShowAdjustmentForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Adjustment</span>
            </button>
          </div>

          {/* Adjustment Form */}
          {showAdjustmentForm && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-md font-medium text-gray-900 mb-3">Add New Adjustment</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={newAdjustment.type}
                    onChange={(e) => setNewAdjustment({...newAdjustment, type: e.target.value as any})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Bonus">Bonus</option>
                    <option value="Deduction">Deduction</option>
                    <option value="Allowance">Allowance</option>
                    <option value="Penalty">Penalty</option>
                    <option value="Reimbursement">Reimbursement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={newAdjustment.category}
                    onChange={(e) => setNewAdjustment({...newAdjustment, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Performance Bonus, Overtime Adjustment"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (SAR)</label>
                  <input
                    type="number"
                    value={newAdjustment.amount}
                    onChange={(e) => setNewAdjustment({...newAdjustment, amount: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                  <input
                    type="text"
                    value={newAdjustment.reason}
                    onChange={(e) => setNewAdjustment({...newAdjustment, reason: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Brief reason for adjustment"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newAdjustment.description}
                    onChange={(e) => setNewAdjustment({...newAdjustment, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={2}
                    placeholder="Detailed description"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 mt-4">
                <button
                  onClick={() => setShowAdjustmentForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={addAdjustment}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Adjustment
                </button>
              </div>
            </div>
          )}

          {/* Adjustments List */}
          {adjustments.length > 0 ? (
            <div className="space-y-2">
              {adjustments.map((adjustment) => (
                <div key={adjustment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        adjustment.type === 'Bonus' || adjustment.type === 'Allowance' || adjustment.type === 'Reimbursement'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {adjustment.type}
                      </span>
                      <span className="font-medium text-gray-900">{adjustment.category}</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{adjustment.reason}</div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`font-bold ${
                      adjustment.type === 'Bonus' || adjustment.type === 'Allowance' || adjustment.type === 'Reimbursement'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {adjustment.type === 'Bonus' || adjustment.type === 'Allowance' || adjustment.type === 'Reimbursement'
                        ? '+' : '-'}{formatCurrency(adjustment.amount)}
                    </span>
                    <button
                      onClick={() => removeAdjustment(adjustment.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Plus className="mx-auto h-8 w-8 text-gray-400 mb-2" />
              <p>No adjustments added</p>
            </div>
          )}

          {/* Final Net Pay with Adjustments */}
          {(adjustments.length > 0 || calculation) && (
            <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Final Net Pay</h3>
                  <p className="text-sm text-gray-600">
                    Including {adjustments.length} adjustment{adjustments.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-600">{formatCurrency(getFinalNetPay())}</div>
                  {adjustments.length > 0 && (
                    <div className="text-sm text-gray-600">
                      Adjustments: {formatCurrency(calculateAdjustmentTotal())}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {calculation && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Process Payroll</h2>
              <p className="text-gray-600">Complete the payroll processing for this employee</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={processPayroll}
                disabled={processing || validations.some(v => v.validationType === 'Error')}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Process Payroll</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollProcessor; 