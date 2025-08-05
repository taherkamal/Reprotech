import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Activity, PieChart, Calendar, Filter, Download, RefreshCw, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface AnalyticsDashboardProps {
  module: string;
  title?: string;
  customMetrics?: AnalyticsMetric[];
  dateRange?: {
    start: string;
    end: string;
  };
  className?: string;
}

interface AnalyticsMetric {
  id: string;
  name: string;
  value: number | string;
  previousValue?: number;
  change?: number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon?: React.ComponentType<any>;
  color?: string;
  description?: string;
}

interface ChartData {
  id: string;
  title: string;
  type: 'bar' | 'line' | 'pie' | 'area';
  data: any[];
  config?: any;
}

export const AnalyticsDashboardPage: React.FC<AnalyticsDashboardProps> = ({
  module,
  title,
  customMetrics = [],
  dateRange,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [charts, setCharts] = useState<ChartData[]>([]);
  const [selectedDateRange, setSelectedDateRange] = useState(dateRange || {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadAnalyticsData();
  }, [module, selectedDateRange]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      // Generate module-specific metrics
      const moduleMetrics = generateModuleMetrics(module);
      setMetrics([...moduleMetrics, ...customMetrics]);
      
      // Generate charts
      const moduleCharts = generateModuleCharts(module);
      setCharts(moduleCharts);
      
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateModuleMetrics = (moduleName: string): AnalyticsMetric[] => {
    const baseMetrics = {
      'fertilization': [
        {
          id: 'total_procedures',
          name: 'Total Procedures',
          value: 1247,
          previousValue: 1156,
          change: 7.9,
          changeType: 'increase' as const,
          icon: Activity,
          color: 'text-blue-600',
          description: 'Total fertilization procedures performed'
        },
        {
          id: 'success_rate',
          name: 'Success Rate',
          value: '89.2%',
          previousValue: 87.1,
          change: 2.1,
          changeType: 'increase' as const,
          icon: TrendingUp,
          color: 'text-green-600',
          description: 'Overall fertilization success rate'
        },
        {
          id: 'avg_embryos',
          name: 'Avg Embryos/Procedure',
          value: 12.4,
          previousValue: 11.8,
          change: 5.1,
          changeType: 'increase' as const,
          icon: BarChart3,
          color: 'text-purple-600',
          description: 'Average embryos produced per procedure'
        }
      ],
      'analytics-dashboard': [
        {
          id: 'total_records',
          name: 'Total Records',
          value: 15847,
          previousValue: 14923,
          change: 6.2,
          changeType: 'increase' as const,
          icon: BarChart3,
          color: 'text-indigo-600',
          description: 'Total data records in system'
        },
        {
          id: 'data_quality',
          name: 'Data Quality Score',
          value: '94.7%',
          previousValue: 92.3,
          change: 2.4,
          changeType: 'increase' as const,
          icon: TrendingUp,
          color: 'text-green-600',
          description: 'Overall data quality assessment'
        },
        {
          id: 'processing_speed',
          name: 'Processing Speed',
          value: '2.3s',
          previousValue: 2.8,
          change: -17.9,
          changeType: 'increase' as const,
          icon: Activity,
          color: 'text-blue-600',
          description: 'Average data processing time'
        }
      ],
      'embryo-transfer': [
        {
          id: 'total_transfers',
          name: 'Total Transfers',
          value: 892,
          previousValue: 834,
          change: 7.0,
          changeType: 'increase' as const,
          icon: Activity,
          color: 'text-pink-600',
          description: 'Total embryo transfers performed'
        },
        {
          id: 'pregnancy_rate',
          name: 'Pregnancy Rate',
          value: '67.8%',
          previousValue: 64.2,
          change: 3.6,
          changeType: 'increase' as const,
          icon: TrendingUp,
          color: 'text-green-600',
          description: 'Successful pregnancy rate'
        }
      ],
      'flushing': [
        {
          id: 'total_flushes',
          name: 'Total Flushes',
          value: 456,
          previousValue: 423,
          change: 7.8,
          changeType: 'increase' as const,
          icon: Activity,
          color: 'text-cyan-600',
          description: 'Total flushing procedures'
        },
        {
          id: 'embryo_recovery',
          name: 'Embryo Recovery',
          value: '78.9%',
          previousValue: 76.2,
          change: 2.7,
          changeType: 'increase' as const,
          icon: TrendingUp,
          color: 'text-green-600',
          description: 'Embryo recovery success rate'
        }
      ]
    };

    return baseMetrics[moduleName as keyof typeof baseMetrics] || baseMetrics['analytics-dashboard'];
  };

  const generateModuleCharts = (moduleName: string): ChartData[] => {
    return [
      {
        id: 'trend_chart',
        title: `${moduleName} Trends`,
        type: 'line',
        data: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
          value: Math.floor(Math.random() * 100) + 50
        }))
      },
      {
        id: 'distribution_chart',
        title: 'Performance Distribution',
        type: 'pie',
        data: [
          { name: 'Excellent', value: 35, color: '#10B981' },
          { name: 'Good', value: 45, color: '#3B82F6' },
          { name: 'Fair', value: 15, color: '#F59E0B' },
          { name: 'Poor', value: 5, color: '#EF4444' }
        ]
      }
    ];
  };

  const handleRefresh = () => {
    loadAnalyticsData();
  };

  const handleExport = () => {
    console.log('Exporting analytics data...');
  };

  const getChangeIcon = (changeType: string, change?: number) => {
    if (!change) return null;
    
    if (changeType === 'increase' && change > 0) {
      return <ArrowUpRight className="h-4 w-4 text-green-500" />;
    } else if (changeType === 'decrease' || change < 0) {
      return <ArrowDownRight className="h-4 w-4 text-red-500" />;
    }
    return null;
  };

  const getChangeColor = (changeType: string, change?: number) => {
    if (!change) return 'text-gray-500';
    
    if (changeType === 'increase' && change > 0) {
      return 'text-green-600';
    } else if (changeType === 'decrease' || change < 0) {
      return 'text-red-600';
    }
    return 'text-gray-600';
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {title || `${module.charAt(0).toUpperCase() + module.slice(1)} Analytics`}
          </h1>
          <p className="text-gray-600">
            Comprehensive analytics and performance metrics
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <input
              type="date"
              value={selectedDateRange.start}
              onChange={(e) => setSelectedDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="px-3 py-1 border rounded-md text-sm"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={selectedDateRange.end}
              onChange={(e) => setSelectedDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="px-3 py-1 border rounded-md text-sm"
            />
          </div>
          
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const IconComponent = metric.icon || BarChart3;
          
          return (
            <div key={metric.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg bg-gray-50 ${metric.color || 'text-gray-600'}`}>
                  <IconComponent className="h-6 w-6" />
                </div>
                {metric.change && (
                  <div className={`flex items-center space-x-1 ${getChangeColor(metric.changeType || 'neutral', metric.change)}`}>
                    {getChangeIcon(metric.changeType || 'neutral', metric.change)}
                    <span className="text-sm font-medium">
                      {Math.abs(metric.change).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                </h3>
                <p className="text-sm text-gray-600 mb-2">{metric.name}</p>
                {metric.description && (
                  <p className="text-xs text-gray-500">{metric.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {charts.map((chart) => (
          <div key={chart.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{chart.title}</h3>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Filter className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <PieChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Chart visualization would render here</p>
                <p className="text-sm text-gray-400">
                  {chart.data.length} data points • {chart.type} chart
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Data Table Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        </div>
        
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Activity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      Sample Activity {i + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Math.floor(Math.random() * 1000)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        i % 3 === 0 ? 'bg-green-100 text-green-800' :
                        i % 3 === 1 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {i % 3 === 0 ? 'Completed' : i % 3 === 1 ? 'Pending' : 'Processing'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}; 