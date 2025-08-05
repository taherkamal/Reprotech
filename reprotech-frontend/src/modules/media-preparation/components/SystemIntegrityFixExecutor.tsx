import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  Settings, 
  Activity,
  ShieldCheck,
  Database,
  RefreshCw,
  Play,
  Download,
  Clock,
  Target
} from 'lucide-react';
import { integrityFixApi } from '../services/systemRepairApi';

interface SystemIntegrityFixExecutorProps {
  onFixesComplete?: (results: any) => void;
}

interface FixResult {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'verified' | 'error';
  result?: any;
  startTime?: number;
  endTime?: number;
}

const SystemIntegrityFixExecutor: React.FC<SystemIntegrityFixExecutorProps> = ({ onFixesComplete }) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<any>(null);
  const [fixProgress, setFixProgress] = useState<FixResult[]>([
    { id: 'fix_1', name: 'Fix Broken media_batch_id References in UsageLog', status: 'pending' },
    { id: 'fix_2', name: 'Fix Inventory Item References', status: 'pending' },
    { id: 'fix_3', name: 'Verify QC Validation Enhancement', status: 'pending' },
    { id: 'fix_4', name: 'Verify Expiry Alert Enhancement', status: 'pending' },
    { id: 'fix_5', name: 'Optimize Composite Media Workflow Timing', status: 'pending' }
  ]);

  const executeAllFixes = async () => {
    setIsExecuting(true);
    setExecutionResults(null);
    
    try {
      // Reset progress
      setFixProgress(prev => prev.map(fix => ({ ...fix, status: 'pending' as const })));
      
      // Execute fixes with progress tracking
      const updateProgress = (id: string, status: FixResult['status'], result?: any) => {
        setFixProgress(prev => 
          prev.map(fix => 
            fix.id === id 
              ? { 
                  ...fix, 
                  status, 
                  result,
                  startTime: status === 'running' ? Date.now() : fix.startTime,
                  endTime: status === 'completed' || status === 'verified' ? Date.now() : fix.endTime
                }
              : fix
          )
        );
      };

      // Execute Fix 1: Usage Log Broken Batches
      updateProgress('fix_1', 'running');
      const fix1Result = await integrityFixApi.fixUsageLogBrokenBatches();
      updateProgress('fix_1', 'completed', fix1Result);

      // Execute Fix 2: Inventory Item References
      updateProgress('fix_2', 'running');
      const fix2Result = await integrityFixApi.fixInventoryItemReferences();
      updateProgress('fix_2', 'completed', fix2Result);

      // Verify Fix 3: QC Validation
      updateProgress('fix_3', 'running');
      const fix3Result = await integrityFixApi.verifyQCValidationPatches();
      updateProgress('fix_3', 'verified', fix3Result);

      // Verify Fix 4: Expiry Alerts
      updateProgress('fix_4', 'running');
      const fix4Result = await integrityFixApi.verifyExpiryAlertPatches();
      updateProgress('fix_4', 'verified', fix4Result);

      // Execute Fix 5: Timing Optimization
      updateProgress('fix_5', 'running');
      const fix5Result = await integrityFixApi.optimizeCompositeMediaWorkflowTiming();
      updateProgress('fix_5', 'completed', fix5Result);

      // Get overall results
      const results = await integrityFixApi.executeAllIntegrityFixes();
      setExecutionResults(results);

      if (onFixesComplete) {
        onFixesComplete(results);
      }

    } catch (error) {
      console.error('Fix execution failed:', error);
      setExecutionResults({ 
        success: false, 
        error: 'Fix execution failed. Check console for details.' 
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const getStatusIcon = (status: FixResult['status']) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4 text-gray-400" />;
      case 'running': return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'verified': return <ShieldCheck className="h-4 w-4 text-blue-600" />;
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: FixResult['status']) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="bg-gray-50 text-gray-600">Pending</Badge>;
      case 'running': return <Badge variant="outline" className="bg-blue-50 text-blue-600">Running</Badge>;
      case 'completed': return <Badge variant="outline" className="bg-green-50 text-green-600">Fixed</Badge>;
      case 'verified': return <Badge variant="outline" className="bg-blue-50 text-blue-600">Verified</Badge>;
      case 'error': return <Badge variant="outline" className="bg-red-50 text-red-600">Error</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const exportResults = () => {
    if (!executionResults) return;
    
    const exportData = {
      timestamp: new Date().toISOString(),
      fixes: fixProgress,
      summary: executionResults.summary,
      executionTime: executionResults.executionTime
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-integrity-fixes-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center text-blue-900">
            <Zap className="h-6 w-6 mr-3" />
            System Integrity Fix Executor
            <Badge variant="outline" className="ml-3 bg-blue-100 text-blue-800 border-blue-300">
              Automated Repair
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-800 mb-2">
                Execute all automated fixes from the System Integrity Validator Report - 2025-07-07
              </p>
              <div className="flex items-center space-x-4 text-sm text-blue-700">
                <span>• 4 Usage Log References</span>
                <span>• 2 Inventory References</span>
                <span>• 2 QC/Expiry Verifications</span>
                <span>• 8 Timing Optimizations</span>
              </div>
            </div>
            <Button
              onClick={executeAllFixes}
              disabled={isExecuting}
              className="bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              {isExecuting ? (
                <>
                  <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                  Executing Fixes...
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2" />
                  Execute All Fixes
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Fix Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Fix Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {fixProgress.map((fix, index) => (
              <div key={fix.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    {getStatusIcon(fix.status)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{fix.name}</div>
                    {fix.result && (
                      <div className="text-sm text-gray-600 mt-1">
                        {fix.status === 'completed' && fix.result.fixed && (
                          <span>Fixed {fix.result.fixed} issues</span>
                        )}
                        {fix.status === 'completed' && fix.result.optimized && (
                          <span>Optimized {fix.result.optimized} workflows</span>
                        )}
                        {fix.status === 'verified' && (
                          <span>{fix.result.status}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {getStatusBadge(fix.status)}
                  {fix.endTime && fix.startTime && (
                    <span className="text-xs text-gray-500">
                      {fix.endTime - fix.startTime}ms
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Execution Results */}
      {executionResults && (
        <Card className={executionResults.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          <CardHeader>
            <CardTitle className={`flex items-center ${executionResults.success ? 'text-green-900' : 'text-red-900'}`}>
              {executionResults.success ? (
                <>
                  <CheckCircle2 className="h-6 w-6 mr-3" />
                  All Fixes Completed Successfully
                </>
              ) : (
                <>
                  <AlertTriangle className="h-6 w-6 mr-3" />
                  Fix Execution Failed
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {executionResults.success ? (
              <div className="space-y-6">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border border-green-200">
                    <Target className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-800">
                      {executionResults.totalFixed}
                    </div>
                    <p className="text-sm text-green-600">Total Fixed</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border border-green-200">
                    <Database className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-800">
                      {executionResults.summary.usageLogFixes}
                    </div>
                    <p className="text-sm text-blue-600">Usage Log Fixes</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border border-green-200">
                    <Settings className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-800">
                      {executionResults.summary.inventoryFixes}
                    </div>
                    <p className="text-sm text-purple-600">Inventory Fixes</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border border-green-200">
                    <Clock className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-orange-800">
                      {executionResults.executionTime}ms
                    </div>
                    <p className="text-sm text-orange-600">Execution Time</p>
                  </div>
                </div>

                {/* Detailed Summary */}
                <div className="bg-white p-4 rounded-lg border border-green-200">
                  <h4 className="font-medium text-green-900 mb-3">Fix Summary</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium text-green-800">✅ Data Integrity</div>
                      <div className="text-green-700">• {executionResults.summary.usageLogFixes} usage log batch references fixed</div>
                      <div className="text-green-700">• {executionResults.summary.inventoryFixes} inventory item references updated</div>
                      <div className="text-green-700">• {executionResults.summary.inventoryRemovals} orphaned records removed</div>
                    </div>
                    <div>
                      <div className="font-medium text-green-800">✅ System Validation</div>
                      <div className="text-green-700">• QC Validation: {executionResults.summary.qcValidationStatus}</div>
                      <div className="text-green-700">• Expiry Alerts: {executionResults.summary.expiryAlertStatus}</div>
                      <div className="text-green-700">• {executionResults.summary.timingOptimizations} workflow timing optimizations</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end space-x-3">
                  <Button variant="outline" onClick={exportResults}>
                    <Download className="h-4 w-4 mr-2" />
                    Export Results
                  </Button>
                  <Button 
                    onClick={() => window.location.reload()}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh System
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-red-800">
                <p>Execution failed: {executionResults.error || 'Unknown error occurred'}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SystemIntegrityFixExecutor; 