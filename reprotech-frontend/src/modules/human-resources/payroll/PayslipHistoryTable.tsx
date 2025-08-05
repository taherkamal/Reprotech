import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Download,
  Eye,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  SortAsc,
  SortDesc,
  ChevronsLeft,
  ChevronsRight,
  Users,
  DollarSign,
  Building,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { PayrollRun, PayrollStatus } from '../types/payrollTypes';

interface PayslipHistoryTableProps {
  onViewPayslip?: (payrollRun: PayrollRun) => void;
  onDownloadPayslip?: (payrollRun: PayrollRun) => void;
  onExportCSV?: (filters: PayslipFilters) => void;
  employeeId?: string; // If provided, shows only this employee's history
}

interface PayslipFilters {
  searchTerm: string;
  department: string;
  status: PayrollStatus | 'all';
  period: string;
  dateRange: {
    start: string;
    end: string;
  };
}

interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

const PayslipHistoryTable: React.FC<PayslipHistoryTableProps> = ({
  onViewPayslip,
  onDownloadPayslip,
  onExportCSV,
  employeeId
}) => {
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [filteredRuns, setFilteredRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<keyof PayrollRun>('period');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  const [filters, setFilters] = useState<PayslipFilters>({
    searchTerm: '',
    department: 'all',
    status: 'all',
    period: '',
    dateRange: {
      start: '',
      end: ''
    }
  });

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0
  });

  const [departments, setDepartments] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadPayrollHistory();
    loadDepartments();
  }, [employeeId]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [payrollRuns, filters, sortField, sortDirection]);

  useEffect(() => {
    updatePagination();
  }, [filteredRuns, pagination.itemsPerPage, pagination.currentPage]);

  const loadPayrollHistory = async () => {
    setLoading(true);
    try {
      // Mock data - in real app, fetch from API
      const mockPayrollRuns: PayrollRun[] = [
        {
          id: 'PR-2025-01-001',
          employeeId: 'EMP-001',
          employeeName: 'Dr. Sarah Johnson',
          department: 'Veterinary Services',
          period: '2025-01',
          periodLabel: 'January 2025',
          calculation: {
            employeeId: 'EMP-001',
            period: '2025-01',
            baseSalary: 15000,
            housingAllowance: 3750,
            transportAllowance: 1500,
            mobileAllowance: 200,
            mealAllowance: 300,
            overtimePay: 800,
            bonuses: 1500,
            totalAllowances: 6250,
            grossSalary: 23050,
            gosiEmployee: 1620,
            gosiEmployer: 1980,
            medicalInsurance: 500,
            lifeInsurance: 100,
            loanDeductions: 0,
            advanceDeductions: 0,
            latePenalties: 0,
            absentDeductions: 0,
            leaveDeductions: 0,
            otherDeductions: 0,
            totalDeductions: 2220,
            netSalary: 20830,
            workedDays: 22,
            totalWorkingDays: 22,
            workingDaysRatio: 1,
            taxableIncome: 23050,
            incomeTax: 0,
            zakatDeduction: 0
          },
          adjustments: [],
          status: 'Paid',
          processedAt: '2025-01-01T10:00:00Z',
          processedBy: 'system',
          paidAt: '2025-01-01T14:30:00Z',
          paidBy: 'finance_team',
          payslipId: 'PS-2025-01-001',
          createdAt: '2025-01-01T08:00:00Z',
          updatedAt: '2025-01-01T14:30:00Z',
          version: 1
        },
        {
          id: 'PR-2024-12-001',
          employeeId: 'EMP-001',
          employeeName: 'Dr. Sarah Johnson',
          department: 'Veterinary Services',
          period: '2024-12',
          periodLabel: 'December 2024',
          calculation: {
            employeeId: 'EMP-001',
            period: '2024-12',
            baseSalary: 15000,
            housingAllowance: 3750,
            transportAllowance: 1500,
            mobileAllowance: 200,
            mealAllowance: 300,
            overtimePay: 1200,
            bonuses: 2000,
            totalAllowances: 6750,
            grossSalary: 24450,
            gosiEmployee: 1710,
            gosiEmployer: 2090,
            medicalInsurance: 500,
            lifeInsurance: 100,
            loanDeductions: 0,
            advanceDeductions: 0,
            latePenalties: 0,
            absentDeductions: 0,
            leaveDeductions: 0,
            otherDeductions: 0,
            totalDeductions: 2310,
            netSalary: 22140,
            workedDays: 21,
            totalWorkingDays: 22,
            workingDaysRatio: 0.95,
            taxableIncome: 24450,
            incomeTax: 0,
            zakatDeduction: 0
          },
          adjustments: [],
          status: 'Paid',
          processedAt: '2024-12-01T10:00:00Z',
          processedBy: 'system',
          paidAt: '2024-12-01T14:30:00Z',
          paidBy: 'finance_team',
          payslipId: 'PS-2024-12-001',
          createdAt: '2024-12-01T08:00:00Z',
          updatedAt: '2024-12-01T14:30:00Z',
          version: 1
        },
        {
          id: 'PR-2025-01-002',
          employeeId: 'EMP-002',
          employeeName: 'Ahmed Al-Mansouri',
          department: 'Laboratory',
          period: '2025-01',
          periodLabel: 'January 2025',
          calculation: {
            employeeId: 'EMP-002',
            period: '2025-01',
            baseSalary: 12000,
            housingAllowance: 3000,
            transportAllowance: 1200,
            mobileAllowance: 200,
            mealAllowance: 300,
            overtimePay: 600,
            bonuses: 800,
            totalAllowances: 5300,
            grossSalary: 18100,
            gosiEmployee: 1080,
            gosiEmployer: 1320,
            medicalInsurance: 400,
            lifeInsurance: 80,
            loanDeductions: 500,
            advanceDeductions: 0,
            latePenalties: 100,
            absentDeductions: 200,
            leaveDeductions: 0,
            otherDeductions: 0,
            totalDeductions: 2360,
            netSalary: 15740,
            workedDays: 20,
            totalWorkingDays: 22,
            workingDaysRatio: 0.91,
            taxableIncome: 18100,
            incomeTax: 0,
            zakatDeduction: 0
          },
          adjustments: [],
          status: 'Approved',
          processedAt: '2025-01-01T10:00:00Z',
          processedBy: 'system',
          payslipId: 'PS-2025-01-002',
          createdAt: '2025-01-01T08:00:00Z',
          updatedAt: '2025-01-01T12:00:00Z',
          version: 1
        },
        {
          id: 'PR-2025-01-003',
          employeeId: 'EMP-003',
          employeeName: 'Maria Rodriguez',
          department: 'Administration',
          period: '2025-01',
          periodLabel: 'January 2025',
          calculation: {
            employeeId: 'EMP-003',
            period: '2025-01',
            baseSalary: 10000,
            housingAllowance: 2500,
            transportAllowance: 1000,
            mobileAllowance: 200,
            mealAllowance: 300,
            overtimePay: 400,
            bonuses: 600,
            totalAllowances: 4400,
            grossSalary: 15000,
            gosiEmployee: 900,
            gosiEmployer: 1100,
            medicalInsurance: 350,
            lifeInsurance: 70,
            loanDeductions: 0,
            advanceDeductions: 300,
            latePenalties: 0,
            absentDeductions: 0,
            leaveDeductions: 150,
            otherDeductions: 0,
            totalDeductions: 1770,
            netSalary: 13230,
            workedDays: 22,
            totalWorkingDays: 22,
            workingDaysRatio: 1,
            taxableIncome: 15000,
            incomeTax: 0,
            zakatDeduction: 0
          },
          adjustments: [],
          status: 'Pending Approval',
          processedAt: '2025-01-01T10:00:00Z',
          processedBy: 'system',
          payslipId: 'PS-2025-01-003',
          createdAt: '2025-01-01T08:00:00Z',
          updatedAt: '2025-01-01T10:00:00Z',
          version: 1
        }
      ];

      // Filter by employee if specified
      const filteredData = employeeId 
        ? mockPayrollRuns.filter(run => run.employeeId === employeeId)
        : mockPayrollRuns;

      setPayrollRuns(filteredData);
    } catch (error) {
      console.error('Error loading payroll history:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    const mockDepartments = [
      'Veterinary Services',
      'Laboratory',
      'Administration',
      'Field Operations',
      'Research & Development'
    ];
    setDepartments(mockDepartments);
  };

  const applyFiltersAndSort = () => {
    let filtered = payrollRuns.filter(run => {
      const matchesSearch = 
        run.employeeName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        run.employeeId.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        run.id.toLowerCase().includes(filters.searchTerm.toLowerCase());

      const matchesDepartment = 
        filters.department === 'all' || run.department === filters.department;

      const matchesStatus = 
        filters.status === 'all' || run.status === filters.status;

      const matchesPeriod = 
        !filters.period || run.period.includes(filters.period);

      return matchesSearch && matchesDepartment && matchesStatus && matchesPeriod;
    });

    // Sort
    filtered.sort((a, b) => {
      const aValue = a[sortField] as string;
      const bValue = b[sortField] as string;
      
      if (sortDirection === 'asc') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });

    setFilteredRuns(filtered);
  };

  const updatePagination = () => {
    const totalItems = filteredRuns.length;
    const totalPages = Math.ceil(totalItems / pagination.itemsPerPage);
    
    setPagination(prev => ({
      ...prev,
      totalItems,
      totalPages,
      currentPage: Math.min(prev.currentPage, totalPages || 1)
    }));
  };

  const getPaginatedData = () => {
    const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
    const endIndex = startIndex + pagination.itemsPerPage;
    return filteredRuns.slice(startIndex, endIndex);
  };

  const handleSort = (field: keyof PayrollRun) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination(prev => ({ 
      ...prev, 
      itemsPerPage, 
      currentPage: 1 
    }));
  };

  const getStatusColor = (status: PayrollStatus) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Calculated': return 'bg-blue-100 text-blue-800';
      case 'Pending Approval': return 'bg-yellow-100 text-yellow-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Processed': return 'bg-indigo-100 text-indigo-800';
      case 'Paid': return 'bg-emerald-100 text-emerald-800';
      case 'Failed': return 'bg-red-100 text-red-800';
      case 'Cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: PayrollStatus) => {
    switch (status) {
      case 'Paid': return <CheckCircle className="w-4 h-4" />;
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Pending Approval': return <Clock className="w-4 h-4" />;
      case 'Failed': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getSortIcon = (field: keyof PayrollRun) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' 
      ? <SortAsc className="w-4 h-4" />
      : <SortDesc className="w-4 h-4" />;
  };

  const paginatedData = getPaginatedData();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {employeeId ? 'My Payslip History' : 'Payroll History'}
            </h2>
            <p className="text-gray-600">
              {employeeId ? 'View and download your payslips' : 'View all employee payroll records'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
          
          <button
            onClick={() => onExportCSV?.(filters)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Employee name, ID, or payroll ID"
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {!employeeId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department
                </label>
                <select
                  value={filters.department}
                  onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as PayrollStatus | 'all' }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Calculated">Calculated</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Processed">Processed</option>
                <option value="Paid">Paid</option>
                <option value="Failed">Failed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period
              </label>
              <input
                type="month"
                value={filters.period}
                onChange={(e) => setFilters(prev => ({ ...prev, period: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Records</p>
              <p className="text-2xl font-bold text-gray-900">{filteredRuns.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Paid</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(filteredRuns.reduce((sum, run) => sum + run.calculation.netSalary, 0))}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-emerald-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Paid Payrolls</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredRuns.filter(run => run.status === 'Paid').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredRuns.filter(run => run.status === 'Pending Approval').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('period')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Period</span>
                        {getSortIcon('period')}
                      </div>
                    </th>
                    
                    {!employeeId && (
                      <>
                        <th 
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                          onClick={() => handleSort('employeeName')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>Employee</span>
                            {getSortIcon('employeeName')}
                          </div>
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Department
                        </th>
                      </>
                    )}
                    
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Gross Pay
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Net Pay
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('status')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Status</span>
                        {getSortIcon('status')}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pay Date
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedData.map((run) => (
                    <tr key={run.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{run.periodLabel}</div>
                        <div className="text-sm text-gray-500">{run.id}</div>
                      </td>
                      
                      {!employeeId && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{run.employeeName}</div>
                            <div className="text-sm text-gray-500">{run.employeeId}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {run.department}
                          </td>
                        </>
                      )}
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(run.calculation.grossSalary)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                        {formatCurrency(run.calculation.netSalary)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(run.status)}`}>
                          {getStatusIcon(run.status)}
                          <span className="ml-1">{run.status}</span>
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {run.paidAt ? formatDate(run.paidAt) : '-'}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => onViewPayslip?.(run)}
                            className="text-blue-600 hover:text-blue-800 transition-colors"
                            title="View Payslip"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => onDownloadPayslip?.(run)}
                            className="text-green-600 hover:text-green-800 transition-colors"
                            title="Download PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">Show</span>
                  <select
                    value={pagination.itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                  <span className="text-sm text-gray-700">
                    of {pagination.totalItems} entries
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={pagination.currentPage === 1}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>

                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handlePageChange(pagination.totalPages)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PayslipHistoryTable; 