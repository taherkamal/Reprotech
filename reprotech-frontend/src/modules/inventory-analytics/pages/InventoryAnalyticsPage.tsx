import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Brain, 
  Zap, 
  Target, 
  Activity, 
  PieChart, 
  LineChart, 
  ExternalLink, 
  ArrowRight, 
  Monitor, 
  Globe, 
  Gauge,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Calendar,
  RefreshCw,
  Download,
  Upload,
  Search,
  Filter,
  Settings,
  Bell,
  Layers,
  Truck,
  ShoppingCart,
  Archive,
  Building,
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  Shield,
  Award,
  Star,
  Hash,
  Database,
  Cpu,
  HardDrive,
  Wifi,
  Battery,
  Power
} from 'lucide-react';
import { AdvancedSupplyAnalytics } from '../../inventory/components/AdvancedSupplyAnalytics';
import { RealTimeMonitoring } from '../../inventory/components/RealTimeMonitoring';
import { SupplyChainOptimization } from '../../inventory/components/SupplyChainOptimization';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';

interface InventoryAnalyticsStats {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  expiringSoon: number;
  turnoverRate: number;
  stockAccuracy: number;
  orderFulfillment: number;
  avgDeliveryTime: number;
  costSavings: number;
  automatedDecisions: number;
  predictiveAccuracy: number;
  supplierPerformance: number;
}

interface StockLevel {
  category: string;
  currentStock: number;
  optimalStock: number;
  utilization: number;
  reorderPoint: number;
  trend: 'up' | 'down' | 'stable';
  predictedDepletion: number;
}

interface ForecastData {
  period: string;
  demand: number;
  supply: number;
  prediction: number;
  confidence: number;
  seasonality: number;
  trend: number;
}

interface SupplierMetrics {
  name: string;
  performance: number;
  deliveryTime: number;
  quality: number;
  cost: number;
  reliability: number;
  totalOrders: number;
  onTimeDelivery: number;
}

interface StorageMetrics {
  location: string;
  utilization: number;
  temperature: number;
  humidity: number;
  capacity: number;
  items: number;
  lastInspection: string;
  status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
}

interface AlertItem {
  id: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  category: string;
  time: string;
  resolved: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface AIInsight {
  type: 'OPTIMIZATION' | 'PREDICTION' | 'ALERT' | 'RECOMMENDATION';
  title: string;
  description: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: number;
  actions: string[];
  savings: number;
}

export const InventoryAnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  // State for analytics data
  const [stats, setStats] = useState<InventoryAnalyticsStats | null>(null);
  const [stockLevels, setStockLevels] = useState<StockLevel[]>([]);
  const [forecasts, setForecasts] = useState<ForecastData[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierMetrics[]>([]);
  const [storageMetrics, setStorageMetrics] = useState<StorageMetrics[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);

  useEffect(() => {
    loadAnalyticsData();
    const interval = setInterval(loadAnalyticsData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadAnalyticsData = async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock comprehensive analytics data
      setStats({
        totalItems: 3847,
        totalValue: 485920.50,
        lowStockItems: 23,
        expiringSoon: 12,
        turnoverRate: 4.2,
        stockAccuracy: 97.8,
        orderFulfillment: 95.2,
        avgDeliveryTime: 3.4,
        costSavings: 35420.50,
        automatedDecisions: 167,
        predictiveAccuracy: 89.3,
        supplierPerformance: 91.7
      });

      setStockLevels([
        { category: 'Culture Media', currentStock: 145, optimalStock: 200, utilization: 72.5, reorderPoint: 50, trend: 'down', predictedDepletion: 12 },
        { category: 'Hormones', currentStock: 89, optimalStock: 100, utilization: 89.0, reorderPoint: 25, trend: 'stable', predictedDepletion: 18 },
        { category: 'Antibiotics', currentStock: 234, optimalStock: 180, utilization: 130.0, reorderPoint: 45, trend: 'up', predictedDepletion: 28 },
        { category: 'Lab Supplies', currentStock: 456, optimalStock: 500, utilization: 91.2, reorderPoint: 100, trend: 'stable', predictedDepletion: 22 },
        { category: 'Cryo Materials', currentStock: 67, optimalStock: 80, utilization: 83.8, reorderPoint: 20, trend: 'down', predictedDepletion: 15 },
        { category: 'Equipment Parts', currentStock: 123, optimalStock: 150, utilization: 82.0, reorderPoint: 30, trend: 'stable', predictedDepletion: 45 }
      ]);

      setForecasts([
        { period: 'Week 1', demand: 145, supply: 150, prediction: 148, confidence: 92, seasonality: 1.05, trend: 1.02 },
        { period: 'Week 2', demand: 162, supply: 160, prediction: 165, confidence: 89, seasonality: 1.08, trend: 1.04 },
        { period: 'Week 3', demand: 138, supply: 140, prediction: 142, confidence: 91, seasonality: 0.95, trend: 1.01 },
        { period: 'Week 4', demand: 178, supply: 180, prediction: 175, confidence: 87, seasonality: 1.12, trend: 1.06 },
        { period: 'Month 2', demand: 645, supply: 650, prediction: 635, confidence: 85, seasonality: 1.03, trend: 1.08 },
        { period: 'Month 3', demand: 720, supply: 700, prediction: 740, confidence: 82, seasonality: 1.15, trend: 1.12 }
      ]);

      setSuppliers([
        { name: 'BioTech Solutions', performance: 94.2, deliveryTime: 2.8, quality: 96.5, cost: 89.2, reliability: 93.8, totalOrders: 145, onTimeDelivery: 92.4 },
        { name: 'Lab Equipment Co', performance: 87.6, deliveryTime: 3.2, quality: 91.3, cost: 82.7, reliability: 89.1, totalOrders: 89, onTimeDelivery: 85.2 },
        { name: 'Scientific Supplies', performance: 91.3, deliveryTime: 2.9, quality: 94.1, cost: 87.8, reliability: 90.7, totalOrders: 167, onTimeDelivery: 89.6 },
        { name: 'MedVet Distributors', performance: 85.4, deliveryTime: 3.8, quality: 88.2, cost: 91.5, reliability: 86.3, totalOrders: 76, onTimeDelivery: 82.1 },
        { name: 'ProLab International', performance: 92.8, deliveryTime: 2.6, quality: 95.7, cost: 86.4, reliability: 94.2, totalOrders: 134, onTimeDelivery: 91.8 }
      ]);

      setStorageMetrics([
        { location: 'Cold Storage A', utilization: 87.5, temperature: 2.3, humidity: 45.2, capacity: 1000, items: 875, lastInspection: '2024-01-06', status: 'OPTIMAL' },
        { location: 'Dry Storage B', utilization: 92.1, temperature: 21.8, humidity: 38.7, capacity: 800, items: 737, lastInspection: '2024-01-05', status: 'WARNING' },
        { location: 'Controlled Environment', utilization: 78.3, temperature: 18.5, humidity: 42.1, capacity: 500, items: 392, lastInspection: '2024-01-07', status: 'OPTIMAL' },
        { location: 'Hazardous Materials', utilization: 45.8, temperature: 20.2, humidity: 35.9, capacity: 200, items: 92, lastInspection: '2024-01-04', status: 'CRITICAL' }
      ]);

      setAlerts([
        { id: '1', type: 'CRITICAL', title: 'Stock Critically Low', description: 'Culture Medium DMEM below minimum threshold', category: 'Culture Media', time: '5 minutes ago', resolved: false, priority: 'HIGH' },
        { id: '2', type: 'WARNING', title: 'Temperature Fluctuation', description: 'Cold Storage A temperature above normal range', category: 'Storage', time: '12 minutes ago', resolved: false, priority: 'MEDIUM' },
        { id: '3', type: 'INFO', title: 'Delivery Scheduled', description: 'Lab Equipment Co delivery arriving tomorrow', category: 'Procurement', time: '1 hour ago', resolved: false, priority: 'LOW' },
        { id: '4', type: 'WARNING', title: 'Expiration Alert', description: '12 items expiring within 7 days', category: 'Quality Control', time: '2 hours ago', resolved: true, priority: 'MEDIUM' }
      ]);

      setAiInsights([
        {
          type: 'OPTIMIZATION',
          title: 'Inventory Optimization Opportunity',
          description: 'AI identified 15% potential cost savings through automated reordering optimization',
          impact: 'HIGH',
          confidence: 89,
          actions: ['Implement smart reorder points', 'Optimize safety stock levels', 'Automate supplier selection'],
          savings: 15420.50
        },
        {
          type: 'PREDICTION',
          title: 'Demand Spike Forecast',
          description: 'Seasonal demand increase predicted for Q2 breeding supplies',
          impact: 'MEDIUM',
          confidence: 92,
          actions: ['Increase stock levels', 'Negotiate volume discounts', 'Prepare additional storage'],
          savings: 8750.25
        },
        {
          type: 'RECOMMENDATION',
          title: 'Supplier Performance Enhancement',
          description: 'Alternative supplier identified with 23% better performance metrics',
          impact: 'MEDIUM',
          confidence: 85,
          actions: ['Evaluate new supplier', 'Negotiate trial contract', 'Implement gradual transition'],
          savings: 12340.75
        }
      ]);

    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadAnalyticsData();
  };

  const getStockTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStorageStatusColor = (status: string) => {
    switch (status) {
      case 'OPTIMAL': return 'text-green-600 bg-green-50';
      case 'WARNING': return 'text-yellow-600 bg-yellow-50';
      case 'CRITICAL': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'WARNING': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'INFO': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'HIGH': return 'text-red-600 bg-red-50';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50';
      case 'LOW': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    icon: React.ReactNode; 
    color: string;
    trend?: string;
    percentage?: string;
    onClick?: () => void;
  }> = ({ title, value, subtitle, icon, color, trend, percentage, onClick }) => (
    <div 
      className={`bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <div className="flex items-center space-x-2 mt-1">
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {percentage && (
              <span className={`text-sm ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
                {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'} {percentage}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Items"
          value={stats?.totalItems.toLocaleString() || '0'}
          subtitle="Inventory items tracked"
          icon={<Package className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
          trend="up"
          percentage="8.3%"
        />
        <StatCard
          title="Total Value"
          value={`$${stats?.totalValue.toLocaleString() || 0}`}
          subtitle="Current inventory value"
          icon={<DollarSign className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
          trend="up"
          percentage="12.7%"
        />
        <StatCard
          title="Low Stock Items"
          value={stats?.lowStockItems || '0'}
          subtitle="Items below reorder point"
          icon={<AlertTriangle className="h-6 w-6 text-red-600" />}
          color="bg-red-50"
          trend="down"
          percentage="15.2%"
        />
        <StatCard
          title="Predictive Accuracy"
          value={`${stats?.predictiveAccuracy || 0}%`}
          subtitle="AI forecast accuracy"
          icon={<Brain className="h-6 w-6 text-purple-600" />}
          color="bg-purple-50"
          trend="up"
          percentage="3.1%"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Stock Accuracy"
          value={`${stats?.stockAccuracy || 0}%`}
          subtitle="Physical vs system accuracy"
          icon={<Target className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          title="Turnover Rate"
          value={`${stats?.turnoverRate || 0}x`}
          subtitle="Annual inventory turnover"
          icon={<Activity className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          title="Cost Savings"
          value={`$${stats?.costSavings.toLocaleString() || 0}`}
          subtitle="AI-driven savings this month"
          icon={<Zap className="h-6 w-6 text-yellow-600" />}
          color="bg-yellow-50"
        />
        <StatCard
          title="Order Fulfillment"
          value={`${stats?.orderFulfillment || 0}%`}
          subtitle="Successfully fulfilled orders"
          icon={<CheckCircle className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
        />
      </div>

      {/* Stock Levels and Forecasting */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Levels by Category */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Levels by Category</h3>
          <div className="space-y-4">
            {stockLevels.map((stock, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{stock.category}</span>
                  <div className="flex items-center space-x-2">
                    {getStockTrendIcon(stock.trend)}
                    <span className="text-sm text-gray-500">{stock.predictedDepletion} days</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>Current: {stock.currentStock}</span>
                  <span>Optimal: {stock.optimalStock}</span>
                  <span>Utilization: {stock.utilization}%</span>
                </div>
                <div className="mt-2 bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${stock.utilization > 100 ? 'bg-red-500' : stock.utilization > 80 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(stock.utilization, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Demand Forecasting */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Demand Forecasting</h3>
          <div className="space-y-3">
            {forecasts.map((forecast, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-600 w-16">{forecast.period}</span>
                  <div className="flex space-x-4">
                    <span className="text-xs text-blue-600">Demand: {forecast.demand}</span>
                    <span className="text-xs text-green-600">Supply: {forecast.supply}</span>
                    <span className="text-xs text-purple-600">Predicted: {forecast.prediction}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-sm text-gray-600">{forecast.confidence}%</div>
                  <div className={`w-2 h-2 rounded-full ${forecast.confidence > 90 ? 'bg-green-500' : forecast.confidence > 80 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Supplier Performance */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Supplier Performance</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-4 font-medium text-gray-600">Supplier</th>
                <th className="text-right py-2 px-4 font-medium text-gray-600">Performance</th>
                <th className="text-right py-2 px-4 font-medium text-gray-600">Quality</th>
                <th className="text-right py-2 px-4 font-medium text-gray-600">Delivery Time</th>
                <th className="text-right py-2 px-4 font-medium text-gray-600">Cost Index</th>
                <th className="text-right py-2 px-4 font-medium text-gray-600">Reliability</th>
                <th className="text-right py-2 px-4 font-medium text-gray-600">Orders</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((supplier, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{supplier.name}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs ${supplier.performance >= 90 ? 'bg-green-100 text-green-800' : supplier.performance >= 80 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {supplier.performance}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">{supplier.quality}%</td>
                  <td className="py-3 px-4 text-right text-gray-600">{supplier.deliveryTime} days</td>
                  <td className="py-3 px-4 text-right text-gray-600">{supplier.cost}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{supplier.reliability}%</td>
                  <td className="py-3 px-4 text-right text-gray-600">{supplier.totalOrders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Storage Conditions */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Storage Conditions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {storageMetrics.map((storage, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900">{storage.location}</span>
                <span className={`px-2 py-1 rounded-full text-xs ${getStorageStatusColor(storage.status)}`}>
                  {storage.status}
                </span>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Utilization:</span>
                  <span>{storage.utilization}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Temperature:</span>
                  <span>{storage.temperature}°C</span>
                </div>
                <div className="flex justify-between">
                  <span>Humidity:</span>
                  <span>{storage.humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Items:</span>
                  <span>{storage.items}/{storage.capacity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Insights */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">AI Insights</h3>
            <Brain className="h-5 w-5 text-purple-600" />
          </div>
          <div className="space-y-4">
            {aiInsights.map((insight, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{insight.title}</span>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${getImpactColor(insight.impact)}`}>
                      {insight.impact}
                    </span>
                    <span className="text-xs text-gray-500">{insight.confidence}%</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                <div className="text-xs text-green-600 font-medium">
                  Potential savings: ${insight.savings.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Alerts */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Real-time Alerts</h3>
            <div className="flex items-center space-x-2">
              <Bell className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-500">{alerts.filter(a => !a.resolved).length} active</span>
            </div>
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className={`p-4 rounded-lg border ${getAlertColor(alert.type)} ${alert.resolved ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">{alert.title}</h4>
                      <span className="text-xs text-gray-500">{alert.time}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-xs text-gray-500">Category: {alert.category}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${alert.priority === 'HIGH' ? 'bg-red-100 text-red-800' : alert.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                        {alert.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSupplyChain = () => (
    <div className="space-y-6">
      <SupplyChainOptimization />
    </div>
  );

  const renderRealTimeMonitoring = () => (
    <div className="space-y-6">
      <RealTimeMonitoring />
    </div>
  );

  const renderAdvancedAnalytics = () => (
    <div className="space-y-6">
      <AdvancedSupplyAnalytics />
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Inventory Analytics</h1>
            <p className="text-gray-600">Real-time stock analytics, forecasting, and AI-powered insights</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/inventory')}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Inventory Module</span>
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Gauge className="h-4 w-4" />
              <span>Overview Dashboard</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('supply-chain')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'supply-chain'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Truck className="h-4 w-4" />
              <span>Supply Chain</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('monitoring')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'monitoring'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Monitor className="h-4 w-4" />
              <span>Real-time Monitoring</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'analytics'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Brain className="h-4 w-4" />
              <span>Advanced Analytics</span>
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'supply-chain' && renderSupplyChain()}
        {activeTab === 'monitoring' && renderRealTimeMonitoring()}
        {activeTab === 'analytics' && renderAdvancedAnalytics()}
      </div>
    </div>
  );
}; 