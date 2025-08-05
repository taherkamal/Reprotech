import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Thermometer, 
  Zap,
  TrendingUp,
  TrendingDown,
  Package,
  Bell,
  Shield,
  Wifi,
  WifiOff,
  Database,
  Server,
  RefreshCw,
  Eye,
  Settings,
  AlertCircle,
  Info,
  X
} from 'lucide-react';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  location?: string;
  itemId?: string;
  acknowledged: boolean;
  priority: number;
}

interface MonitoringMetrics {
  systemHealth: number;
  responseTime: number;
  uptime: number;
  activeConnections: number;
  dataAccuracy: number;
  alertsCount: number;
  criticalAlerts: number;
  storageUtilization: number;
}

interface EnvironmentalData {
  id: string;
  location: string;
  temperature: number;
  humidity: number;
  status: 'normal' | 'warning' | 'critical';
  lastUpdate: Date;
  targetTemp: number;
  targetHumidity: number;
}

interface StockAlert {
  id: string;
  itemName: string;
  currentStock: number;
  minLevel: number;
  maxLevel: number;
  location: string;
  severity: 'low' | 'critical' | 'out_of_stock';
  predicted_stockout: Date;
}

export const RealTimeMonitoring: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [metrics, setMetrics] = useState<MonitoringMetrics>({
    systemHealth: 98.5,
    responseTime: 125,
    uptime: 99.7,
    activeConnections: 47,
    dataAccuracy: 99.2,
    alertsCount: 8,
    criticalAlerts: 2,
    storageUtilization: 73.4
  });
  const [environmentalData, setEnvironmentalData] = useState<EnvironmentalData[]>([]);
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  // Simulate real-time data updates
  useEffect(() => {
    // Generate initial data
    generateInitialData();
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        updateRealTimeData();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const generateInitialData = () => {
    // Generate alerts
    const initialAlerts: Alert[] = [
      {
        id: '1',
        type: 'critical',
        title: 'Temperature Alert',
        message: 'Cold Storage A temperature exceeded threshold: 6.2°C',
        timestamp: new Date(Date.now() - 300000),
        location: 'Cold Storage A',
        itemId: 'DMEM-001',
        acknowledged: false,
        priority: 1
      },
      {
        id: '2',
        type: 'warning',
        title: 'Stock Level Warning',
        message: 'FSH (Folltropin) stock below minimum threshold',
        timestamp: new Date(Date.now() - 600000),
        location: 'Pharma Vault',
        itemId: 'FSH-002',
        acknowledged: false,
        priority: 2
      },
      {
        id: '3',
        type: 'info',
        title: 'System Update',
        message: 'Inventory system updated successfully',
        timestamp: new Date(Date.now() - 1200000),
        acknowledged: true,
        priority: 3
      }
    ];

    // Generate environmental data
    const initialEnvironmental: EnvironmentalData[] = [
      {
        id: '1',
        location: 'Cold Storage A',
        temperature: 6.2,
        humidity: 65,
        status: 'critical',
        lastUpdate: new Date(),
        targetTemp: 4.0,
        targetHumidity: 60
      },
      {
        id: '2',
        location: 'Pharma Vault',
        temperature: 8.1,
        humidity: 45,
        status: 'warning',
        lastUpdate: new Date(),
        targetTemp: 8.0,
        targetHumidity: 50
      },
      {
        id: '3',
        location: 'Lab Room 1',
        temperature: 22.5,
        humidity: 55,
        status: 'normal',
        lastUpdate: new Date(),
        targetTemp: 22.0,
        targetHumidity: 55
      }
    ];

    // Generate stock alerts
    const initialStock: StockAlert[] = [
      {
        id: '1',
        itemName: 'FSH (Folltropin)',
        currentStock: 420,
        minLevel: 500,
        maxLevel: 2000,
        location: 'Pharma Vault',
        severity: 'low',
        predicted_stockout: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      },
      {
        id: '2',
        itemName: 'Liquid Nitrogen',
        currentStock: 180,
        minLevel: 200,
        maxLevel: 1000,
        location: 'Cryo Storage',
        severity: 'critical',
        predicted_stockout: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      }
    ];

    setAlerts(initialAlerts);
    setEnvironmentalData(initialEnvironmental);
    setStockAlerts(initialStock);
  };

  const updateRealTimeData = () => {
    // Simulate real-time updates
    setMetrics(prev => ({
      ...prev,
      systemHealth: Math.max(95, Math.min(100, prev.systemHealth + (Math.random() - 0.5) * 2)),
      responseTime: Math.max(50, Math.min(200, prev.responseTime + (Math.random() - 0.5) * 20)),
      activeConnections: Math.max(30, Math.min(60, prev.activeConnections + Math.floor((Math.random() - 0.5) * 6))),
      dataAccuracy: Math.max(98, Math.min(100, prev.dataAccuracy + (Math.random() - 0.5) * 0.5))
    }));

    // Update environmental data
    setEnvironmentalData(prev => prev.map(env => ({
      ...env,
      temperature: Math.max(env.targetTemp - 2, Math.min(env.targetTemp + 3, env.temperature + (Math.random() - 0.5) * 0.5)),
      humidity: Math.max(env.targetHumidity - 10, Math.min(env.targetHumidity + 10, env.humidity + (Math.random() - 0.5) * 2)),
      lastUpdate: new Date()
    })));

    // Randomly add new alerts
    if (Math.random() < 0.1) {
      const newAlert: Alert = {
        id: Date.now().toString(),
        type: Math.random() > 0.7 ? 'critical' : Math.random() > 0.4 ? 'warning' : 'info',
        title: 'System Alert',
        message: 'Real-time monitoring detected an anomaly',
        timestamp: new Date(),
        acknowledged: false,
        priority: Math.floor(Math.random() * 3) + 1
      };
      setAlerts(prev => [newAlert, ...prev.slice(0, 9)]);
    }
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'warning': return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'info': return <Info className="h-5 w-5 text-blue-500" />;
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredAlerts = alerts.filter(alert => 
    filter === 'all' || alert.type === filter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Activity className="h-6 w-6 mr-2 text-green-600" />
            Real-Time Monitoring
          </h2>
          <p className="text-gray-600 mt-1">
            Live system monitoring with alerts and environmental tracking
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <div className="flex items-center text-green-600">
                <Wifi className="h-4 w-4 mr-1" />
                <span className="text-sm font-medium">Connected</span>
              </div>
            ) : (
              <div className="flex items-center text-red-600">
                <WifiOff className="h-4 w-4 mr-1" />
                <span className="text-sm font-medium">Disconnected</span>
              </div>
            )}
          </div>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium ${
              autoRefresh 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
            Auto-refresh
          </button>
        </div>
      </div>

      {/* System Health Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">System Health</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.systemHealth.toFixed(1)}%</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{width: `${metrics.systemHealth}%`}}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Response Time</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.responseTime}ms</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Zap className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <Clock className="h-4 w-4 text-gray-400 mr-1" />
            <span className="text-sm text-gray-600">Avg. 3min</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Connections</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.activeConnections}</p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Server className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+5 from last hour</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Data Accuracy</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.dataAccuracy.toFixed(1)}%</p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Database className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">Excellent</span>
          </div>
        </div>
      </div>

      {/* Alerts and Environmental Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Alerts */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Bell className="h-5 w-5 mr-2 text-red-500" />
              Live Alerts
            </h3>
            <div className="flex items-center space-x-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-2 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
              <span className="text-sm text-gray-500">
                {filteredAlerts.filter(a => !a.acknowledged).length} unread
              </span>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredAlerts.map((alert) => (
              <div 
                key={alert.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  alert.acknowledged 
                    ? 'bg-gray-50 border-gray-200' 
                    : 'bg-white border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => setSelectedAlert(alert)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                      <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3 mr-1" />
                        {alert.timestamp.toLocaleTimeString()}
                        {alert.location && (
                          <>
                            <span className="mx-2">•</span>
                            <span>{alert.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  {!alert.acknowledged && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        acknowledgeAlert(alert.id);
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Environmental Monitoring */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Thermometer className="h-5 w-5 mr-2 text-blue-500" />
              Environmental Monitoring
            </h3>
            <div className="text-sm text-gray-500">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>

          <div className="space-y-4">
            {environmentalData.map((env) => (
              <div key={env.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{env.location}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(env.status)}`}>
                    {env.status.toUpperCase()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Temperature</p>
                    <div className="flex items-center">
                      <p className="text-lg font-semibold text-gray-900">{env.temperature.toFixed(1)}°C</p>
                      <span className="text-sm text-gray-500 ml-2">
                        (Target: {env.targetTemp.toFixed(1)}°C)
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Humidity</p>
                    <div className="flex items-center">
                      <p className="text-lg font-semibold text-gray-900">{env.humidity.toFixed(1)}%</p>
                      <span className="text-sm text-gray-500 ml-2">
                        (Target: {env.targetHumidity.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Alerts */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Package className="h-5 w-5 mr-2 text-orange-500" />
            Stock Level Alerts
          </h3>
          <span className="text-sm text-gray-500">
            {stockAlerts.length} items requiring attention
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 text-sm font-medium text-gray-500">Item</th>
                <th className="text-left py-2 text-sm font-medium text-gray-500">Current Stock</th>
                <th className="text-left py-2 text-sm font-medium text-gray-500">Min Level</th>
                <th className="text-left py-2 text-sm font-medium text-gray-500">Location</th>
                <th className="text-left py-2 text-sm font-medium text-gray-500">Predicted Stockout</th>
                <th className="text-left py-2 text-sm font-medium text-gray-500">Severity</th>
              </tr>
            </thead>
            <tbody>
              {stockAlerts.map((stock) => (
                <tr key={stock.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 text-sm font-medium text-gray-900">{stock.itemName}</td>
                  <td className="py-3 text-sm text-gray-600">{stock.currentStock}</td>
                  <td className="py-3 text-sm text-gray-600">{stock.minLevel}</td>
                  <td className="py-3 text-sm text-gray-600">{stock.location}</td>
                  <td className="py-3 text-sm text-gray-600">
                    {stock.predicted_stockout.toLocaleDateString()}
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      stock.severity === 'critical' 
                        ? 'bg-red-100 text-red-800' 
                        : stock.severity === 'low'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {stock.severity.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Alert Details</h3>
              <button
                onClick={() => setSelectedAlert(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                {getAlertIcon(selectedAlert.type)}
                <div>
                  <p className="font-medium text-gray-900">{selectedAlert.title}</p>
                  <p className="text-sm text-gray-600">{selectedAlert.message}</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Time</p>
                    <p className="font-medium">{selectedAlert.timestamp.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Priority</p>
                    <p className="font-medium">{selectedAlert.priority}</p>
                  </div>
                  {selectedAlert.location && (
                    <div>
                      <p className="text-gray-600">Location</p>
                      <p className="font-medium">{selectedAlert.location}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-600">Status</p>
                    <p className="font-medium">{selectedAlert.acknowledged ? 'Acknowledged' : 'Pending'}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                {!selectedAlert.acknowledged && (
                  <button
                    onClick={() => {
                      acknowledgeAlert(selectedAlert.id);
                      setSelectedAlert(null);
                    }}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
                  >
                    Acknowledge
                  </button>
                )}
                <button
                  onClick={() => setSelectedAlert(null)}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 