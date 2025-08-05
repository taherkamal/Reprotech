import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Users,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Clock,
  Download,
  FileText,
  Building,
  TrendingUp,
  ChevronDown,
  Filter,
  Search,
  Play,
  Loader2,
  Link,
  Database
} from 'lucide-react';
import {
  PayrollRun,
  PayrollStatus,
  EmployeeContract,
  EmployeeAttendanceRecord,
  PerformanceBonusData,
  PayrollValidation,
  BulkPayrollRequest
} from '../types/payrollTypes';
import { ledgerService } from '../../finance/services/ledgerService';

interface PayrollGenerationFormProps {
  onGenerate?: (payrollData: BulkPayrollRequest) => void;
  onPreview?: (employeeId: string) => void;
}

interface EmployeePayrollPreview {
  employeeId: string;
  employeeName: string;
  department: string;
  grossSalary: number;
  netSalary: number;
  deductions: number;
  bonuses: number;
  status: PayrollStatus;
  validations: PayrollValidation[];
}

const PayrollGenerationForm: React.FC<PayrollGenerationFormProps> = ({
  onGenerate,
  onPreview
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [autoApprove, setAutoApprove] = useState(false);
  const [syncWithFinance, setSyncWithFinance] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [financeSync, setFinanceSync] = useState({
    enabled: true,
    createJournalEntry: true,
    updateLedger: true,
    costCenter: 'HR-001'
  });
  
  const [employees, setEmployees] = useState<EmployeePayrollPreview[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [validations, setValidations] = useState<PayrollValidation[]>([]);
  const [payrollSummary, setPayrollSummary] = useState({
    totalEmployees: 0,
    totalGross: 0,
    totalNet: 0,
    totalDeductions: 0,
    totalBonuses: 0
  });

  useEffect(() => {
    loadEmployeeData();
    loadDepartments();
  }, [selectedPeriod]);

  const loadEmployeeData = async () => {
    try {
      // Mock data - in real app, fetch from API
      const mockEmployees: EmployeePayrollPreview[] = [
        {
          employeeId: 'EMP-001',
          employeeName: 'Dr. Sarah Johnson',
          department: 'Veterinary Services',
          grossSalary: 18000,
          netSalary: 15300,
          deductions: 2700,
          bonuses: 1500,
          status: 'Draft',
          validations: []
        },
        {
          employeeId: 'EMP-002',
          employeeName: 'Ahmed Al-Mansouri',
          department: 'Laboratory',
          grossSalary: 15000,
          netSalary: 12750,
          deductions: 2250,
          bonuses: 800,
          status: 'Draft',
          validations: [
            {
              employeeId: 'EMP-002',
              employeeName: 'Ahmed Al-Mansouri',
              validationType: 'Warning',
              message: 'Missing attendance data for 3 days',
              field: 'attendance',
              suggestedAction: 'Review attendance records'
            }
          ]
        },
        {
          employeeId: 'EMP-003',
          employeeName: 'Maria Rodriguez',
          department: 'Administration',
          grossSalary: 12000,
          netSalary: 10200,
          deductions: 1800,
          bonuses: 600,
          status: 'Draft',
          validations: []
        },
        {
          employeeId: 'EMP-004',
          employeeName: 'Omar Hassan',
          department: 'Field Operations',
          grossSalary: 16000,
          netSalary: 13600,
          deductions: 2400,
          bonuses: 1200,
          status: 'Draft',
          validations: [
            {
              employeeId: 'EMP-004',
              employeeName: 'Omar Hassan',
              validationType: 'Error',
              message: 'Contract not found',
              field: 'contract',
              suggestedAction: 'Update employee contract'
            }
          ]
        },
        {
          employeeId: 'EMP-005',
          employeeName: 'Lisa Chen',
          department: 'Research & Development',
          grossSalary: 20000,
          netSalary: 17000,
          deductions: 3000,
          bonuses: 2000,
          status: 'Draft',
          validations: []
        }
      ];

      setEmployees(mockEmployees);
      calculateSummary(mockEmployees);
      validatePayrollData(mockEmployees);
    } catch (error) {
      console.error('Error loading employee data:', error);
    }
  };

  const loadDepartments = async () => {
    // Mock departments
    const mockDepartments = [
      'Veterinary Services',
      'Laboratory',
      'Administration',
      'Field Operations',
      'Research & Development'
    ];
    setDepartments(mockDepartments);
  };

  const calculateSummary = (employeeData: EmployeePayrollPreview[]) => {
    const summary = employeeData.reduce((acc, emp) => {
      acc.totalEmployees += 1;
      acc.totalGross += emp.grossSalary;
      acc.totalNet += emp.netSalary;
      acc.totalDeductions += emp.deductions;
      acc.totalBonuses += emp.bonuses;
      return acc;
    }, {
      totalEmployees: 0,
      totalGross: 0,
      totalNet: 0,
      totalDeductions: 0,
      totalBonuses: 0
    });

    setPayrollSummary(summary);
  };

  const validatePayrollData = (employeeData: EmployeePayrollPreview[]) => {
    const allValidations = employeeData.flatMap(emp => emp.validations);
    setValidations(allValidations);
  };

  const getFilteredEmployees = () => {
    return employees.filter(emp => {
      const matchesSearch = emp.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = selectedDepartments.length === 0 || 
                               selectedDepartments.includes(emp.department);
      
      return matchesSearch && matchesDepartment;
    });
  };

  const handleDepartmentToggle = (department: string) => {
    setSelectedDepartments(prev => 
      prev.includes(department)
        ? prev.filter(d => d !== department)
        : [...prev, department]
    );
  };

  const handleEmployeeToggle = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSelectAll = () => {
    const filteredEmployees = getFilteredEmployees();
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredEmployees.map(emp => emp.employeeId));
    }
  };

  const handleGeneratePayroll = async () => {
    if (selectedEmployees.length === 0) {
      alert('Please select at least one employee');
      return;
    }

    setIsGenerating(true);
    
    try {
      const payrollRequest: BulkPayrollRequest = {
        period: selectedPeriod,
        employeeIds: selectedEmployees,
        departments: selectedDepartments.length > 0 ? selectedDepartments : undefined,
        includeInactive,
        autoApprove,
        syncWithFinance,
        notes: `Bulk payroll generation for ${selectedPeriod}`
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onGenerate?.(payrollRequest);
      
      // Update status for selected employees
      const processedEmployees = employees.filter(emp => selectedEmployees.includes(emp.employeeId));
      
      // Sync with Finance Ledger if enabled
      if (syncWithFinance && financeSync.enabled) {
        await syncPayrollToFinance(processedEmployees);
      }
      
      setEmployees(prev => prev.map(emp => 
        selectedEmployees.includes(emp.employeeId)
          ? { ...emp, status: 'Calculated' as PayrollStatus }
          : emp
      ));

    } catch (error) {
      console.error('Error generating payroll:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const syncPayrollToFinance = async (employees: EmployeePayrollPreview[]) => {
    try {
      const [year, month] = selectedPeriod.split('-');
      const payrollDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      
      for (const employee of employees) {
        // Create ledger entry for each employee
        const ledgerEntry = {
          entityType: "Employee" as const,
          entityName: employee.employeeName,
          reference: `PR-${selectedPeriod}-${employee.employeeId}`,
          service: "Salary",
          description: `Monthly Salary - ${employee.employeeName} (${employee.department})`,
          debit: employee.netSalary,
          credit: 0,
          date: payrollDate.toISOString().split('T')[0],
          status: "Paid" as const,
          balance: employee.netSalary,
          costCenterId: financeSync.costCenter
        };

        await ledgerService.addLedgerEntry(ledgerEntry);
      }
      
      console.log(`✅ Synced ${employees.length} payroll entries to Finance Ledger`);
    } catch (error) {
      console.error('Error syncing payroll to finance:', error);
      alert('Warning: Payroll processed but finance sync failed');
    }
  };

  const getStatusColor = (status: PayrollStatus) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Calculated': return 'bg-blue-100 text-blue-800';
      case 'Pending Approval': return 'bg-yellow-100 text-yellow-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Paid': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getValidationIcon = (type: string) => {
    switch (type) {
      case 'Error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'Warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default: return <CheckCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const filteredEmployees = getFilteredEmployees();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Generate Payroll</h2>
              <p className="text-gray-600">Create monthly payroll for employees</p>
            </div>
          </div>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payroll Period
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="month"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Departments
            </label>
            <div className="relative">
              <select
                value=""
                onChange={(e) => e.target.value && handleDepartmentToggle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>

          <div className="flex items-center space-x-4 pt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={includeInactive}
                onChange={(e) => setIncludeInactive(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Include Inactive</span>
            </label>
          </div>

          <div className="flex items-center space-x-4 pt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={autoApprove}
                onChange={(e) => setAutoApprove(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Auto Approve</span>
            </label>
          </div>
        </div>

        {/* Finance Integration Settings */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Database className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Finance Ledger Integration</h3>
            </div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={syncWithFinance}
                onChange={(e) => setSyncWithFinance(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm font-medium text-gray-700">Sync with Finance Ledger</span>
            </label>
          </div>
          
          {syncWithFinance && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cost Center
                </label>
                <select
                  value={financeSync.costCenter}
                  onChange={(e) => setFinanceSync(prev => ({ ...prev, costCenter: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="HR-001">HR Department</option>
                  <option value="ADMIN-001">Administration</option>
                  <option value="OPS-001">Operations</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-4 pt-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={financeSync.createJournalEntry}
                    onChange={(e) => setFinanceSync(prev => ({ ...prev, createJournalEntry: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Create Journal Entry</span>
                </label>
              </div>

              <div className="flex items-center space-x-4 pt-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={financeSync.updateLedger}
                    onChange={(e) => setFinanceSync(prev => ({ ...prev, updateLedger: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Update General Ledger</span>
                </label>
              </div>
            </div>
          )}
          
          <div className="mt-3 text-sm text-gray-600">
            <Link className="w-4 h-4 inline mr-1" />
            When enabled, payroll entries will be automatically posted to the Finance Ledger with employee salary expenses.
          </div>
        </div>

        {/* Selected Departments */}
        {selectedDepartments.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {selectedDepartments.map(dept => (
                <span
                  key={dept}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {dept}
                  <button
                    onClick={() => handleDepartmentToggle(dept)}
                    className="ml-2 hover:text-blue-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{payrollSummary.totalEmployees}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Gross</p>
              <p className="text-2xl font-bold text-gray-900">
                {payrollSummary.totalGross.toLocaleString()} SAR
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-emerald-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Net</p>
              <p className="text-2xl font-bold text-gray-900">
                {payrollSummary.totalNet.toLocaleString()} SAR
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-8 h-8 text-red-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Deductions</p>
              <p className="text-2xl font-bold text-gray-900">
                {payrollSummary.totalDeductions.toLocaleString()} SAR
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-yellow-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Bonuses</p>
              <p className="text-2xl font-bold text-gray-900">
                {payrollSummary.totalBonuses.toLocaleString()} SAR
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Validations */}
      {validations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Validation Issues ({validations.length})
          </h3>
          <div className="space-y-3">
            {validations.map((validation, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50"
              >
                {getValidationIcon(validation.validationType)}
                <div>
                  <p className="font-medium text-gray-900">{validation.employeeName}</p>
                  <p className="text-sm text-gray-600">{validation.message}</p>
                  {validation.suggestedAction && (
                    <p className="text-sm text-blue-600 mt-1">
                      Suggested: {validation.suggestedAction}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Employee Selection */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Select Employees ({selectedEmployees.length} selected)
            </h3>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={handleSelectAll}
                className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
              >
                {selectedEmployees.length === filteredEmployees.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredEmployees.map((employee) => (
            <div key={employee.employeeId} className="p-4 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedEmployees.includes(employee.employeeId)}
                    onChange={() => handleEmployeeToggle(employee.employeeId)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{employee.employeeName}</h4>
                    <p className="text-sm text-gray-600">{employee.employeeId} • {employee.department}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {employee.netSalary.toLocaleString()} SAR
                    </p>
                    <p className="text-xs text-gray-500">Net Salary</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                      {employee.status}
                    </span>
                    
                    {employee.validations.length > 0 && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {employee.validations.length} issue{employee.validations.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => onPreview?.(employee.employeeId)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {showPreview && (
                <div className="mt-3 ml-8 p-3 bg-gray-50 rounded-lg text-sm">
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <span className="font-medium text-gray-600">Gross:</span>
                      <span className="ml-2 text-gray-900">{employee.grossSalary.toLocaleString()} SAR</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Deductions:</span>
                      <span className="ml-2 text-gray-900">{employee.deductions.toLocaleString()} SAR</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Bonuses:</span>
                      <span className="ml-2 text-gray-900">{employee.bonuses.toLocaleString()} SAR</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Net:</span>
                      <span className="ml-2 font-semibold text-green-600">{employee.netSalary.toLocaleString()} SAR</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {selectedEmployees.length} employee{selectedEmployees.length !== 1 ? 's' : ''} selected
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSelectedEmployees([])}
            className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Clear Selection
          </button>
          
          <button
            onClick={handleGeneratePayroll}
            disabled={selectedEmployees.length === 0 || isGenerating}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Generate Payroll
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PayrollGenerationForm; 