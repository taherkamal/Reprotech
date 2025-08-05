import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Activity,
  Calendar,
  MapPin,
  Building,
  Heart,
  Thermometer,
  Droplets,
  Zap,
  Shield,
  FileText,
  Download,
  Filter,
  RefreshCw,
  Eye,
  Target,
  Award,
  AlertCircle,
  CheckCircle,
  Clock,
  Star
} from 'lucide-react';
import { Farm, FarmKPI } from '@/shared/types/farmOperations';
import { Button } from '@/components/ui/Button';

interface FarmAnalyticsProps {
  farms: Farm[];
  dashboard: any;
}

const FarmAnalytics: React.FC<FarmAnalyticsProps> = ({ farms, dashboard }) => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'animals' | 'efficiency' | 'health'>('revenue');

  // Mock analytics data - in real app would come from API
  const analyticsData = {
    revenue: {
      current: 1250000,
      previous: 1180000,
      change: 5.9,
      trend: 'up'
    },
    animals: {
      current: 2847,
      previous: 2750,
      change: 3.5,
      trend: 'up'
    },
    efficiency: {
      current: 87.2,
      previous: 84.1,
      change: 3.7,
      trend: 'up'
    },
    health: {
      current: 94.8,
      previous: 92.3,
      change: 2.7,
      trend: 'up'
    }
  };

  const getTrendIcon = (trend: 'up' | 'down') => {
    return trend === 'up' ? (
      <TrendingUp className="w-4 h-4 text-green-500" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-500" />
    );
  };

  const getTrendColor = (trend: 'up' | 'down') => {
    return trend === 'up' ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Farm Analytics</h2>
          <p className="text-gray-600">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analyticsData.revenue.current.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {getTrendIcon(analyticsData.revenue.trend)}
                <span className={`text-sm font-medium ${getTrendColor(analyticsData.revenue.trend)}`}>
                  +{analyticsData.revenue.change}%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            </div>
            <DollarSign className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Animals</p>
              <p className="text-2xl font-bold text-gray-900">
                {analyticsData.animals.current.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {getTrendIcon(analyticsData.animals.trend)}
                <span className={`text-sm font-medium ${getTrendColor(analyticsData.animals.trend)}`}>
                  +{analyticsData.animals.change}%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            </div>
            <Heart className="w-12 h-12 text-pink-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Operational Efficiency</p>
              <p className="text-2xl font-bold text-gray-900">
                {analyticsData.efficiency.current}%
              </p>
              <div className="flex items-center gap-1 mt-1">
                {getTrendIcon(analyticsData.efficiency.trend)}
                <span className={`text-sm font-medium ${getTrendColor(analyticsData.efficiency.trend)}`}>
                  +{analyticsData.efficiency.change}%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            </div>
            <Activity className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Health Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {analyticsData.health.current}%
              </p>
              <div className="flex items-center gap-1 mt-1">
                {getTrendIcon(analyticsData.health.trend)}
                <span className={`text-sm font-medium ${getTrendColor(analyticsData.health.trend)}`}>
                  +{analyticsData.health.change}%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            </div>
            <Shield className="w-12 h-12 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Revenue chart will be displayed here</p>
            </div>
          </div>
        </div>

        {/* Animal Population */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Animal Population</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Population chart will be displayed here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Farm Performance Comparison */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Farm Performance Comparison</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Farm
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Animals
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Efficiency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Health Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {farms.slice(0, 5).map((farm) => (
                <tr key={farm.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">🏭</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{farm.name}</div>
                        <div className="text-sm text-gray-500">{farm.farmId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      ${farm.financials.annualRevenue.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">Annual</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {farm.operations.currentAnimals.total.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {Math.round((farm.operations.currentAnimals.total / farm.operations.animalCapacity.total) * 100)}% capacity
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${Math.random() * 30 + 70}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-900">
                        {Math.round(Math.random() * 30 + 70)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${Math.random() * 20 + 80}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-900">
                        {Math.round(Math.random() * 20 + 80)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      farm.status === 'ACTIVE' ? 'text-green-600 bg-green-50' :
                      farm.status === 'MAINTENANCE' ? 'text-yellow-600 bg-yellow-50' :
                      'text-gray-600 bg-gray-50'
                    }`}>
                      {farm.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Key Insights */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-500" />
            Key Insights
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Revenue Growth</p>
                <p className="text-sm text-gray-600">Revenue increased by 5.9% compared to last period</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Star className="w-5 h-5 text-yellow-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Top Performer</p>
                <p className="text-sm text-gray-600">Dairy Farm Alpha leads in efficiency with 94% utilization</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Capacity Optimization</p>
                <p className="text-sm text-gray-600">Average capacity utilization across farms is 87.2%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-500" />
            Recommendations
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Maintenance Alert</p>
                <p className="text-sm text-gray-600">Schedule maintenance for Farm Beta's milking equipment</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Growth Opportunity</p>
                <p className="text-sm text-gray-600">Consider expanding capacity at Farm Gamma</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Training Needed</p>
                <p className="text-sm text-gray-600">Schedule safety training for new staff members</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Monitoring */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          Real-time Monitoring
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="border-l-4 border-orange-500 pl-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Temperature</p>
                <p className="text-xl font-bold">24.5°C</p>
                <p className="text-xs text-green-600">Optimal range</p>
              </div>
              <Thermometer className="w-8 h-8 text-orange-500" />
            </div>
          </div>

          <div className="border-l-4 border-blue-500 pl-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Humidity</p>
                <p className="text-xl font-bold">65%</p>
                <p className="text-xs text-green-600">Normal</p>
              </div>
              <Droplets className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="border-l-4 border-green-500 pl-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Power Usage</p>
                <p className="text-xl font-bold">85%</p>
                <p className="text-xs text-yellow-600">High usage</p>
              </div>
              <Zap className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="border-l-4 border-purple-500 pl-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Security</p>
                <p className="text-xl font-bold">100%</p>
                <p className="text-xs text-green-600">All systems secure</p>
              </div>
              <Shield className="w-8 h-8 text-purple-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmAnalytics; 