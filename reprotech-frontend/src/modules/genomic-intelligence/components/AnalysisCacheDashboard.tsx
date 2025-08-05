import React, { useState, useEffect } from 'react';
import {
  Database,
  Clock,
  TrendingUp,
  RefreshCw,
  Trash2,
  CheckCircle,
  AlertCircle,
  Activity,
  Save,
  BarChart3,
  Zap,
  HardDrive,
  History,
  Shield,
  Info
} from 'lucide-react';
import GenomicAnalysisCacheService, { 
  CacheStatistics, 
  AnalysisHistory,
  AnalysisCacheEntry 
} from '@/services/genomicAnalysisCacheService';

const AnalysisCacheDashboard: React.FC = () => {
  const [statistics, setStatistics] = useState<CacheStatistics | null>(null);
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [cacheEntries, setCacheEntries] = useState<AnalysisCacheEntry[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'entries' | 'history'>('overview');

  const cacheService = GenomicAnalysisCacheService.getInstance();

  useEffect(() => {
    loadCacheData();
    const interval = setInterval(loadCacheData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadCacheData = async () => {
    const stats = cacheService.getStatistics();
    setStatistics(stats);
    
    const recentHistory = cacheService.getHistory().slice(0, 50);
    setHistory(recentHistory);
    
    // Note: We'd need to add a method to get all cache entries
    // For now, we'll use the statistics
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadCacheData();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleClearCache = async () => {
    if (window.confirm('Are you sure you want to clear all cached analysis results?')) {
      cacheService.clearCache();
      await loadCacheData();
    }
  };

  const handleCleanExpired = async () => {
    const removed = cacheService.cleanExpiredEntries();
    alert(`Removed ${removed} expired cache entries`);
    await loadCacheData();
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    if (ms < 3600000) return `${(ms / 60000).toFixed(1)}m`;
    return `${(ms / 3600000).toFixed(1)}h`;
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Database className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">
              {statistics?.totalEntries || 0}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Total Cache Entries</h3>
          <p className="text-xs text-gray-500 mt-1">
            {statistics?.validEntries || 0} valid, {statistics?.expiredEntries || 0} expired
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="h-8 w-8 text-green-600" />
            <span className="text-2xl font-bold text-gray-900">
              {((statistics?.hitRate || 0) * 100).toFixed(1)}%
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Cache Hit Rate</h3>
          <p className="text-xs text-gray-500 mt-1">
            Performance optimization
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Clock className="h-8 w-8 text-purple-600" />
            <span className="text-2xl font-bold text-gray-900">
              {formatDuration(statistics?.savingsTimeMs || 0)}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Time Saved</h3>
          <p className="text-xs text-gray-500 mt-1">
            From cached results
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <HardDrive className="h-8 w-8 text-yellow-600" />
            <span className="text-2xl font-bold text-gray-900">
              {formatBytes(statistics?.totalSizeBytes || 0)}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Storage Used</h3>
          <p className="text-xs text-gray-500 mt-1">
            Cache memory usage
          </p>
        </div>
      </div>

      {/* Most Accessed Analyses */}
      {statistics?.mostAccessedAnalyses && statistics.mostAccessedAnalyses.length > 0 && (
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
            Most Accessed Analysis Types
          </h3>
          <div className="space-y-3">
            {statistics.mostAccessedAnalyses.map((analysis, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    index === 0 ? 'bg-blue-600' : 
                    index === 1 ? 'bg-green-600' : 
                    'bg-gray-400'
                  }`} />
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {analysis.analysisType.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  {analysis.accessCount} accesses
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cache Management */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cache Management</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Stats</span>
          </button>
          
          <button
            onClick={handleCleanExpired}
            className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
          >
            <Shield className="h-4 w-4" />
            <span>Clean Expired</span>
          </button>
          
          <button
            onClick={handleClearCache}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Cache</span>
          </button>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <Info className="h-5 w-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Performance Insights</h4>
            <p className="text-sm text-blue-700 mt-1">
              The cache has saved approximately {formatDuration(statistics?.savingsTimeMs || 0)} of computation time. 
              Average analysis takes {formatDuration(statistics?.averageComputationTime || 0)} to complete.
              {statistics?.hitRate && statistics.hitRate > 0.7 && 
                ' Cache is performing excellently with high hit rate!'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Analysis History</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Analysis Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Computation Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {history.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(entry.analyzedAt).toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {/* Would need to look up the cache entry to get analysis type */}
                  Analysis
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {entry.userId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDuration(entry.computationTime)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    entry.status === 'completed' ? 'bg-green-100 text-green-800' :
                    entry.status === 'failed' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {entry.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Database className="h-8 w-8 mr-3 text-blue-600" />
          Analysis Cache Dashboard
        </h1>
        <p className="text-gray-600 mt-2">
          Monitor and manage cached genomic analysis results for improved performance
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => setSelectedTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              selectedTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setSelectedTab('history')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              selectedTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            History
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && renderOverview()}
      {selectedTab === 'history' && renderHistory()}
    </div>
  );
};

export default AnalysisCacheDashboard; 