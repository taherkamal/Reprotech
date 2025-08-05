import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Building,
  Award,
  AlertCircle,
  CheckCircle,
  Clock,
  PieChart as PieChartIcon,
  FileText,
  Eye,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart
} from 'recharts';
import { payrollService } from '../services/payrollService';
import {
  PayrollSummaryData,
  DepartmentSalaryData,
  SalaryTrendData,
  BonusData,
  EmployeeStatusData
} from '../types/payrollTypes';

interface PayrollSummaryReportProps {
  selectedPeriod?: string;
  onExportReport?: (data: PayrollSummaryData) => void;
}

interface ReportFilters {
  period: string;
  departments: string[];
  dateRange: {
    start: string;
    end: string;
  };
  includeBonuses: boolean;
  includeOvertime: boolean;
  comparisonPeriod?: string;
}

const PayrollSummaryReport: React.FC<PayrollSummaryReportProps> = ({
  selectedPeriod,
  onExportReport
}) => {
  const [summaryData, setSummaryData] = useState<PayrollSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ReportFilters>({
    period: selectedPeriod || new Date().toISOString().slice(0, 7),
    departments: [],
    dateRange: {
      start: '',
      end: ''
    },
    includeBonuses: true,
    includeOvertime: true,
    comparisonPeriod: ''
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'departments' | 'trends' | 'bonuses'>('overview');

  // Chart colors
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];

  useEffect(() => {
    fetchSummaryData();
  }, [filters.period, filters.comparisonPeriod]);

  const fetchSummaryData = async () => {
    try {
      setLoading(true);
      
      // Generate mock data - in real implementation, this would call payrollService
      const mockSummaryData: PayrollSummaryData = {
        period: filters.period,
        totalEmployees: 156,
        totalGrossPay: 2890000,
        totalNetPay: 2456700,
        totalDeductions: 433300,
        totalBonuses: 125000,
        averageSalary: 18525,
        
        departmentSalaries: [
          { department: 'Research & Development', totalSalary: 1200000, employees: 45, averageSalary: 26667, percentage: 41.5 },
          { department: 'Clinical Operations', totalSalary: 850000, employees: 32, averageSalary: 26563, percentage: 29.4 },
          { department: 'Quality Assurance', totalSalary: 480000, employees: 24, averageSalary: 20000, percentage: 16.6 },
          { department: 'Administration', totalSalary: 220000, employees: 18, averageSalary: 12222, percentage: 7.6 },
          { department: 'IT Support', totalSalary: 140000, employees: 8, averageSalary: 17500, percentage: 4.8 }
        ],
        
        salaryTrends: [
          { month: 'Jul 2024', totalSalary: 2650000, bonuses: 85000, employees: 148 },
          { month: 'Aug 2024', totalSalary: 2720000, bonuses: 92000, employees: 152 },
          { month: 'Sep 2024', totalSalary: 2780000, bonuses: 98000, employees: 154 },
          { month: 'Oct 2024', totalSalary: 2820000, bonuses: 105000, employees: 155 },
          { month: 'Nov 2024', totalSalary: 2850000, bonuses: 115000, employees: 156 },
          { month: 'Dec 2024', totalSalary: 2890000, bonuses: 125000, employees: 156 }
        ],
        
        bonusData: [
          { department: 'Research & Development', totalBonuses: 65000, recipients: 28, averageBonus: 2321 },
          { department: 'Clinical Operations', totalBonuses: 35000, recipients: 18, averageBonus: 1944 },
          { department: 'Quality Assurance', totalBonuses: 15000, recipients: 12, averageBonus: 1250 },
          { department: 'Administration', totalBonuses: 8000, recipients: 8, averageBonus: 1000 },
          { department: 'IT Support', totalBonuses: 2000, recipients: 3, averageBonus: 667 }
        ],
        
        employeeStatus: {
          paid: 142,
          pending: 14,
          failed: 0,
          total: 156
        },
        
        comparisonData: filters.comparisonPeriod ? {
          period: filters.comparisonPeriod,
          totalGrossPay: 2720000,
          totalNetPay: 2312400,
          totalEmployees: 152,
          averageSalary: 17895,
          percentageChange: {
            totalPay: 6.25,
            averageSalary: 3.51,
            employees: 2.63
          }
        } : undefined
      };

      setSummaryData(mockSummaryData);
    } catch (error) {
      console.error('Error fetching summary data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const sign = value > 0 ? '+' : value < 0 ? '-' : '';
    return `${sign}${Math.abs(value).toFixed(1)}%`;
  };

  const getChangeIcon = (value: number) => {
    if (value > 0) return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (value < 0) return <ArrowDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getChangeColor = (value: number) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const handleExportReport = () => {
    if (summaryData) {
      onExportReport?.(summaryData);
      
      // Generate downloadable report
      const reportData = {
        title: `Payroll Summary Report - ${summaryData.period}`,
        generatedAt: new Date().toISOString(),
        data: summaryData
      };
      
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Payroll_Summary_${summaryData.period}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!summaryData) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
        <p className="text-gray-600">Unable to load payroll summary data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <BarChart3 className="h-6 w-6 text-blue-600" />
              <span>Payroll Summary Report</span>
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive payroll analytics and insights for {summaryData.period}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={filters.period}
              onChange={(e) => setFilters(prev => ({ ...prev, period: e.target.value }))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="2024-12">December 2024</option>
              <option value="2024-11">November 2024</option>
              <option value="2024-10">October 2024</option>
              <option value="2024-09">September 2024</option>
            </select>
            <button
              onClick={handleExportReport}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Gross Pay</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summaryData.totalGrossPay)}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          {summaryData.comparisonData && (
            <div className="mt-4 flex items-center text-sm">
              {getChangeIcon(summaryData.comparisonData.percentageChange.totalPay)}
              <span className={getChangeColor(summaryData.comparisonData.percentageChange.totalPay)}>
                {formatPercentage(summaryData.comparisonData.percentageChange.totalPay)} from last period
              </span>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{summaryData.totalEmployees}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-green-600" />
            </div>
          </div>
          {summaryData.comparisonData && (
            <div className="mt-4 flex items-center text-sm">
              {getChangeIcon(summaryData.comparisonData.percentageChange.employees)}
              <span className={getChangeColor(summaryData.comparisonData.percentageChange.employees)}>
                {formatPercentage(summaryData.comparisonData.percentageChange.employees)} from last period
              </span>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Salary</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summaryData.averageSalary)}</p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          {summaryData.comparisonData && (
            <div className="mt-4 flex items-center text-sm">
              {getChangeIcon(summaryData.comparisonData.percentageChange.averageSalary)}
              <span className={getChangeColor(summaryData.comparisonData.percentageChange.averageSalary)}>
                {formatPercentage(summaryData.comparisonData.percentageChange.averageSalary)} from last period
              </span>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bonuses</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summaryData.totalBonuses)}</p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600">
              {Math.round((summaryData.totalBonuses / summaryData.totalGrossPay) * 100)}% of total payroll
            </span>
          </div>
        </div>
      </div>

      {/* Payment Status Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Status Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-2">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-600">{summaryData.employeeStatus.paid}</div>
            <div className="text-sm text-gray-600">Paid</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mx-auto mb-2">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="text-2xl font-bold text-yellow-600">{summaryData.employeeStatus.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-2">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-red-600">{summaryData.employeeStatus.failed}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-2">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">{summaryData.employeeStatus.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'departments', name: 'Departments', icon: Building },
              { id: 'trends', name: 'Trends', icon: TrendingUp },
              { id: 'bonuses', name: 'Bonuses', icon: Award }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Department Distribution Pie Chart */}
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Salary Distribution by Department</h4>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summaryData.departmentSalaries}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="totalSalary"
                        nameKey="department"
                        label={({ department, percentage }) => `${department}: ${percentage}%`}
                      >
                        {summaryData.departmentSalaries.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Salary Trend */}
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">6-Month Salary Trend</h4>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={summaryData.salaryTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Line type="monotone" dataKey="totalSalary" stroke="#3B82F6" strokeWidth={3} name="Total Salary" />
                      <Line type="monotone" dataKey="bonuses" stroke="#10B981" strokeWidth={2} name="Bonuses" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'departments' && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Department Salary Analysis</h4>
              <div className="h-80 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summaryData.departmentSalaries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" angle={-45} textAnchor="end" height={100} />
                    <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
                    <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    <Bar dataKey="totalSalary" fill="#3B82F6" name="Total Salary" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employees</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Salary</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Salary</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">% of Total</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {summaryData.departmentSalaries.map((dept) => (
                      <tr key={dept.department}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{dept.department}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dept.employees}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatCurrency(dept.totalSalary)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatCurrency(dept.averageSalary)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dept.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'trends' && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Salary & Employment Trends</h4>
              <div className="h-80 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={summaryData.salaryTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="salary" orientation="left" tickFormatter={(value) => `${(value / 1000)}K`} />
                    <YAxis yAxisId="employees" orientation="right" />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'employees' ? value : formatCurrency(value as number), 
                        name === 'totalSalary' ? 'Total Salary' : name === 'bonuses' ? 'Bonuses' : 'Employees'
                      ]} 
                    />
                    <Area yAxisId="salary" type="monotone" dataKey="totalSalary" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
                    <Area yAxisId="salary" type="monotone" dataKey="bonuses" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                    <Line yAxisId="employees" type="monotone" dataKey="employees" stroke="#EF4444" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-sm font-medium text-blue-700">Salary Growth</div>
                  <div className="text-2xl font-bold text-blue-900">
                    {formatPercentage((summaryData.salaryTrends[summaryData.salaryTrends.length - 1].totalSalary - summaryData.salaryTrends[0].totalSalary) / summaryData.salaryTrends[0].totalSalary * 100)}
                  </div>
                  <div className="text-xs text-blue-600">Last 6 months</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm font-medium text-green-700">Bonus Growth</div>
                  <div className="text-2xl font-bold text-green-900">
                    {formatPercentage((summaryData.salaryTrends[summaryData.salaryTrends.length - 1].bonuses - summaryData.salaryTrends[0].bonuses) / summaryData.salaryTrends[0].bonuses * 100)}
                  </div>
                  <div className="text-xs text-green-600">Last 6 months</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="text-sm font-medium text-purple-700">Employee Growth</div>
                  <div className="text-2xl font-bold text-purple-900">
                    {formatPercentage((summaryData.salaryTrends[summaryData.salaryTrends.length - 1].employees - summaryData.salaryTrends[0].employees) / summaryData.salaryTrends[0].employees * 100)}
                  </div>
                  <div className="text-xs text-purple-600">Last 6 months</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bonuses' && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Bonus Distribution Analysis</h4>
              <div className="h-80 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summaryData.bonusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" angle={-45} textAnchor="end" height={100} />
                    <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
                    <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    <Bar dataKey="totalBonuses" fill="#8B5CF6" name="Total Bonuses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Bonuses</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Bonus</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participation Rate</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {summaryData.bonusData.map((bonus) => {
                      const deptData = summaryData.departmentSalaries.find(d => d.department === bonus.department);
                      const participationRate = deptData ? (bonus.recipients / deptData.employees) * 100 : 0;
                      
                      return (
                        <tr key={bonus.department}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bonus.department}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bonus.recipients}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatCurrency(bonus.totalBonuses)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatCurrency(bonus.averageBonus)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participationRate.toFixed(1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayrollSummaryReport; 