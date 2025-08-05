import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  PieChart, 
  BarChart3, 
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { budgetService } from '../services/budgetService';
import { 
  BudgetAllocation, 
  BudgetStats, 
  BudgetFilter, 
  MonthlyBudgetTrend,
  TopSpender
} from '../types/budgetTypes';

interface BudgetUsageDashboardProps {
  refreshTrigger?: number;
  onBudgetSelect?: (budget: BudgetAllocation) => void;
}

export const BudgetUsageDashboard: React.FC<BudgetUsageDashboardProps> = ({
  refreshTrigger,
  onBudgetSelect
}) => {
  const [budgets, setBudgets] = useState<BudgetAllocation[]>([]);
  const [stats, setStats] = useState<BudgetStats | null>(null);
  const [filter, setFilter] = useState<BudgetFilter>({
    sortBy: 'utilization' as any,
    sortOrder: 'desc'
  });
  const [selectedView, setSelectedView] = useState<'overview' | 'trends' | 'forecast' | 'details'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadData();
  }, [refreshTrigger, filter]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [budgetData, statsData] = await Promise.all([
        budgetService.getFilteredBudgets(filter),
        budgetService.getBudgetStats()
      ]);
      setBudgets(budgetData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading budget data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 100) return 'text-red-600 bg-red-100';
    if (utilization >= 80) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const getUtilizationPercentage = (budget: BudgetAllocation) => {
    return budget.amount > 0 ? (budget.committed / budget.amount) * 100 : 0;
  };

  const getAlertLevelColor = (alertLevel: string) => {
    switch (alertLevel) {
      case 'Exceeded': return 'bg-red-500';
      case 'Warning': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const generateForecastData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      projected: 150000 + (index * 5000) + (Math.random() - 0.5) * 20000,
      actual: index < 4 ? 140000 + (index * 8000) + (Math.random() - 0.5) * 15000 : null
    }));
  };

  const renderOverviewCards = () => {
    if (!stats) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Budget */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Budget</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.totalAllocated)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.totalBudgets} budget(s)
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Spent */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.totalCommitted)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.overallUtilization.toFixed(1)}% utilized
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Remaining Budget */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Remaining</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.totalRemaining)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Available to spend
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Alerts</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.alertSummary.pending}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.alertSummary.critical} critical
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStatusDistribution = () => {
    if (!stats) return null;

    const total = stats.budgetsByStatus.normal + stats.budgetsByStatus.warning + stats.budgetsByStatus.exceeded;
    
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Status Distribution</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Normal ({stats.budgetsByStatus.normal})</span>
            </div>
            <span className="text-sm text-gray-600">
              {total > 0 ? ((stats.budgetsByStatus.normal / total) * 100).toFixed(1) : 0}%
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Warning ({stats.budgetsByStatus.warning})</span>
            </div>
            <span className="text-sm text-gray-600">
              {total > 0 ? ((stats.budgetsByStatus.warning / total) * 100).toFixed(1) : 0}%
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm font-medium text-gray-700">Exceeded ({stats.budgetsByStatus.exceeded})</span>
            </div>
            <span className="text-sm text-gray-600">
              {total > 0 ? ((stats.budgetsByStatus.exceeded / total) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderMonthlyTrends = () => {
    if (!stats) return null;

    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Budget Trends</h3>
        <div className="space-y-4">
          {stats.monthlyTrend.map((trend, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{trend.month} {trend.year}</p>
                <p className="text-sm text-gray-600">{trend.budgetCount} budgets</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(trend.spent)}</p>
                <p className="text-sm text-gray-600">{trend.utilization.toFixed(1)}% utilized</p>
              </div>
              <div className="w-16 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${Math.min(trend.utilization, 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderTopSpenders = () => {
    if (!stats) return null;

    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Spenders</h3>
        <div className="space-y-4">
          {stats.topSpenders.map((spender, index) => (
            <div key={spender.entityId} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                  index === 0 ? 'bg-yellow-500' : 
                  index === 1 ? 'bg-gray-400' :
                  index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                }`}>
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{spender.entityName}</p>
                  <p className="text-sm text-gray-600">{spender.entityType}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(spender.totalSpent)}</p>
                <p className="text-sm text-gray-600">{spender.utilization.toFixed(1)}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderForecastChart = () => {
    const forecastData = generateForecastData();
    
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Budget Forecast (Next 6 Months)</h3>
          <div className="flex gap-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Projected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-600">Actual</span>
            </div>
          </div>
        </div>
        
        <div className="h-64 flex items-end justify-between gap-2">
          {forecastData.map((data, index) => (
            <div key={data.month} className="flex-1 flex flex-col items-center">
              <div className="w-full max-w-12 space-y-1 mb-2">
                <div 
                  className="bg-blue-500 rounded-t"
                  style={{ height: `${(data.projected / 200000) * 150}px` }}
                ></div>
                {data.actual && (
                  <div 
                    className="bg-green-500 rounded-t"
                    style={{ height: `${(data.actual / 200000) * 150}px` }}
                  ></div>
                )}
              </div>
              <span className="text-xs text-gray-600">{data.month}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <TrendingUp className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-800">Forecast Insights</h4>
              <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                <li>• Spending trend shows 12% increase over next 3 months</li>
                <li>• Laboratory Operations budget likely to exceed limit in May</li>
                <li>• Recommended to increase Q2 allocation by SAR 45,000</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBudgetDetailsList = () => {
    return (
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Budget Details</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Entity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Remaining
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {budgets.map((budget) => {
                const utilization = getUtilizationPercentage(budget);
                return (
                  <tr 
                    key={budget.id} 
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => onBudgetSelect?.(budget)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{budget.entityName}</div>
                        <div className="text-sm text-gray-500">{budget.entityType}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {budget.period === 'Monthly' && budget.month 
                          ? new Date(budget.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                          : budget.year
                        }
                      </div>
                      <div className="text-sm text-gray-500">{budget.period}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(budget.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(budget.committed)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(budget.remaining)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              utilization >= 100 ? 'bg-red-500' :
                              utilization >= 80 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(utilization, 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">{utilization.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getUtilizationColor(utilization)}`}>
                        {budget.alertLevel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading budget data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Budget Usage Dashboard</h2>
          <p className="text-gray-600">Real-time budget monitoring and forecasting</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${
              showFilters ? 'bg-blue-50 border-blue-200 text-blue-700' : 'hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
          
          <Button onClick={loadData} variant="secondary">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* View Selector */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
        {[
          { key: 'overview', label: 'Overview', icon: PieChart },
          { key: 'trends', label: 'Trends', icon: TrendingUp },
          { key: 'forecast', label: 'Forecast', icon: BarChart3 },
          { key: 'details', label: 'Details', icon: Eye }
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setSelectedView(key as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              selectedView === key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Overview Cards */}
      {selectedView === 'overview' && (
        <>
          {renderOverviewCards()}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderStatusDistribution()}
            {renderTopSpenders()}
          </div>
        </>
      )}

      {/* Trends View */}
      {selectedView === 'trends' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderMonthlyTrends()}
          {renderTopSpenders()}
        </div>
      )}

      {/* Forecast View */}
      {selectedView === 'forecast' && (
        <div className="space-y-6">
          {renderForecastChart()}
          {renderStatusDistribution()}
        </div>
      )}

      {/* Details View */}
      {selectedView === 'details' && renderBudgetDetailsList()}
    </div>
  );
};

export default BudgetUsageDashboard; 