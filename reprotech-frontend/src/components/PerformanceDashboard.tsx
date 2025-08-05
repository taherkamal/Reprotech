import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Activity, 
  Database, 
  Zap, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Users, 
  Server,
  Cpu,
  Memory,
  HardDrive,
  Network,
  Gauge,
  Target,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface PerformanceMetrics {
  apiPerformance: {
    totalRequests: number;
    averageResponseTime: number;
    slowestEndpoint: string;
    fastestEndpoint: string;
    errorRate: number;
    throughput: number;
  };
  databasePerformance: {
    totalQueries: number;
    averageQueryTime: number;
    slowestQuery: string;
    slowQueriesCount: number;
    cacheHitRate: number;
    activeConnections: number;
  };
  systemHealth: {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    networkLatency: number;
    activeConnections: number;
    databaseConnections: number;
    cacheHitRate: number;
    errorRate: number;
    uptime: number;
  };
  cacheStats: {
    totalRequests: number;
    hits: number;
    misses: number;
    hitRate: number;
    l1Size: number;
    l2Size: number;
    l3Size: number;
    totalSize: number;
    averageResponseTime: number;
    evictions: number;
    compressions: number;
    warmingAttempts: number;
    warmingSuccesses: number;
  };
  recommendations: Array<{
    id: string;
    type: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    description: string;
    impact: string;
    effort: string;
    estimatedTime: number;
    expectedImprovement: {
      performance: number;
      reliability: number;
      userExperience: number;
    };
  }>;
  summary: {
    overallHealth: number;
    criticalIssues: number;
    warnings: number;
    status: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';
  };
}

interface PerformanceHistory {
  timestamp: string;
  apiLatency: number;
  cacheHitRate: number;
  memoryUsage: number;
  cpuUsage: number;
}

// ============================================================================
// PERFORMANCE DASHBOARD COMPONENT
// ============================================================================

const PerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [history, setHistory] = useState<PerformanceHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'api' | 'database' | 'cache' | 'system' | 'recommendations'>('overview');

  useEffect(() => {
    fetchPerformanceData();
    
    if (autoRefresh) {
      const interval = setInterval(fetchPerformanceData, 10000); // Every 10 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const fetchPerformanceData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch performance report
      const response = await fetch('/api/performance');
      const data = await response.json();
      
      if (data.success) {
        setMetrics(data.data);
        
        // Add to history
        const newHistoryEntry: PerformanceHistory = {
          timestamp: new Date().toISOString(),
          apiLatency: data.data.apiPerformance.averageResponseTime,
          cacheHitRate: data.data.cacheStats.hitRate,
          memoryUsage: data.data.systemHealth.memoryUsage,
          cpuUsage: data.data.systemHealth.cpuUsage
        };
        
        setHistory(prev => {
          const updated = [...prev, newHistoryEntry];
          return updated.slice(-20); // Keep last 20 entries
        });
      }
    } catch (error) {
      console.error('Failed to fetch performance data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EXCELLENT': return 'text-green-600';
      case 'GOOD': return 'text-blue-600';
      case 'FAIR': return 'text-yellow-600';
      case 'POOR': return 'text-orange-600';
      case 'CRITICAL': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'EXCELLENT': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'GOOD': return <CheckCircle className="w-5 h-5 text-blue-600" />;
      case 'FAIR': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'POOR': return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'CRITICAL': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default: return <Minus className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <ArrowUp className="w-4 h-4 text-red-500" />;
    if (current < previous) return <ArrowDown className="w-4 h-4 text-green-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  if (isLoading && !metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">Performance Data Unavailable</h3>
        <p className="text-gray-600">Unable to load performance metrics. Please check the server connection.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Performance Dashboard</h2>
            <p className="text-gray-600">Real-time system performance monitoring</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="autoRefresh"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="autoRefresh" className="text-sm text-gray-600">
              Auto Refresh
            </label>
          </div>
          
          <button
            onClick={fetchPerformanceData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Overall Health</p>
              <p className="text-2xl font-bold">{metrics.summary.overallHealth}%</p>
            </div>
            {getStatusIcon(metrics.summary.status)}
          </div>
          <div className="mt-2">
            <div className="w-full bg-green-400 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-300"
                style={{ width: `${metrics.summary.overallHealth}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">API Response</p>
              <p className="text-2xl font-bold">{metrics.apiPerformance.averageResponseTime.toFixed(0)}ms</p>
            </div>
            <Zap className="w-6 h-6" />
          </div>
          <p className="text-sm opacity-90 mt-1">
            {metrics.apiPerformance.totalRequests} requests/min
          </p>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Cache Hit Rate</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.hitRate.toFixed(1)}%</p>
            </div>
            <Database className="w-6 h-6" />
          </div>
          <p className="text-sm opacity-90 mt-1">
            {metrics.cacheStats.hits} hits, {metrics.cacheStats.misses} misses
          </p>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Connections</p>
              <p className="text-2xl font-bold">{metrics.systemHealth.activeConnections}</p>
            </div>
            <Users className="w-6 h-6" />
          </div>
          <p className="text-sm opacity-90 mt-1">
            {metrics.systemHealth.databaseConnections} DB connections
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'api', label: 'API Performance', icon: Zap },
            { id: 'database', label: 'Database', icon: Database },
            { id: 'cache', label: 'Cache', icon: HardDrive },
            { id: 'system', label: 'System Health', icon: Server },
            { id: 'recommendations', label: 'Recommendations', icon: Target }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {selectedTab === 'overview' && <OverviewTab metrics={metrics} history={history} />}
        {selectedTab === 'api' && <ApiPerformanceTab metrics={metrics} />}
        {selectedTab === 'database' && <DatabaseTab metrics={metrics} />}
        {selectedTab === 'cache' && <CacheTab metrics={metrics} />}
        {selectedTab === 'system' && <SystemHealthTab metrics={metrics} />}
        {selectedTab === 'recommendations' && <RecommendationsTab metrics={metrics} />}
      </div>
    </div>
  );
};

// ============================================================================
// TAB COMPONENTS
// ============================================================================

const OverviewTab: React.FC<{ metrics: PerformanceMetrics; history: PerformanceHistory[] }> = ({ metrics, history }) => {
  return (
    <div className="space-y-6">
      {/* Performance Trends */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Performance Trends</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">API Latency</p>
            <p className="text-xl font-bold">{metrics.apiPerformance.averageResponseTime.toFixed(0)}ms</p>
            {history.length > 1 && getTrendIcon(
              metrics.apiPerformance.averageResponseTime,
              history[history.length - 2]?.apiLatency || 0
            )}
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Cache Hit Rate</p>
            <p className="text-xl font-bold">{metrics.cacheStats.hitRate.toFixed(1)}%</p>
            {history.length > 1 && getTrendIcon(
              metrics.cacheStats.hitRate,
              history[history.length - 2]?.cacheHitRate || 0
            )}
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Memory Usage</p>
            <p className="text-xl font-bold">{metrics.systemHealth.memoryUsage.toFixed(1)}%</p>
            {history.length > 1 && getTrendIcon(
              metrics.systemHealth.memoryUsage,
              history[history.length - 2]?.memoryUsage || 0
            )}
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">CPU Usage</p>
            <p className="text-xl font-bold">{metrics.systemHealth.cpuUsage.toFixed(1)}%</p>
            {history.length > 1 && getTrendIcon(
              metrics.systemHealth.cpuUsage,
              history[history.length - 2]?.cpuUsage || 0
            )}
          </div>
        </div>
      </div>

      {/* Critical Issues */}
      {metrics.summary.criticalIssues > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="text-lg font-semibold text-red-900">Critical Issues</h3>
          </div>
          <p className="text-red-700 mt-2">
            {metrics.summary.criticalIssues} critical issue(s) detected. Please review the recommendations tab.
          </p>
        </div>
      )}

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">System Resources</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm">
                <span>CPU Usage</span>
                <span>{metrics.systemHealth.cpuUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`rounded-full h-2 transition-all duration-300 ${
                    metrics.systemHealth.cpuUsage > 80 ? 'bg-red-500' :
                    metrics.systemHealth.cpuUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${metrics.systemHealth.cpuUsage}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span>Memory Usage</span>
                <span>{metrics.systemHealth.memoryUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`rounded-full h-2 transition-all duration-300 ${
                    metrics.systemHealth.memoryUsage > 80 ? 'bg-red-500' :
                    metrics.systemHealth.memoryUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${metrics.systemHealth.memoryUsage}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span>Disk Usage</span>
                <span>{metrics.systemHealth.diskUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`rounded-full h-2 transition-all duration-300 ${
                    metrics.systemHealth.diskUsage > 80 ? 'bg-red-500' :
                    metrics.systemHealth.diskUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${metrics.systemHealth.diskUsage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm">API Error Rate</span>
              <span className={`text-sm font-medium ${
                metrics.apiPerformance.errorRate > 5 ? 'text-red-600' :
                metrics.apiPerformance.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.apiPerformance.errorRate.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Database Queries</span>
              <span className="text-sm font-medium">{metrics.databasePerformance.totalQueries}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Slow Queries</span>
              <span className={`text-sm font-medium ${
                metrics.databasePerformance.slowQueriesCount > 10 ? 'text-red-600' :
                metrics.databasePerformance.slowQueriesCount > 5 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.databasePerformance.slowQueriesCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Uptime</span>
              <span className="text-sm font-medium">
                {Math.floor(metrics.systemHealth.uptime / (1000 * 60 * 60))}h {Math.floor((metrics.systemHealth.uptime % (1000 * 60 * 60)) / (1000 * 60))}m
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ApiPerformanceTab: React.FC<{ metrics: PerformanceMetrics }> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Response Times</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Average Response Time</p>
              <p className="text-2xl font-bold">{metrics.apiPerformance.averageResponseTime.toFixed(0)}ms</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Fastest Endpoint</p>
              <p className="text-sm font-medium">{metrics.apiPerformance.fastestEndpoint}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Slowest Endpoint</p>
              <p className="text-sm font-medium">{metrics.apiPerformance.slowestEndpoint}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Throughput</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold">{metrics.apiPerformance.totalRequests}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Requests/Second</p>
              <p className="text-2xl font-bold">{metrics.apiPerformance.throughput.toFixed(1)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Error Rate</p>
              <p className={`text-2xl font-bold ${
                metrics.apiPerformance.errorRate > 5 ? 'text-red-600' :
                metrics.apiPerformance.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.apiPerformance.errorRate.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Performance Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Response Time</span>
              <span className={`text-sm font-medium ${
                metrics.apiPerformance.averageResponseTime > 500 ? 'text-red-600' :
                metrics.apiPerformance.averageResponseTime > 200 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.apiPerformance.averageResponseTime > 500 ? 'Poor' :
                 metrics.apiPerformance.averageResponseTime > 200 ? 'Fair' : 'Good'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Error Rate</span>
              <span className={`text-sm font-medium ${
                metrics.apiPerformance.errorRate > 5 ? 'text-red-600' :
                metrics.apiPerformance.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.apiPerformance.errorRate > 5 ? 'Critical' :
                 metrics.apiPerformance.errorRate > 1 ? 'Warning' : 'Good'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Throughput</span>
              <span className="text-sm font-medium text-green-600">Good</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DatabaseTab: React.FC<{ metrics: PerformanceMetrics }> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Query Performance</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Total Queries</p>
              <p className="text-2xl font-bold">{metrics.databasePerformance.totalQueries}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Query Time</p>
              <p className="text-2xl font-bold">{metrics.databasePerformance.averageQueryTime.toFixed(0)}ms</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Slow Queries</p>
              <p className={`text-2xl font-bold ${
                metrics.databasePerformance.slowQueriesCount > 10 ? 'text-red-600' :
                metrics.databasePerformance.slowQueriesCount > 5 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.databasePerformance.slowQueriesCount}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Cache Hit Rate</p>
              <p className="text-2xl font-bold">{metrics.databasePerformance.cacheHitRate.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Connection Status</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Active Connections</p>
              <p className="text-2xl font-bold">{metrics.systemHealth.activeConnections}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Database Connections</p>
              <p className="text-2xl font-bold">{metrics.systemHealth.databaseConnections}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Slowest Query</p>
              <p className="text-sm font-medium truncate" title={metrics.databasePerformance.slowestQuery}>
                {metrics.databasePerformance.slowestQuery.substring(0, 50)}...
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CacheTab: React.FC<{ metrics: PerformanceMetrics }> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Cache Performance</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Hit Rate</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.hitRate.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.totalRequests}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Hits</p>
              <p className="text-2xl font-bold text-green-600">{metrics.cacheStats.hits}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Misses</p>
              <p className="text-2xl font-bold text-red-600">{metrics.cacheStats.misses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Cache Levels</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">L1 Cache (Memory)</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.l1Size} entries</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">L2 Cache (Redis)</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.l2Size} entries</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">L3 Cache (Database)</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.l3Size} entries</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Size</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.totalSize} entries</p>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Cache Operations</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Evictions</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.evictions}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Compressions</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.compressions}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Warming Attempts</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.warmingAttempts}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Warming Successes</p>
              <p className="text-2xl font-bold">{metrics.cacheStats.warmingSuccesses}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SystemHealthTab: React.FC<{ metrics: PerformanceMetrics }> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Resource Usage</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>CPU Usage</span>
                <span>{metrics.systemHealth.cpuUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`rounded-full h-3 transition-all duration-300 ${
                    metrics.systemHealth.cpuUsage > 80 ? 'bg-red-500' :
                    metrics.systemHealth.cpuUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${metrics.systemHealth.cpuUsage}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Memory Usage</span>
                <span>{metrics.systemHealth.memoryUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`rounded-full h-3 transition-all duration-300 ${
                    metrics.systemHealth.memoryUsage > 80 ? 'bg-red-500' :
                    metrics.systemHealth.memoryUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${metrics.systemHealth.memoryUsage}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Disk Usage</span>
                <span>{metrics.systemHealth.diskUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`rounded-full h-3 transition-all duration-300 ${
                    metrics.systemHealth.diskUsage > 80 ? 'bg-red-500' :
                    metrics.systemHealth.diskUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${metrics.systemHealth.diskUsage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Network & Connections</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Network Latency</p>
              <p className="text-2xl font-bold">{metrics.systemHealth.networkLatency.toFixed(0)}ms</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Connections</p>
              <p className="text-2xl font-bold">{metrics.systemHealth.activeConnections}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Database Connections</p>
              <p className="text-2xl font-bold">{metrics.systemHealth.databaseConnections}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Error Rate</p>
              <p className={`text-2xl font-bold ${
                metrics.systemHealth.errorRate > 5 ? 'text-red-600' :
                metrics.systemHealth.errorRate > 1 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {metrics.systemHealth.errorRate.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">System Information</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Uptime</p>
            <p className="text-lg font-semibold">
              {Math.floor(metrics.systemHealth.uptime / (1000 * 60 * 60))}h {Math.floor((metrics.systemHealth.uptime % (1000 * 60 * 60)) / (1000 * 60))}m
            </p>
          </div>
          <div className="text-center">
            <Cpu className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">CPU</p>
            <p className="text-lg font-semibold">{metrics.systemHealth.cpuUsage.toFixed(1)}%</p>
          </div>
          <div className="text-center">
            <Memory className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Memory</p>
            <p className="text-lg font-semibold">{metrics.systemHealth.memoryUsage.toFixed(1)}%</p>
          </div>
          <div className="text-center">
            <HardDrive className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Disk</p>
            <p className="text-lg font-semibold">{metrics.systemHealth.diskUsage.toFixed(1)}%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const RecommendationsTab: React.FC<{ metrics: PerformanceMetrics }> = ({ metrics }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'LOW': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'API': return <Zap className="w-5 h-5" />;
      case 'DATABASE': return <Database className="w-5 h-5" />;
      case 'CACHE': return <HardDrive className="w-5 h-5" />;
      case 'PERFORMANCE': return <Activity className="w-5 h-5" />;
      case 'SECURITY': return <AlertTriangle className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {metrics.recommendations.length === 0 ? (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No Recommendations</h3>
          <p className="text-gray-600">Your system is performing well with no optimization recommendations.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {metrics.recommendations.map((recommendation) => (
            <div key={recommendation.id} className="bg-white border rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  {getTypeIcon(recommendation.type)}
                  <div>
                    <h3 className="text-lg font-semibold">{recommendation.title}</h3>
                    <p className="text-gray-600">{recommendation.description}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(recommendation.priority)}`}>
                  {recommendation.priority}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Impact</p>
                  <p className="font-medium">{recommendation.impact}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Effort</p>
                  <p className="font-medium">{recommendation.effort}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Estimated Time</p>
                  <p className="font-medium">{recommendation.estimatedTime}h</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <h4 className="font-semibold mb-2">Expected Improvements</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Performance</p>
                    <p className="text-lg font-bold text-green-600">+{recommendation.expectedImprovement.performance}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Reliability</p>
                    <p className="text-lg font-bold text-blue-600">+{recommendation.expectedImprovement.reliability}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">User Experience</p>
                    <p className="text-lg font-bold text-purple-600">+{recommendation.expectedImprovement.userExperience}%</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PerformanceDashboard; 
