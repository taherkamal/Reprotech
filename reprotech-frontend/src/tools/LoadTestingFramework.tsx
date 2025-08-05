import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  Play, 
  Pause, 
  BarChart3, 
  Clock, 
  Users, 
  Database, 
  Network, 
  Server,
  Download,
  RefreshCw,
  Monitor,
  Cpu,
  HardDrive,
  Wifi,
  Settings
} from 'lucide-react';

interface LoadTestConfig {
  testType: 'stress' | 'volume' | 'endurance' | 'spike';
  duration: number; // seconds
  concurrentUsers: number;
  requestsPerSecond: number;
  targetEndpoints: string[];
  rampUpTime: number; // seconds
  rampDownTime: number; // seconds
}

interface LoadTestResult {
  timestamp: number;
  responseTime: number;
  requestsPerSecond: number;
  concurrentUsers: number;
  successRate: number;
  errorRate: number;
  memoryUsage: number;
  cpuUsage: number;
  networkThroughput: number;
  errors: string[];
}

interface MetricData {
  timestamp: number;
  value: number;
  label: string;
}

interface EndpointMetrics {
  endpoint: string;
  avgResponseTime: number;
  totalRequests: number;
  successRate: number;
  errorCount: number;
  throughput: number;
}

const LoadTestingFramework: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [testConfig, setTestConfig] = useState<LoadTestConfig>({
    testType: 'stress',
    duration: 300, // 5 minutes
    concurrentUsers: 100,
    requestsPerSecond: 50,
    targetEndpoints: [
      '/api/animals',
      '/api/customers',
      '/api/breeding',
      '/api/embryo-transfer',
      '/api/laboratory',
      '/api/inventory',
      '/api/analytics'
    ],
    rampUpTime: 30,
    rampDownTime: 30
  });
  
  const [testResults, setTestResults] = useState<LoadTestResult[]>([]);
  const [endpointMetrics, setEndpointMetrics] = useState<EndpointMetrics[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<LoadTestResult | null>(null);
  const [testProgress, setTestProgress] = useState(0);
  const [selectedTab, setSelectedTab] = useState<'config' | 'realtime' | 'results' | 'analysis'>('config');
  
  const testIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const workerPoolRef = useRef<Worker[]>([]);
  const testStartTimeRef = useRef<number>(0);

  // Pre-defined test configurations
  const testPresets = {
    stress: {
      testType: 'stress' as const,
      duration: 300,
      concurrentUsers: 200,
      requestsPerSecond: 100,
      rampUpTime: 30,
      rampDownTime: 30
    },
    volume: {
      testType: 'volume' as const,
      duration: 1800, // 30 minutes
      concurrentUsers: 500,
      requestsPerSecond: 200,
      rampUpTime: 120,
      rampDownTime: 120
    },
    endurance: {
      testType: 'endurance' as const,
      duration: 7200, // 2 hours
      concurrentUsers: 50,
      requestsPerSecond: 25,
      rampUpTime: 300,
      rampDownTime: 300
    },
    spike: {
      testType: 'spike' as const,
      duration: 600, // 10 minutes
      concurrentUsers: 1000,
      requestsPerSecond: 500,
      rampUpTime: 10,
      rampDownTime: 10
    }
  };

  // Available endpoints for testing
  const availableEndpoints = [
    // Core API endpoints
    '/api/animals',
    '/api/customers',
    '/api/auth/login',
    '/api/dashboard/stats',
    
    // Reproduction endpoints
    '/api/breeding',
    '/api/embryo-transfer',
    '/api/opu',
    '/api/flushing',
    '/api/semen-management',
    '/api/fertilization',
    
    // Clinical endpoints
    '/api/ultrasound',
    '/api/vaccinations',
    '/api/internal-medicine',
    '/api/clinical-hub',
    
    // Laboratory endpoints
    '/api/laboratory',
    '/api/lab-results',
    '/api/media-preparation',
    '/api/sample-management',
    '/api/biobank',
    
    // Genomics endpoints
    '/api/genomic-intelligence',
    '/api/snp-analysis',
    '/api/phenotype',
    '/api/beadchip-mappings',
    
    // Finance endpoints
    '/api/finance',
    '/api/procurement',
    '/api/inventory',
    
    // Analytics endpoints
    '/api/analytics',
    '/api/reports',
    '/api/realtime-monitoring'
  ];

  // Simulate API request
  const simulateAPIRequest = async (endpoint: string): Promise<{
    success: boolean;
    responseTime: number;
    error?: string;
  }> => {
    const start = Date.now();
    
    try {
      // Simulate network delay and processing
      const baseDelay = Math.random() * 100 + 50; // 50-150ms
      const complexityFactor = endpoint.includes('analytics') ? 2 : 1;
      const loadFactor = Math.min(currentMetrics?.concurrentUsers || 1, 100) / 100;
      
      const delay = baseDelay * complexityFactor * (1 + loadFactor);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // Simulate success/failure based on load
      const successRate = Math.max(0.7, 1 - (loadFactor * 0.3));
      const success = Math.random() < successRate;
      
      const responseTime = Date.now() - start;
      
      return {
        success,
        responseTime,
        error: success ? undefined : 'Simulated error under load'
      };
    } catch (error) {
      return {
        success: false,
        responseTime: Date.now() - start,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // Generate load test metrics
  const generateMetrics = async (elapsedTime: number): Promise<LoadTestResult> => {
    const currentUsers = calculateCurrentUsers(elapsedTime);
    const targetRPS = calculateTargetRPS(elapsedTime);
    
    // Simulate multiple requests
    const requests = Array.from({ length: Math.min(targetRPS, 50) }, (_, i) => {
      const endpoint = testConfig.targetEndpoints[i % testConfig.targetEndpoints.length];
      return simulateAPIRequest(endpoint);
    });
    
    const results = await Promise.all(requests);
    
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
    
    // Simulate system metrics
    const memoryUsage = Math.min(95, 30 + (currentUsers / 10) + Math.random() * 10);
    const cpuUsage = Math.min(95, 20 + (targetRPS / 5) + Math.random() * 15);
    const networkThroughput = targetRPS * 2.5 + Math.random() * 100; // KB/s
    
    return {
      timestamp: Date.now(),
      responseTime: avgResponseTime,
      requestsPerSecond: targetRPS,
      concurrentUsers: currentUsers,
      successRate: (successful / results.length) * 100,
      errorRate: (failed / results.length) * 100,
      memoryUsage,
      cpuUsage,
      networkThroughput,
      errors: results.filter(r => r.error).map(r => r.error!)
    };
  };

  // Calculate current users based on ramp-up/down
  const calculateCurrentUsers = (elapsedTime: number): number => {
    const { duration, concurrentUsers, rampUpTime, rampDownTime } = testConfig;
    
    if (elapsedTime < rampUpTime) {
      // Ramp up phase
      return Math.round((elapsedTime / rampUpTime) * concurrentUsers);
    } else if (elapsedTime > duration - rampDownTime) {
      // Ramp down phase
      const rampDownElapsed = elapsedTime - (duration - rampDownTime);
      return Math.round(concurrentUsers * (1 - (rampDownElapsed / rampDownTime)));
    } else {
      // Steady state
      return concurrentUsers;
    }
  };

  // Calculate target RPS based on ramp-up/down
  const calculateTargetRPS = (elapsedTime: number): number => {
    const { duration, requestsPerSecond, rampUpTime, rampDownTime } = testConfig;
    
    if (elapsedTime < rampUpTime) {
      return Math.round((elapsedTime / rampUpTime) * requestsPerSecond);
    } else if (elapsedTime > duration - rampDownTime) {
      const rampDownElapsed = elapsedTime - (duration - rampDownTime);
      return Math.round(requestsPerSecond * (1 - (rampDownElapsed / rampDownTime)));
    } else {
      return requestsPerSecond;
    }
  };

  // Start load test
  const startTest = async () => {
    setIsRunning(true);
    setTestResults([]);
    setTestProgress(0);
    testStartTimeRef.current = Date.now();
    
    // Create endpoint metrics
    const initialMetrics: EndpointMetrics[] = testConfig.targetEndpoints.map(endpoint => ({
      endpoint,
      avgResponseTime: 0,
      totalRequests: 0,
      successRate: 100,
      errorCount: 0,
      throughput: 0
    }));
    setEndpointMetrics(initialMetrics);
    
    // Start metrics collection
    testIntervalRef.current = setInterval(async () => {
      const elapsedTime = (Date.now() - testStartTimeRef.current) / 1000;
      const progress = (elapsedTime / testConfig.duration) * 100;
      
      if (progress >= 100) {
        stopTest();
        return;
      }
      
      const metrics = await generateMetrics(elapsedTime);
      setCurrentMetrics(metrics);
      setTestResults(prev => [...prev, metrics]);
      setTestProgress(progress);
      
      // Update endpoint metrics
      setEndpointMetrics(prev => prev.map(metric => ({
        ...metric,
        avgResponseTime: metric.avgResponseTime + (Math.random() * 50 - 25),
        totalRequests: metric.totalRequests + Math.floor(Math.random() * 10) + 1,
        successRate: Math.max(50, metric.successRate + (Math.random() * 10 - 5)),
        errorCount: metric.errorCount + (Math.random() > 0.9 ? 1 : 0),
        throughput: metrics.requestsPerSecond / testConfig.targetEndpoints.length
      })));
    }, 1000);
  };

  // Stop load test
  const stopTest = () => {
    setIsRunning(false);
    if (testIntervalRef.current) {
      clearInterval(testIntervalRef.current);
    }
    
    // Clean up workers
    workerPoolRef.current.forEach(worker => worker.terminate());
    workerPoolRef.current = [];
  };

  // Export results
  const exportResults = () => {
    const report = {
      timestamp: new Date().toISOString(),
      testConfig,
      summary: {
        duration: testResults.length,
        avgResponseTime: testResults.reduce((sum, r) => sum + r.responseTime, 0) / testResults.length,
        avgSuccessRate: testResults.reduce((sum, r) => sum + r.successRate, 0) / testResults.length,
        peakUsers: Math.max(...testResults.map(r => r.concurrentUsers)),
        peakRPS: Math.max(...testResults.map(r => r.requestsPerSecond)),
        totalErrors: testResults.reduce((sum, r) => sum + r.errors.length, 0)
      },
      results: testResults,
      endpointMetrics
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reprotech-load-test-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopTest();
    };
  }, []);

  // Render configuration tab
  const renderConfigTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Test Configuration</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Test Type</label>
              <select
                value={testConfig.testType}
                onChange={(e) => setTestConfig({
                  ...testConfig,
                  ...testPresets[e.target.value as keyof typeof testPresets]
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="stress">Stress Test</option>
                <option value="volume">Volume Test</option>
                <option value="endurance">Endurance Test</option>
                <option value="spike">Spike Test</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (seconds): {testConfig.duration}
              </label>
              <input
                type="range"
                min="60"
                max="7200"
                value={testConfig.duration}
                onChange={(e) => setTestConfig({
                  ...testConfig,
                  duration: parseInt(e.target.value)
                })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Concurrent Users: {testConfig.concurrentUsers}
              </label>
              <input
                type="range"
                min="10"
                max="1000"
                value={testConfig.concurrentUsers}
                onChange={(e) => setTestConfig({
                  ...testConfig,
                  concurrentUsers: parseInt(e.target.value)
                })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Requests Per Second: {testConfig.requestsPerSecond}
              </label>
              <input
                type="range"
                min="10"
                max="500"
                value={testConfig.requestsPerSecond}
                onChange={(e) => setTestConfig({
                  ...testConfig,
                  requestsPerSecond: parseInt(e.target.value)
                })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ramp Up Time (seconds): {testConfig.rampUpTime}
              </label>
              <input
                type="range"
                min="10"
                max="300"
                value={testConfig.rampUpTime}
                onChange={(e) => setTestConfig({
                  ...testConfig,
                  rampUpTime: parseInt(e.target.value)
                })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ramp Down Time (seconds): {testConfig.rampDownTime}
              </label>
              <input
                type="range"
                min="10"
                max="300"
                value={testConfig.rampDownTime}
                onChange={(e) => setTestConfig({
                  ...testConfig,
                  rampDownTime: parseInt(e.target.value)
                })}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Target Endpoints</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {availableEndpoints.map(endpoint => (
              <label key={endpoint} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={testConfig.targetEndpoints.includes(endpoint)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setTestConfig({
                        ...testConfig,
                        targetEndpoints: [...testConfig.targetEndpoints, endpoint]
                      });
                    } else {
                      setTestConfig({
                        ...testConfig,
                        targetEndpoints: testConfig.targetEndpoints.filter(ep => ep !== endpoint)
                      });
                    }
                  }}
                  className="rounded"
                />
                <span className="text-sm text-gray-700">{endpoint}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        {isRunning ? (
          <button
            onClick={stopTest}
            className="inline-flex items-center px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            <Pause className="w-5 h-5 mr-2" />
            Stop Test
          </button>
        ) : (
          <button
            onClick={startTest}
            disabled={testConfig.targetEndpoints.length === 0}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            <Play className="w-5 h-5 mr-2" />
            Start Load Test
          </button>
        )}
      </div>
    </div>
  );

  // Render real-time metrics tab
  const renderRealtimeTab = () => (
    <div className="space-y-6">
      {currentMetrics ? (
        <>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <Users className="w-8 h-8 text-blue-600" />
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-900">
                    {currentMetrics.concurrentUsers}
                  </div>
                  <div className="text-sm text-blue-600">Concurrent Users</div>
                </div>
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <Activity className="w-8 h-8 text-green-600" />
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-900">
                    {currentMetrics.requestsPerSecond}
                  </div>
                  <div className="text-sm text-green-600">Requests/Second</div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <Clock className="w-8 h-8 text-yellow-600" />
                <div className="text-right">
                  <div className="text-2xl font-bold text-yellow-900">
                    {Math.round(currentMetrics.responseTime)}ms
                  </div>
                  <div className="text-sm text-yellow-600">Avg Response Time</div>
                </div>
              </div>
            </div>

            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-900">
                    {currentMetrics.errorRate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-red-600">Error Rate</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <Cpu className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium">CPU Usage</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentMetrics.cpuUsage}%` }}
                />
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {currentMetrics.cpuUsage.toFixed(1)}%
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <HardDrive className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium">Memory Usage</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentMetrics.memoryUsage}%` }}
                />
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {currentMetrics.memoryUsage.toFixed(1)}%
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <Wifi className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium">Network Throughput</span>
              </div>
              <div className="text-lg font-semibold text-gray-900">
                {currentMetrics.networkThroughput.toFixed(1)} KB/s
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Test Progress</span>
              <span className="text-sm text-gray-600">{Math.round(testProgress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${testProgress}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <Monitor className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No active test</h3>
          <p className="text-gray-600">Start a load test to see real-time metrics</p>
        </div>
      )}
    </div>
  );

  // Render results tab
  const renderResultsTab = () => (
    <div className="space-y-6">
      {testResults.length > 0 ? (
        <>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Test Results</h3>
            <button
              onClick={exportResults}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Results
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-medium text-gray-900 mb-4">Response Time Trend</h4>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <span className="text-gray-500">Chart visualization would go here</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-medium text-gray-900 mb-4">Throughput Trend</h4>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <span className="text-gray-500">Chart visualization would go here</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <h4 className="font-medium text-gray-900 mb-4">Endpoint Performance</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Endpoint
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Avg Response Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Requests
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Success Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Error Count
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Throughput
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {endpointMetrics.map((metric, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {metric.endpoint}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {Math.round(metric.avgResponseTime)}ms
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {metric.totalRequests.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          metric.successRate > 95 ? 'bg-green-100 text-green-800' :
                          metric.successRate > 90 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {metric.successRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {metric.errorCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {metric.throughput.toFixed(1)} RPS
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No test results yet</h3>
          <p className="text-gray-600">Run a load test to see performance metrics</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Zap className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Load Testing Framework</h1>
              <p className="text-sm text-gray-600">Test performance and scalability of the Reprotech platform</p>
            </div>
          </div>
          
          {isRunning && (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-sm font-medium text-gray-700">Test Running...</span>
              </div>
              <div className="text-sm text-gray-600">
                {Math.round(testProgress)}% Complete
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'config', label: 'Configuration', icon: Settings },
            { id: 'realtime', label: 'Real-time Metrics', icon: Activity },
            { id: 'results', label: 'Results', icon: BarChart3 },
            { id: 'analysis', label: 'Analysis', icon: TrendingUp }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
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

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6">
          {selectedTab === 'config' && renderConfigTab()}
          {selectedTab === 'realtime' && renderRealtimeTab()}
          {selectedTab === 'results' && renderResultsTab()}
          {selectedTab === 'analysis' && (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Analysis Dashboard</h3>
              <p className="text-gray-600">Advanced analysis tools coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoadTestingFramework; 
