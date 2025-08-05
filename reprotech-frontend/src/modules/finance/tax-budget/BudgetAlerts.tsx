import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle, 
  X, 
  Bell, 
  BellOff, 
  Clock, 
  DollarSign,
  TrendingUp,
  Eye,
  Settings,
  RefreshCw,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { budgetService } from '../services/budgetService';
import { BudgetAlert, BudgetAllocation } from '../types/budgetTypes';

interface BudgetAlertsProps {
  refreshTrigger?: number;
  onAlertAction?: (alert: BudgetAlert, action: 'acknowledge' | 'view') => void;
  compact?: boolean;
}

export const BudgetAlerts: React.FC<BudgetAlertsProps> = ({
  refreshTrigger,
  onAlertAction,
  compact = false
}) => {
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'critical' | 'acknowledged'>('pending');
  const [selectedAlert, setSelectedAlert] = useState<BudgetAlert | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadAlerts();
  }, [refreshTrigger]);

  const loadAlerts = async () => {
    setIsLoading(true);
    try {
      const alertData = await budgetService.checkAlerts();
      setAlerts(alertData);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredAlerts = () => {
    switch (filter) {
      case 'pending':
        return alerts.filter(alert => !alert.isAcknowledged);
      case 'critical':
        return alerts.filter(alert => alert.severity === 'Critical' && !alert.isAcknowledged);
      case 'acknowledged':
        return alerts.filter(alert => alert.isAcknowledged);
      default:
        return alerts;
    }
  };

  const handleAcknowledgeAlert = async (alert: BudgetAlert) => {
    try {
      // In a real implementation, this would call the API
      const updatedAlerts = alerts.map(a => 
        a.id === alert.id 
          ? { 
              ...a, 
              isAcknowledged: true, 
              acknowledgedBy: 'current-user',
              acknowledgedAt: new Date().toISOString()
            }
          : a
      );
      setAlerts(updatedAlerts);
      onAlertAction?.(alert, 'acknowledge');
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const handleViewAlert = (alert: BudgetAlert) => {
    setSelectedAlert(alert);
    setShowDetails(true);
    onAlertAction?.(alert, 'view');
  };

  const getAlertIcon = (alertType: BudgetAlert['alertType'], severity: BudgetAlert['severity']) => {
    switch (alertType) {
      case 'Exceeded':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'Critical':
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
      case 'Warning':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case 'NoAllocation':
        return <Clock className="h-5 w-5 text-blue-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getAlertColor = (alertType: BudgetAlert['alertType'], severity: BudgetAlert['severity']) => {
    switch (alertType) {
      case 'Exceeded':
        return 'border-red-200 bg-red-50';
      case 'Critical':
        return 'border-orange-200 bg-orange-50';
      case 'Warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'NoAllocation':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getSeverityBadge = (severity: BudgetAlert['severity']) => {
    const colors = {
      'Critical': 'bg-red-100 text-red-800',
      'High': 'bg-orange-100 text-orange-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Low': 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[severity]}`}>
        {severity}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredAlerts = getFilteredAlerts();
  const pendingCount = alerts.filter(a => !a.isAcknowledged).length;
  const criticalCount = alerts.filter(a => a.severity === 'Critical' && !a.isAcknowledged).length;

  if (compact) {
    return (
      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">Budget Alerts</h3>
            {pendingCount > 0 && (
              <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </div>
          <Button onClick={loadAlerts} variant="secondary" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <RefreshCw className="h-4 w-4 animate-spin text-gray-400" />
            <span className="ml-2 text-sm text-gray-500">Loading alerts...</span>
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="text-center py-4">
            <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">No pending alerts</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredAlerts.slice(0, 3).map((alert) => (
              <div 
                key={alert.id} 
                className={`p-3 border rounded-lg ${getAlertColor(alert.alertType, alert.severity)}`}
              >
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.alertType, alert.severity)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {alert.entityName}
                    </p>
                    <p className="text-xs text-gray-600">
                      {alert.usagePercentage.toFixed(1)}% usage
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getSeverityBadge(alert.severity)}
                    {!alert.isAcknowledged && (
                      <button
                        onClick={() => handleAcknowledgeAlert(alert)}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        Ack
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filteredAlerts.length > 3 && (
              <p className="text-xs text-gray-500 text-center pt-2">
                +{filteredAlerts.length - 3} more alerts
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Budget Alerts</h2>
          <p className="text-gray-600">Monitor budget thresholds and spending warnings</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={loadAlerts} variant="secondary">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Settings className="h-4 w-4 mr-2" />
            Alert Settings
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{alerts.length}</p>
            </div>
            <Bell className="h-8 w-8 text-gray-400" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-orange-600">{pendingCount}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-orange-400" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical</p>
              <p className="text-2xl font-bold text-red-600">{criticalCount}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Acknowledged</p>
              <p className="text-2xl font-bold text-green-600">
                {alerts.filter(a => a.isAcknowledged).length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-400" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
        {[
          { key: 'pending', label: 'Pending', count: pendingCount },
          { key: 'critical', label: 'Critical', count: criticalCount },
          { key: 'acknowledged', label: 'Acknowledged', count: alerts.filter(a => a.isAcknowledged).length },
          { key: 'all', label: 'All', count: alerts.length }
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              filter === key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {label}
            <span className="bg-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
            <span className="text-gray-600">Loading alerts...</span>
          </div>
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {filter === 'pending' ? 'No Pending Alerts' : 
             filter === 'critical' ? 'No Critical Alerts' :
             filter === 'acknowledged' ? 'No Acknowledged Alerts' : 'No Alerts'}
          </h3>
          <p className="text-gray-600">
            {filter === 'pending' 
              ? 'All budgets are within their thresholds.'
              : 'No alerts match the current filter.'
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="divide-y divide-gray-200">
            {filteredAlerts.map((alert) => (
              <div 
                key={alert.id} 
                className={`p-6 transition-colors ${
                  alert.isAcknowledged ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${getAlertColor(alert.alertType, alert.severity)}`}>
                      {getAlertIcon(alert.alertType, alert.severity)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">{alert.entityName}</h3>
                        {getSeverityBadge(alert.severity)}
                        {alert.isAcknowledged && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Acknowledged
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-700 mb-3">{alert.message}</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Current Usage:</span>
                          <div className="font-medium">{formatCurrency(alert.currentUsage)}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Budget Amount:</span>
                          <div className="font-medium">{formatCurrency(alert.budgetAmount)}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Utilization:</span>
                          <div className="font-medium">{alert.usagePercentage.toFixed(1)}%</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Remaining:</span>
                          <div className={`font-medium ${alert.remainingAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {formatCurrency(alert.remainingAmount)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDate(alert.alertDate)}
                        </div>
                        {alert.isAcknowledged && alert.acknowledgedBy && (
                          <div>
                            Acknowledged by {alert.acknowledgedBy} on {formatDate(alert.acknowledgedAt!)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleViewAlert(alert)}
                      variant="secondary"
                      size="sm"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                    
                    {!alert.isAcknowledged && (
                      <Button
                        onClick={() => handleAcknowledgeAlert(alert)}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        size="sm"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Acknowledge
                      </Button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Budget Utilization</span>
                    <span className="font-medium">{alert.usagePercentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        alert.usagePercentage >= 100 ? 'bg-red-500' :
                        alert.usagePercentage >= alert.threshold ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(alert.usagePercentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>SAR 0</span>
                    <span className="text-orange-600">{alert.threshold}% threshold</span>
                    <span>{formatCurrency(alert.budgetAmount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alert Detail Modal */}
      {showDetails && selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${getAlertColor(selectedAlert.alertType, selectedAlert.severity)}`}>
                  {getAlertIcon(selectedAlert.alertType, selectedAlert.severity)}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Alert Details</h2>
                  <p className="text-sm text-gray-600">{selectedAlert.entityName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Alert Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium">{selectedAlert.alertType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Severity:</span>
                      {getSeverityBadge(selectedAlert.severity)}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Threshold:</span>
                      <span className="font-medium">{selectedAlert.threshold}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Alert Date:</span>
                      <span className="font-medium">{formatDate(selectedAlert.alertDate)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Budget Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Budget Amount:</span>
                      <span className="font-medium">{formatCurrency(selectedAlert.budgetAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Current Usage:</span>
                      <span className="font-medium">{formatCurrency(selectedAlert.currentUsage)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Remaining:</span>
                      <span className={`font-medium ${selectedAlert.remainingAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(selectedAlert.remainingAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Utilization:</span>
                      <span className="font-medium">{selectedAlert.usagePercentage.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Message</h3>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedAlert.message}</p>
              </div>

              {selectedAlert.isAcknowledged && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-800">Alert Acknowledged</span>
                  </div>
                  <p className="text-sm text-green-700">
                    Acknowledged by {selectedAlert.acknowledgedBy} on {formatDate(selectedAlert.acknowledgedAt!)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
              <Button
                onClick={() => setShowDetails(false)}
                variant="secondary"
              >
                Close
              </Button>
              {!selectedAlert.isAcknowledged && (
                <Button
                  onClick={() => {
                    handleAcknowledgeAlert(selectedAlert);
                    setShowDetails(false);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Acknowledge Alert
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetAlerts; 