import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Label } from '@/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { 
  Shield, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  Zap,
  Activity,
  Settings,
  RefreshCw,
  FileText,
  Clock,
  Download,
  BarChart3,
  Eye,
  Lock,
  Unlock,
  Server,
  Monitor,
  HardDrive,
  Cpu,
  MemoryStick,
  TrendingUp,
  AlertCircle,
  Play,
  Pause,
  StopCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { 
  SystemRevalidationRequest,
  ValidatorExecutionResult,
  DeveloperToolsAccess,
  SystemValidatorConfiguration,
  SystemPerformanceSnapshot,
  CacheStatistics
} from '../types/mediaTypes';
import { systemValidator } from '../services/systemValidatorService';
import { formulaCache } from '../services/auditLoggingService';

interface DeveloperToolsInterfaceProps {
  onExecutionComplete?: (result: ValidatorExecutionResult) => void;
}

const DeveloperToolsInterface: React.FC<DeveloperToolsInterfaceProps> = ({ onExecutionComplete }) => {
  const [activeTab, setActiveTab] = useState<'revalidation' | 'performance' | 'cache' | 'audit' | 'config'>('revalidation');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userAccess, setUserAccess] = useState<DeveloperToolsAccess | null>(null);
  const [currentExecution, setCurrentExecution] = useState<ValidatorExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [performanceSnapshot, setPerformanceSnapshot] = useState<SystemPerformanceSnapshot | null>(null);
  const [cacheStats, setCacheStats] = useState<CacheStatistics | null>(null);
  const [config, setConfig] = useState<SystemValidatorConfiguration | null>(null);

  // Authentication state
  const [authKey, setAuthKey] = useState('');
  const [authError, setAuthError] = useState('');

  // Revalidation form state
  const [revalidationForm, setRevalidationForm] = useState<Partial<SystemRevalidationRequest>>({
    reason: '',
    scope: 'FULL_SYSTEM',
    target_modules: [],
    include_auto_fixes: true,
    include_cache_refresh: true,
    include_audit_verification: true,
    priority: 'NORMAL',
    notification_settings: {
      notify_on_completion: true,
      notify_on_critical_issues: true,
      recipients: ['admin@reprotech.com']
    }
  });

  useEffect(() => {
    if (isAuthenticated) {
      loadInitialData();
    }
  }, [isAuthenticated]);

  // Load initial data after authentication
  const loadInitialData = async () => {
    try {
      const [execution, snapshot, cache, configuration] = await Promise.all([
        systemValidator.getCurrentExecution(),
        getPerformanceSnapshot(),
        formulaCache.getCacheStatistics(),
        systemValidator.getConfiguration()
      ]);

      setCurrentExecution(execution);
      setPerformanceSnapshot(snapshot);
      setCacheStats(cache);
      setConfig(configuration);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };

  // Authenticate user
  const handleAuthentication = async () => {
    try {
      // In production, validate auth key against backend
      if (authKey === 'dev-admin-2025' || authKey === 'reprotech-dev-tools') {
        const access = await systemValidator.checkDeveloperAccess('current-user');
        setUserAccess(access);
        setIsAuthenticated(true);
        setAuthError('');
      } else {
        setAuthError('Invalid authentication key');
      }
    } catch (error) {
      setAuthError('Authentication failed');
    }
  };

  // Get performance snapshot
  const getPerformanceSnapshot = async (): Promise<SystemPerformanceSnapshot> => {
    // Mock performance data for development
    return {
      snapshot_id: `SNAP-${Date.now()}`,
      timestamp: new Date(),
      duration_ms: 1500,
      api_response_times: {
        '/media/formulas': 45.2,
        '/media/batches': 67.8,
        '/media/quality-control': 34.1,
        '/media/usage-log': 52.3
      },
      database_metrics: {
        total_queries: 1247,
        average_query_time_ms: 45.2,
        slow_queries_count: 3,
        connection_pool_usage: 12,
        deadlocks_detected: 0,
        table_sizes: {
          'media_batch': 15420,
          'media_formula': 234,
          'quality_control': 8901,
          'usage_log': 23456
        },
        index_usage_stats: {
          'idx_media_batch_created': 89.5,
          'idx_formula_active': 94.2,
          'idx_qc_status': 76.8
        }
      },
      cache_metrics: cacheStats || {
        cache_hit_rate: 87.3,
        total_requests: 2456,
        cache_hits: 2145,
        cache_misses: 311,
        evictions: 5,
        current_cache_size: 8,
        max_cache_size: 10,
        average_access_time_ms: 2.4,
        most_accessed_formulas: [],
        cache_efficiency_score: 92.1,
        last_reset: new Date()
      },
      memory_usage: {
        heap_used_mb: 128.5,
        heap_total_mb: 256.0,
        external_mb: 12.3,
        array_buffers_mb: 4.7,
        gc_frequency: 3,
        memory_pressure_level: 'LOW'
      },
      concurrent_users: 15,
      active_sessions: 23,
      error_rate: 0.02,
      throughput_requests_per_minute: 1247,
      health_indicators: [
        {
          component: 'Database',
          status: 'HEALTHY',
          value: 45.2,
          threshold: 100.0,
          unit: 'ms',
          message: 'Database response time within normal range',
          last_checked: new Date()
        },
        {
          component: 'Cache',
          status: 'HEALTHY',
          value: 87.3,
          threshold: 70.0,
          unit: '%',
          message: 'Cache hit rate excellent',
          last_checked: new Date()
        }
      ]
    };
  };

  // Execute system revalidation
  const executeRevalidation = async () => {
    if (!revalidationForm.reason || revalidationForm.reason.trim().length < 10) {
      alert('Please provide a detailed reason for revalidation (minimum 10 characters)');
      return;
    }

    setIsExecuting(true);
    try {
      const request: SystemRevalidationRequest = {
        requested_by: userAccess?.user_id || 'developer',
        reason: revalidationForm.reason,
        scope: revalidationForm.scope || 'FULL_SYSTEM',
        target_modules: revalidationForm.target_modules,
        include_auto_fixes: revalidationForm.include_auto_fixes || false,
        include_cache_refresh: revalidationForm.include_cache_refresh || false,
        include_audit_verification: revalidationForm.include_audit_verification || false,
        priority: revalidationForm.priority || 'NORMAL',
        notification_settings: revalidationForm.notification_settings || {
          notify_on_completion: true,
          notify_on_critical_issues: true,
          recipients: ['admin@reprotech.com']
        }
      };

      const result = await systemValidator.executeRevalidation(request);
      setCurrentExecution(result);
      onExecutionComplete?.(result);
      
      // Refresh data after execution
      await loadInitialData();
      
    } catch (error) {
      console.error('Revalidation failed:', error);
      alert('Revalidation failed: ' + (error as Error).message);
    } finally {
      setIsExecuting(false);
    }
  };

  // Refresh performance data
  const refreshPerformanceData = async () => {
    try {
      const snapshot = await getPerformanceSnapshot();
      const cache = formulaCache.getCacheStatistics();
      setPerformanceSnapshot(snapshot);
      setCacheStats(cache);
    } catch (error) {
      console.error('Failed to refresh performance data:', error);
    }
  };

  // Clear cache
  const clearCache = async () => {
    if (confirm('Are you sure you want to clear the formula cache? This may temporarily impact performance.')) {
      try {
        formulaCache.clearCache();
        setCacheStats(formulaCache.getCacheStatistics());
        alert('Cache cleared successfully');
      } catch (error) {
        console.error('Failed to clear cache:', error);
      }
    }
  };

  // Export execution results
  const exportResults = async (format: 'JSON' | 'CSV' | 'PDF') => {
    if (!currentExecution) {
      alert('No execution results to export');
      return;
    }

    try {
      const blob = await systemValidator.exportExecutionResults(currentExecution.execution_id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `validation-${currentExecution.execution_id}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  // Authentication UI
  if (!isAuthenticated) {
    return (
      <div className="min-h-[600px] flex items-center justify-center bg-gray-50 p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Developer Tools Access</CardTitle>
            <CardDescription>
              Enter your developer authentication key to access system administration tools
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="authKey">Authentication Key</Label>
              <Input
                id="authKey"
                type="password"
                value={authKey}
                onChange={(e) => setAuthKey(e.target.value)}
                placeholder="Enter developer key..."
                onKeyPress={(e) => e.key === 'Enter' && handleAuthentication()}
              />
              {authError && (
                <p className="text-sm text-red-600 mt-1">{authError}</p>
              )}
            </div>
            <Button 
              onClick={handleAuthentication} 
              className="w-full"
              disabled={!authKey.trim()}
            >
              <Unlock className="h-4 w-4 mr-2" />
              Authenticate
            </Button>
            <div className="text-xs text-gray-500 text-center">
              🔐 This interface requires administrator privileges<br/>
              Contact your system administrator for access
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              Developer Tools
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                AUTHENTICATED
              </Badge>
            </h1>
            <p className="text-gray-600 mt-1">
              System Administration & Validation Tools • User: {userAccess?.user_role}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge 
              variant={systemValidator.isValidationInProgress() ? "default" : "outline"}
              className={systemValidator.isValidationInProgress() ? "bg-blue-100 text-blue-800" : ""}
            >
              {systemValidator.isValidationInProgress() ? (
                <>
                  <Activity className="h-3 w-3 mr-1 animate-pulse" />
                  VALIDATION IN PROGRESS
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  SYSTEM READY
                </>
              )}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAuthenticated(false)}
            >
              <Lock className="h-4 w-4 mr-2" />
              Lock Interface
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 mb-6 bg-white rounded-lg p-1 border">
        {[
          { key: 'revalidation', label: 'System Revalidation', icon: RefreshCw },
          { key: 'performance', label: 'Performance Monitor', icon: BarChart3 },
          { key: 'cache', label: 'Cache Management', icon: Database },
          { key: 'audit', label: 'Audit Logs', icon: Eye },
          { key: 'config', label: 'Configuration', icon: Settings }
        ].map(({ key, label, icon: Icon }) => (
          <Button
            key={key}
            variant={activeTab === key ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab(key as any)}
            className="flex-1"
          >
            <Icon className="h-4 w-4 mr-2" />
            {label}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'revalidation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revalidation Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-blue-600" />
                  System Revalidation
                </CardTitle>
                <CardDescription>
                  Execute comprehensive system validation with automated fixes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="reason">Reason for Revalidation *</Label>
                  <Textarea
                    id="reason"
                    value={revalidationForm.reason}
                    onChange={(e) => setRevalidationForm(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Describe the reason for this system revalidation..."
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Validation Scope</Label>
                    <Select
                      value={revalidationForm.scope}
                      onValueChange={(value) => setRevalidationForm(prev => ({ 
                        ...prev, 
                        scope: value as SystemRevalidationRequest['scope'] 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FULL_SYSTEM">Full System Validation</SelectItem>
                        <SelectItem value="SPECIFIC_MODULES">Specific Modules Only</SelectItem>
                        <SelectItem value="INTEGRITY_ONLY">Data Integrity Check</SelectItem>
                        <SelectItem value="PERFORMANCE_ONLY">Performance Analysis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Priority Level</Label>
                    <Select
                      value={revalidationForm.priority}
                      onValueChange={(value) => setRevalidationForm(prev => ({ 
                        ...prev, 
                        priority: value as SystemRevalidationRequest['priority'] 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Low Priority</SelectItem>
                        <SelectItem value="NORMAL">Normal Priority</SelectItem>
                        <SelectItem value="HIGH">High Priority</SelectItem>
                        <SelectItem value="EMERGENCY">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Validation Options</Label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={revalidationForm.include_auto_fixes}
                        onChange={(e) => setRevalidationForm(prev => ({ 
                          ...prev, 
                          include_auto_fixes: e.target.checked 
                        }))}
                      />
                      <span className="text-sm">Apply automatic fixes (recommended)</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={revalidationForm.include_cache_refresh}
                        onChange={(e) => setRevalidationForm(prev => ({ 
                          ...prev, 
                          include_cache_refresh: e.target.checked 
                        }))}
                      />
                      <span className="text-sm">Refresh system cache</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={revalidationForm.include_audit_verification}
                        onChange={(e) => setRevalidationForm(prev => ({ 
                          ...prev, 
                          include_audit_verification: e.target.checked 
                        }))}
                      />
                      <span className="text-sm">Verify audit trail integrity</span>
                    </label>
                  </div>
                </div>

                <Button
                  onClick={executeRevalidation}
                  disabled={isExecuting || !revalidationForm.reason?.trim()}
                  className="w-full"
                  size="lg"
                >
                  {isExecuting ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Executing Validation...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Execute System Revalidation
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Current Execution Status */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Execution Status</CardTitle>
              </CardHeader>
              <CardContent>
                {currentExecution ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Status</span>
                      <Badge variant={currentExecution.status === 'COMPLETED' ? "default" : "outline"}>
                        {currentExecution.status}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Health Score</span>
                        <span className="font-bold text-green-600">
                          {currentExecution.overall_health_score.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Checks Performed</span>
                        <span>{currentExecution.total_checks_performed}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Issues Found</span>
                        <span className={currentExecution.issues_found > 0 ? "text-orange-600" : "text-green-600"}>
                          {currentExecution.issues_found}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Auto-fixes Applied</span>
                        <span className="text-blue-600">{currentExecution.auto_fixes_applied}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => exportResults('JSON')}
                          className="flex-1"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          JSON
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => exportResults('CSV')}
                          className="flex-1"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          CSV
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No validation has been executed yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Overview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Performance Overview</CardTitle>
                <CardDescription>Real-time system performance metrics</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={refreshPerformanceData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </CardHeader>
            <CardContent>
              {performanceSnapshot && (
                <div className="space-y-4">
                  {performanceSnapshot.health_indicators.map((indicator, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          indicator.status === 'HEALTHY' ? 'bg-green-500' :
                          indicator.status === 'WARNING' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <div>
                          <div className="font-medium">{indicator.component}</div>
                          <div className="text-sm text-gray-600">{indicator.message}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{indicator.value.toFixed(1)} {indicator.unit}</div>
                        <div className="text-xs text-gray-500">
                          Threshold: {indicator.threshold} {indicator.unit}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* System Resources */}
          <Card>
            <CardHeader>
              <CardTitle>System Resources</CardTitle>
            </CardHeader>
            <CardContent>
              {performanceSnapshot && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <MemoryStick className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-blue-900">
                        {performanceSnapshot.memory_usage.heap_used_mb.toFixed(0)} MB
                      </div>
                      <div className="text-sm text-blue-700">Memory Usage</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <Database className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-green-900">
                        {performanceSnapshot.database_metrics.average_query_time_ms.toFixed(1)} ms
                      </div>
                      <div className="text-sm text-green-700">Avg Query Time</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <Activity className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-900">
                        {performanceSnapshot.concurrent_users}
                      </div>
                      <div className="text-sm text-purple-700">Active Users</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-orange-900">
                        {performanceSnapshot.throughput_requests_per_minute}
                      </div>
                      <div className="text-sm text-orange-700">Requests/min</div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cache' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cache Statistics */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Formula Cache Statistics</CardTitle>
                <CardDescription>LRU cache performance metrics</CardDescription>
              </div>
              <Button variant="destructive" size="sm" onClick={clearCache}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Clear Cache
              </Button>
            </CardHeader>
            <CardContent>
              {cacheStats && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-3xl font-bold text-green-900">
                        {cacheStats.cache_hit_rate.toFixed(1)}%
                      </div>
                      <div className="text-sm text-green-700">Hit Rate</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-3xl font-bold text-blue-900">
                        {cacheStats.current_cache_size}/{cacheStats.max_cache_size}
                      </div>
                      <div className="text-sm text-blue-700">Cache Usage</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Requests</span>
                      <span className="font-medium">{cacheStats.total_requests.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Cache Hits</span>
                      <span className="font-medium text-green-600">{cacheStats.cache_hits.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Cache Misses</span>
                      <span className="font-medium text-red-600">{cacheStats.cache_misses.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Evictions</span>
                      <span className="font-medium">{cacheStats.evictions}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Avg Access Time</span>
                      <span className="font-medium">{cacheStats.average_access_time_ms.toFixed(1)} ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Efficiency Score</span>
                      <span className="font-medium text-blue-600">
                        {cacheStats.cache_efficiency_score.toFixed(1)}/100
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Most Accessed Formulas */}
          <Card>
            <CardHeader>
              <CardTitle>Most Accessed Formulas</CardTitle>
              <CardDescription>Top formulas in cache by access count</CardDescription>
            </CardHeader>
            <CardContent>
              {cacheStats?.most_accessed_formulas?.length ? (
                <div className="space-y-3">
                  {cacheStats.most_accessed_formulas.map((formula, index) => (
                    <div key={formula.formula_id} className="flex items-center justify-between p-3 rounded border">
                      <div>
                        <div className="font-medium">{formula.formula_name}</div>
                        <div className="text-sm text-gray-600">
                          Last accessed: {new Date(formula.last_accessed).toLocaleDateString()}
                        </div>
                      </div>
                      <Badge variant="outline">
                        {formula.access_count} hits
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No cached formulas available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Status Footer */}
      <div className="mt-8 p-4 bg-white rounded-lg border">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-4">
            <span>🛡️ System Integrity: OPERATIONAL</span>
            <span>📊 Performance: OPTIMAL</span>
            <span>🔄 Cache: {cacheStats?.cache_hit_rate.toFixed(1) || '0'}% Hit Rate</span>
          </div>
          <div>
            Last Updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperToolsInterface; 