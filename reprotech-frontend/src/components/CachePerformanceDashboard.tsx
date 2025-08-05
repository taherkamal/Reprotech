import React, { useState, useEffect } from 'react';
import { useCacheMonitor } from '../shared/services/cacheService';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface CachePerformanceData {
  timestamp: number;
  hitRate: number;
  totalRequests: number;
  cacheSize: number;
  responseTime: number;
}

interface ModulePerformanceData {
  module: string;
  hitRate: number;
  totalRequests: number;
  cacheSize: number;
  performance: {
    averageResponseTime: number;
    slowestOperation: string;
    fastestOperation: string;
  };
}

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'green' | 'red' | 'blue' | 'yellow' | 'purple';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, trend, color = 'blue' }) => {
  const getColorClasses = () => {
    switch (color) {
      case 'green': return 'bg-green-50 border-green-200 text-green-800';
      case 'red': return 'bg-red-50 border-red-200 text-red-800';
      case 'blue': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'yellow': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'purple': return 'bg-purple-50 border-purple-200 text-purple-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      case 'neutral': return '→';
      default: return null;
    }
  };

  return (
    <div className={`p-4 border rounded-lg ${getColorClasses()}`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-600">{title}</h3>
          <p className="text-2xl font-bold">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {trend && (
          <div className="text-2xl">
            {getTrendIcon()}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// PERFORMANCE CHART COMPONENT
// ============================================================================

interface PerformanceChartProps {
  data: CachePerformanceData[];
  title: string;
  height?: number;
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data, title, height = 200 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="p-4 border rounded-lg bg-gray-50">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <div className="flex items-center justify-center h-32 text-gray-500">
          No data available
        </div>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.hitRate));
  const minValue = Math.min(...data.map(d => d.hitRate));

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="relative" style={{ height }}>
        <svg width="100%" height="100%" className="absolute inset-0">
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d={data.map((point, index) => {
              const x = (index / (data.length - 1)) * 100;
              const y = 100 - ((point.hitRate - minValue) / (maxValue - minValue)) * 100;
              return `${index === 0 ? 'M' : 'L'} ${x}% ${y}%`;
            }).join(' ')}
            stroke="#3B82F6"
            strokeWidth="2"
            fill="none"
          />
          <path
            d={data.map((point, index) => {
              const x = (index / (data.length - 1)) * 100;
              const y = 100 - ((point.hitRate - minValue) / (maxValue - minValue)) * 100;
              return `${index === 0 ? 'M' : 'L'} ${x}% ${y}%`;
            }).join(' ') + ` L 100% 100% L 0% 100% Z`}
            fill="url(#gradient)"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {data[data.length - 1]?.hitRate.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">Current Hit Rate</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODULE PERFORMANCE TABLE
// ============================================================================

interface ModulePerformanceTableProps {
  modules: ModulePerformanceData[];
}

const ModulePerformanceTable: React.FC<ModulePerformanceTableProps> = ({ modules }) => {
  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Module Performance</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Module
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Hit Rate
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Requests
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cache Size
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Avg Response Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {modules.map((module) => (
              <tr key={module.module}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-8 w-8">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-800">
                          {module.module.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900 capitalize">
                        {module.module}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="text-sm font-medium text-gray-900">
                      {module.hitRate.toFixed(1)}%
                    </div>
                    <div className="ml-2 flex-shrink-0">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            module.hitRate >= 80 ? 'bg-green-500' :
                            module.hitRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${module.hitRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {module.totalRequests.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {(module.cacheSize / 1024 / 1024).toFixed(2)} MB
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {module.performance.averageResponseTime.toFixed(0)}ms
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    module.hitRate >= 80 ? 'bg-green-100 text-green-800' :
                    module.hitRate >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {module.hitRate >= 80 ? 'Excellent' :
                     module.hitRate >= 60 ? 'Good' : 'Poor'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============================================================================
// CACHE ACTIONS COMPONENT
// ============================================================================

interface CacheActionsProps {
  onWarmCache: (module: string) => void;
  onClearCache: (module: string) => void;
  onRefreshStats: () => void;
}

const CacheActions: React.FC<CacheActionsProps> = ({ onWarmCache, onClearCache, onRefreshStats }) => {
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  const handleWarmCache = async () => {
    setIsLoading(true);
    try {
      await onWarmCache(selectedModule);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCache = async () => {
    setIsLoading(true);
    try {
      await onClearCache(selectedModule);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">Cache Management</h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Module
          </label>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Modules</option>
            <option value="customers">Customers</option>
            <option value="animals">Animals</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Actions
          </label>
          <div className="space-y-2">
            <button
              onClick={handleWarmCache}
              disabled={isLoading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Warming...' : 'Warm Cache'}
            </button>
            <button
              onClick={handleClearCache}
              disabled={isLoading}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
            >
              {isLoading ? 'Clearing...' : 'Clear Cache'}
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Monitoring
          </label>
          <button
            onClick={onRefreshStats}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Refresh Stats
          </button>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <div className="text-sm text-gray-600">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Cache Active
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN CACHE PERFORMANCE DASHBOARD
// ============================================================================

const CachePerformanceDashboard: React.FC = () => {
  const { cacheStats, moduleStats, refresh } = useCacheMonitor();
  const [performanceHistory, setPerformanceHistory] = useState<CachePerformanceData[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'modules' | 'actions'>('overview');

  // Simulate performance history data
  useEffect(() => {
    if (cacheStats) {
      const newDataPoint: CachePerformanceData = {
        timestamp: Date.now(),
        hitRate: cacheStats.hitRate || 0,
        totalRequests: cacheStats.totalRequests || 0,
        cacheSize: cacheStats.totalSize || 0,
        responseTime: cacheStats.averageResponseTime || 0
      };

      setPerformanceHistory(prev => {
        const updated = [...prev, newDataPoint];
        // Keep only last 20 data points
        return updated.slice(-20);
      });
    }
  }, [cacheStats]);

  const handleWarmCache = async (module: string) => {
    try {
      const response = await fetch(`/api/cache/warm/module/${module}`, {
        method: 'POST'
      });
      
      if (response.ok) {
        console.log(`Cache warming initiated for ${module}`);
        refresh();
      } else {
        console.error('Failed to warm cache');
      }
    } catch (error) {
      console.error('Error warming cache:', error);
    }
  };

  const handleClearCache = async (module: string) => {
    try {
      const response = await fetch(`/api/cache/module/${module}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        console.log(`Cache cleared for ${module}`);
        refresh();
      } else {
        console.error('Failed to clear cache');
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  };

  const getStatusColor = (hitRate: number) => {
    if (hitRate >= 80) return 'green';
    if (hitRate >= 60) return 'yellow';
    return 'red';
  };

  const getStatusText = (hitRate: number) => {
    if (hitRate >= 80) return 'Excellent';
    if (hitRate >= 60) return 'Good';
    return 'Poor';
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Cache Performance Dashboard
          </h1>
          <p className="text-gray-600">
            Monitor and manage cache performance across all modules
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'modules', label: 'Modules', icon: '🔧' },
              { id: 'actions', label: 'Actions', icon: '⚡' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Overall Hit Rate"
                value={`${cacheStats?.hitRate?.toFixed(1) || 0}%`}
                subtitle="Cache efficiency"
                color={getStatusColor(cacheStats?.hitRate || 0)}
                trend={cacheStats?.hitRate > 80 ? 'up' : 'neutral'}
              />
              <StatCard
                title="Total Requests"
                value={cacheStats?.totalRequests?.toLocaleString() || 0}
                subtitle="API calls"
                color="blue"
              />
              <StatCard
                title="Cache Size"
                value={`${((cacheStats?.totalSize || 0) / 1024 / 1024).toFixed(2)} MB`}
                subtitle="Memory usage"
                color="purple"
              />
              <StatCard
                title="Response Time"
                value={`${cacheStats?.averageResponseTime?.toFixed(0) || 0}ms`}
                subtitle="Average latency"
                color="yellow"
              />
            </div>

            {/* Performance Chart */}
            <PerformanceChart
              data={performanceHistory}
              title="Cache Hit Rate Over Time"
              height={300}
            />

            {/* Cache Levels */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                title="L1 Cache (Memory)"
                value={`${((cacheStats?.l1Size || 0) / 1024 / 1024).toFixed(2)} MB`}
                subtitle="Fastest access"
                color="green"
              />
              <StatCard
                title="L2 Cache (Redis)"
                value={`${((cacheStats?.l2Size || 0) / 1024 / 1024).toFixed(2)} MB`}
                subtitle="Shared cache"
                color="blue"
              />
              <StatCard
                title="L3 Cache (Database)"
                value={`${((cacheStats?.l3Size || 0) / 1024 / 1024).toFixed(2)} MB`}
                subtitle="Persistent storage"
                color="purple"
              />
            </div>
          </div>
        )}

        {activeTab === 'modules' && moduleStats && (
          <div className="space-y-6">
            <ModulePerformanceTable modules={moduleStats.modules || []} />
            
            {/* Module Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {moduleStats.modules?.map((module) => (
                <div key={module.module} className="p-4 border rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 capitalize">
                    {module.module} Module
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Hit Rate:</span>
                      <span className="font-medium">{module.hitRate.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Requests:</span>
                      <span className="font-medium">{module.totalRequests.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Cache Size:</span>
                      <span className="font-medium">{(module.cacheSize / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Avg Response Time:</span>
                      <span className="font-medium">{module.performance.averageResponseTime.toFixed(0)}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Status:</span>
                      <span className={`font-medium ${
                        module.hitRate >= 80 ? 'text-green-600' :
                        module.hitRate >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {getStatusText(module.hitRate)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="space-y-6">
            <CacheActions
              onWarmCache={handleWarmCache}
              onClearCache={handleClearCache}
              onRefreshStats={refresh}
            />
            
            {/* Cache Health Status */}
            <div className="p-4 border rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Cache Health Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">L1 Cache (Memory)</span>
                  <span className="text-sm font-medium text-green-600">Healthy</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">L2 Cache (Redis)</span>
                  <span className="text-sm font-medium text-green-600">Healthy</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">L3 Cache (Database)</span>
                  <span className="text-sm font-medium text-green-600">Healthy</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">Warming Strategies</span>
                  <span className="text-sm font-medium text-green-600">Active</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CachePerformanceDashboard; 
