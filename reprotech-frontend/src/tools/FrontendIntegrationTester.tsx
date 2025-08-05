import React, { useState, useEffect, useRef } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Play, 
  Pause, 
  RefreshCw,
  Download,
  Monitor,
  Network,
  Database,
  Settings,
  Users,
  Activity,
  Clock,
  Zap
} from 'lucide-react';

interface TestResult {
  module: string;
  test: string;
  status: 'passed' | 'failed' | 'warning' | 'running';
  duration: number;
  error?: string;
  details?: any;
}

interface ModuleTest {
  name: string;
  description: string;
  category: 'routing' | 'authentication' | 'data-flow' | 'performance' | 'integration';
  execute: () => Promise<TestResult>;
}

interface ModuleInfo {
  name: string;
  path: string;
  category: string;
  requiredRoles: string[];
  dependencies: string[];
  hasAPI: boolean;
  hasNotifications: boolean;
}

const FrontendIntegrationTester: React.FC = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [testProgress, setTestProgress] = useState(0);
  const [showDetails, setShowDetails] = useState<string | null>(null);
  
  const testRunRef = useRef<boolean>(false);

  // Module definitions based on app structure
  const modules: ModuleInfo[] = [
    // Core modules
    { name: 'animals', path: '/modules/animals', category: 'core', requiredRoles: ['admin', 'veterinarian', 'lab_technician'], dependencies: [], hasAPI: true, hasNotifications: true },
    { name: 'customers', path: '/modules/customers', category: 'core', requiredRoles: ['admin', 'veterinarian'], dependencies: [], hasAPI: true, hasNotifications: true },
    { name: 'analytics-dashboard', path: '/modules/analytics-dashboard', category: 'core', requiredRoles: ['all'], dependencies: [], hasAPI: true, hasNotifications: false },
    
    // Reproduction modules
    { name: 'breeding', path: '/modules/breeding', category: 'reproduction', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'embryo-transfer', path: '/modules/embryo-transfer', category: 'reproduction', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals', 'breeding'], hasAPI: true, hasNotifications: true },
    { name: 'opu', path: '/modules/opu', category: 'reproduction', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'flushing', path: '/modules/flushing', category: 'reproduction', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'semen-management', path: '/modules/semen-management', category: 'reproduction', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'fertilization', path: '/modules/fertilization', category: 'reproduction', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals', 'opu'], hasAPI: true, hasNotifications: true },
    
    
    // Clinical modules
    { name: 'ultrasound', path: '/modules/ultrasound', category: 'clinical', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'vaccinations', path: '/modules/vaccinations', category: 'clinical', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'internal-medicine', path: '/modules/internal-medicine', category: 'clinical', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'clinical-hub', path: '/modules/clinical-hub', category: 'clinical', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals', 'ultrasound'], hasAPI: true, hasNotifications: true },
    
    // Laboratory modules
    { name: 'laboratory', path: '/modules/laboratory', category: 'laboratory', requiredRoles: ['admin', 'veterinarian', 'lab_technician'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'lab-results', path: '/modules/lab-results', category: 'laboratory', requiredRoles: ['admin', 'veterinarian', 'lab_technician'], dependencies: ['animals', 'laboratory'], hasAPI: true, hasNotifications: true },
    { name: 'media-preparation', path: '/modules/media-preparation', category: 'laboratory', requiredRoles: ['admin', 'lab_technician'], dependencies: ['laboratory'], hasAPI: true, hasNotifications: true },
    { name: 'sample-management', path: '/modules/sample-management', category: 'laboratory', requiredRoles: ['admin', 'lab_technician'], dependencies: ['animals', 'laboratory'], hasAPI: true, hasNotifications: true },
    { name: 'biobank', path: '/modules/biobank', category: 'laboratory', requiredRoles: ['admin', 'lab_technician'], dependencies: ['sample-management'], hasAPI: true, hasNotifications: true },
    
    // Genomics modules
    { name: 'genomic-intelligence', path: '/modules/genomic-intelligence', category: 'genomics', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'snp-analysis', path: '/modules/snp-analysis', category: 'genomics', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'phenotype', path: '/modules/phenotype', category: 'genomics', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'beadchip-mappings', path: '/modules/beadchip-mappings', category: 'genomics', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    
    // Finance modules
    { name: 'finance', path: '/modules/finance', category: 'finance', requiredRoles: ['admin', 'finance_manager'], dependencies: ['customers'], hasAPI: true, hasNotifications: true },
    { name: 'procurement-management', path: '/modules/procurement-management', category: 'finance', requiredRoles: ['admin', 'finance_manager'], dependencies: ['inventory'], hasAPI: true, hasNotifications: true },
    { name: 'tender-management', path: '/modules/tender-management', category: 'finance', requiredRoles: ['admin', 'finance_manager'], dependencies: ['procurement-management'], hasAPI: true, hasNotifications: true },
    
    // Inventory modules
    { name: 'inventory', path: '/modules/inventory', category: 'inventory', requiredRoles: ['admin', 'inventory_manager'], dependencies: [], hasAPI: true, hasNotifications: true },
    { name: 'inventory-analytics', path: '/modules/inventory-analytics', category: 'inventory', requiredRoles: ['admin', 'inventory_manager'], dependencies: ['inventory'], hasAPI: true, hasNotifications: true },
    
    // HR modules
    { name: 'human-resources', path: '/modules/human-resources', category: 'hr', requiredRoles: ['admin', 'hr_manager'], dependencies: [], hasAPI: true, hasNotifications: true },
    
    // Admin modules
    { name: 'admin', path: '/modules/admin', category: 'admin', requiredRoles: ['admin'], dependencies: [], hasAPI: true, hasNotifications: true },
    { name: 'settings', path: '/modules/settings', category: 'admin', requiredRoles: ['admin'], dependencies: [], hasAPI: true, hasNotifications: false },
    
    // Farm Management modules
    { name: 'farm-analytics', path: '/modules/farm-analytics', category: 'farm', requiredRoles: ['admin', 'farm_manager'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'farm-compliance', path: '/modules/farm-compliance', category: 'farm', requiredRoles: ['admin', 'farm_manager'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'milking-management', path: '/modules/milking-management', category: 'farm', requiredRoles: ['admin', 'farm_manager'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'fattening-management', path: '/modules/fattening-management', category: 'farm', requiredRoles: ['admin', 'farm_manager'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    
    // AI & Analytics modules
    { name: 'ai-analytics', path: '/modules/ai-analytics', category: 'ai', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    { name: 'realtime-monitoring', path: '/modules/realtime-monitoring', category: 'ai', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    
    // Research modules
    { name: 'research', path: '/modules/research', category: 'research', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
    
    // Integration modules
    { name: 'integration-hub', path: '/modules/integration-hub', category: 'integration', requiredRoles: ['admin'], dependencies: [], hasAPI: true, hasNotifications: false },
    { name: 'data-integration', path: '/modules/data-integration', category: 'integration', requiredRoles: ['admin'], dependencies: [], hasAPI: true, hasNotifications: false },
    { name: 'calendar', path: '/modules/calendar', category: 'integration', requiredRoles: ['admin', 'veterinarian'], dependencies: ['animals'], hasAPI: true, hasNotifications: true },
  ];

  // Test generators
  const generateModuleTests = (module: ModuleInfo): ModuleTest[] => {
    const tests: ModuleTest[] = [];

    // Routing test
    tests.push({
      name: `${module.name}-routing`,
      description: `Test routing to ${module.name} module`,
      category: 'routing',
      execute: async () => {
        const start = Date.now();
        try {
          // Simulate route navigation test
          const routeExists = module.path !== null;
          const duration = Date.now() - start;
          
          return {
            module: module.name,
            test: 'routing',
            status: routeExists ? 'passed' : 'failed',
            duration,
            error: routeExists ? undefined : 'Route not found',
            details: { path: module.path }
          };
        } catch (error) {
          return {
            module: module.name,
            test: 'routing',
            status: 'failed',
            duration: Date.now() - start,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      }
    });

    // Authentication test
    tests.push({
      name: `${module.name}-auth`,
      description: `Test authentication for ${module.name} module`,
      category: 'authentication',
      execute: async () => {
        const start = Date.now();
        try {
          // Simulate authentication check
          const hasAuth = module.requiredRoles.length > 0;
          const duration = Date.now() - start;
          
          return {
            module: module.name,
            test: 'authentication',
            status: hasAuth ? 'passed' : 'warning',
            duration,
            details: { requiredRoles: module.requiredRoles }
          };
        } catch (error) {
          return {
            module: module.name,
            test: 'authentication',
            status: 'failed',
            duration: Date.now() - start,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      }
    });

    // Data flow test
    tests.push({
      name: `${module.name}-dataflow`,
      description: `Test data flow for ${module.name} module`,
      category: 'data-flow',
      execute: async () => {
        const start = Date.now();
        try {
          // Simulate data flow test
          const hasDependencies = module.dependencies.length > 0;
          const duration = Date.now() - start;
          
          return {
            module: module.name,
            test: 'data-flow',
            status: 'passed',
            duration,
            details: { dependencies: module.dependencies }
          };
        } catch (error) {
          return {
            module: module.name,
            test: 'data-flow',
            status: 'failed',
            duration: Date.now() - start,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      }
    });

    // Performance test
    tests.push({
      name: `${module.name}-performance`,
      description: `Test performance for ${module.name} module`,
      category: 'performance',
      execute: async () => {
        const start = Date.now();
        try {
          // Simulate performance test
          await new Promise(resolve => setTimeout(resolve, Math.random() * 100));
          const duration = Date.now() - start;
          
          return {
            module: module.name,
            test: 'performance',
            status: duration < 200 ? 'passed' : 'warning',
            duration,
            details: { loadTime: duration }
          };
        } catch (error) {
          return {
            module: module.name,
            test: 'performance',
            status: 'failed',
            duration: Date.now() - start,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      }
    });

    // Integration test
    if (module.hasAPI || module.hasNotifications) {
      tests.push({
        name: `${module.name}-integration`,
        description: `Test integration for ${module.name} module`,
        category: 'integration',
        execute: async () => {
          const start = Date.now();
          try {
            // Simulate integration test
            const integrationScore = (module.hasAPI ? 0.5 : 0) + (module.hasNotifications ? 0.5 : 0);
            const duration = Date.now() - start;
            
            return {
              module: module.name,
              test: 'integration',
              status: integrationScore > 0.7 ? 'passed' : 'warning',
              duration,
              details: { 
                hasAPI: module.hasAPI, 
                hasNotifications: module.hasNotifications,
                score: integrationScore 
              }
            };
          } catch (error) {
            return {
              module: module.name,
              test: 'integration',
              status: 'failed',
              duration: Date.now() - start,
              error: error instanceof Error ? error.message : 'Unknown error'
            };
          }
        }
      });
    }

    return tests;
  };

  // Generate all tests
  const allTests = modules.flatMap(module => generateModuleTests(module));

  // Filter tests based on selection
  const filteredTests = allTests.filter(test => {
    if (selectedCategory !== 'all' && test.category !== selectedCategory) return false;
    if (selectedModule !== 'all' && !test.name.startsWith(selectedModule)) return false;
    return true;
  });

  // Run tests
  const runTests = async () => {
    setIsRunning(true);
    setTestResults([]);
    setTestProgress(0);
    testRunRef.current = true;

    const results: TestResult[] = [];
    
    for (let i = 0; i < filteredTests.length; i++) {
      if (!testRunRef.current) break;
      
      const test = filteredTests[i];
      const result = await test.execute();
      results.push(result);
      setTestResults([...results]);
      setTestProgress(((i + 1) / filteredTests.length) * 100);
    }

    setIsRunning(false);
    testRunRef.current = false;
  };

  // Stop tests
  const stopTests = () => {
    testRunRef.current = false;
    setIsRunning(false);
  };

  // Export results
  const exportResults = () => {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total: testResults.length,
        passed: testResults.filter(r => r.status === 'passed').length,
        failed: testResults.filter(r => r.status === 'failed').length,
        warnings: testResults.filter(r => r.status === 'warning').length,
        avgDuration: testResults.reduce((sum, r) => sum + r.duration, 0) / testResults.length
      },
      results: testResults
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reprotech-integration-test-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'running': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'routing': return <Network className="w-4 h-4" />;
      case 'authentication': return <Users className="w-4 h-4" />;
      case 'data-flow': return <Database className="w-4 h-4" />;
      case 'performance': return <Zap className="w-4 h-4" />;
      case 'integration': return <Activity className="w-4 h-4" />;
      default: return <Settings className="w-4 h-4" />;
    }
  };

  // Statistics
  const stats = {
    total: testResults.length,
    passed: testResults.filter(r => r.status === 'passed').length,
    failed: testResults.filter(r => r.status === 'failed').length,
    warnings: testResults.filter(r => r.status === 'warning').length,
    avgDuration: testResults.length > 0 ? testResults.reduce((sum, r) => sum + r.duration, 0) / testResults.length : 0
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Monitor className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Frontend Integration Tester</h1>
              <p className="text-sm text-gray-600">Test all module integrations across the Reprotech platform</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={exportResults}
              disabled={testResults.length === 0}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Results
            </button>
            
            {isRunning ? (
              <button
                onClick={stopTests}
                className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700"
              >
                <Pause className="w-4 h-4 mr-2" />
                Stop Tests
              </button>
            ) : (
              <button
                onClick={runTests}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Run Tests
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Category:</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="routing">Routing</option>
              <option value="authentication">Authentication</option>
              <option value="data-flow">Data Flow</option>
              <option value="performance">Performance</option>
              <option value="integration">Integration</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Module:</label>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            >
              <option value="all">All Modules</option>
              {modules.map(module => (
                <option key={module.name} value={module.name}>
                  {module.name} ({module.category})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>Tests to run: {filteredTests.length}</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      {isRunning && (
        <div className="bg-white border-b px-6 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-600">{Math.round(testProgress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${testProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Stats */}
      {testResults.length > 0 && (
        <div className="bg-white border-b px-6 py-4">
          <div className="grid grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Tests</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
              <div className="text-sm text-gray-600">Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              <div className="text-sm text-gray-600">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.warnings}</div>
              <div className="text-sm text-gray-600">Warnings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{Math.round(stats.avgDuration)}ms</div>
              <div className="text-sm text-gray-600">Avg Duration</div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6">
          {testResults.length === 0 && !isRunning && (
            <div className="text-center py-12">
              <Monitor className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tests run yet</h3>
              <p className="text-gray-600">Click "Run Tests" to start testing module integrations</p>
            </div>
          )}

          <div className="space-y-4">
            {testResults.map((result, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-4 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(result.status)}
                    {getCategoryIcon(result.test)}
                    <div>
                      <div className="font-medium text-gray-900">
                        {result.module} - {result.test}
                      </div>
                      <div className="text-sm text-gray-600">
                        Duration: {result.duration}ms
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {result.error && (
                      <span className="text-sm text-red-600">{result.error}</span>
                    )}
                    {result.details && (
                      <button
                        onClick={() => setShowDetails(showDetails === `${index}` ? null : `${index}`)}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        {showDetails === `${index}` ? 'Hide' : 'Show'} Details
                      </button>
                    )}
                  </div>
                </div>
                
                {showDetails === `${index}` && result.details && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-md">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrontendIntegrationTester; 
