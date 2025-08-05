import React, { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  CheckCircle,
  DollarSign,
  AlertTriangle,
  Filter,
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Check,
  X,
  RefreshCw,
  Download,
  Building,
  Calendar,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  FileText,
  CreditCard,
  Banknote,
  CheckSquare,
  Square,
  UserCheck,
  AlertCircle as AlertCircleIcon,
  PlayCircle
} from 'lucide-react';
import { PayrollRun, PayrollStatus, BulkPayrollRequest } from '../types/payrollTypes';

interface PayrollStatusTrackerProps {
  period?: string;
  onStatusUpdate?: (payrollId: string, newStatus: PayrollStatus) => void;
  onBulkStatusUpdate?: (payrollIds: string[], newStatus: PayrollStatus) => void;
  onViewPayroll?: (payrollRun: PayrollRun) => void;
  onEditPayroll?: (payrollRun: PayrollRun) => void;
  refreshInterval?: number; // in seconds
}

interface StatusTab {
  id: PayrollStatus | 'all';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  count?: number;
}

interface StatusSummary {
  status: PayrollStatus;
  count: number;
  totalAmount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

interface EmployeePayrollStatus extends PayrollRun {
  canEdit: boolean;
  canApprove: boolean;
  canPay: boolean;
  lastUpdated: string;
  processingTime: number; // in hours
}

const PayrollStatusTracker: React.FC<PayrollStatusTrackerProps> = ({
  period,
  onStatusUpdate,
  onBulkStatusUpdate,
  onViewPayroll,
  onEditPayroll,
  refreshInterval = 30
}) => {
  const [payrollData, setPayrollData] = useState<EmployeePayrollStatus[]>([]);
  const [filteredData, setFilteredData] = useState<EmployeePayrollStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<PayrollStatus | 'all'>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [selectedPayrolls, setSelectedPayrolls] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  
  const [statusSummary, setStatusSummary] = useState<StatusSummary[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);

  // Status tabs configuration
  const statusTabs: StatusTab[] = [
    { id: 'all', label: 'All', icon: Users, color: 'gray' },
    { id: 'Draft', label: 'Draft', icon: Edit, color: 'gray' },
    { id: 'Pending Approval', label: 'Pending Approval', icon: Clock, color: 'yellow' },
    { id: 'Approved', label: 'Finalized', icon: CheckCircle, color: 'blue' },
    { id: 'Paid', label: 'Paid', icon: Banknote, color: 'green' },
    { id: 'Failed', label: 'Failed', icon: AlertTriangle, color: 'red' }
  ];

  useEffect(() => {
    loadPayrollData();
    loadDepartments();
    
    // Set up auto-refresh
    const interval = setInterval(() => {
      refreshData();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [period, refreshInterval]);

  useEffect(() => {
    applyFilters();
  }, [payrollData, searchTerm, activeTab, departmentFilter]);

  useEffect(() => {
    calculateStatusSummary();
  }, [payrollData]);

  useEffect(() => {
    setShowBulkActions(selectedPayrolls.length > 0);
  }, [selectedPayrolls]);

  const loadPayrollData = async () => {
    setLoading(true);
    try {
      // Mock data with enhanced status management
      const mockData: EmployeePayrollStatus[] = [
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
          version: 1,
          canEdit: false,
          canApprove: false,
          canPay: false,
          lastUpdated: '2025-01-01T14:30:00Z',
          processingTime: 6.5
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
          version: 1,
          canEdit: false,
          canApprove: false,
          canPay: true,
          lastUpdated: '2025-01-01T12:00:00Z',
          processingTime: 4
        },
        {
          id: 'PR-2025-01-003',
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
          version: 1,
          canEdit: true,
          canApprove: true,
          canPay: false,
          lastUpdated: '2025-01-01T10:00:00Z',
          processingTime: 2,
          employeeId: 'EMP-003'
        },
        {
          id: 'PR-2025-01-004',
          employeeId: 'EMP-004',
          employeeName: 'Omar Hassan',
          department: 'Field Operations',
          period: '2025-01',
          periodLabel: 'January 2025',
          calculation: {
            employeeId: 'EMP-004',
            period: '2025-01',
            baseSalary: 14000,
            housingAllowance: 3500,
            transportAllowance: 1400,
            mobileAllowance: 200,
            mealAllowance: 300,
            overtimePay: 1000,
            bonuses: 1200,
            totalAllowances: 6400,
            grossSalary: 21600,
            gosiEmployee: 1440,
            gosiEmployer: 1760,
            medicalInsurance: 450,
            lifeInsurance: 90,
            loanDeductions: 800,
            advanceDeductions: 0,
            latePenalties: 0,
            absentDeductions: 0,
            leaveDeductions: 0,
            otherDeductions: 0,
            totalDeductions: 2780,
            netSalary: 18820,
            workedDays: 22,
            totalWorkingDays: 22,
            workingDaysRatio: 1,
            taxableIncome: 21600,
            incomeTax: 0,
            zakatDeduction: 0
          },
          adjustments: [],
          status: 'Draft',
          processedAt: '2025-01-01T10:00:00Z',
          processedBy: 'system',
          payslipId: 'PS-2025-01-004',
          createdAt: '2025-01-01T08:00:00Z',
          updatedAt: '2025-01-01T09:00:00Z',
          version: 1,
          canEdit: true,
          canApprove: false,
          canPay: false,
          lastUpdated: '2025-01-01T09:00:00Z',
          processingTime: 1
        },
        {
          id: 'PR-2025-01-005',
          employeeId: 'EMP-005',
          employeeName: 'Lisa Chen',
          department: 'Research & Development',
          period: '2025-01',
          periodLabel: 'January 2025',
          calculation: {
            employeeId: 'EMP-005',
            period: '2025-01',
            baseSalary: 16000,
            housingAllowance: 4000,
            transportAllowance: 1600,
            mobileAllowance: 200,
            mealAllowance: 300,
            overtimePay: 1200,
            bonuses: 2000,
            totalAllowances: 7300,
            grossSalary: 25300,
            gosiEmployee: 1800,
            gosiEmployer: 2200,
            medicalInsurance: 550,
            lifeInsurance: 110,
            loanDeductions: 0,
            advanceDeductions: 500,
            latePenalties: 0,
            absentDeductions: 0,
            leaveDeductions: 0,
            otherDeductions: 0,
            totalDeductions: 2960,
            netSalary: 22340,
            workedDays: 22,
            totalWorkingDays: 22,
            workingDaysRatio: 1,
            taxableIncome: 25300,
            incomeTax: 0,
            zakatDeduction: 0
          },
          adjustments: [],
          status: 'Failed',
          processedAt: '2025-01-01T10:00:00Z',
          processedBy: 'system',
          payslipId: 'PS-2025-01-005',
          createdAt: '2025-01-01T08:00:00Z',
          updatedAt: '2025-01-01T11:00:00Z',
          version: 1,
          notes: 'Bank account validation failed',
          canEdit: true,
          canApprove: false,
          canPay: false,
          lastUpdated: '2025-01-01T11:00:00Z',
          processingTime: 3
        }
      ];

      setPayrollData(mockData);
    } catch (error) {
      console.error('Error loading payroll data:', error);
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

  const refreshData = async () => {
    setRefreshing(true);
    await loadPayrollData();
    setRefreshing(false);
  };

  const applyFilters = () => {
    let filtered = payrollData.filter(item => {
      const matchesSearch = 
        item.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.employeeId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = activeTab === 'all' || item.status === activeTab;
      const matchesDepartment = departmentFilter === 'all' || item.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });

    setFilteredData(filtered);
  };

  const calculateStatusSummary = () => {
    const statusCounts = payrollData.reduce((acc, item) => {
      if (!acc[item.status]) {
        acc[item.status] = { count: 0, amount: 0 };
      }
      acc[item.status].count += 1;
      acc[item.status].amount += item.calculation.netSalary;
      return acc;
    }, {} as Record<PayrollStatus, { count: number; amount: number }>);

    const total = payrollData.length;
    const summary: StatusSummary[] = Object.entries(statusCounts).map(([status, data]) => ({
      status: status as PayrollStatus,
      count: data.count,
      totalAmount: data.amount,
      percentage: (data.count / total) * 100,
      trend: 'stable', // Mock - in real app, compare with previous period
      trendPercentage: Math.random() * 10 // Mock trend percentage
    }));

    setStatusSummary(summary);
    
    // Update tab counts
    statusTabs.forEach(tab => {
      if (tab.id === 'all') {
        tab.count = payrollData.length;
      } else {
        const statusData = statusCounts[tab.id as PayrollStatus];
        tab.count = statusData?.count || 0;
      }
    });
  };

  const handleStatusUpdate = async (payrollId: string, newStatus: PayrollStatus) => {
    try {
      setPayrollData(prev => prev.map(item => 
        item.id === payrollId 
          ? { 
              ...item, 
              status: newStatus, 
              lastUpdated: new Date().toISOString(),
              ...(newStatus === 'Paid' ? { paidAt: new Date().toISOString() } : {})
            }
          : item
      ));
      
      onStatusUpdate?.(payrollId, newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleBulkStatusUpdate = async (newStatus: PayrollStatus) => {
    if (selectedPayrolls.length === 0) return;
    
    setBulkProcessing(true);
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPayrollData(prev => prev.map(item => 
        selectedPayrolls.includes(item.id)
          ? { 
              ...item, 
              status: newStatus, 
              lastUpdated: new Date().toISOString(),
              ...(newStatus === 'Paid' ? { paidAt: new Date().toISOString() } : {})
            }
          : item
      ));
      
      onBulkStatusUpdate?.(selectedPayrolls, newStatus);
      setSelectedPayrolls([]);
    } catch (error) {
      console.error('Error updating bulk status:', error);
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleBulkApprove = () => {
    const approvablePayrolls = selectedPayrolls.filter(id => {
      const payroll = payrollData.find(p => p.id === id);
      return payroll?.status === 'Pending Approval';
    });
    
    if (approvablePayrolls.length > 0) {
      handleBulkStatusUpdate('Approved');
    }
  };

  const handleSelectAll = () => {
    if (selectedPayrolls.length === filteredData.length) {
      setSelectedPayrolls([]);
    } else {
      setSelectedPayrolls(filteredData.map(item => item.id));
    }
  };

  const handleSelectPayroll = (payrollId: string) => {
    setSelectedPayrolls(prev => 
      prev.includes(payrollId)
        ? prev.filter(id => id !== payrollId)
        : [...prev, payrollId]
    );
  };

  const getStatusColor = (status: PayrollStatus) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Calculated': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pending Approval': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Processed': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Paid': return 'bg-green-100 text-green-800 border-green-200';
      case 'Failed': return 'bg-red-100 text-red-800 border-red-200';
      case 'Cancelled': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: PayrollStatus) => {
    switch (status) {
      case 'Draft': return <Edit className="w-4 h-4" />;
      case 'Calculated': return <CheckCircle className="w-4 h-4" />;
      case 'Pending Approval': return <Clock className="w-4 h-4" />;
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Processed': return <CreditCard className="w-4 h-4" />;
      case 'Paid': return <Banknote className="w-4 h-4" />;
      case 'Failed': return <AlertTriangle className="w-4 h-4" />;
      case 'Cancelled': return <X className="w-4 h-4" />;
      default: return <Edit className="w-4 h-4" />;
    }
  };

  const getTabColor = (tabId: PayrollStatus | 'all', isActive: boolean) => {
    const tab = statusTabs.find(t => t.id === tabId);
    if (!tab) return 'text-gray-500';
    
    const colorMap = {
      gray: isActive ? 'text-gray-900 bg-gray-100' : 'text-gray-500 hover:text-gray-700',
      yellow: isActive ? 'text-yellow-900 bg-yellow-100' : 'text-yellow-600 hover:text-yellow-700',
      blue: isActive ? 'text-blue-900 bg-blue-100' : 'text-blue-600 hover:text-blue-700',
      green: isActive ? 'text-green-900 bg-green-100' : 'text-green-600 hover:text-green-700',
      red: isActive ? 'text-red-900 bg-red-100' : 'text-red-600 hover:text-red-700'
    };
    
    return colorMap[tab.color as keyof typeof colorMap] || colorMap.gray;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  const getActionButtons = (payroll: EmployeePayrollStatus) => {
    const actions = [];
    
    if (payroll.canApprove && payroll.status === 'Pending Approval') {
      actions.push(
        <button
          key="approve"
          onClick={() => handleStatusUpdate(payroll.id, 'Approved')}
          className="flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
          title="Approve"
        >
          <Check className="w-3 h-3" />
          <span>Approve</span>
        </button>
      );
    }
    
    if (payroll.canPay && payroll.status === 'Approved') {
      actions.push(
        <button
          key="pay"
          onClick={() => handleStatusUpdate(payroll.id, 'Paid')}
          className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
          title="Mark as Paid"
        >
          <CreditCard className="w-3 h-3" />
          <span>Pay</span>
        </button>
      );
    }
    
    return actions;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payroll Status Tracker</h1>
            <p className="text-gray-600">Monitor and manage payroll processing status</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={refreshData}
              disabled={refreshing}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Status tabs">
            {statusTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Filters and Actions */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            
            {/* Bulk Actions */}
            {showBulkActions && (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-600">
                  {selectedPayrolls.length} selected
                </span>
                <button
                  onClick={handleBulkApprove}
                  disabled={bulkProcessing}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Batch Approve</span>
                  {bulkProcessing && <RefreshCw className="w-4 h-4 animate-spin" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Payroll Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedPayrolls.length === filteredData.length && filteredData.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Net Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((payroll) => (
                <tr key={payroll.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedPayrolls.includes(payroll.id)}
                      onChange={() => handleSelectPayroll(payroll.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                          <Users className="h-5 w-5 text-gray-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{payroll.employeeName}</div>
                        <div className="text-sm text-gray-500">{payroll.employeeId} • {payroll.department}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(payroll.status)}
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(payroll.status)}`}>
                        {payroll.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(payroll.calculation.netSalary)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatTimeAgo(payroll.lastUpdated)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {getActionButtons(payroll)}
                      <button
                        onClick={() => onViewPayroll?.(payroll)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onEditPayroll?.(payroll)}
                        className="text-gray-600 hover:text-gray-900"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredData.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No payroll records found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || activeTab !== 'all' || departmentFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'No payroll records available for this period.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PayrollStatusTracker; 