import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Scale, 
  Clock, 
  Target,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface FatteningAnalyticsData {
  totalAnimals: number;
  activeAnimals: number;
  completedAnimals: number;
  averageGrowthRate: number;
  averageFeedCost: number;
  totalRevenue: number;
  totalCost: number;
  profitMargin: number;
  averageCompletionTime: number;
  speciesDistribution: Record<string, number>;
  feedTypeDistribution: Record<string, number>;
  monthlyProgress: Array<{
    month: string;
    animals: number;
    averageWeight: number;
    revenue: number;
  }>;
  topPerformers: Array<{
    animalId: string;
    animalName: string;
    growthRate: number;
    profit: number;
    completionTime: number;
  }>;
  alerts: Array<{
    id: string;
    type: 'LOW_GROWTH' | 'HIGH_COST' | 'OVERDUE' | 'HEALTH_ISSUE';
    message: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    animalId: string;
  }>;
}

interface FatteningAnalyticsProps {
  data: FatteningAnalyticsData;
  onRefresh: () => void;
}

const FatteningAnalytics: React.FC<FatteningAnalyticsProps> = ({
  data,
  onRefresh
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('growth');

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'LOW_GROWTH': return <TrendingDown size={16} />;
      case 'HIGH_COST': return <DollarSign size={16} />;
      case 'OVERDUE': return <Clock size={16} />;
      case 'HEALTH_ISSUE': return <AlertCircle size={16} />;
      default: return <Info size={16} />;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'HIGH': return 'text-red-600 bg-red-100 border-red-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'LOW': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fattening Analytics</h2>
          <p className="text-gray-600">Comprehensive performance insights and metrics</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <Button onClick={onRefresh} variant="outline" size="sm">
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Animals</p>
              <p className="text-2xl font-bold text-gray-900">{data.totalAnimals}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Activity className="text-blue-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">
              {data.activeAnimals} active
            </span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-gray-600">
              {data.completedAnimals} completed
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Growth Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.averageGrowthRate.toFixed(2)} kg/day
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">
              +{((data.averageGrowthRate / 2) * 100).toFixed(1)}%
            </span>
            <span className="text-gray-600 ml-2">vs target</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(data.totalRevenue)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="text-green-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">
              {formatPercentage(data.profitMargin)}
            </span>
            <span className="text-gray-600 ml-2">profit margin</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Completion</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.averageCompletionTime} days
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Clock className="text-purple-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-600 font-medium">
              {data.activeAnimals}
            </span>
            <span className="text-gray-600 ml-2">currently active</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Progress Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Progress</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedMetric('growth')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  selectedMetric === 'growth'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                Growth
              </button>
              <button
                onClick={() => setSelectedMetric('revenue')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  selectedMetric === 'revenue'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                Revenue
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {data.monthlyProgress.map((month, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600 w-20">
                  {month.month}
                </span>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${selectedMetric === 'growth' 
                          ? (month.averageWeight / Math.max(...data.monthlyProgress.map(m => m.averageWeight))) * 100
                          : (month.revenue / Math.max(...data.monthlyProgress.map(m => m.revenue))) * 100
                        }%`
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 w-20 text-right">
                  {selectedMetric === 'growth' 
                    ? `${month.averageWeight.toFixed(1)} kg`
                    : formatCurrency(month.revenue)
                  }
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Species Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Species Distribution</h3>
          <div className="space-y-3">
            {Object.entries(data.speciesDistribution).map(([species, count]) => (
              <div key={species} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600 capitalize">
                  {species.toLowerCase()}
                </span>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${(count / data.totalAnimals) * 100}%`
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 w-8">
                    {count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performers</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Animal</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Growth Rate</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Profit</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Completion Time</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.topPerformers.map((performer, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-gray-900">{performer.animalName}</p>
                      <p className="text-sm text-gray-600">{performer.animalId}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-green-600 font-semibold">
                      {performer.growthRate.toFixed(2)} kg/day
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(performer.profit)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-gray-600">
                      {performer.completionTime} days
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={12} className="mr-1" />
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Alerts</h3>
        <div className="space-y-3">
          {data.alerts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="mx-auto text-green-500" size={48} />
              <p className="mt-2 text-gray-600">No active alerts</p>
            </div>
          ) : (
            data.alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border ${getAlertColor(alert.severity)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getAlertIcon(alert.type)}
                    <div>
                      <p className="font-medium text-gray-900">{alert.message}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        Animal ID: {alert.animalId}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Feed Type Analysis */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Feed Type Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(data.feedTypeDistribution).map(([feedType, count]) => (
            <div key={feedType} className="text-center p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 capitalize mb-2">
                {feedType.toLowerCase().replace('_', ' ')}
              </h4>
              <p className="text-2xl font-bold text-blue-600">{count}</p>
              <p className="text-sm text-gray-600">
                {((count / data.totalAnimals) * 100).toFixed(1)}% of animals
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FatteningAnalytics; 