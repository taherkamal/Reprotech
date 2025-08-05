import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  FileText, 
  Settings, 
  Scale, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  Building,
  Globe,
  Target,
  BarChart3,
  PieChart,
  RefreshCw,
  Download,
  Plus,
  Filter,
  Search,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import TaxProfileManager from '../tax-budget/TaxProfileManager';
import TaxReportViewer from '../tax-budget/TaxReportViewer';
import ZakatSummary from '../tax-budget/ZakatSummary';
import { 
  TaxDashboardData, 
  TaxProfile, 
  TaxTransaction, 
  TaxType,
  TaxDeadline,
  TaxAlert
} from '../types/taxTypes';
import { taxService } from '../services/taxService';
import { zakatService } from '../services/zakatService';

const TaxManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'profiles' | 'reports' | 'zakat'>('dashboard');
  const [dashboardData, setDashboardData] = useState<TaxDashboardData | null>(null);
  const [profiles, setProfiles] = useState<TaxProfile[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<TaxTransaction[]>([]);
  const [zakatSummary, setZakatSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [dashboardResult, profilesResult, transactionsResult, zakatResult] = await Promise.all([
        taxService.getTaxDashboardData(),
        taxService.getTaxProfiles(),
        taxService.getTaxTransactions({ page: 1, pageSize: 10 }),
        zakatService.getZakatSummary()
      ]);
      
      setDashboardData(dashboardResult);
      setProfiles(profilesResult);
      setRecentTransactions(transactionsResult);
      setZakatSummary(zakatResult);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  // Get priority color for deadlines
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get alert severity color
  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-50 border-red-200 text-red-800';
      case 'High': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'Medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'Low': return 'bg-blue-50 border-blue-200 text-blue-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Calculator className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Tax, Zakat & Withholding Management</h1>
                <p className="text-sm text-gray-600">Comprehensive financial compliance for Saudi Arabia</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">System Status: Active</span>
                </div>
                <div className="h-4 border-l border-gray-300 mx-2"></div>
                <span className="text-gray-600">
                  Last Updated: {new Date().toLocaleDateString('en-SA')}
                </span>
              </div>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Dashboard</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('profiles')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'profiles'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>Tax Profiles</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'reports'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Tax Reports</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('zakat')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'zakat'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Scale className="h-4 w-4" />
                <span>Zakat Management</span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4 flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span className="text-red-700">{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && dashboardData && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Tax Liability</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(dashboardData.totalTaxLiability)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Current period</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Tax Paid</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(dashboardData.totalTaxPaid)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {((dashboardData.totalTaxPaid / dashboardData.totalTaxLiability) * 100).toFixed(1)}% of total
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Outstanding</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(dashboardData.totalOutstanding)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Pending payment</p>
                  </div>
                  <Clock className="h-8 w-8 text-red-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Compliance Rate</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {dashboardData.complianceRate.toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">On-time filings</p>
                  </div>
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Tax Type Summaries */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">VAT Summary</h3>
                  <div className={`px-2 py-1 text-xs font-medium rounded-full ${
                    dashboardData.vatSummary.complianceStatus === 'Compliant' ? 'bg-green-100 text-green-800' :
                    dashboardData.vatSummary.complianceStatus === 'Warning' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {dashboardData.vatSummary.complianceStatus}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Liability</span>
                    <span className="text-sm font-medium">{formatCurrency(dashboardData.vatSummary.totalLiability)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Paid</span>
                    <span className="text-sm font-medium text-green-600">{formatCurrency(dashboardData.vatSummary.totalPaid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Outstanding</span>
                    <span className="text-sm font-medium text-red-600">{formatCurrency(dashboardData.vatSummary.totalOutstanding)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Next Due</span>
                    <span className="text-sm font-medium">{dashboardData.vatSummary.nextDueDate || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Withholding Tax</h3>
                  <div className={`px-2 py-1 text-xs font-medium rounded-full ${
                    dashboardData.whtSummary.complianceStatus === 'Compliant' ? 'bg-green-100 text-green-800' :
                    dashboardData.whtSummary.complianceStatus === 'Warning' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {dashboardData.whtSummary.complianceStatus}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Liability</span>
                    <span className="text-sm font-medium">{formatCurrency(dashboardData.whtSummary.totalLiability)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Paid</span>
                    <span className="text-sm font-medium text-green-600">{formatCurrency(dashboardData.whtSummary.totalPaid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Outstanding</span>
                    <span className="text-sm font-medium text-red-600">{formatCurrency(dashboardData.whtSummary.totalOutstanding)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Next Due</span>
                    <span className="text-sm font-medium">{dashboardData.whtSummary.nextDueDate || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Zakat Summary</h3>
                  <div className={`px-2 py-1 text-xs font-medium rounded-full ${
                    dashboardData.zakatSummary.complianceStatus === 'Compliant' ? 'bg-green-100 text-green-800' :
                    dashboardData.zakatSummary.complianceStatus === 'Warning' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {dashboardData.zakatSummary.complianceStatus}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Annual Zakat</span>
                    <span className="text-sm font-medium">{formatCurrency(dashboardData.zakatSummary.totalLiability)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Paid</span>
                    <span className="text-sm font-medium text-green-600">{formatCurrency(dashboardData.zakatSummary.totalPaid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Outstanding</span>
                    <span className="text-sm font-medium text-red-600">{formatCurrency(dashboardData.zakatSummary.totalOutstanding)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Due Date</span>
                    <span className="text-sm font-medium">April 30, 2025</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Alerts and Deadlines */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Deadlines</h3>
                <div className="space-y-3">
                  {dashboardData.upcomingDeadlines.length === 0 ? (
                    <p className="text-gray-500 text-sm">No upcoming deadlines</p>
                  ) : (
                    dashboardData.upcomingDeadlines.map((deadline) => (
                      <div key={deadline.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Calendar className="h-4 w-4 text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{deadline.description}</p>
                            <p className="text-xs text-gray-600">{deadline.dueDate}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(deadline.priority)}`}>
                            {deadline.priority}
                          </span>
                          <span className="text-xs text-gray-600">
                            {deadline.daysUntilDue > 0 ? `${deadline.daysUntilDue} days` : 'Overdue'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Alerts</h3>
                <div className="space-y-3">
                  {dashboardData.alerts.length === 0 ? (
                    <p className="text-gray-500 text-sm">No active alerts</p>
                  ) : (
                    dashboardData.alerts.map((alert) => (
                      <div key={alert.id} className={`p-3 rounded-lg border ${getAlertSeverityColor(alert.severity)}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-2">
                            <AlertCircle className="h-4 w-4 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium">{alert.title}</p>
                              <p className="text-xs mt-1">{alert.message}</p>
                            </div>
                          </div>
                          <span className="text-xs">{alert.severity}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
                <Button
                  variant="outline"
                  onClick={() => setActiveTab('reports')}
                  className="flex items-center space-x-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>View All</span>
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reference
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Entity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentTransactions.slice(0, 5).map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.transactionDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.reference}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.entityName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                            {transaction.taxProfile?.taxType || 'Unknown'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(transaction.taxAmount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            transaction.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                            transaction.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {transaction.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tax Profiles Tab */}
        {activeTab === 'profiles' && (
          <TaxProfileManager />
        )}

        {/* Tax Reports Tab */}
        {activeTab === 'reports' && (
          <TaxReportViewer />
        )}

        {/* Zakat Management Tab */}
        {activeTab === 'zakat' && (
          <ZakatSummary />
        )}
      </div>
    </div>
  );
};

export default TaxManagementPage; 