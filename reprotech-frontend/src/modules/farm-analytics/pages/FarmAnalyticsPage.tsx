// Farm Analytics Dashboard
// Comprehensive analytics for farm operations with KPIs, trends, and predictive insights

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  PieChart, 
  Activity, 
  DollarSign,
  Users,
  Calendar,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Eye,
  Download,
  RefreshCw,
  Settings,
  Filter,
  Search,
  Weight,
  Milk,
  Beef,
  Droplets,
  Award,
  Info,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';

import { farmManagementService } from '../../../services/farmManagementService';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';

interface FarmAnalytics {
  totalAnimals: number;
  totalRevenue: number;
  totalCosts: number;
  profitMargin: number;
  occupancyRate: number;
  averagePerformance: number;
  
  // Fattening metrics
  fatteningMetrics: {
    totalAnimals: number;
    averageWeight: number;
    averageDailyGain: number;
    feedConversionRatio: number;
    projectedRevenue: number;
    costPerKg: number;
  };
  
  // Milking metrics
  milkingMetrics: {
    totalAnimals: number;
    dailyProduction: number;
    averageYieldPerAnimal: number;
    qualityGrade: string;
    lactationEfficiency: number;
    pricePerLiter: number;
  };
  
  // Trend data
  trends: {
    period: string;
    fatteningGain: number;
    milkProduction: number;
    revenue: number;
    costs: number;
    profitability: number;
  }[];
  
  // Predictive insights
  predictions: {
    nextMonthRevenue: number;
    nextMonthCosts: number;
    predictedProfitability: number;
    riskFactors: string[];
    opportunities: string[];
  };
}

interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  changeText: string;
  color: string;
  icon: React.ComponentType<any>;
}

interface FarmComparison {
  farmId: string;
  farmName: string;
  occupancyRate: number;
  profitability: number;
  efficiency: number;
  qualityScore: number;
  ranking: number;
}

const FarmAnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedFarm, setSelectedFarm] = useState<string>('all');
  
  // Data states
  const [analytics, setAnalytics] = useState<FarmAnalytics | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetric[]>([]);
  const [farmComparisons, setFarmComparisons] = useState<FarmComparison[]>([]);

  // Initialize analytics data
  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange, selectedFarm]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Generate mock analytics data
      const mockAnalytics: FarmAnalytics = {
        totalAnimals: 1247,
        totalRevenue: 2845600,
        totalCosts: 1967200,
        profitMargin: 30.8,
        occupancyRate: 78.5,
        averagePerformance: 82.3,
        
        fatteningMetrics: {
          totalAnimals: 400,
          averageWeight: 485.5,
          averageDailyGain: 1.42,
          feedConversionRatio: 6.8,
          projectedRevenue: 1125000,
          costPerKg: 2.85
        },
        
        milkingMetrics: {
          totalAnimals: 847,
          dailyProduction: 18420,
          averageYieldPerAnimal: 21.7,
          qualityGrade: 'A',
          lactationEfficiency: 84.2,
          pricePerLiter: 0.85
        },
        
        trends: [
          { period: 'Jan', fatteningGain: 1.38, milkProduction: 17800, revenue: 2450000, costs: 1750000, profitability: 28.6 },
          { period: 'Feb', fatteningGain: 1.41, milkProduction: 18200, revenue: 2580000, costs: 1820000, profitability: 29.4 },
          { period: 'Mar', fatteningGain: 1.45, milkProduction: 18650, revenue: 2720000, costs: 1890000, profitability: 30.5 },
          { period: 'Apr', fatteningGain: 1.42, milkProduction: 18420, revenue: 2845600, costs: 1967200, profitability: 30.8 }
        ],
        
        predictions: {
          nextMonthRevenue: 2985000,
          nextMonthCosts: 2020000,
          predictedProfitability: 32.3,
          riskFactors: ['Feed price volatility', 'Weather conditions', 'Market demand fluctuation'],
          opportunities: ['Genetic improvement program', 'Feed efficiency optimization', 'Premium milk market access']
        }
      };

      const mockPerformanceMetrics: PerformanceMetric[] = [
        {
          id: 'daily_gain',
          name: 'Average Daily Gain',
          value: 1.42,
          unit: 'kg/day',
          trend: 'up',
          change: 0.08,
          changeText: '+5.97% from last month',
          color: 'text-green-600',
          icon: TrendingUp
        },
        {
          id: 'milk_production',
          name: 'Daily Milk Production',
          value: 18420,
          unit: 'L/day',
          trend: 'down',
          change: -230,
          changeText: '-1.23% from last month',
          color: 'text-red-600',
          icon: TrendingDown
        },
        {
          id: 'feed_conversion',
          name: 'Feed Conversion Ratio',
          value: 6.8,
          unit: ':1',
          trend: 'up',
          change: 0.2,
          changeText: '+3.03% efficiency improvement',
          color: 'text-green-600',
          icon: TrendingUp
        },
        {
          id: 'quality_grade',
          name: 'Milk Quality Grade',
          value: 92,
          unit: '% Grade A',
          trend: 'stable',
          change: 0,
          changeText: 'Stable performance',
          color: 'text-blue-600',
          icon: Minus
        }
      ];

      const mockFarmComparisons: FarmComparison[] = [
        { farmId: 'farm_1', farmName: 'Al-Wijdan Farm', occupancyRate: 85.2, profitability: 32.4, efficiency: 88.7, qualityScore: 94.2, ranking: 1 },
        { farmId: 'farm_2', farmName: 'Green Valley Farm', occupancyRate: 82.8, profitability: 30.8, efficiency: 85.3, qualityScore: 91.8, ranking: 2 },
        { farmId: 'farm_3', farmName: 'Desert Oasis Farm', occupancyRate: 78.5, profitability: 28.9, efficiency: 82.1, qualityScore: 89.5, ranking: 3 },
        { farmId: 'farm_4', farmName: 'Mountain View Farm', occupancyRate: 75.2, profitability: 26.7, efficiency: 79.8, qualityScore: 87.3, ranking: 4 },
        { farmId: 'farm_5', farmName: 'Coastal Farm', occupancyRate: 72.9, profitability: 24.5, efficiency: 77.2, qualityScore: 85.1, ranking: 5 }
      ];

      setAnalytics(mockAnalytics);
      setPerformanceMetrics(mockPerformanceMetrics);
      setFarmComparisons(mockFarmComparisons);
      
    } catch (error) {
      setError('Failed to load analytics data');
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return ArrowUp;
      case 'down': return ArrowDown;
      default: return Minus;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getRankingColor = (ranking: number) => {
    switch (ranking) {
      case 1: return 'text-green-600 bg-green-50';
      case 2: return 'text-blue-600 bg-blue-50';
      case 3: return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 font-medium">{error}</p>
          <Button onClick={loadAnalyticsData} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Farm Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">Comprehensive insights and performance metrics for farm operations</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <Button onClick={loadAnalyticsData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'overview', label: 'Overview', icon: BarChart3 },
          { key: 'performance', label: 'Performance Metrics', icon: Target },
          { key: 'comparison', label: 'Farm Comparison', icon: Users },
          { key: 'predictions', label: 'Predictive Analytics', icon: Zap }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Animals</p>
                  <p className="text-2xl font-bold text-gray-900">{formatNumber(analytics.totalAnimals)}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm text-gray-600">
                  <span className="text-green-600">+5.2%</span>
                  <span className="ml-1">vs last month</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.totalRevenue)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm text-gray-600">
                  <span className="text-green-600">+8.7%</span>
                  <span className="ml-1">vs last month</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Profit Margin</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.profitMargin}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm text-gray-600">
                  <span className="text-green-600">+2.1%</span>
                  <span className="ml-1">vs last month</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Occupancy Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.occupancyRate}%</p>
                </div>
                <Activity className="h-8 w-8 text-orange-600" />
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm text-gray-600">
                  <span className="text-orange-600">-1.3%</span>
                  <span className="ml-1">vs last month</span>
                </div>
              </div>
            </div>
          </div>

          {/* Fattening vs Milking Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Fattening Operations</h3>
                <Weight className="h-6 w-6 text-orange-600" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Animals</span>
                  <span className="font-medium">{formatNumber(analytics.fatteningMetrics.totalAnimals)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Average Weight</span>
                  <span className="font-medium">{analytics.fatteningMetrics.averageWeight} kg</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Daily Gain</span>
                  <span className="font-medium">{analytics.fatteningMetrics.averageDailyGain} kg/day</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Feed Conversion</span>
                  <span className="font-medium">{analytics.fatteningMetrics.feedConversionRatio}:1</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Projected Revenue</span>
                  <span className="font-medium text-green-600">{formatCurrency(analytics.fatteningMetrics.projectedRevenue)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Milking Operations</h3>
                <Milk className="h-6 w-6 text-blue-600" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Animals</span>
                  <span className="font-medium">{formatNumber(analytics.milkingMetrics.totalAnimals)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Daily Production</span>
                  <span className="font-medium">{formatNumber(analytics.milkingMetrics.dailyProduction)} L</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Avg Yield/Animal</span>
                  <span className="font-medium">{analytics.milkingMetrics.averageYieldPerAnimal} L</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Quality Grade</span>
                  <span className="font-medium text-green-600">Grade {analytics.milkingMetrics.qualityGrade}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Lactation Efficiency</span>
                  <span className="font-medium">{analytics.milkingMetrics.lactationEfficiency}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trends Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends</h3>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                <p>Interactive chart visualization would be implemented here</p>
                <p className="text-sm">Showing trends for revenue, costs, and profitability</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-6">
          {/* Performance Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {performanceMetrics.map(metric => {
              const TrendIcon = getTrendIcon(metric.trend);
              return (
                <div key={metric.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <metric.icon className="h-8 w-8 text-blue-600" />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{metric.name}</h3>
                        <p className="text-sm text-gray-600">{metric.changeText}</p>
                      </div>
                    </div>
                    <div className={`flex items-center space-x-1 ${metric.color}`}>
                      <TrendIcon className="h-4 w-4" />
                      <span className="text-sm font-medium">{Math.abs(metric.change)}</span>
                    </div>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
                      <p className="text-sm text-gray-600">{metric.unit}</p>
                    </div>
                    <div className="text-right">
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        metric.trend === 'up' ? 'bg-green-100 text-green-800' :
                        metric.trend === 'down' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {metric.trend}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Performance Breakdown */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">85%</div>
                <p className="text-sm text-gray-600">Excellent Performance</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">12%</div>
                <p className="text-sm text-gray-600">Good Performance</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '12%' }}></div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">3%</div>
                <p className="text-sm text-gray-600">Needs Improvement</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-orange-600 h-2 rounded-full" style={{ width: '3%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'comparison' && (
        <div className="space-y-6">
          {/* Farm Comparison Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Farm Performance Comparison</h3>
              <p className="text-sm text-gray-600 mt-1">Ranking based on overall performance metrics</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Farm Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Occupancy Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Profitability
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Efficiency
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quality Score
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {farmComparisons.map((farm) => (
                    <tr key={farm.farmId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRankingColor(farm.ranking)}`}>
                          #{farm.ranking}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{farm.farmName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{farm.occupancyRate}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${farm.occupancyRate}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{farm.profitability}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${farm.profitability}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{farm.efficiency}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: `${farm.efficiency}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{farm.qualityScore}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-orange-600 h-2 rounded-full" 
                            style={{ width: `${farm.qualityScore}%` }}
                          ></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Performers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Top Profitability</h3>
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="space-y-3">
                {farmComparisons.slice(0, 3).map((farm, index) => (
                  <div key={farm.farmId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' :
                        index === 1 ? 'bg-gray-100 text-gray-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="text-sm text-gray-900">{farm.farmName}</span>
                    </div>
                    <span className="text-sm font-medium text-green-600">{farm.profitability}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Top Efficiency</h3>
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <div className="space-y-3">
                {farmComparisons.slice(0, 3).map((farm, index) => (
                  <div key={farm.farmId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' :
                        index === 1 ? 'bg-gray-100 text-gray-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="text-sm text-gray-900">{farm.farmName}</span>
                    </div>
                    <span className="text-sm font-medium text-purple-600">{farm.efficiency}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Top Quality</h3>
                <Award className="h-6 w-6 text-orange-600" />
              </div>
              <div className="space-y-3">
                {farmComparisons.slice(0, 3).map((farm, index) => (
                  <div key={farm.farmId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' :
                        index === 1 ? 'bg-gray-100 text-gray-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="text-sm text-gray-900">{farm.farmName}</span>
                    </div>
                    <span className="text-sm font-medium text-orange-600">{farm.qualityScore}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'predictions' && analytics && (
        <div className="space-y-6">
          {/* Predictive Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Next Month Revenue</h3>
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {formatCurrency(analytics.predictions.nextMonthRevenue)}
              </div>
              <p className="text-sm text-gray-600">
                +4.9% projected increase
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Next Month Costs</h3>
                <TrendingUp className="h-6 w-6 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-red-600 mb-2">
                {formatCurrency(analytics.predictions.nextMonthCosts)}
              </div>
              <p className="text-sm text-gray-600">
                +2.7% projected increase
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Predicted Profitability</h3>
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {analytics.predictions.predictedProfitability}%
              </div>
              <p className="text-sm text-gray-600">
                +1.5% improvement expected
              </p>
            </div>
          </div>

          {/* Risk Factors and Opportunities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Risk Factors</h3>
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="space-y-3">
                {analytics.predictions.riskFactors.map((risk, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-sm text-gray-700">{risk}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Opportunities</h3>
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="space-y-3">
                {analytics.predictions.opportunities.map((opportunity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-sm text-gray-700">{opportunity}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-blue-900">Feed Optimization</h4>
                  <p className="text-sm text-blue-800">
                    Implementing precision feeding could reduce feed costs by 8-12% while maintaining animal performance.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-green-900">Genetic Improvement</h4>
                  <p className="text-sm text-green-800">
                    Selective breeding program could increase milk production by 15-20% over next 2-3 years.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-orange-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-orange-900">Market Diversification</h4>
                  <p className="text-sm text-orange-800">
                    Exploring premium dairy markets could increase revenue by 25-30% with minimal additional investment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmAnalyticsPage; 