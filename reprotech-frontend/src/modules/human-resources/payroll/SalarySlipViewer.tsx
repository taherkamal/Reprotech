import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Mail,
  Eye,
  Calendar,
  User,
  Building,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  CreditCard,
  Search,
  Filter,
  RefreshCw,
  Home,
  Car,
  Smartphone,
  Coffee,
  Target,
  PiggyBank,
  Award,
  Star,
  Ban,
  Minus,
  Plus,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Archive,
  History,
  BookOpen,
  Receipt,
  FileCheck,
  Briefcase,
  Shield,
  MapPin,
  Phone
} from 'lucide-react';
import { payrollService } from '../services/payrollService';
import { Payslip, PayrollRun } from '../types/payrollTypes';

interface SalarySlipViewerProps {
  employeeId?: string;
  period?: string;
  payrollRun?: PayrollRun;
}

const SalarySlipViewer: React.FC<SalarySlipViewerProps> = ({
  employeeId,
  period,
  payrollRun
}) => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState<string>('all');
  const [showDetailView, setShowDetailView] = useState(false);
  const [printMode, setPrintMode] = useState(false);

  useEffect(() => {
    loadPayslips();
  }, [employeeId, period]);

  useEffect(() => {
    if (payrollRun) {
      generatePayslipFromRun();
    }
  }, [payrollRun]);

  const loadPayslips = async () => {
    try {
      setLoading(true);
      const slips = await payrollService.getPayslips(period, employeeId);
      setPayslips(slips);
    } catch (error) {
      console.error('Error loading payslips:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePayslipFromRun = async () => {
    if (!payrollRun) return;
    
    try {
      const payslip = await payrollService.generatePayslip(payrollRun.id);
      setSelectedPayslip(payslip);
      setShowDetailView(true);
      await loadPayslips();
    } catch (error) {
      console.error('Error generating payslip:', error);
    }
  };

  const handlePrint = () => {
    if (!selectedPayslip) return;
    
    setPrintMode(true);
    setTimeout(() => {
      window.print();
      setPrintMode(false);
    }, 100);
  };

  const handleDownload = async (payslip: Payslip) => {
    try {
      const report = await payrollService.exportPayrollReport(payslip.period, 'PDF');
      // Create a download link
      const link = document.createElement('a');
      link.href = report.downloadUrl || '#';
      link.download = `payslip-${payslip.employeeName}-${payslip.period}.pdf`;
      link.click();
    } catch (error) {
      console.error('Error downloading payslip:', error);
    }
  };

  const handleEmail = (payslip: Payslip) => {
    const subject = `Payslip - ${payslip.periodLabel}`;
    const body = `Dear ${payslip.employeeName},\n\nPlease find attached your payslip for ${payslip.periodLabel}.\n\nBest regards,\nHR Team`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const filteredPayslips = payslips.filter(payslip => {
    const matchesSearch = searchTerm === '' || 
      payslip.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payslip.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPeriod = filterPeriod === 'all' || payslip.period === filterPeriod;
    
    return matchesSearch && matchesPeriod;
  });

  const getUniquePeriods = () => {
    const periods = [...new Set(payslips.map(p => p.period))].sort().reverse();
    return periods;
  };

  if (printMode && selectedPayslip) {
    return <PrintablePayslip payslip={selectedPayslip} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Salary Slip Viewer</h1>
            <p className="text-gray-600">View and manage employee payslips</p>
          </div>
          <div className="flex items-center space-x-4">
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by employee name or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Periods</option>
            {getUniquePeriods().map(period => (
              <option key={period} value={period}>
                {new Date(period + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
              </option>
            ))}
          </select>
          <button
            onClick={loadPayslips}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Detail View Modal */}
      {showDetailView && selectedPayslip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Payslip Details</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handlePrint}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Print</span>
                  </button>
                  <button
                    onClick={() => handleDownload(selectedPayslip)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={() => handleEmail(selectedPayslip)}
                    className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </button>
                  <button
                    onClick={() => setShowDetailView(false)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Close</span>
                  </button>
                </div>
              </div>
              
              <PayslipDetail payslip={selectedPayslip} />
            </div>
          </div>
        </div>
      )}

      {/* Payslips List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Payslips Archive</h2>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredPayslips.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filteredPayslips.map((payslip) => (
              <div key={payslip.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{payslip.employeeName}</h3>
                      <p className="text-sm text-gray-600">{payslip.department} • {payslip.position}</p>
                      <p className="text-sm text-gray-500">{payslip.periodLabel}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-600">{formatCurrency(payslip.grossPay)}</div>
                      <div className="text-sm text-gray-600">Gross Pay</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-blue-600">{formatCurrency(payslip.netPay)}</div>
                      <div className="text-sm text-gray-600">Net Pay</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-600">{payslip.workedDays}/{payslip.totalWorkingDays}</div>
                      <div className="text-sm text-gray-600">Days Worked</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSelectedPayslip(payslip);
                        setShowDetailView(true);
                      }}
                      className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => handleDownload(payslip)}
                      className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No payslips found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterPeriod !== 'all' 
                ? 'Try adjusting your search or filter criteria.' 
                : 'Generate payslips from processed payroll runs.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Detailed Payslip Component
interface PayslipDetailProps {
  payslip: Payslip;
}

const PayslipDetail: React.FC<PayslipDetailProps> = ({ payslip }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Salary Slip</h2>
            <p className="text-gray-600">{payslip.periodLabel}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Pay Date</div>
            <div className="text-lg font-semibold text-gray-900">{formatDate(payslip.payDate)}</div>
          </div>
        </div>
      </div>

      {/* Company & Employee Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Company Information</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Building className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">{payslip.companyName}</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">{payslip.companyAddress}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">{payslip.companyPhone}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Employee Information</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">{payslip.employeeName}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Receipt className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">ID: {payslip.employeeNumber}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Building className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">{payslip.department}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Briefcase className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-900">{payslip.position}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Earnings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 text-green-500 mr-2" />
          Earnings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-gray-900">Basic Salary</span>
            </div>
            <span className="text-sm font-bold text-green-600">{formatCurrency(payslip.earnings.basicSalary)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Home className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-900">Housing Allowance</span>
            </div>
            <span className="text-sm font-bold text-blue-600">{formatCurrency(payslip.earnings.housingAllowance)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Car className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-900">Transport Allowance</span>
            </div>
            <span className="text-sm font-bold text-purple-600">{formatCurrency(payslip.earnings.transportAllowance)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-4 w-4 text-indigo-600" />
              <span className="text-sm font-medium text-gray-900">Mobile Allowance</span>
            </div>
            <span className="text-sm font-bold text-indigo-600">{formatCurrency(payslip.earnings.mobileAllowance)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Coffee className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-gray-900">Meal Allowance</span>
            </div>
            <span className="text-sm font-bold text-yellow-600">{formatCurrency(payslip.earnings.mealAllowance)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-gray-900">Overtime Pay</span>
            </div>
            <span className="text-sm font-bold text-emerald-600">{formatCurrency(payslip.earnings.overtimePay)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Star className="h-4 w-4 text-pink-600" />
              <span className="text-sm font-medium text-gray-900">Bonuses</span>
            </div>
            <span className="text-sm font-bold text-pink-600">{formatCurrency(payslip.earnings.bonuses)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Plus className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-900">Other Earnings</span>
            </div>
            <span className="text-sm font-bold text-gray-600">{formatCurrency(payslip.earnings.otherEarnings)}</span>
          </div>
        </div>
        <div className="mt-4 p-4 bg-green-100 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-green-800">Total Earnings</span>
            <span className="text-lg font-bold text-green-800">{formatCurrency(payslip.earnings.totalEarnings)}</span>
          </div>
        </div>
      </div>

      {/* Deductions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingDown className="h-5 w-5 text-red-500 mr-2" />
          Deductions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-red-600" />
              <span className="text-sm font-medium text-gray-900">GOSI Employee</span>
            </div>
            <span className="text-sm font-bold text-red-600">{formatCurrency(payslip.deductions.gosiEmployee)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <PiggyBank className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium text-gray-900">Medical Insurance</span>
            </div>
            <span className="text-sm font-bold text-orange-600">{formatCurrency(payslip.deductions.medicalInsurance)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-cyan-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Award className="h-4 w-4 text-cyan-600" />
              <span className="text-sm font-medium text-gray-900">Life Insurance</span>
            </div>
            <span className="text-sm font-bold text-cyan-600">{formatCurrency(payslip.deductions.lifeInsurance)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <CreditCard className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-900">Loan Deductions</span>
            </div>
            <span className="text-sm font-bold text-gray-600">{formatCurrency(payslip.deductions.loanDeductions)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-stone-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Ban className="h-4 w-4 text-stone-600" />
              <span className="text-sm font-medium text-gray-900">Penalties</span>
            </div>
            <span className="text-sm font-bold text-stone-600">{formatCurrency(payslip.deductions.penalties)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Minus className="h-4 w-4 text-slate-600" />
              <span className="text-sm font-medium text-gray-900">Leave Deductions</span>
            </div>
            <span className="text-sm font-bold text-slate-600">{formatCurrency(payslip.deductions.leaveDeductions)}</span>
          </div>
        </div>
        <div className="mt-4 p-4 bg-red-100 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-red-800">Total Deductions</span>
            <span className="text-lg font-bold text-red-800">{formatCurrency(payslip.deductions.totalDeductions)}</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900">Gross Pay</span>
            <span className="text-lg font-bold text-green-600">{formatCurrency(payslip.grossPay)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900">Total Deductions</span>
            <span className="text-lg font-bold text-red-600">- {formatCurrency(payslip.deductions.totalDeductions)}</span>
          </div>
          <div className="border-t border-blue-200 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-blue-800">Net Pay</span>
              <span className="text-xl font-bold text-blue-800">{formatCurrency(payslip.netPay)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* GOSI Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Shield className="h-5 w-5 text-blue-500 mr-2" />
          GOSI Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">{formatCurrency(payslip.gosiSalary)}</div>
            <div className="text-sm text-gray-600">GOSI Salary</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">{formatCurrency(payslip.gosiEmployeeContribution)}</div>
            <div className="text-sm text-gray-600">Employee Contribution</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-lg font-bold text-purple-600">{formatCurrency(payslip.gosiEmployerContribution)}</div>
            <div className="text-sm text-gray-600">Employer Contribution</div>
          </div>
        </div>
      </div>

      {/* Working Days */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Calendar className="h-5 w-5 text-orange-500 mr-2" />
          Working Days Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-lg font-bold text-orange-600">{payslip.totalWorkingDays}</div>
            <div className="text-sm text-gray-600">Total Working Days</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">{payslip.workedDays}</div>
            <div className="text-sm text-gray-600">Worked Days</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-lg font-bold text-red-600">{payslip.absentDays}</div>
            <div className="text-sm text-gray-600">Absent Days</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Printable Payslip Component
interface PrintablePayslipProps {
  payslip: Payslip;
}

const PrintablePayslip: React.FC<PrintablePayslipProps> = ({ payslip }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white print:p-0 print:max-w-none">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">SALARY SLIP</h1>
        <p className="text-lg text-gray-600">{payslip.periodLabel}</p>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h2>
          <div className="space-y-2">
            <p><strong>Company:</strong> {payslip.companyName}</p>
            <p><strong>Address:</strong> {payslip.companyAddress}</p>
            <p><strong>Phone:</strong> {payslip.companyPhone}</p>
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Employee Information</h2>
          <div className="space-y-2">
            <p><strong>Name:</strong> {payslip.employeeName}</p>
            <p><strong>ID:</strong> {payslip.employeeNumber}</p>
            <p><strong>Department:</strong> {payslip.department}</p>
            <p><strong>Position:</strong> {payslip.position}</p>
            <p><strong>Pay Date:</strong> {new Date(payslip.payDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Earnings</h2>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Basic Salary</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.basicSalary)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Housing Allowance</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.housingAllowance)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Transport Allowance</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.transportAllowance)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Mobile Allowance</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.mobileAllowance)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Meal Allowance</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.mealAllowance)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Overtime Pay</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.overtimePay)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Bonuses</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.bonuses)}</td>
              </tr>
              <tr className="bg-green-50 font-semibold">
                <td className="border border-gray-300 px-4 py-2">Total Earnings</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.earnings.totalEarnings)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Deductions</h2>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-300 px-4 py-2">GOSI Employee</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.gosiEmployee)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Medical Insurance</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.medicalInsurance)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Life Insurance</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.lifeInsurance)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Loan Deductions</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.loanDeductions)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Penalties</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.penalties)}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Leave Deductions</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.leaveDeductions)}</td>
              </tr>
              <tr className="bg-red-50 font-semibold">
                <td className="border border-gray-300 px-4 py-2">Total Deductions</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(payslip.deductions.totalDeductions)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center bg-blue-50 p-6 rounded-lg">
        <h2 className="text-2xl font-bold text-blue-800 mb-2">NET PAY</h2>
        <p className="text-3xl font-bold text-blue-800">{formatCurrency(payslip.netPay)}</p>
      </div>
    </div>
  );
};

export default SalarySlipViewer; 