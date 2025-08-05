import React, { useState, useEffect } from 'react';
import { 
  Users, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  X, 
  Eye, 
  Download, 
  Settings,
  Clock,
  DollarSign,
  Building2,
  FileText,
  Calendar,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ledgerPayrollIntegrationService } from '../services/ledgerPayrollIntegrationService';
import { PayrollLedgerEntry, PayrollLedgerSyncResult, PayrollLedgerFilter, PayrollLedgerStats } from '../types/payrollLedgerTypes';
import { LedgerEntry } from '../types/ledgerTypes';

interface PayrollLedgerSyncProps {
  onSyncComplete?: (result: PayrollLedgerSyncResult) => void;
  onEntrySelect?: (entry: PayrollLedgerEntry) => void;
  showFilters?: boolean;
  showStats?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PayrollLedgerSync: React.FC<PayrollLedgerSyncProps> = ({
  onSyncComplete,
  onEntrySelect,
  showFilters = true,
  showStats = true,
  variant = 'primary',
  size = 'md',
  className = ''
}) => {
  // Sync Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<PayrollLedgerSyncResult | null>(null);
  const [previewData, setPreviewData] = useState<PayrollLedgerEntry[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  // Table View States
  const [payrollEntries, setPayrollEntries] = useState<PayrollLedgerEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<PayrollLedgerEntry[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [stats, setStats] = useState<PayrollLedgerStats | null>(null);
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  
  // Filter state
  const [filter, setFilter] = useState<PayrollLedgerFilter>({
    postedToLedger: undefined
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  // Apply filters when filter state changes
  useEffect(() => {
    applyFilters();
  }, [filter, searchTerm, payrollEntries]);

  // Load payroll and ledger data
  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load payroll entries
      const payrollData = ledgerPayrollIntegrationService.getMockPayrollEntries();
      setPayrollEntries(payrollData);
      
      // Load ledger entries (payroll related)
      const ledgerData = getPayrollLedgerEntries();
      setLedgerEntries(ledgerData);
      
      // Load stats
      const statsData = ledgerPayrollIntegrationService.getPayrollLedgerStats();
      setStats(statsData);
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get payroll-related ledger entries
  const getPayrollLedgerEntries = (): LedgerEntry[] => {
    try {
      const stored = localStorage.getItem('ledgerEntries');
      const allEntries: LedgerEntry[] = stored ? JSON.parse(stored) : [];
      return allEntries.filter(entry => entry.service === 'Payroll');
    } catch (error) {
      console.error('Error loading ledger entries:', error);
      return [];
    }
  };

  // Apply filters to payroll entries
  const applyFilters = () => {
    let filtered = [...payrollEntries];
    
    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(entry => 
        entry.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.payrollId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (entry.jobTitle && entry.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Apply filters
    filtered = ledgerPayrollIntegrationService.getFilteredPayrollEntries(filter)
      .filter(entry => 
        !searchTerm || 
        entry.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.payrollId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (entry.jobTitle && entry.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    
    setFilteredEntries(filtered);
  };

  // Load preview data when modal opens
  const handleOpenModal = () => {
    const payrollEntries = ledgerPayrollIntegrationService.getMockPayrollEntries();
    const unpostedEntries = payrollEntries.filter(entry => !entry.postedToLedger);
    setPreviewData(unpostedEntries);
    setIsModalOpen(true);
  };

  // Handle sync operation
  const handleSync = async () => {
    setIsLoading(true);
    setSyncResult(null);

    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const result = ledgerPayrollIntegrationService.syncPayrollToLedger(previewData, 'current-user');
      setSyncResult(result);
      
      // Mark entries as posted
      previewData.forEach(entry => {
        entry.postedToLedger = true;
        entry.postingDate = new Date().toISOString();
      });
      
      onSyncComplete?.(result);
      
      // Refresh data after sync
      await loadData();
      
    } catch (error) {
      console.error('Sync error:', error);
      setSyncResult({
        success: false,
        syncedCount: 0,
        skippedCount: 0,
        totalAmount: 0,
        createdLedgerEntries: [],
        errors: [{ 
          employeeId: 'SYSTEM', 
          employeeName: 'System Error', 
          error: 'Failed to sync payroll entries',
          errorCode: 'VALIDATION_ERROR'
        }],
        syncBatchId: '',
        syncDate: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setFilter({ postedToLedger: undefined });
    setSearchTerm('');
    setShowAdvancedFilters(false);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get status badge
  const getStatusBadge = (entry: PayrollLedgerEntry) => {
    if (entry.postedToLedger) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          Synced
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </span>
      );
    }
  };

  // Get department color
  const getDepartmentColor = (department: string) => {
    const colors = {
      'REPRODUCTION': 'bg-purple-100 text-purple-800',
      'LABORATORY': 'bg-blue-100 text-blue-800',
      'CLINICAL': 'bg-green-100 text-green-800',
      'ADMINISTRATION': 'bg-orange-100 text-orange-800',
      'PHARMACY': 'bg-pink-100 text-pink-800',
      'RESEARCH': 'bg-indigo-100 text-indigo-800',
      'MARKETING': 'bg-red-100 text-red-800',
      'MAINTENANCE': 'bg-gray-100 text-gray-800'
    };
    return colors[department as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Get variant styles
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return 'bg-green-600 hover:bg-green-700 text-white';
      case 'warning':
        return 'bg-yellow-600 hover:bg-yellow-700 text-white';
      case 'secondary':
        return 'bg-gray-600 hover:bg-gray-700 text-white';
      default:
        return 'bg-blue-600 hover:bg-blue-700 text-white';
    }
  };

  // Calculate totals for sync modal
  const totalAmount = previewData.reduce((sum, entry) => sum + entry.amount, 0);
  const departmentCounts = previewData.reduce((acc, entry) => {
    acc[entry.department] = (acc[entry.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Payroll Ledger Sync</h2>
            <p className="text-sm text-gray-600">
              Manage and sync payroll entries to the finance ledger
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            onClick={loadData}
            variant="secondary"
            size="sm"
            disabled={isLoading}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button
            onClick={() => {/* Export functionality */}}
            variant="secondary"
            size="sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>

          <Button
            onClick={handleOpenModal}
            className={`${getVariantStyles()} ${className}`}
            size={size}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync HR Payroll to Ledger
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      {showStats && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Entries</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPayrollEntries}</p>
              </div>
              <FileText className="h-8 w-8 text-gray-600" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Synced to Ledger</p>
                <p className="text-2xl font-bold text-green-900">{stats.totalSyncedEntries}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Sync</p>
                <p className="text-2xl font-bold text-yellow-900">{stats.totalPendingSync}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-blue-900">{formatCurrency(stats.totalPayrollAmount)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Filters</h3>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                variant="secondary"
                size="sm"
              >
                <Filter className="h-4 w-4 mr-2" />
                {showAdvancedFilters ? 'Hide' : 'Show'} Advanced
                {showAdvancedFilters ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
              </Button>
              
              <Button
                onClick={clearFilters}
                variant="secondary"
                size="sm"
              >
                Clear All
              </Button>
            </div>
          </div>
          
          {/* Basic Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees, departments, or payroll IDs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <select
              value={filter.department || ''}
              onChange={(e) => setFilter({...filter, department: e.target.value || undefined})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Departments</option>
              <option value="REPRODUCTION">Reproduction</option>
              <option value="LABORATORY">Laboratory</option>
              <option value="CLINICAL">Clinical</option>
              <option value="ADMINISTRATION">Administration</option>
              <option value="PHARMACY">Pharmacy</option>
              <option value="RESEARCH">Research</option>
            </select>
            
            <select
              value={filter.postedToLedger === undefined ? '' : filter.postedToLedger.toString()}
              onChange={(e) => setFilter({...filter, postedToLedger: e.target.value ? e.target.value === 'true' : undefined})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="true">Synced to Ledger</option>
              <option value="false">Pending Sync</option>
            </select>
          </div>
          
          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <input
                type="date"
                placeholder="Date From"
                value={filter.dateFrom || ''}
                onChange={(e) => setFilter({...filter, dateFrom: e.target.value || undefined})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              
              <input
                type="date"
                placeholder="Date To"
                value={filter.dateTo || ''}
                onChange={(e) => setFilter({...filter, dateTo: e.target.value || undefined})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              
              <input
                type="number"
                placeholder="Min Amount"
                value={filter.amountRange?.min || ''}
                onChange={(e) => setFilter({
                  ...filter, 
                  amountRange: {
                    min: e.target.value ? Number(e.target.value) : 0,
                    max: filter.amountRange?.max || 999999
                  }
                })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              
              <input
                type="number"
                placeholder="Max Amount"
                value={filter.amountRange?.max || ''}
                onChange={(e) => setFilter({
                  ...filter, 
                  amountRange: {
                    min: filter.amountRange?.min || 0,
                    max: e.target.value ? Number(e.target.value) : 999999
                  }
                })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}
        </div>
      )}

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {filteredEntries.length} of {payrollEntries.length} entries
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Total Amount:</span>
          <span className="text-sm font-medium text-gray-900">
            {formatCurrency(filteredEntries.reduce((sum, entry) => sum + entry.amount, 0))}
          </span>
        </div>
      </div>

      {/* Entries Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No payroll entries found matching your criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pay Period
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEntries.map((entry) => (
                  <React.Fragment key={entry.employeeId}>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{entry.employeeName}</div>
                            <div className="text-sm text-gray-500">{entry.employeeNumber}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getDepartmentColor(entry.department)}`}>
                          {entry.department}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          {entry.payPeriod}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(entry.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(entry)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          onClick={() => setExpandedEntry(expandedEntry === entry.employeeId ? null : entry.employeeId)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {onEntrySelect && (
                          <button
                            onClick={() => onEntrySelect(entry)}
                            className="text-green-600 hover:text-green-900"
                          >
                            <Settings className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                    
                    {/* Expanded Details */}
                    {expandedEntry === entry.employeeId && (
                      <tr>
                        <td colSpan={6} className="px-6 py-4 bg-gray-50">
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <label className="text-sm font-medium text-gray-700">Job Title</label>
                                <p className="text-sm text-gray-900">{entry.jobTitle || 'Not specified'}</p>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-gray-700">Cost Center</label>
                                <p className="text-sm text-gray-900">{entry.costCenterId || 'Not assigned'}</p>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-gray-700">Payroll ID</label>
                                <p className="text-sm text-gray-900">{entry.payrollId}</p>
                              </div>
                            </div>
                            
                            {entry.postedToLedger && entry.postingDate && (
                              <div>
                                <label className="text-sm font-medium text-gray-700">Posted to Ledger</label>
                                <p className="text-sm text-gray-900">{formatDate(entry.postingDate)}</p>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sync Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Sync Payroll to Finance Ledger
                  </h2>
                  <p className="text-sm text-gray-600">
                    Review and sync payroll entries to finance ledger
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {!syncResult ? (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-800">Total Employees</p>
                          <p className="text-2xl font-bold text-blue-900">{previewData.length}</p>
                        </div>
                        <Users className="h-8 w-8 text-blue-600" />
                      </div>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-800">Total Amount</p>
                          <p className="text-2xl font-bold text-green-900">{formatCurrency(totalAmount)}</p>
                        </div>
                        <DollarSign className="h-8 w-8 text-green-600" />
                      </div>
                    </div>
                    
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-purple-800">Departments</p>
                          <p className="text-2xl font-bold text-purple-900">{Object.keys(departmentCounts).length}</p>
                        </div>
                        <Building2 className="h-8 w-8 text-purple-600" />
                      </div>
                    </div>
                    
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-orange-800">Average Salary</p>
                          <p className="text-2xl font-bold text-orange-900">
                            {formatCurrency(totalAmount / previewData.length)}
                          </p>
                        </div>
                        <FileText className="h-8 w-8 text-orange-600" />
                      </div>
                    </div>
                  </div>

                  {/* Department Breakdown */}
                  <div className="bg-gray-50 p-4 rounded-lg mb-6">
                    <h3 className="font-medium text-gray-900 mb-3">Department Breakdown</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {Object.entries(departmentCounts).map(([dept, count]) => (
                        <div key={dept} className="bg-white p-3 rounded border">
                          <p className="text-sm font-medium text-gray-700">{dept}</p>
                          <p className="text-lg font-bold text-gray-900">{count} employees</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Preview Toggle */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Payroll Entries to Sync ({previewData.length})
                    </h3>
                    <button
                      onClick={() => setShowPreview(!showPreview)}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      {showPreview ? 'Hide' : 'Show'} Details
                    </button>
                  </div>

                  {/* Preview Table */}
                  {showPreview && (
                    <div className="bg-white border rounded-lg overflow-hidden mb-6">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Employee
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Department
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Job Title
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Amount
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Cost Center
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {previewData.map((entry) => (
                              <tr key={entry.employeeId} className="hover:bg-gray-50">
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">{entry.employeeName}</div>
                                    <div className="text-sm text-gray-500">{entry.employeeNumber}</div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                    {entry.department}
                                  </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                                  {entry.jobTitle}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {formatCurrency(entry.amount)}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                  {entry.costCenterId}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Warning */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800">Important Notes</h4>
                        <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                          <li>• Payroll entries will be marked as "Paid" expenses in the ledger</li>
                          <li>• These entries will be excluded from aging reports (not receivables)</li>
                          <li>• Duplicate entries will be automatically skipped</li>
                          <li>• All entries will be assigned to appropriate cost centers</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-3">
                    <Button
                      onClick={() => setIsModalOpen(false)}
                      variant="secondary"
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSync}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={isLoading || previewData.length === 0}
                    >
                      {isLoading ? (
                        <>
                          <Clock className="h-4 w-4 mr-2 animate-spin" />
                          Syncing...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Sync {previewData.length} Entries
                        </>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                /* Sync Results */
                <div className="space-y-6">
                  {/* Success/Error Header */}
                  <div className={`p-4 rounded-lg border ${
                    syncResult.success 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-center gap-3">
                      {syncResult.success ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : (
                        <AlertCircle className="h-6 w-6 text-red-600" />
                      )}
                      <div>
                        <h3 className={`font-medium ${
                          syncResult.success ? 'text-green-800' : 'text-red-800'
                        }`}>
                          {syncResult.success ? 'Sync Completed Successfully' : 'Sync Completed with Errors'}
                        </h3>
                        <p className={`text-sm ${
                          syncResult.success ? 'text-green-600' : 'text-red-600'
                        }`}>
                          Batch ID: {syncResult.syncBatchId}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Results Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-800">Synced Successfully</p>
                          <p className="text-2xl font-bold text-green-900">{syncResult.syncedCount}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                    </div>
                    
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-yellow-800">Skipped</p>
                          <p className="text-2xl font-bold text-yellow-900">{syncResult.skippedCount}</p>
                        </div>
                        <AlertCircle className="h-8 w-8 text-yellow-600" />
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-800">Total Amount</p>
                          <p className="text-2xl font-bold text-blue-900">{formatCurrency(syncResult.totalAmount)}</p>
                        </div>
                        <DollarSign className="h-8 w-8 text-blue-600" />
                      </div>
                    </div>
                  </div>

                  {/* Errors */}
                  {syncResult.errors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-medium text-red-800 mb-3">Sync Errors ({syncResult.errors.length})</h4>
                      <div className="space-y-2">
                        {syncResult.errors.map((error, index) => (
                          <div key={index} className="bg-white p-3 rounded border border-red-200">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="text-sm font-medium text-red-800">
                                  {error.employeeName} ({error.employeeId})
                                </p>
                                <p className="text-sm text-red-600">{error.error}</p>
                                <p className="text-xs text-red-500 mt-1">Code: {error.errorCode}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-3">
                    <Button
                      onClick={() => setIsModalOpen(false)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Done
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollLedgerSync; 