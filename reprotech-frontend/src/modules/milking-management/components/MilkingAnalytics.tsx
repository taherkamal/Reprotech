import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Droplets, 
  Clock, 
  Target,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  AlertCircle,
  CheckCircle,
  XCircle,
  Thermometer,
  Beaker,
  Settings,
  Info
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface MilkingAnalyticsData {
  totalSessions: number;
  totalMilkVolume: number;
  averageYieldPerSession: number;
  averageYieldPerAnimal: number;
  totalRevenue: number;
  totalCost: number;
  profitMargin: number;
  averageQuality: string;
  averageSomaticCellCount: number;
  speciesDistribution: Record<string, number>;
  qualityDistribution: Record<string, number>;
  monthlyProduction: Array<{
    month: string;
    sessions: number;
    totalVolume: number;
    averageQuality: string;
    revenue: number;
  }>;
  topPerformers: Array<{
    animalId: string;
    animalName: string;
    totalVolume: number;
    averageYield: number;
    qualityGrade: string;
    sessions: number;
  }>;
  alerts: Array<{
    id: string;
    type: 'LOW_YIELD' | 'HIGH_SCC' | 'QUALITY_ISSUE' | 'EQUIPMENT_ISSUE';
    message: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    animalId: string;
  }>;
}

interface MilkingAnalyticsProps {
  data: MilkingAnalyticsData;
  onRefresh: () => void;
}

const MilkingAnalytics: React.FC<MilkingAnalyticsProps> = ({
  data,
  onRefresh
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('volume');

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'LOW_YIELD': return <TrendingDown size={16} />;
      case 'HIGH_SCC': return <Beaker size={16} />;
      case 'QUALITY_ISSUE': return <AlertCircle size={16} />;
      case 'EQUIPMENT_ISSUE': return <Settings size={16} />;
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

  const formatVolume = (volume: number) => {
    return `${volume.toFixed(1)} L`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Milking Analytics</h2>
          <p className="text-gray-600">Comprehensive production insights and quality metrics</p>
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
              <p className="text-sm font-medium text-gray-600">Total Sessions</p>
              <p className="text-2xl font-bold text-gray-900">{data.totalSessions}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Activity className="text-blue-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">
              {formatVolume(data.totalMilkVolume)} total
            </span>
            <span className="text-gray-400 mx-2">•</span>
            <span className="text-gray-600">
              {formatVolume(data.averageYieldPerSession)} avg/session
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Milk Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatVolume(data.totalMilkVolume)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Droplets className="text-green-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">
              {formatVolume(data.averageYieldPerAnimal)}
            </span>
            <span className="text-gray-600 ml-2">avg per animal</span>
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
              <p className="text-sm font-medium text-gray-600">Avg Quality</p>
              <p className="text-2xl font-bold text-gray-900">
                Grade {data.averageQuality}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Beaker className="text-purple-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-600 font-medium">
              {data.averageSomaticCellCount.toLocaleString()}
            </span>
            <span className="text-gray-600 ml-2">avg SCC</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Production Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Production</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedMetric('volume')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  selectedMetric === 'volume'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                Volume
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
            {data.monthlyProduction.map((month, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600 w-20">
                  {month.month}
                </span>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${selectedMetric === 'volume' 
                          ? (month.totalVolume / Math.max(...data.monthlyProduction.map(m => m.totalVolume))) * 100
                          : (month.revenue / Math.max(...data.monthlyProduction.map(m => m.revenue))) * 100
                        }%`
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 w-20 text-right">
                  {selectedMetric === 'volume' 
                    ? formatVolume(month.totalVolume)
                    : formatCurrency(month.revenue)
                  }
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quality Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Distribution</h3>
          <div className="space-y-3">
            {Object.entries(data.qualityDistribution).map(([quality, count]) => (
              <div key={quality} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">
                  Grade {quality}
                </span>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        quality === 'A' ? 'bg-green-500' :
                        quality === 'B' ? 'bg-blue-500' :
                        quality === 'C' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{
                        width: `${(count / data.totalSessions) * 100}%`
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
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Animals</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Animal</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Total Volume</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Avg Yield</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Quality</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Sessions</th>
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
                      {formatVolume(performer.totalVolume)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-gray-900">
                      {formatVolume(performer.averageYield)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      performer.qualityGrade === 'A' ? 'bg-green-100 text-green-800' :
                      performer.qualityGrade === 'B' ? 'bg-blue-100 text-blue-800' :
                      performer.qualityGrade === 'C' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    }`}>
                      Grade {performer.qualityGrade}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-gray-600">
                      {performer.sessions} sessions
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={12} className="mr-1" />
                      Active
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

      {/* Species Analysis */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Species Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(data.speciesDistribution).map(([species, count]) => (
            <div key={species} className="text-center p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 capitalize mb-2">
                {species.toLowerCase()}
              </h4>
              <p className="text-2xl font-bold text-blue-600">{count}</p>
              <p className="text-sm text-gray-600">
                {((count / data.totalSessions) * 100).toFixed(1)}% of sessions
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quality Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quality Metrics</h3>
            <Beaker className="text-blue-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Grade A</span>
              <span className="text-sm font-semibold text-green-600">
                {data.qualityDistribution.A || 0} sessions
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Grade B</span>
              <span className="text-sm font-semibold text-blue-600">
                {data.qualityDistribution.B || 0} sessions
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Grade C</span>
              <span className="text-sm font-semibold text-yellow-600">
                {data.qualityDistribution.C || 0} sessions
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Grade D</span>
              <span className="text-sm font-semibold text-red-600">
                {data.qualityDistribution.D || 0} sessions
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Production Summary</h3>
            <Droplets className="text-green-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Volume</span>
              <span className="text-sm font-semibold text-gray-900">
                {formatVolume(data.totalMilkVolume)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Avg per Session</span>
              <span className="text-sm font-semibold text-blue-600">
                {formatVolume(data.averageYieldPerSession)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Avg per Animal</span>
              <span className="text-sm font-semibold text-green-600">
                {formatVolume(data.averageYieldPerAnimal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Sessions</span>
              <span className="text-sm font-semibold text-purple-600">
                {data.totalSessions}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Financial Summary</h3>
            <DollarSign className="text-green-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Revenue</span>
              <span className="text-sm font-semibold text-green-600">
                {formatCurrency(data.totalRevenue)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Cost</span>
              <span className="text-sm font-semibold text-red-600">
                {formatCurrency(data.totalCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Profit</span>
              <span className="text-sm font-semibold text-blue-600">
                {formatCurrency(data.totalRevenue - data.totalCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Profit Margin</span>
              <span className="text-sm font-semibold text-green-600">
                {formatPercentage(data.profitMargin)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MilkingAnalytics; 