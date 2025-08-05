import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Settings, 
  RefreshCw,
  Clock,
  Database,
  Link,
  FileX,
  Archive,
  BarChart3,
  Shield,
  Zap,
  Play,
  Pause,
  Activity
} from 'lucide-react';
import { repairApi } from '../services/systemRepairApi';
import {
  SystemScanResult,
  SystemScanRequest,
  RepairExecutionRequest,
  SystemHealthScore,
  OrphanedRecord,
  BrokenRelationship,
  DataIntegrityIssue,
  RepairExecutionResult
} from '../types/mediaTypes';

interface SystemRepairToolProps {
  onClose?: () => void;
}

const SystemRepairTool: React.FC<SystemRepairToolProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'health' | 'scan' | 'results' | 'history'>('health');
  const [isScanning, setIsScanning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentScan, setCurrentScan] = useState<SystemScanResult | null>(null);
  const [systemHealth, setSystemHealth] = useState<SystemHealthScore | null>(null);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [scanHistory, setScanHistory] = useState<SystemScanResult[]>([]);
  const [executionResult, setExecutionResult] = useState<RepairExecutionResult | null>(null);

  useEffect(() => {
    loadSystemHealth();
    loadScanHistory();
  }, []);

  const loadSystemHealth = async () => {
    try {
      const response = await repairApi.getSystemHealth();
      if (response.success) {
        setSystemHealth(response.data);
      }
    } catch (error) {
      console.error('Failed to load system health:', error);
    }
  };

  const loadScanHistory = async () => {
    try {
      const response = await repairApi.getScanHistory(1, 5);
      if (response.success) {
        setScanHistory(response.data);
      }
    } catch (error) {
      console.error('Failed to load scan history:', error);
    }
  };

  const startSystemScan = async () => {
    setIsScanning(true);
    setCurrentScan(null);
    setExecutionResult(null);
    
    try {
      const scanRequest: SystemScanRequest = {
        scan_types: ['OrphanedRecords', 'BrokenRelationships', 'DataIntegrity'],
        include_tables: ['MediaFormula', 'MediaBatch', 'QualityControl', 'MediaUsage', 'StockMedia'],
        auto_fix_safe_issues: true
      };

      const response = await repairApi.startScan(scanRequest);
      if (response.success) {
        setCurrentScan(response.data);
        setActiveTab('results');
        await loadSystemHealth(); // Refresh health score
        await loadScanHistory(); // Refresh history
      }
    } catch (error) {
      console.error('Failed to start system scan:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const executeRepairs = async () => {
    if (!currentScan || selectedActions.length === 0) return;

    setIsExecuting(true);
    
    try {
      const request: RepairExecutionRequest = {
        scan_id: currentScan.scan_id,
        selected_actions: selectedActions,
        auto_fix_threshold: 80,
        archive_irreparable: true,
        create_backup: true
      };

      const response = await repairApi.executeRepairs(request);
      if (response.success) {
        setExecutionResult(response.data);
        await loadSystemHealth(); // Refresh health score
      }
    } catch (error) {
      console.error('Failed to execute repairs:', error);
    } finally {
      setIsExecuting(false);
    }
  };

  const exportResults = async (format: 'CSV' | 'Excel') => {
    if (!currentScan) return;

    try {
      const blob = await repairApi.exportResults({
        scan_id: currentScan.scan_id,
        execution_id: executionResult?.execution_id,
        include_sections: ['Issues', 'Actions', 'Results'],
        format
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `system-repair-${currentScan.scan_id}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export results:', error);
    }
  };

  const toggleActionSelection = (actionId: string) => {
    setSelectedActions(prev => 
      prev.includes(actionId) 
        ? prev.filter(id => id !== actionId)
        : [...prev, actionId]
    );
  };

  const selectAllAutoFixable = () => {
    if (!currentScan) return;
    
    const autoFixableActions: string[] = [];
    
    currentScan.orphaned_records.forEach((record, index) => {
      if (record.auto_fixable) {
        autoFixableActions.push(`orphan-${index}`);
      }
    });
    
    currentScan.broken_relationships.forEach((rel, index) => {
      if (rel.auto_fixable) {
        autoFixableActions.push(`relationship-${index}`);
      }
    });
    
    currentScan.data_integrity_issues.forEach((issue, index) => {
      if (issue.auto_fixable) {
        autoFixableActions.push(`integrity-${index}`);
      }
    });

    setSelectedActions(autoFixableActions);
  };

  const getHealthColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'text-red-600 bg-red-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Shield className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">System Repair Tool</h1>
            <p className="text-sm text-gray-600">Automated integrity scanning and repair for media management system</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={startSystemScan}
            disabled={isScanning}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isScanning ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Start New Scan
              </>
            )}
          </Button>
          {onClose && (
            <Button variant="outline" onClick={onClose}>
              <XCircle className="h-4 w-4 mr-2" />
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'health', name: 'System Health', icon: Activity },
            { id: 'scan', name: 'New Scan', icon: Search },
            { id: 'results', name: 'Scan Results', icon: Database },
            { id: 'history', name: 'Scan History', icon: Clock }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5 mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* System Health Tab */}
      {activeTab === 'health' && systemHealth && (
        <div className="space-y-6">
          {/* Overall Health Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                System Health Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className={`text-4xl font-bold ${getHealthColor(systemHealth.overall_score)}`}>
                    {systemHealth.overall_score}%
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Overall Score</p>
                  <Badge className={getHealthBadgeColor(systemHealth.overall_score)}>
                    {systemHealth.overall_score >= 90 ? 'Excellent' : 
                     systemHealth.overall_score >= 70 ? 'Good' : 'Needs Attention'}
                  </Badge>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-semibold ${getHealthColor(systemHealth.data_integrity_score)}`}>
                    {systemHealth.data_integrity_score}%
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Data Integrity</p>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-semibold ${getHealthColor(systemHealth.relationship_integrity_score)}`}>
                    {systemHealth.relationship_integrity_score}%
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Relationships</p>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-semibold ${getHealthColor(systemHealth.orphaned_records_score)}`}>
                    {systemHealth.orphaned_records_score}%
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Record Integrity</p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-medium">Recommendations</h4>
                  <Badge className={
                    systemHealth.issues_trend === 'Improving' ? 'bg-green-100 text-green-800' :
                    systemHealth.issues_trend === 'Stable' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {systemHealth.issues_trend}
                  </Badge>
                </div>
                <ul className="space-y-2">
                  {systemHealth.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scan Configuration Tab */}
      {activeTab === 'scan' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Scan Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Scan Types</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center p-4 border rounded-lg">
                      <FileX className="h-8 w-8 text-orange-500 mr-3" />
                      <div>
                        <p className="font-medium">Orphaned Records</p>
                        <p className="text-sm text-gray-600">Find records missing parent relationships</p>
                      </div>
                    </div>
                    <div className="flex items-center p-4 border rounded-lg">
                      <Link className="h-8 w-8 text-red-500 mr-3" />
                      <div>
                        <p className="font-medium">Broken Relationships</p>
                        <p className="text-sm text-gray-600">Detect invalid foreign key references</p>
                      </div>
                    </div>
                    <div className="flex items-center p-4 border rounded-lg">
                      <Database className="h-8 w-8 text-blue-500 mr-3" />
                      <div>
                        <p className="font-medium">Data Integrity</p>
                        <p className="text-sm text-gray-600">Validate field values and constraints</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <Button
                    onClick={startSystemScan}
                    disabled={isScanning}
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isScanning ? (
                      <>
                        <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                        Scanning System...
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Start Comprehensive Scan
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scan Results Tab */}
      {activeTab === 'results' && currentScan && (
        <div className="space-y-6">
          {/* Scan Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Scan Results - {currentScan.scan_id}</span>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={selectAllAutoFixable}
                    variant="outline"
                    size="sm"
                  >
                    Select All Auto-Fixable
                  </Button>
                  <Button
                    onClick={() => exportResults('CSV')}
                    variant="outline"
                    size="sm"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">{currentScan.total_records_scanned}</div>
                  <p className="text-sm text-gray-600">Records Scanned</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{currentScan.issues_found}</div>
                  <p className="text-sm text-gray-600">Issues Found</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{currentScan.auto_fixable_count}</div>
                  <p className="text-sm text-gray-600">Auto-Fixable</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{currentScan.manual_review_count}</div>
                  <p className="text-sm text-gray-600">Manual Review</p>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedActions.length > 0 && (
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg mb-6">
                  <div className="flex items-center">
                    <Zap className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-blue-900 font-medium">
                      {selectedActions.length} actions selected for repair
                    </span>
                  </div>
                  <Button
                    onClick={executeRepairs}
                    disabled={isExecuting}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isExecuting ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Executing...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Execute Repairs
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Issues Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Orphaned Records */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-orange-700">
                  <FileX className="h-5 w-5 mr-2" />
                  Orphaned Records ({currentScan.orphaned_records.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentScan.orphaned_records.map((record, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedActions.includes(`orphan-${index}`)}
                            onChange={() => toggleActionSelection(`orphan-${index}`)}
                            disabled={!record.auto_fixable}
                            className="mr-2"
                          />
                          <Badge variant="outline">{record.record_type}</Badge>
                        </div>
                        <Badge className={record.auto_fixable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {record.suggested_fix}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium">{record.record_id}</p>
                      <p className="text-xs text-gray-600 mt-1">{record.orphan_reason}</p>
                      {record.suggested_parent && (
                        <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                          <p><strong>Suggested:</strong> {record.suggested_parent.parent_name}</p>
                          <p><strong>Confidence:</strong> {record.suggested_parent.confidence_score}%</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Broken Relationships */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <Link className="h-5 w-5 mr-2" />
                  Broken Relationships ({currentScan.broken_relationships.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentScan.broken_relationships.map((rel, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedActions.includes(`relationship-${index}`)}
                            onChange={() => toggleActionSelection(`relationship-${index}`)}
                            disabled={!rel.auto_fixable}
                            className="mr-2"
                          />
                          <Badge variant="outline">{rel.relationship_type}</Badge>
                        </div>
                        <Badge className={rel.auto_fixable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {rel.suggested_fix}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium">{rel.parent_id} → {rel.child_id}</p>
                      <p className="text-xs text-gray-600 mt-1">{rel.break_reason}</p>
                      {rel.suggested_replacement && (
                        <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                          <p><strong>Replacement:</strong> {rel.suggested_replacement.replacement_name}</p>
                          <p><strong>Confidence:</strong> {rel.confidence_score}%</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Data Integrity Issues */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-700">
                  <Database className="h-5 w-5 mr-2" />
                  Data Issues ({currentScan.data_integrity_issues.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentScan.data_integrity_issues.map((issue, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedActions.includes(`integrity-${index}`)}
                            onChange={() => toggleActionSelection(`integrity-${index}`)}
                            disabled={!issue.auto_fixable}
                            className="mr-2"
                          />
                          <Badge className={getSeverityColor(issue.severity)}>
                            {issue.severity}
                          </Badge>
                        </div>
                        <Badge variant="outline">{issue.issue_type}</Badge>
                      </div>
                      <p className="text-sm font-medium">{issue.record_id}</p>
                      <p className="text-xs text-gray-600 mt-1">{issue.fix_description}</p>
                      {issue.field_name && (
                        <div className="mt-2 text-xs">
                          <p><strong>Field:</strong> {issue.field_name}</p>
                          <p><strong>Current:</strong> {String(issue.current_value)}</p>
                          {issue.suggested_value && (
                            <p><strong>Suggested:</strong> {String(issue.suggested_value)}</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Execution Results */}
          {executionResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-700">
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  Repair Execution Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{executionResult.successful_fixes}</div>
                    <p className="text-sm text-gray-600">Successful</p>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{executionResult.failed_fixes}</div>
                    <p className="text-sm text-gray-600">Failed</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{executionResult.summary_report.records_archived}</div>
                    <p className="text-sm text-gray-600">Archived</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">+{executionResult.summary_report.quality_score_improvement?.toFixed(1)}%</div>
                    <p className="text-sm text-gray-600">Quality Improvement</p>
                  </div>
                </div>

                <div className="text-sm text-gray-600">
                  <p>Execution completed in {executionResult.execution_time_ms}ms</p>
                  <p>Total records affected: {executionResult.summary_report.total_records_affected}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Scan History Tab */}
      {activeTab === 'history' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Recent Scan History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scanHistory.map((scan) => (
                <div key={scan.scan_id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{scan.scan_id}</p>
                    <p className="text-sm text-gray-600">
                      {scan.scan_date.toLocaleDateString()} • {scan.scanned_by} • {scan.total_records_scanned} records
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className={scan.issues_found > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}>
                      {scan.issues_found} issues
                    </Badge>
                    <p className="text-sm text-gray-600 mt-1">{scan.auto_fixable_count} auto-fixable</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SystemRepairTool; 