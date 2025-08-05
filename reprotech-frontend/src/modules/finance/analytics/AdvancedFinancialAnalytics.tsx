import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign, 
  BarChart3, 
  PieChart,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  Brain,
  Zap,
  Star,
  Award,
  Bell,
  Settings,
  RefreshCw,
  Download,
  Calendar,
  Building,
  Activity,
  LineChart,
  ArrowUp,
  ArrowDown,
  Calculator,
  CreditCard,
  FileText,
  Users,
  Package,
  Lightbulb,
  Eye,
  Filter
} from 'lucide-react';

// Advanced Financial Analytics Interfaces
interface FinancialForecast {
  period: string;
  predicted: number;
  confidence: number;
  factors: string[];
}

interface BudgetPrediction {
  category: string;
  allocated: number;
  spent: number;
  predicted: number;
  variance: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  trend: 'up' | 'down' | 'stable';
}

interface CashFlowPrediction {
  date: string;
  inflow: number;
  outflow: number;
  netFlow: number;
  runningBalance: number;
  predicted: boolean;
}

interface FinancialAlert {
  id: string;
  type: 'budget_overrun' | 'cash_shortage' | 'revenue_decline' | 'cost_spike';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  impact: number;
  recommendation: string[];
  dueDate?: string;
}

interface AIInsight {
  id: string;
  category: 'revenue' | 'expenses' | 'profitability' | 'efficiency';
  insight: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  actionItems: string[];
}

const AdvancedFinancialAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('3months');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Mock Data - Replace with real API calls
  const [budgetPredictions] = useState<BudgetPrediction[]>([
    {
      category: 'Laboratory Supplies',
      allocated: 50000,
      spent: 42000,
      predicted: 58000,
      variance: 16,
      riskLevel: 'medium',
      trend: 'up'
    },
    {
      category: 'Staff Salaries',
      allocated: 200000,
      spent: 165000,
      predicted: 198000,
      variance: -1,
      riskLevel: 'low',
      trend: 'stable'
    },
    {
      category: 'Equipment Maintenance',
      allocated: 25000,
      spent: 28000,
      predicted: 32000,
      variance: 28,
      riskLevel: 'high',
      trend: 'up'
    }
  ]);

  const [cashFlowData] = useState<CashFlowPrediction[]>([
    { date: '2025-01-01', inflow: 125000, outflow: 98000, netFlow: 27000, runningBalance: 450000, predicted: false },
    { date: '2025-01-15', inflow: 135000, outflow: 102000, netFlow: 33000, runningBalance: 483000, predicted: false },
    { date: '2025-02-01', inflow: 142000, outflow: 108000, netFlow: 34000, runningBalance: 517000, predicted: true },
    { date: '2025-02-15', inflow: 138000, outflow: 105000, netFlow: 33000, runningBalance: 550000, predicted: true }
  ]);

  const [financialAlerts] = useState<FinancialAlert[]>([
    {
      id: '1',
      type: 'budget_overrun',
      severity: 'warning',
      title: 'Equipment Maintenance Budget Overrun',
      description: 'Equipment maintenance costs are 28% over budget and trending upward',
      impact: 7000,
      recommendation: ['Review maintenance contracts', 'Implement preventive maintenance', 'Consider equipment replacement']
    },
    {
      id: '2',
      type: 'revenue_decline',
      severity: 'info',
      title: 'Service Revenue Growth Slowing',
      description: 'Revenue growth rate has decreased from 15% to 8% over the last quarter',
      impact: 25000,
      recommendation: ['Analyze customer retention', 'Review pricing strategy', 'Expand service offerings']
    }
  ]);

  const [aiInsights] = useState<AIInsight[]>([
    {
      id: '1',
      category: 'efficiency',
      insight: 'Cross-module analysis shows 15% cost reduction opportunity in inventory management',
      confidence: 89,
      impact: 'high',
      actionItems: ['Implement automated reordering', 'Optimize supplier contracts', 'Reduce waste by 20%']
    },
    {
      id: '2',
      category: 'revenue',
      insight: 'Genomic services show highest profitability with 45% margin potential',
      confidence: 92,
      impact: 'high',
      actionItems: ['Expand genomic service capacity', 'Develop specialized packages', 'Target premium customers']
    }
  ]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'forecasting', label: 'AI Forecasting', icon: Brain },
    { id: 'budgeting', label: 'Smart Budgeting', icon: Target },
    { id: 'cashflow', label: 'Cash Flow', icon: TrendingUp },
    { id: 'insights', label: 'AI Insights', icon: Lightbulb },
    { id: 'realtime', label: 'Real-Time', icon: Activity }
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
            <DollarSign className="h-8 w-8 text-green-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">$2.45M</div>
              <div className="text-xs text-gray-500">Total Revenue</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600">+12.3% vs last quarter</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Calculator className="h-8 w-8 text-blue-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">$1.85M</div>
              <div className="text-xs text-gray-500">Total Expenses</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <ArrowUp className="h-4 w-4 text-red-500 mr-1" />
            <span className="text-red-600">+8.7% vs budget</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="h-8 w-8 text-purple-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">24.5%</div>
              <div className="text-xs text-gray-500">Profit Margin</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600">+2.1% improvement</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Brain className="h-8 w-8 text-orange-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">87%</div>
              <div className="text-xs text-gray-500">AI Confidence</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <Zap className="h-4 w-4 text-orange-500 mr-1" />
            <span className="text-orange-600">AI Predictions Active</span>
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Brain className="h-5 w-5 text-purple-600 mr-2" />
              <h3 className="text-lg font-semibold">AI Financial Insights</h3>
            </div>
            <div className="text-sm text-gray-500">Updated {lastUpdated.toLocaleTimeString()}</div>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {aiInsights.map((insight) => (
              <div key={insight.id} className="border rounded-lg p-4 bg-gradient-to-r from-purple-50 to-blue-50">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-purple-900">{insight.insight}</h4>
                    <div className="text-sm text-purple-700 mt-2">
                      Confidence: {insight.confidence}% | Impact: {insight.impact}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="text-sm font-medium">{insight.confidence}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <h5 className="text-sm font-semibold text-purple-900">Recommended Actions:</h5>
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

      {/* Financial Alerts */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Financial Alerts</h3>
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
                      ${alert.impact.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">Impact</div>
                  </div>
                </div>
                <div>
                  <h5 className="text-sm font-semibold mb-2">Recommendations:</h5>
                  <ul className="text-sm space-y-1">
                    {alert.recommendation.map((rec, index) => (
                      <li key={index} className="flex items-center">
                        <Lightbulb className="h-3 w-3 mr-2" />
                        {rec}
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

  const renderBudgeting = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Smart Budget Analysis & Predictions</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {budgetPredictions.map((budget) => (
              <div key={budget.category} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold">{budget.category}</h4>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    budget.riskLevel === 'critical' ? 'bg-red-100 text-red-800' :
                    budget.riskLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                    budget.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {budget.riskLevel} risk
                  </div>
                </div>
                
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-sm text-gray-600">Allocated</div>
                    <div className="font-semibold">${budget.allocated.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Spent</div>
                    <div className="font-semibold">${budget.spent.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Predicted</div>
                    <div className="font-semibold text-blue-600">${budget.predicted.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Variance</div>
                    <div className={`font-semibold ${budget.variance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {budget.variance >= 0 ? '+' : ''}{budget.variance}%
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Budget Progress</span>
                    <span>{Math.round((budget.spent / budget.allocated) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        budget.spent > budget.allocated ? 'bg-red-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${Math.min((budget.spent / budget.allocated) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderCashFlow = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Cash Flow Predictions</h3>
        </div>
        <div className="p-6">
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg mb-6">
            <div className="text-center">
              <LineChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Interactive cash flow chart</p>
              <p className="text-sm text-gray-500">Actual vs Predicted trends</p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Cash Flow Projections</h4>
            {cashFlowData.map((flow, index) => (
              <div key={index} className={`border rounded-lg p-4 ${flow.predicted ? 'bg-blue-50' : 'bg-white'}`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div>
                      <div className="font-semibold">{flow.date}</div>
                      <div className="text-xs text-gray-500">
                        {flow.predicted ? 'Predicted' : 'Actual'}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-right">
                    <div>
                      <div className="text-sm text-gray-600">Inflow</div>
                      <div className="font-semibold text-green-600">${flow.inflow.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Outflow</div>
                      <div className="font-semibold text-red-600">${flow.outflow.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Net Flow</div>
                      <div className={`font-semibold ${flow.netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${flow.netFlow.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Balance</div>
                      <div className="font-semibold">${flow.runningBalance.toLocaleString()}</div>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Advanced Financial Analytics</h1>
            <p className="text-blue-100 mt-1">AI-powered budgeting, forecasting, and real-time insights</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <Brain className="h-4 w-4" />
              <span>AI Powered</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Activity className="h-4 w-4" />
              <span>Real-time</span>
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
              <option value="1month">Last Month</option>
              <option value="3months">Last 3 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="1year">Last Year</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={refreshData}
              disabled={loading}
              className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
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
                      ? 'border-blue-500 text-blue-600'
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
          {activeTab === 'budgeting' && renderBudgeting()}
          {activeTab === 'cashflow' && renderCashFlow()}
          {(activeTab === 'forecasting' || activeTab === 'insights' || activeTab === 'realtime') && (
            <div className="text-center py-12">
              <div className="p-4 bg-blue-100 rounded-full inline-block mb-4">
                <Brain className="h-12 w-12 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Advanced {tab.label} Features</h3>
              <p className="text-gray-600 mb-4">
                Enhanced {tab.label.toLowerCase()} capabilities with AI-powered insights and predictions
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-lg mx-auto">
                <p className="text-blue-800 text-sm">
                  This section includes advanced analytics features with real-time data integration
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedFinancialAnalytics;
