import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Truck, 
  Target, 
  Award,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart,
  Users,
  Calendar,
  MapPin,
  Clock,
  Star,
  Shield,
  Zap,
  Package,
  ArrowUp,
  ArrowDown,
  Minus,
  RefreshCw,
  Download,
  Filter,
  Search,
  Eye,
  Edit,
  Settings,
  X
} from 'lucide-react';

interface SupplierPerformance {
  id: string;
  name: string;
  category: string;
  onTimeDelivery: number;
  qualityScore: number;
  costCompetitiveness: number;
  reliabilityScore: number;
  totalOrders: number;
  totalSpent: number;
  lastDelivery: string;
  averageLeadTime: number;
  defectRate: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  recommendation: string;
}

interface OptimizationOpportunity {
  id: string;
  type: 'cost_reduction' | 'quality_improvement' | 'delivery_optimization' | 'risk_mitigation';
  title: string;
  description: string;
  potential_savings: number;
  implementation_effort: 'Low' | 'Medium' | 'High';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  timeline: string;
  success_probability: number;
  affected_items: string[];
  action_required: string;
}

interface DemandForecast {
  item_id: string;
  item_name: string;
  current_demand: number;
  predicted_demand: number;
  confidence: number;
  seasonality_factor: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  forecast_horizon: number;
  reorder_point: number;
  optimal_stock_level: number;
  cost_impact: number;
}

export const SupplyChainOptimization: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'suppliers' | 'optimization' | 'forecasting' | 'analytics'>('suppliers');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierPerformance | null>(null);
  const [timeRange, setTimeRange] = useState<'30d' | '90d' | '1y'>('90d');

  // Mock data - in real app, this would come from APIs
  const [supplierPerformance] = useState<SupplierPerformance[]>([
    {
      id: '1',
      name: 'Life Technologies Corp',
      category: 'Laboratory Supplies',
      onTimeDelivery: 94.5,
      qualityScore: 4.8,
      costCompetitiveness: 87.2,
      reliabilityScore: 92.8,
      totalOrders: 156,
      totalSpent: 485750.50,
      lastDelivery: '2024-12-28',
      averageLeadTime: 3.2,
      defectRate: 0.8,
      riskLevel: 'Low',
      recommendation: 'Preferred supplier - consider volume discounts'
    },
    {
      id: '2',
      name: 'Vetoquinol',
      category: 'Pharmaceuticals',
      onTimeDelivery: 89.3,
      qualityScore: 4.6,
      costCompetitiveness: 78.5,
      reliabilityScore: 85.7,
      totalOrders: 89,
      totalSpent: 298450.75,
      lastDelivery: '2024-12-25',
      averageLeadTime: 5.8,
      defectRate: 1.2,
      riskLevel: 'Medium',
      recommendation: 'Good performance - negotiate better pricing'
    },
    {
      id: '3',
      name: 'CryoTech Industries',
      category: 'Cryogenic Supplies',
      onTimeDelivery: 96.8,
      qualityScore: 4.9,
      costCompetitiveness: 92.1,
      reliabilityScore: 95.2,
      totalOrders: 67,
      totalSpent: 156890.25,
      lastDelivery: '2024-12-30',
      averageLeadTime: 2.1,
      defectRate: 0.3,
      riskLevel: 'Low',
      recommendation: 'Excellent performance - consider strategic partnership'
    }
  ]);

  const [optimizationOpportunities] = useState<OptimizationOpportunity[]>([
    {
      id: '1',
      type: 'cost_reduction',
      title: 'Alternative Supplier Evaluation',
      description: 'Identified 3 alternative suppliers offering 15-20% cost savings for FSH products',
      potential_savings: 45000,
      implementation_effort: 'Medium',
      priority: 'High',
      timeline: '2-3 months',
      success_probability: 78,
      affected_items: ['FSH (Folltropin)', 'LH Hormone', 'GnRH'],
      action_required: 'Conduct supplier evaluation and quality assessment'
    },
    {
      id: '2',
      type: 'delivery_optimization',
      title: 'Consolidated Shipping Program',
      description: 'Implement weekly consolidated shipments to reduce logistics costs by 25%',
      potential_savings: 18500,
      implementation_effort: 'Low',
      priority: 'Medium',
      timeline: '1 month',
      success_probability: 92,
      affected_items: ['All categories'],
      action_required: 'Negotiate with current suppliers for consolidated delivery'
    },
    {
      id: '3',
      type: 'quality_improvement',
      title: 'Supplier Quality Audit',
      description: 'Conduct comprehensive quality audits to reduce defect rate by 40%',
      potential_savings: 12800,
      implementation_effort: 'High',
      priority: 'High',
      timeline: '4-6 months',
      success_probability: 85,
      affected_items: ['Culture Media', 'Reagents', 'Consumables'],
      action_required: 'Schedule quality audits and implement corrective actions'
    }
  ]);

  const [demandForecasts] = useState<DemandForecast[]>([
    {
      item_id: '1',
      item_name: 'Culture Medium DMEM',
      current_demand: 2450,
      predicted_demand: 2850,
      confidence: 92,
      seasonality_factor: 1.15,
      trend: 'increasing',
      forecast_horizon: 90,
      reorder_point: 1200,
      optimal_stock_level: 3200,
      cost_impact: 6750
    },
    {
      item_id: '2',
      item_name: 'FSH (Folltropin)',
      current_demand: 850,
      predicted_demand: 920,
      confidence: 89,
      seasonality_factor: 1.08,
      trend: 'stable',
      forecast_horizon: 90,
      reorder_point: 500,
      optimal_stock_level: 1500,
      cost_impact: 8950
    },
    {
      item_id: '3',
      item_name: 'Liquid Nitrogen',
      current_demand: 380,
      predicted_demand: 420,
      confidence: 96,
      seasonality_factor: 1.12,
      trend: 'increasing',
      forecast_horizon: 90,
      reorder_point: 200,
      optimal_stock_level: 600,
      cost_impact: 1250
    }
  ]);

  const filteredSuppliers = useMemo(() => {
    return supplierPerformance.filter(supplier =>
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [supplierPerformance, searchTerm]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <ArrowUp className="h-4 w-4 text-green-500" />;
      case 'decreasing': return <ArrowDown className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'High': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'text-red-600 bg-red-100';
      case 'High': return 'text-orange-600 bg-orange-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderSupplierAnalytics = () => (
    <div className="space-y-6">
      {/* Supplier Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Avg On-Time Delivery</p>
              <p className="text-2xl font-bold text-gray-900">
                {(supplierPerformance.reduce((sum, s) => sum + s.onTimeDelivery, 0) / supplierPerformance.length).toFixed(1)}%
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Avg Quality Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {(supplierPerformance.reduce((sum, s) => sum + s.qualityScore, 0) / supplierPerformance.length).toFixed(1)}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Award className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Cost Competitiveness</p>
              <p className="text-2xl font-bold text-gray-900">
                {(supplierPerformance.reduce((sum, s) => sum + s.costCompetitiveness, 0) / supplierPerformance.length).toFixed(1)}%
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">{supplierPerformance.length}</p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Supplier Performance Table */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Supplier Performance Analysis</h3>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search suppliers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 text-sm font-medium text-gray-500">Supplier</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Category</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">On-Time Delivery</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Quality Score</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Cost Comp.</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Total Spent</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Risk Level</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="border-b hover:bg-gray-50">
                  <td className="py-4">
                    <div>
                      <p className="font-medium text-gray-900">{supplier.name}</p>
                      <p className="text-sm text-gray-500">{supplier.totalOrders} orders</p>
                    </div>
                  </td>
                  <td className="py-4 text-sm text-gray-600">{supplier.category}</td>
                  <td className="py-4">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-gray-900">{supplier.onTimeDelivery}%</div>
                      <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{width: `${supplier.onTimeDelivery}%`}}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-500 mr-1" />
                      <span className="text-sm font-medium text-gray-900">{supplier.qualityScore}</span>
                    </div>
                  </td>
                  <td className="py-4 text-sm text-gray-600">{supplier.costCompetitiveness}%</td>
                  <td className="py-4 text-sm text-gray-600">${supplier.totalSpent.toLocaleString()}</td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(supplier.riskLevel)}`}>
                      {supplier.riskLevel}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => setSelectedSupplier(supplier)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-700">
                        <Edit className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderOptimizationOpportunities = () => (
    <div className="space-y-6">
      {/* Optimization Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Potential Savings</p>
              <p className="text-2xl font-bold text-gray-900">
                ${optimizationOpportunities.reduce((sum, op) => sum + op.potential_savings, 0).toLocaleString()}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Opportunities Identified</p>
              <p className="text-2xl font-bold text-gray-900">{optimizationOpportunities.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">High Priority</p>
              <p className="text-2xl font-bold text-gray-900">
                {optimizationOpportunities.filter(op => op.priority === 'High').length}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Optimization Opportunities */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimization Opportunities</h3>
        
        <div className="space-y-4">
          {optimizationOpportunities.map((opportunity) => (
            <div key={opportunity.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="flex items-center">
                      {opportunity.type === 'cost_reduction' && <DollarSign className="h-5 w-5 text-green-500" />}
                      {opportunity.type === 'quality_improvement' && <Award className="h-5 w-5 text-blue-500" />}
                      {opportunity.type === 'delivery_optimization' && <Truck className="h-5 w-5 text-purple-500" />}
                      {opportunity.type === 'risk_mitigation' && <Shield className="h-5 w-5 text-orange-500" />}
                      <span className="text-sm font-medium text-gray-700 ml-2">
                        {opportunity.type.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(opportunity.priority)}`}>
                      {opportunity.priority}
                    </span>
                  </div>
                  
                  <h4 className="font-medium text-gray-900 mb-2">{opportunity.title}</h4>
                  <p className="text-sm text-gray-600 mb-3">{opportunity.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Potential Savings</p>
                      <p className="font-medium text-green-600">${opportunity.potential_savings.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Timeline</p>
                      <p className="font-medium text-gray-900">{opportunity.timeline}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Success Probability</p>
                      <p className="font-medium text-blue-600">{opportunity.success_probability}%</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Implementation</p>
                      <p className="font-medium text-gray-900">{opportunity.implementation_effort}</p>
                    </div>
                  </div>
                  
                  <div className="mt-3 text-sm">
                    <p className="text-gray-500">Action Required:</p>
                    <p className="font-medium text-blue-600">{opportunity.action_required}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDemandForecasting = () => (
    <div className="space-y-6">
      {/* Forecasting Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Forecast Accuracy</p>
              <p className="text-2xl font-bold text-gray-900">
                {(demandForecasts.reduce((sum, f) => sum + f.confidence, 0) / demandForecasts.length).toFixed(1)}%
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Demand Increase</p>
              <p className="text-2xl font-bold text-gray-900">
                {(((demandForecasts.reduce((sum, f) => sum + f.predicted_demand, 0) - demandForecasts.reduce((sum, f) => sum + f.current_demand, 0)) / demandForecasts.reduce((sum, f) => sum + f.current_demand, 0)) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Cost Impact</p>
              <p className="text-2xl font-bold text-gray-900">
                ${demandForecasts.reduce((sum, f) => sum + f.cost_impact, 0).toLocaleString()}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Forecast Horizon</p>
              <p className="text-2xl font-bold text-gray-900">
                {demandForecasts[0]?.forecast_horizon || 90} days
              </p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Demand Forecasting Table */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Demand Forecasting Analysis</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 text-sm font-medium text-gray-500">Item</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Current Demand</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Predicted Demand</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Confidence</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Trend</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Reorder Point</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Optimal Stock</th>
                <th className="text-left py-3 text-sm font-medium text-gray-500">Cost Impact</th>
              </tr>
            </thead>
            <tbody>
              {demandForecasts.map((forecast) => (
                <tr key={forecast.item_id} className="border-b hover:bg-gray-50">
                  <td className="py-4">
                    <p className="font-medium text-gray-900">{forecast.item_name}</p>
                  </td>
                  <td className="py-4 text-sm text-gray-600">{forecast.current_demand}</td>
                  <td className="py-4">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">{forecast.predicted_demand}</span>
                      <div className="ml-2">
                        {getTrendIcon(forecast.trend)}
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">{forecast.confidence}%</span>
                      <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{width: `${forecast.confidence}%`}}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      forecast.trend === 'increasing' ? 'bg-green-100 text-green-800' :
                      forecast.trend === 'decreasing' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {forecast.trend}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-gray-600">{forecast.reorder_point}</td>
                  <td className="py-4 text-sm text-gray-600">{forecast.optimal_stock_level}</td>
                  <td className="py-4 text-sm font-medium text-green-600">
                    ${forecast.cost_impact.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="bg-white rounded-lg p-8 border border-gray-200 text-center">
      <BarChart3 className="h-16 w-16 text-blue-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Advanced Analytics</h2>
      <p className="text-gray-600 mb-6">
        Comprehensive supply chain analytics with machine learning insights
      </p>
      <div className="text-sm text-blue-600 font-medium">Enhanced analytics coming soon...</div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Truck className="h-6 w-6 mr-2 text-blue-600" />
            Supply Chain Optimization
          </h2>
          <p className="text-gray-600 mt-1">
            Comprehensive supplier analysis and optimization recommendations
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-lg p-1 border border-gray-200 inline-flex">
        {[
          { id: 'suppliers', name: 'Supplier Analytics', icon: Users },
          { id: 'optimization', name: 'Optimization', icon: Target },
          { id: 'forecasting', name: 'Demand Forecasting', icon: TrendingUp },
          { id: 'analytics', name: 'Advanced Analytics', icon: BarChart3 }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-sm font-medium rounded-md flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {activeTab === 'suppliers' && renderSupplierAnalytics()}
      {activeTab === 'optimization' && renderOptimizationOpportunities()}
      {activeTab === 'forecasting' && renderDemandForecasting()}
      {activeTab === 'analytics' && renderAnalytics()}

      {/* Supplier Detail Modal */}
      {selectedSupplier && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Supplier Details</h3>
              <button
                onClick={() => setSelectedSupplier(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Supplier Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Basic Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{selectedSupplier.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium">{selectedSupplier.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Orders:</span>
                      <span className="font-medium">{selectedSupplier.totalOrders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Spent:</span>
                      <span className="font-medium">${selectedSupplier.totalSpent.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Performance Metrics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">On-Time Delivery:</span>
                      <span className="font-medium">{selectedSupplier.onTimeDelivery}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quality Score:</span>
                      <span className="font-medium">{selectedSupplier.qualityScore}/5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Lead Time:</span>
                      <span className="font-medium">{selectedSupplier.averageLeadTime} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Defect Rate:</span>
                      <span className="font-medium">{selectedSupplier.defectRate}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendation */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Recommendation</h4>
                <p className="text-blue-800 text-sm">{selectedSupplier.recommendation}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 