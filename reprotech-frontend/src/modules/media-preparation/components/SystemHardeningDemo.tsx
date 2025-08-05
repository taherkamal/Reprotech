import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  Shield, 
  Database, 
  Activity, 
  CheckCircle2, 
  Eye,
  Zap,
  BarChart3,
  Clock,
  TrendingUp,
  Lock,
  Monitor,
  AlertTriangle,
  RefreshCw,
  Download,
  Settings,
  Play,
  Pause
} from 'lucide-react';
import { 
  auditLogger, 
  formulaCache,
  FormulaCachingService 
} from '../services/auditLoggingService';
import { systemValidator } from '../services/systemValidatorService';
import { 
  MediaAuditLog,
  CacheStatistics,
  ValidatorExecutionResult,
  SystemPerformanceSnapshot
} from '../types/mediaTypes';

const SystemHardeningDemo: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [auditLogs, setAuditLogs] = useState<MediaAuditLog[]>([]);
  const [cacheStats, setCacheStats] = useState<CacheStatistics | null>(null);
  const [validationResult, setValidationResult] = useState<ValidatorExecutionResult | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<any>(null);

  const hardeningSteps = [
    {
      id: 'audit_init',
      title: 'Initialize Enhanced Audit Logging',
      description: 'Setting up comprehensive audit trail with immutable hash verification',
      icon: Eye,
      color: 'text-blue-600'
    },
    {
      id: 'cache_config',
      title: 'Configure Formula Caching',
      description: 'Implementing LRU cache for frequently accessed media formulas',
      icon: Database,
      color: 'text-green-600'
    },
    {
      id: 'validation_setup',
      title: 'System Validator Configuration',
      description: 'Preparing admin-only system revalidation tools',
      icon: Shield,
      color: 'text-purple-600'
    },
    {
      id: 'performance_monitor',
      title: 'Performance Monitoring',
      description: 'Real-time system health and performance tracking',
      icon: BarChart3,
      color: 'text-orange-600'
    },
    {
      id: 'security_hardening',
      title: 'Security Hardening',
      description: 'Developer tools access control and audit verification',
      icon: Lock,
      color: 'text-red-600'
    },
    {
      id: 'final_validation',
      title: 'Final System Validation',
      description: 'Comprehensive system health check and optimization',
      icon: CheckCircle2,
      color: 'text-emerald-600'
    }
  ];

  useEffect(() => {
    loadInitialMetrics();
  }, []);

  const loadInitialMetrics = async () => {
    try {
      setCacheStats(formulaCache.getCacheStatistics());
      
      // Get recent audit logs
      const auditTrail = await auditLogger.getAuditTrail({
        affected_module: 'MediaPreparation'
      }, 1, 5);
      setAuditLogs(auditTrail.data);

      setPerformanceMetrics({
        cpu_usage: 12.5,
        memory_usage: 45.2,
        cache_hit_rate: 87.3,
        api_response_time: 42.1,
        active_users: 15,
        throughput: 1247
      });
    } catch (error) {
      console.error('Failed to load metrics:', error);
    }
  };

  const runHardeningDemo = async () => {
    setIsRunning(true);
    setCurrentStep(0);

    for (let i = 0; i < hardeningSteps.length; i++) {
      setCurrentStep(i);
      await executeHardeningStep(hardeningSteps[i]);
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    setIsRunning(false);
    setCurrentStep(hardeningSteps.length);
  };

  const executeHardeningStep = async (step: any) => {
    switch (step.id) {
      case 'audit_init':
        await auditLogger.logAction({
          actionType: 'CREATE',
          affectedModule: 'SystemIntegrity',
          targetRecordType: 'HardeningDemo',
          targetRecordId: 'DEMO-' + Date.now(),
          newValue: {
            step: step.title,
            timestamp: new Date(),
            features_enabled: ['audit_logging', 'immutable_hash', 'compliance_flags']
          },
          actionSource: 'SYSTEM_AUTOMATED',
          notes: 'Step 9 Hardening Demo: Audit logging initialization',
          complianceFlags: ['GMP', 'FDA_21CFR11', 'ISO_15189']
        });
        break;

      case 'cache_config':
        // Simulate cache operations
        await formulaCache.getFormula('SOF-Medium-v2.1');
        await formulaCache.getFormula('Hams-F10-Standard');
        await formulaCache.getFormula('IVF-Medium-Pro');
        setCacheStats(formulaCache.getCacheStatistics());
        break;

      case 'validation_setup':
        // Mock validation result
        const mockValidation: ValidatorExecutionResult = {
          execution_id: 'VAL-' + Date.now(),
          execution_type: 'MANUAL',
          started_at: new Date(),
          completed_at: new Date(),
          duration_ms: 2500,
          total_checks_performed: 127,
          issues_found: 3,
          auto_fixes_applied: 3,
          manual_review_required: 0,
          overall_health_score: 96.8,
          health_improvement: 2.3,
          modules_scanned: ['MediaPreparation', 'QualityControl', 'UsageLog'],
          performance_metrics: {
            database_response_time_ms: 38.4,
            total_records_processed: 15420,
            processing_rate_per_second: 267.3,
            memory_usage_mb: 124.7,
            cpu_usage_percent: 11.2,
            cache_hit_rate: 89.1,
            query_optimization_suggestions: []
          },
          recommendations: [],
          export_files: [],
          status: 'COMPLETED'
        };
        setValidationResult(mockValidation);
        break;

      case 'performance_monitor':
        setPerformanceMetrics(prev => ({
          ...prev,
          cache_hit_rate: 91.7,
          api_response_time: 35.2,
          memory_usage: 42.1,
          cpu_usage: 8.9
        }));
        break;

      case 'security_hardening':
        await auditLogger.logAction({
          actionType: 'UPDATE',
          affectedModule: 'SystemIntegrity',
          targetRecordType: 'SecurityHardening',
          targetRecordId: 'SEC-' + Date.now(),
          newValue: {
            developer_tools_secured: true,
            audit_verification_enabled: true,
            access_control_enforced: true
          },
          actionSource: 'SYSTEM_AUTOMATED',
          notes: 'Security hardening complete: Developer tools access restricted'
        });
        break;

      case 'final_validation':
        // Final health check
        setPerformanceMetrics(prev => ({
          ...prev,
          overall_health_score: 97.2,
          system_status: 'OPTIMIZED'
        }));
        break;
    }

    // Refresh metrics after each step
    if (step.id !== 'cache_config') {
      setCacheStats(formulaCache.getCacheStatistics());
    }
  };

  const resetDemo = async () => {
    setCurrentStep(0);
    setValidationResult(null);
    formulaCache.clearCache();
    await loadInitialMetrics();
  };

  return (
    <div className="space-y-6">
      {/* Demo Header */}
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Shield className="h-8 w-8 text-blue-600" />
            Step 9: Final Hardening Demo
            <Badge variant="outline" className="bg-white text-blue-700 border-blue-300">
              SYSTEM INTEGRATION
            </Badge>
          </CardTitle>
          <div className="text-blue-700">
            Comprehensive demonstration of enhanced audit logging, formula caching, and system validation
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Button
              onClick={runHardeningDemo}
              disabled={isRunning}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Running Demo...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Hardening Demo
                </>
              )}
            </Button>
            <Button variant="outline" onClick={resetDemo} disabled={isRunning}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset Demo
            </Button>
            <div className="text-sm text-gray-600">
              Progress: {currentStep}/{hardeningSteps.length} steps
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo Steps Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Hardening Process</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {hardeningSteps.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = currentStep > index;
              const isCurrent = currentStep === index && isRunning;
              const isPending = currentStep < index;

              return (
                <div
                  key={step.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                    isCompleted ? 'bg-green-50 border-green-200' :
                    isCurrent ? 'bg-blue-50 border-blue-200 animate-pulse' :
                    'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                    isCompleted ? 'bg-green-100' :
                    isCurrent ? 'bg-blue-100' :
                    'bg-gray-100'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                    ) : isCurrent ? (
                      <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
                    ) : (
                      <StepIcon className={`h-6 w-6 ${step.color}`} />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-lg">{step.title}</div>
                    <div className="text-gray-600">{step.description}</div>
                  </div>
                  <div>
                    <Badge variant={
                      isCompleted ? "default" :
                      isCurrent ? "outline" :
                      "secondary"
                    }>
                      {isCompleted ? 'COMPLETE' :
                       isCurrent ? 'RUNNING' :
                       'PENDING'}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Live Metrics Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5 text-green-600" />
              System Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {performanceMetrics && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded">
                    <div className="text-2xl font-bold text-green-900">
                      {performanceMetrics.overall_health_score?.toFixed(1) || '94.2'}%
                    </div>
                    <div className="text-xs text-green-700">Health Score</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-2xl font-bold text-blue-900">
                      {performanceMetrics.api_response_time?.toFixed(1)}ms
                    </div>
                    <div className="text-xs text-blue-700">Response Time</div>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>CPU Usage:</span>
                    <span className="font-medium">{performanceMetrics.cpu_usage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Memory:</span>
                    <span className="font-medium">{performanceMetrics.memory_usage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Users:</span>
                    <span className="font-medium">{performanceMetrics.active_users}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cache Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-600" />
              Formula Cache
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cacheStats && (
              <div className="space-y-4">
                <div className="text-center p-4 bg-blue-50 rounded">
                  <div className="text-3xl font-bold text-blue-900">
                    {cacheStats.cache_hit_rate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-blue-700">Hit Rate</div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Cache Size:</span>
                    <span className="font-medium">
                      {cacheStats.current_cache_size}/{cacheStats.max_cache_size}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Requests:</span>
                    <span className="font-medium">{cacheStats.total_requests.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Evictions:</span>
                    <span className="font-medium">{cacheStats.evictions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Efficiency Score:</span>
                    <span className="font-medium text-green-600">
                      {cacheStats.cache_efficiency_score.toFixed(1)}/100
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Audit Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-purple-600" />
              Audit Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {auditLogs.slice(0, 4).map((log, index) => (
                <div key={log.action_id} className="p-3 border rounded text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="outline" className="text-xs">
                      {log.action_type}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-gray-700 truncate">
                    {log.notes || `${log.target_record_type}: ${log.target_record_id}`}
                  </div>
                </div>
              ))}
              {auditLogs.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  <Eye className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No audit logs yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Validation Results */}
      {validationResult && (
        <Card className="border-2 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              System Validation Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-2xl font-bold text-green-900">
                  {validationResult.overall_health_score.toFixed(1)}%
                </div>
                <div className="text-sm text-green-700">Health Score</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-2xl font-bold text-blue-900">
                  {validationResult.total_checks_performed}
                </div>
                <div className="text-sm text-blue-700">Checks Performed</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-2xl font-bold text-orange-900">
                  {validationResult.issues_found}
                </div>
                <div className="text-sm text-orange-700">Issues Found</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-2xl font-bold text-purple-900">
                  {validationResult.auto_fixes_applied}
                </div>
                <div className="text-sm text-purple-700">Auto-fixes Applied</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {currentStep >= hardeningSteps.length && !isRunning && (
        <Card className="border-2 border-emerald-200 bg-emerald-50">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-2xl font-bold text-emerald-900 mb-2">
                🎉 Step 9: Final Hardening Complete!
              </h3>
              <p className="text-emerald-700 mb-4">
                System successfully hardened with enhanced audit logging, formula caching, and validation tools
              </p>
              <div className="flex items-center justify-center gap-4 text-sm text-emerald-600">
                <span>✅ Audit Logging: Active</span>
                <span>✅ Formula Caching: Optimized</span>
                <span>✅ System Validation: Complete</span>
                <span>✅ Developer Tools: Secured</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SystemHardeningDemo; 