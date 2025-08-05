import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Target, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Package,
  Zap,
  Activity,
  Eye,
  Search,
  Filter,
  Download,
  Bell,
  Users,
  Truck,
  Globe,
  Calendar,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  ThermometerSun,
  ShoppingCart,
  Warehouse,
  LineChart,
  PieChart,
  BarChart,
  RefreshCw,
  Database,
  Shield,
  Lightbulb,
  Gauge,
  Calculator,
  Building,
  Mail,
  Smartphone,
  MapPin,
  FileText,
  CreditCard
} from 'lucide-react';

// Enhanced Types for Supply Analytics
interface ReorderPrediction {
  itemId: string;
  itemName: string;
  currentStock: number;
  predictedStockOut: string;
  recommendedOrderQuantity: number;
  recommendedOrderDate: string;
  confidence: number;
  estimatedCost: number;
  supplier: string;
  leadTime: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  seasonalFactors: number;
  usageTrend: 'increasing' | 'decreasing' | 'stable';
}

interface FinancialAlert {
  id: string;
  type: 'budget_impact' | 'cost_spike' | 'supplier_risk' | 'inventory_value';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  financialImpact: number;
  affectedItems: number;
  recommendedActions: string[];
  dueDate?: string;
}

interface SupplyChainMetrics {
  totalInventoryValue: number;
  monthlyTurnover: number;
  averageLeadTime: number;
  supplierReliability: number;
  costEfficiency: number;
  stockoutRisk: number;
  excessInventoryValue: number;
  reorderAlerts: number;
}

interface PredictiveInsight {
  id: string;
  category: 'demand' | 'cost' | 'supplier' | 'efficiency';
  insight: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  timeframe: string;
  financialImplications: number;
  actionItems: string[];
}

interface SupplyItem {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  currentStock: number;
  minLevel: number;
  maxLevel: number;
  unitCost: number;
  totalValue: number;
  supplier: string;
  lastOrderDate: string;
  nextOrderDate: string;
  usageRate: number;
  turnoverRate: number;
  stockoutRisk: 'Low' | 'Medium' | 'High' | 'Critical';
  qualityScore: number;
  performanceScore: number;
  trend: 'up' | 'down' | 'stable';
  predictedDemand: number;
  reorderSuggestion: boolean;
  location: string;
  expiryDate?: string;
  criticality: 'Essential' | 'Important' | 'Standard' | 'Non-Critical';
}

const EnhancedSupplyAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('30d');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Mock Data - Replace with real API calls
  const [supplyMetrics] = useState<SupplyChainMetrics>({
    totalInventoryValue: 485750,
    monthlyTurnover: 2.3,
    averageLeadTime: 5.2,
    supplierReliability: 94.8,
    costEfficiency: 87.3,
    stockoutRisk: 12.4,
    excessInventoryValue: 68500,
    reorderAlerts: 8
  });

  const [reorderPredictions] = useState<ReorderPrediction[]>([
    {
      itemId: 'ITM-001',
      itemName: 'Culture Medium DMEM',
      currentStock: 245,
      predictedStockOut: '2025-02-15',
      recommendedOrderQuantity: 500,
      recommendedOrderDate: '2025-02-01',
      confidence: 92,
      estimatedCost: 42750,
      supplier: 'Life Technologies',
      leadTime: 7,
      riskLevel: 'medium',
      seasonalFactors: 1.2,
      usageTrend: 'increasing'
    },
    {
      itemId: 'ITM-002',
      itemName: 'Petri Dishes (90mm)',
      currentStock: 150,
      predictedStockOut: '2025-01-28',
      recommendedOrderQuantity: 1000,
      recommendedOrderDate: '2025-01-21',
      confidence: 89,
      estimatedCost: 1250,
      supplier: 'Lab Supplies Co',
      leadTime: 3,
      riskLevel: 'high',
      seasonalFactors: 1.0,
      usageTrend: 'stable'
    },
    {
      itemId: 'ITM-003',
      itemName: 'Pipette Tips (1000μL)',
      currentStock: 50,
      predictedStockOut: '2025-01-25',
      recommendedOrderQuantity: 2000,
      recommendedOrderDate: '2025-01-18',
      confidence: 95,
      estimatedCost: 890,
      supplier: 'Scientific Tools Ltd',
      leadTime: 5,
      riskLevel: 'critical',
      seasonalFactors: 0.9,
      usageTrend: 'increasing'
    }
  ]);

  const [financialAlerts] = useState<FinancialAlert[]>([
    {
      id: '1',
      type: 'budget_impact',
      severity: 'warning',
      title: 'Monthly Budget Impact Alert',
      description: 'Upcoming reorders will exceed monthly procurement budget by 15%',
      financialImpact: 12500,
      affectedItems: 8,
      recommendedActions: ['Postpone non-critical orders', 'Negotiate payment terms', 'Review budget allocation'],
      dueDate: '2025-02-01'
    },
    {
      id: '2',
      type: 'cost_spike',
      severity: 'critical',
      title: 'Supplier Cost Increase',
      description: 'Life Technologies increased prices by 20% effective immediately',
      financialImpact: 25000,
      affectedItems: 15,
      recommendedActions: ['Find alternative suppliers', 'Negotiate contracts', 'Bulk purchase before increase'],
      dueDate: '2025-01-20'
    }
  ]);

  const [predictiveInsights] = useState<PredictiveInsight[]>([
    {
      id: '1',
      category: 'cost',
      insight: 'AI analysis predicts 25% cost reduction opportunity through strategic supplier consolidation',
      confidence: 88,
      impact: 'high',
      timeframe: '6 months',
      financialImplications: 45000,
      actionItems: ['Consolidate to 3 primary suppliers', 'Negotiate volume discounts', 'Implement vendor managed inventory']
    },
    {
      id: '2',
      category: 'efficiency',
      insight: 'Automated reordering system could reduce stockouts by 60% and excess inventory by 30%',
      confidence: 92,
      impact: 'high',
      timeframe: '3 months',
      financialImplications: 32000,
      actionItems: ['Implement automated reorder points', 'Set up supplier EDI connections', 'Deploy predictive analytics']
    }
  ]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'predictions', label: 'Reorder Predictions', icon: Brain },
    { id: 'financial', label: 'Financial Alerts', icon: DollarSign },
    { id: 'analytics', label: 'Supply Analytics', icon: TrendingUp },
    { id: 'realtime', label: 'Real-Time Monitor', icon: Activity },
    { id: 'insights', label: 'AI Insights', icon: Lightbulb }
  ];

  const refreshData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(() => {
        setLastUpdated(new Date());
      }, 30000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Package className="h-8 w-8 text-blue-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">${supplyMetrics.totalInventoryValue.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Inventory Value</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600">+5.2% vs last month</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <RefreshCw className="h-8 w-8 text-green-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{supplyMetrics.monthlyTurnover}x</div>
              <div className="text-xs text-gray-500">Monthly Turnover</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600">Optimal range</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="h-8 w-8 text-orange-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{supplyMetrics.reorderAlerts}</div>
              <div className="text-xs text-gray-500">Reorder Alerts</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <Clock className="h-4 w-4 text-orange-500 mr-1" />
            <span className="text-orange-600">3 critical</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Brain className="h-8 w-8 text-purple-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">91%</div>
              <div className="text-xs text-gray-500">AI Accuracy</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <Star className="h-4 w-4 text-purple-500 mr-1" />
            <span className="text-purple-600">High confidence</span>
          </div>
        </div>
      </div>

      {/* Critical Reorder Alerts */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
              <h3 className="text-lg font-semibold">Critical Reorder Alerts</h3>
            </div>
            <div className="text-sm text-gray-500">Updated {lastUpdated.toLocaleTimeString()}</div>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {reorderPredictions.filter(p => p.riskLevel === 'critical').map((prediction) => (
              <div key={prediction.itemId} className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-red-900">{prediction.itemName}</h4>
                    <p className="text-sm text-red-700">Stock out predicted: {prediction.predictedStockOut}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">{prediction.currentStock} units</div>
                    <div className="text-xs text-red-600">Current stock</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-red-700">Recommended order:</span>
                    <div className="font-semibold text-red-900">{prediction.recommendedOrderQuantity} units</div>
                  </div>
                  <div>
                    <span className="text-red-700">Order by:</span>
                    <div className="font-semibold text-red-900">{prediction.recommendedOrderDate}</div>
                  </div>
                  <div>
                    <span className="text-red-700">Estimated cost:</span>
                    <div className="font-semibold text-red-900">${prediction.estimatedCost.toLocaleString()}</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-red-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-red-700">Confidence: {prediction.confidence}%</span>
                    <button className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700">
                      Create Purchase Order
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Financial Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Financial Impact Analysis</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Pending reorders value:</span>
                <span className="font-semibold">${reorderPredictions.reduce((sum, p) => sum + p.estimatedCost, 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Excess inventory value:</span>
                <span className="font-semibold text-orange-600">${supplyMetrics.excessInventoryValue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Potential savings:</span>
                <span className="font-semibold text-green-600">$77,000</span>
              </div>
              <div className="pt-3 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-gray-800 font-semibold">Net optimization impact:</span>
                  <span className="font-bold text-green-600">+$32,500</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Performance Metrics</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Supplier Reliability</span>
                  <span>{supplyMetrics.supplierReliability}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{width: `${supplyMetrics.supplierReliability}%`}}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Cost Efficiency</span>
                  <span>{supplyMetrics.costEfficiency}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{width: `${supplyMetrics.costEfficiency}%`}}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Stockout Risk</span>
                  <span>{supplyMetrics.stockoutRisk}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{width: `${supplyMetrics.stockoutRisk}%`}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPredictions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">AI-Powered Reorder Predictions</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {reorderPredictions.map((prediction) => (
              <div key={prediction.itemId} className={`border rounded-lg p-4 ${
                prediction.riskLevel === 'critical' ? 'border-red-200 bg-red-50' :
                prediction.riskLevel === 'high' ? 'border-orange-200 bg-orange-50' :
                prediction.riskLevel === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                'border-green-200 bg-green-50'
              }`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">{prediction.itemName}</h4>
                    <p className="text-sm text-gray-600">Supplier: {prediction.supplier}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    prediction.riskLevel === 'critical' ? 'bg-red-100 text-red-800' :
                    prediction.riskLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                    prediction.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {prediction.riskLevel} risk
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-sm text-gray-600">Current Stock</div>
                    <div className="font-semibold text-lg">{prediction.currentStock}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Stockout Date</div>
                    <div className="font-semibold">{prediction.predictedStockOut}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Recommended Qty</div>
                    <div className="font-semibold text-blue-600">{prediction.recommendedOrderQuantity}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Estimated Cost</div>
                    <div className="font-semibold">${prediction.estimatedCost.toLocaleString()}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-gray-600">Order by:</span>
                    <div className="font-medium">{prediction.recommendedOrderDate}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Lead time:</span>
                    <div className="font-medium">{prediction.leadTime} days</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Usage trend:</span>
                    <div className={`font-medium flex items-center ${
                      prediction.usageTrend === 'increasing' ? 'text-red-600' :
                      prediction.usageTrend === 'decreasing' ? 'text-green-600' :
                      'text-gray-600'
                    }`}>
                      {prediction.usageTrend === 'increasing' ? <ArrowUp className="h-3 w-3 mr-1" /> :
                       prediction.usageTrend === 'decreasing' ? <ArrowDown className="h-3 w-3 mr-1" /> :
                       <Minus className="h-3 w-3 mr-1" />}
                      {prediction.usageTrend}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Confidence:</span>
                    <div className="font-medium">{prediction.confidence}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="text-sm text-gray-600">
                    Seasonal factor: {prediction.seasonalFactors}x
                  </div>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                      Create PO
                    </button>
                    <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200">
                      Schedule
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderFinancialAlerts = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Financial Impact Alerts</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {financialAlerts.map((alert) => (
              <div key={alert.id} className={`border rounded-lg p-4 ${
                alert.severity === 'critical' ? 'bg-red-50 border-red-200' :
                alert.severity === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{alert.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      alert.severity === 'critical' ? 'text-red-600' :
                      alert.severity === 'warning' ? 'text-yellow-600' :
                      'text-blue-600'
                    }`}>
                      ${alert.financialImpact.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">Financial Impact</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                  <div>
                    <span className="text-gray-600">Affected items:</span>
                    <span className="font-medium ml-2">{alert.affectedItems}</span>
                  </div>
                  {alert.dueDate && (
                    <div>
                      <span className="text-gray-600">Due date:</span>
                      <span className="font-medium ml-2">{alert.dueDate}</span>
                    </div>
                  )}
                </div>

                <div>
                  <h5 className="text-sm font-semibold mb-2">Recommended Actions:</h5>
                  <ul className="text-sm space-y-1">
                    {alert.recommendedActions.map((action, index) => (
                      <li key={index} className="flex items-center">
                        <CheckCircle className="h-3 w-3 mr-2" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center">
            <Brain className="h-5 w-5 text-purple-600 mr-2" />
            <h3 className="text-lg font-semibold">AI Supply Chain Insights</h3>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {predictiveInsights.map((insight) => (
              <div key={insight.id} className="border rounded-lg p-4 bg-gradient-to-r from-purple-50 to-blue-50">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-purple-900">{insight.insight}</h4>
                    <div className="text-sm text-purple-700 mt-2">
                      Category: {insight.category} | Confidence: {insight.confidence}% | Impact: {insight.impact}
                    </div>
                    <div className="text-sm text-purple-700">
                      Timeframe: {insight.timeframe} | Financial impact: ${insight.financialImplications.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="text-sm font-medium">{insight.confidence}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <h5 className="text-sm font-semibold text-purple-900">Action Items:</h5>
                  <ul className="text-sm text-purple-700 space-y-1">
                    {insight.actionItems.map((action, index) => (
                      <li key={index} className="flex items-center">
                        <CheckCircle className="h-3 w-3 mr-2" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Enhanced Supply Analytics</h1>
            <p className="text-green-100 mt-1">Automated reorder prediction with financial alerts integration</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <Brain className="h-4 w-4" />
              <span>AI Predictions</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <DollarSign className="h-4 w-4" />
              <span>Financial Alerts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
            </select>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Auto-refresh</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={refreshData}
              disabled={loading}
              className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            
            <button className="flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'predictions' && renderPredictions()}
          {activeTab === 'financial' && renderFinancialAlerts()}
          {activeTab === 'insights' && renderInsights()}
          {(activeTab === 'analytics' || activeTab === 'realtime') && (
            <div className="text-center py-12">
              <div className="p-4 bg-green-100 rounded-full inline-block mb-4">
                <Package className="h-12 w-12 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Advanced {tab.label} Features</h3>
              <p className="text-gray-600 mb-4">
                Enhanced {tab.label.toLowerCase()} capabilities with real-time monitoring and predictive analytics
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 max-w-lg mx-auto">
                <p className="text-green-800 text-sm">
                  This section includes comprehensive supply chain analytics with automated decision making
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedSupplyAnalytics; 