import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, TrendingDown, Users, DollarSign, Clock, AlertCircle, Download, Filter, Calendar, FileText, Eye, CheckCircle, XCircle, Target, Zap, Activity } from 'lucide-react';
import { PayrollDashboardStats, PayrollCalculation, PayrollBatch, CostCenter, PayrollStatus } from '../types/payrollTypes';
import { payrollService } from '../services/payrollService';

const PayrollSummaryDashboard: React.FC = () => {
  const [dashboardStats, setDashboardStats] = useState<PayrollDashboardStats | null>(null);
  const [calculations, setCalculations] = useState<PayrollCalculation[]>([]);
  const [batches, setBatches] = useState<PayrollBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));

  // View modes
  const [viewMode, setViewMode] = useState<'overview' | 'departments' | 'employees' | 'trends'>('overview');

  useEffect(() => {
    loadDashboardData();
  }, [selectedMonth]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, calculationsData, batchesData] = await Promise.all([
        payrollService.getDashboardStats(),
        payrollService.getPayrollCalculations(),
        payrollService.getBatches()
      ]);

      setDashboardStats(statsData);
      setCalculations(calculationsData);
      setBatches(batchesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = async (format: 'PDF' | 'Excel' | 'CSV') => {
    try {
      const reportUrl = await payrollService.exportPayroll(format, { month: selectedMonth });
      console.log(`Exporting ${format} report: ${reportUrl}`);
      alert(`${format} report exported successfully!`);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const getStatusColor = (status: PayrollStatus) => {
    switch (status) {
      case 'Approved': return 'text-green-600 bg-green-100';
      case 'Paid': return 'text-emerald-600 bg-emerald-100';
      case 'Processing': return 'text-yellow-600 bg-yellow-100';
      case 'Draft': return 'text-gray-600 bg-gray-100';
      case 'Cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Activity className="w-4 h-4 text-gray-500" />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const calculateTrends = () => {
    if (!dashboardStats) return { payroll: 0, employees: 0, overtime: 0 };
    
    const currentMonth = dashboardStats.currentMonth;
    const lastMonth = dashboardStats.trends.monthlyPayroll[dashboardStats.trends.monthlyPayroll.length - 2];
    
    return {
      payroll: lastMonth ? ((currentMonth.totalPayroll - lastMonth.totalPayroll) / lastMonth.totalPayroll) * 100 : 0,
      employees: lastMonth ? ((currentMonth.totalEmployees - lastMonth.employeeCount) / lastMonth.employeeCount) * 100 : 0,
      overtime: lastMonth ? ((currentMonth.totalOvertimePay - (lastMonth.totalPayroll * 0.1)) / (lastMonth.totalPayroll * 0.1)) * 100 : 0
    };
  };

  const trends = calculateTrends();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading payroll dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Payroll Dashboard</h2>
            <p className="text-gray-600">Comprehensive payroll analytics and insights</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
            <div className="relative">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              {/* Export dropdown would go here */}
            </div>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">View</label>
                <select
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="overview">Overview</option>
                  <option value="departments">By Department</option>
                  <option value="employees">By Employee</option>
                  <option value="trends">Trends</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="current">Current Month</option>
                  <option value="last3">Last 3 Months</option>
                  <option value="last6">Last 6 Months</option>
                  <option value="ytd">Year to Date</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Payroll</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(dashboardStats?.currentMonth.totalPayroll || 0)}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {getTrendIcon(trends.payroll)}
              <span className={`text-sm font-medium ${trends.payroll >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(trends.payroll).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <DollarSign className="w-8 h-8 text-blue-600 mr-3" />
            <div className="text-sm text-gray-500">
              vs last month
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-green-600">
                {dashboardStats?.currentMonth.totalEmployees || 0}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {getTrendIcon(trends.employees)}
              <span className={`text-sm font-medium ${trends.employees >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(trends.employees).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <Users className="w-8 h-8 text-green-600 mr-3" />
            <div className="text-sm text-gray-500">
              {dashboardStats?.currentMonth.processedEmployees || 0} processed
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Salary</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(dashboardStats?.currentMonth.averageSalary || 0)}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-600">
                Monthly
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <BarChart3 className="w-8 h-8 text-purple-600 mr-3" />
            <div className="text-sm text-gray-500">
              per employee
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overtime Pay</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatCurrency(dashboardStats?.currentMonth.totalOvertimePay || 0)}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {getTrendIcon(trends.overtime)}
              <span className={`text-sm font-medium ${trends.overtime >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(trends.overtime).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <Clock className="w-8 h-8 text-orange-600 mr-3" />
            <div className="text-sm text-gray-500">
              extra hours
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {dashboardStats?.alerts && dashboardStats.alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alerts & Notifications</h3>
          <div className="space-y-3">
            {dashboardStats.alerts.map((alert, index) => (
              <div key={index} className={`p-4 rounded-lg border-l-4 ${
                alert.severity === 'Critical' ? 'bg-red-50 border-red-400' :
                alert.severity === 'High' ? 'bg-orange-50 border-orange-400' :
                alert.severity === 'Medium' ? 'bg-yellow-50 border-yellow-400' :
                'bg-blue-50 border-blue-400'
              }`}>
                <div className="flex items-center">
                  <AlertCircle className={`w-5 h-5 mr-3 ${
                    alert.severity === 'Critical' ? 'text-red-500' :
                    alert.severity === 'High' ? 'text-orange-500' :
                    alert.severity === 'Medium' ? 'text-yellow-500' :
                    'text-blue-500'
                  }`} />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{alert.message}</h4>
                    <p className="text-sm text-gray-600">
                      {alert.affectedCount} employees affected
                      {alert.actionRequired && <span className="text-red-600 ml-2">• Action Required</span>}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    alert.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                    alert.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                    alert.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content - Different views */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Department Costs */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Costs</h3>
            <div className="space-y-4">
              {dashboardStats?.trends.departmentCosts.map((dept, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      index === 0 ? 'bg-blue-500' :
                      index === 1 ? 'bg-green-500' :
                      index === 2 ? 'bg-purple-500' :
                      'bg-orange-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900">{dept.department}</p>
                      <p className="text-sm text-gray-600">{dept.employeeCount} employees</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatCurrency(dept.totalCost)}</p>
                    <p className="text-sm text-gray-600">{dept.percentage}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Trends */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
            <div className="space-y-4">
              {dashboardStats?.trends.monthlyPayroll.map((month, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{month.month}</p>
                    <p className="text-sm text-gray-600">{month.employeeCount} employees</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatCurrency(month.totalPayroll)}</p>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(month.averagePerEmployee)} avg
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'departments' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardStats?.trends.departmentCosts.map((dept, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{dept.department}</h4>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {dept.costCenter}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Cost:</span>
                    <span className="font-medium">{formatCurrency(dept.totalCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Employees:</span>
                    <span className="font-medium">{dept.employeeCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average:</span>
                    <span className="font-medium">
                      {formatCurrency(dept.totalCost / dept.employeeCount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Percentage:</span>
                    <span className="font-medium">{dept.percentage}%</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${dept.percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'employees' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Payroll Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 px-4 py-2 text-left">Employee</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Department</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Gross Pay</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Deductions</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Net Pay</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {calculations.slice(0, 10).map((calc) => (
                  <tr key={calc.id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">
                      <div>
                        <div className="font-medium">{calc.employeeName}</div>
                        <div className="text-sm text-gray-600">{calc.employeeId}</div>
                      </div>
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {calc.costCenter}
                      </span>
                    </td>
                    <td className="border border-gray-200 px-4 py-2 font-medium">
                      {formatCurrency(calc.grossPay)}
                    </td>
                    <td className="border border-gray-200 px-4 py-2 font-medium text-red-600">
                      {formatCurrency(calc.deductions.totalDeductions)}
                    </td>
                    <td className="border border-gray-200 px-4 py-2 font-bold text-green-600">
                      {formatCurrency(calc.netPay)}
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-sm ${getStatusColor(calc.status)}`}>
                        {calc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'trends' && (
        <div className="space-y-6">
          {/* Overtime Trends */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Overtime Trends</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {dashboardStats?.trends.overtimeTrends.map((trend, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{trend.month}</div>
                    <div className="text-sm text-gray-600 mb-3">Month</div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Hours:</span>
                        <span className="font-medium">{trend.totalOvertimeHours}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cost:</span>
                        <span className="font-medium">{formatCurrency(trend.overtimeCost)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Employees:</span>
                        <span className="font-medium">{trend.affectedEmployees}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cost Analysis */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Cost Breakdown</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Gross Pay:</span>
                    <span className="font-medium">{formatCurrency(dashboardStats?.currentMonth.totalPayroll || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Deductions:</span>
                    <span className="font-medium text-red-600">{formatCurrency(dashboardStats?.currentMonth.totalDeductions || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Overtime Costs:</span>
                    <span className="font-medium text-orange-600">{formatCurrency(dashboardStats?.currentMonth.totalOvertimePay || 0)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-gray-900 font-medium">Net Payroll:</span>
                    <span className="font-bold text-green-600">
                      {formatCurrency((dashboardStats?.currentMonth.totalPayroll || 0) - (dashboardStats?.currentMonth.totalDeductions || 0))}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Efficiency Metrics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Processing Time:</span>
                    <span className="font-medium">2.3 days avg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Accuracy Rate:</span>
                    <span className="font-medium text-green-600">99.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Automation Level:</span>
                    <span className="font-medium text-blue-600">87%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Error Rate:</span>
                    <span className="font-medium text-red-600">0.8%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Batches */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Payroll Batches</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-4 py-2 text-left">Batch</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Month</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Employees</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Total Amount</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {batches.slice(0, 5).map((batch) => (
                <tr key={batch.id} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-4 py-2">
                    <div>
                      <div className="font-medium">{batch.batchNumber}</div>
                      <div className="text-sm text-gray-600">{batch.description}</div>
                    </div>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">{batch.month}</td>
                  <td className="border border-gray-200 px-4 py-2">{batch.employeeCount}</td>
                  <td className="border border-gray-200 px-4 py-2 font-medium">
                    {formatCurrency(batch.totalNetPay)}
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className={`px-2 py-1 rounded-full text-sm ${getStatusColor(batch.status)}`}>
                      {batch.status}
                    </span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-800">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-800">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PayrollSummaryDashboard; 