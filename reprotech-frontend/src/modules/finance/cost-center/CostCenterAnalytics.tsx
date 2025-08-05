import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  DollarSign,
  Users,
  Target,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Settings,
  Download,
  RefreshCw,
  Edit,
  Plus,
  Eye,
  Filter
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { CostCenter, CostCenterAnalytics, CostCenterDepartment } from '../types/costCenterTypes';
import { costCenterService } from '../services/costCenterService';
import CostCenterSelector from './CostCenterSelector';
import { useLedgerAutoEntry } from '../hooks/useLedgerAutoEntry';

const CostCenterAnalyticsDashboard: React.FC = () => {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenter | null>(null);
  const [analytics, setAnalytics] = useState<CostCenterAnalytics | null>(null);
  const [departmentSummary, setDepartmentSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | 'analytics' | 'budget' | 'settings'>('overview');
  const [filterDepartment, setFilterDepartment] = useState<CostCenterDepartment | 'ALL'>('ALL');

  const { getAutoPostingConfig } = useLedgerAutoEntry();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [centersResult, departmentResult] = await Promise.all([
        costCenterService.getAllCostCenters(),
        costCenterService.getDepartmentSummary()
      ]);
      
      setCostCenters(centersResult);
      setDepartmentSummary(departmentResult);
      
      if (centersResult.length > 0) {
        setSelectedCostCenter(centersResult[0]);
        loadAnalytics(centersResult[0].id);
      }
    } catch (error) {
      console.error('Error loading cost center data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async (costCenterId: string) => {
    try {
      const analyticsResult = await costCenterService.getCostCenterAnalytics(costCenterId);
      setAnalytics(analyticsResult);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  const handleCostCenterSelect = (costCenter: CostCenter) => {
    setSelectedCostCenter(costCenter);
    loadAnalytics(costCenter.id);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getBudgetStatusColor = (costCenter: CostCenter) => {
    if (!costCenter.budgetLimit) return 'text-gray-600';
    const utilization = costCenter.currentSpent / costCenter.budgetLimit;
    if (utilization > 1.0) return 'text-red-600';
    if (utilization >= 0.8) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getBudgetStatusIcon = (costCenter: CostCenter) => {
    if (!costCenter.budgetLimit) return <Activity className="w-4 h-4 text-gray-400" />;
    const utilization = costCenter.currentSpent / costCenter.budgetLimit;
    if (utilization > 1.0) return <AlertTriangle className="w-4 h-4 text-red-500" />;
    if (utilization >= 0.8) return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const filteredCostCenters = filterDepartment === 'ALL' 
    ? costCenters 
    : costCenters.filter(cc => cc.department === filterDepartment);

  const departmentColors = {
    REPRODUCTION: '#3B82F6',
    LABORATORY: '#10B981',
    CLINICAL: '#8B5CF6',
    PHARMACY: '#F59E0B',
    ADMINISTRATION: '#6B7280',
    RESEARCH: '#EF4444',
    MARKETING: '#EC4899',
    MAINTENANCE: '#84CC16'
  };

  const chartData = departmentSummary.map(dept => ({
    name: dept.department,
    budget: dept.totalBudget,
    spent: dept.totalSpent,
    utilization: dept.utilizationRate,
    color: departmentColors[dept.department as keyof typeof departmentColors]
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading cost center analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Building2 className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Cost Center Analytics</h1>
            <p className="text-gray-600">Budget monitoring, performance tracking, and departmental analysis</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value as CostCenterDepartment | 'ALL')}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="ALL">All Departments</option>
            <option value="REPRODUCTION">Reproduction</option>
            <option value="LABORATORY">Laboratory</option>
            <option value="CLINICAL">Clinical</option>
            <option value="PHARMACY">Pharmacy</option>
            <option value="ADMINISTRATION">Administration</option>
            <option value="RESEARCH">Research</option>
            <option value="MARKETING">Marketing</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
          <button
            onClick={loadData}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp },
            { id: 'budget', label: 'Budget Monitoring', icon: Target },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id as any)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                activeView === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeView === 'overview' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Cost Centers</p>
                  <p className="text-2xl font-bold text-gray-900">{costCenters.length}</p>
                </div>
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Budget</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(departmentSummary.reduce((sum, dept) => sum + dept.totalBudget, 0))}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(departmentSummary.reduce((sum, dept) => sum + dept.totalSpent, 0))}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Utilization</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {departmentSummary.length > 0 
                      ? `${(departmentSummary.reduce((sum, dept) => sum + dept.utilizationRate, 0) / departmentSummary.length).toFixed(1)}%`
                      : '0%'
                    }
                  </p>
                </div>
                <Target className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Department Budget Overview */}
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Budget Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="budget" fill="#3B82F6" name="Budget" />
                <Bar dataKey="spent" fill="#10B981" name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Cost Center List */}
          <div className="bg-white rounded-lg border">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Cost Centers</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCostCenters.map((costCenter) => (
                  <div
                    key={costCenter.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedCostCenter?.id === costCenter.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleCostCenterSelect(costCenter)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{costCenter.name}</h4>
                      {getBudgetStatusIcon(costCenter)}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{costCenter.department}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">{costCenter.code}</span>
                      <span className={`text-sm font-medium ${getBudgetStatusColor(costCenter)}`}>
                        {costCenter.budgetLimit
                          ? `${((costCenter.currentSpent / costCenter.budgetLimit) * 100).toFixed(1)}%`
                          : 'No limit'
                        }
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Spent: {formatCurrency(costCenter.currentSpent)}</span>
                        {costCenter.budgetLimit && (
                          <span>Limit: {formatCurrency(costCenter.budgetLimit)}</span>
                        )}
                      </div>
                      {costCenter.budgetLimit && (
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              costCenter.currentSpent / costCenter.budgetLimit > 1
                                ? 'bg-red-600'
                                : costCenter.currentSpent / costCenter.budgetLimit > 0.8
                                ? 'bg-yellow-600'
                                : 'bg-green-600'
                            }`}
                            style={{
                              width: `${Math.min((costCenter.currentSpent / costCenter.budgetLimit) * 100, 100)}%`
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeView === 'analytics' && selectedCostCenter && analytics && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Analytics for {selectedCostCenter.name}
            </h3>
            
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(analytics.totalRevenue)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(analytics.totalExpenses)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Net Profit</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(analytics.netProfit)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Profit Margin</p>
                <p className="text-2xl font-bold text-purple-600">{analytics.profitMargin.toFixed(1)}%</p>
              </div>
            </div>

            {/* Top Services */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Top Services by Revenue</h4>
                <div className="space-y-2">
                  {analytics.topServices.map((service, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{service.serviceName}</p>
                        <p className="text-sm text-gray-600">{service.count} transactions</p>
                      </div>
                      <p className="font-medium text-green-600">{formatCurrency(service.revenue)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Monthly Trends</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={analytics.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#10B981" name="Revenue" />
                    <Line type="monotone" dataKey="expenses" stroke="#EF4444" name="Expenses" />
                    <Line type="monotone" dataKey="profit" stroke="#3B82F6" name="Profit" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Budget Monitoring Tab */}
      {activeView === 'budget' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Monitoring</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cost Center
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Budget
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Spent
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Remaining
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Utilization
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {costCenters.map((costCenter) => (
                    <tr key={costCenter.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Building2 className="w-5 h-5 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{costCenter.name}</div>
                            <div className="text-sm text-gray-500">{costCenter.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {costCenter.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {costCenter.budgetLimit ? formatCurrency(costCenter.budgetLimit) : 'No limit'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(costCenter.currentSpent)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {costCenter.budgetLimit 
                          ? formatCurrency(costCenter.budgetLimit - costCenter.currentSpent)
                          : 'Unlimited'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {costCenter.budgetLimit
                          ? `${((costCenter.currentSpent / costCenter.budgetLimit) * 100).toFixed(1)}%`
                          : 'N/A'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center">
                          {getBudgetStatusIcon(costCenter)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeView === 'settings' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Center Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Auto-posting Configuration
                </label>
                <div className="space-y-2">
                  {Object.entries(getAutoPostingConfig()).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </span>
                      <div className={`px-2 py-1 rounded text-xs ${
                        value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {value ? 'Enabled' : 'Disabled'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Budget Alert Thresholds
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Warning Threshold</label>
                    <div className="px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-md">
                      <span className="text-sm text-yellow-800">80%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Critical Threshold</label>
                    <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-md">
                      <span className="text-sm text-red-800">100%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Alert Method</label>
                    <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md">
                      <span className="text-sm text-blue-800">Email + System</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CostCenterAnalyticsDashboard; 