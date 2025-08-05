import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  Activity,
  BarChart3,
  Factory,
  FlaskConical,
  Dna,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Users,
  Package,
  RefreshCw,
  Download,
  Eye,
  Settings,
  Zap,
  Target,
  Clock,
  ShoppingCart,
  Building2,
  FileText,
  Star,
  Trophy,
  Plus
} from 'lucide-react';

import { 
  inventoryConsumptionService, 
  InventoryConsumptionRecord, 
  ModuleConsumptionSummary, 
  ProcedureCostAnalysis 
} from '../services/inventoryConsumptionService';

interface ModuleIntegrationMetrics {
  totalConsumptions: number;
  totalCost: number;
  avgCostPerProcedure: number;
  topModule: string;
  utilizationRate: number;
  wastePercentage: number;
  costTrend: 'up' | 'down' | 'stable';
}

interface ProcurementMetrics {
  activeOrders: number;
  pendingApprovals: number;
  monthlySpend: number;
  avgDeliveryTime: number;
  supplierCount: number;
  reorderAlerts: number;
}

export const ModuleIntegrationHub: React.FC = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [consumptionMetrics, setConsumptionMetrics] = useState<ModuleIntegrationMetrics>({
    totalConsumptions: 0,
    totalCost: 0,
    avgCostPerProcedure: 0,
    topModule: '',
    utilizationRate: 0,
    wastePercentage: 0,
    costTrend: 'stable'
  });
  
  const [procurementMetrics] = useState<ProcurementMetrics>({
    activeOrders: 12,
    pendingApprovals: 3,
    monthlySpend: 45680.75,
    avgDeliveryTime: 2.5,
    supplierCount: 15,
    reorderAlerts: 8
  });

  const [recentConsumptions, setRecentConsumptions] = useState<InventoryConsumptionRecord[]>([]);
  const [moduleConsumption, setModuleConsumption] = useState<ModuleConsumptionSummary[]>([]);

  useEffect(() => {
    loadIntegrationData();
  }, []);

  const loadIntegrationData = async () => {
    setLoading(true);
    try {
      // Load consumption data from all modules
      const [mediaConsumptions, reproductionConsumptions, genomicConsumptions] = await Promise.all([
        inventoryConsumptionService.getModuleConsumptionHistory('MEDIA_PREPARATION'),
        inventoryConsumptionService.getModuleConsumptionHistory('REPRODUCTION'),
        inventoryConsumptionService.getModuleConsumptionHistory('GENOMIC')
      ]);

      const allConsumptions = [
        ...mediaConsumptions,
        ...reproductionConsumptions,
        ...genomicConsumptions
      ].sort((a, b) => new Date(b.consumptionDate).getTime() - new Date(a.consumptionDate).getTime());

      setRecentConsumptions(allConsumptions.slice(0, 8));

      // Load module consumption summary
      const summaryData = await inventoryConsumptionService.getModuleConsumptionSummary('month');
      setModuleConsumption(summaryData);

      // Calculate metrics
      const totalConsumptions = summaryData.reduce((sum, module) => sum + module.totalConsumptions, 0);
      const totalCost = summaryData.reduce((sum, module) => sum + module.totalCost, 0);
      const topModule = summaryData.length > 0 
        ? summaryData.reduce((max, module) => module.totalCost > max.totalCost ? module : max).module
        : '';

      setConsumptionMetrics({
        totalConsumptions,
        totalCost,
        avgCostPerProcedure: totalConsumptions > 0 ? totalCost / totalConsumptions : 0,
        topModule: topModule.replace('_', ' '),
        utilizationRate: 96.8,
        wastePercentage: 2.3,
        costTrend: 'down'
      });

    } catch (error) {
      console.error('Error loading integration data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModuleIcon = (module: string) => {
    switch (module.toUpperCase().replace('_', '')) {
      case 'MEDIAPREPARATION':
        return <FlaskConical className="h-5 w-5 text-blue-600" />;
      case 'REPRODUCTION':
        return <Factory className="h-5 w-5 text-pink-600" />;
      case 'GENOMIC':
        return <Dna className="h-5 w-5 text-purple-600" />;
      default:
        return <Package className="h-5 w-5 text-gray-600" />;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Module Integration Hub</h2>
            <p className="text-purple-100 mt-1">
              Cross-module inventory tracking, consumption analytics, and procurement automation
            </p>
          </div>
          <div className="flex space-x-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">PHASE 3-5</span>
            <span className="bg-green-500 px-3 py-1 rounded-full text-sm font-medium">ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Integration Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2 text-green-600" />
              Consumption Tracking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Procedures</span>
                <span className="text-lg font-bold">{consumptionMetrics.totalConsumptions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Cost</span>
                <span className="text-lg font-bold">${consumptionMetrics.totalCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Efficiency</span>
                <Badge className="bg-green-100 text-green-800">{consumptionMetrics.utilizationRate}%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ShoppingCart className="h-5 w-5 mr-2 text-blue-600" />
              Procurement Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Active Orders</span>
                <span className="text-lg font-bold">{procurementMetrics.activeOrders}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Monthly Spend</span>
                <span className="text-lg font-bold">${procurementMetrics.monthlySpend.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Pending</span>
                <Badge className="bg-yellow-100 text-yellow-800">{procurementMetrics.pendingApprovals}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
              Analytics Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Cost Per Procedure</span>
                <span className="text-lg font-bold">${consumptionMetrics.avgCostPerProcedure.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Top Module</span>
                <span className="text-sm font-medium">{consumptionMetrics.topModule}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Trend</span>
                <Badge className="bg-green-100 text-green-800">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Optimizing
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Button 
          onClick={() => setActiveSection('consumption')}
          className="bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 h-auto p-4"
        >
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
            <div className="text-left">
              <div className="font-semibold">View Consumption</div>
              <div className="text-xs text-gray-500">Track module usage</div>
            </div>
          </div>
        </Button>

        <Button 
          onClick={() => setActiveSection('procurement')}
          className="bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 h-auto p-4"
        >
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <ShoppingCart className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-left">
              <div className="font-semibold">Procurement</div>
              <div className="text-xs text-gray-500">Manage orders</div>
            </div>
          </div>
        </Button>

        <Button 
          onClick={() => setActiveSection('analytics')}
          className="bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 h-auto p-4"
        >
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <BarChart3 className="h-5 w-5 text-purple-600" />
            </div>
            <div className="text-left">
              <div className="font-semibold">Analytics</div>
              <div className="text-xs text-gray-500">View insights</div>
            </div>
          </div>
        </Button>

        <Button 
          onClick={loadIntegrationData}
          disabled={loading}
          className="bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 h-auto p-4"
        >
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg mr-3">
              <RefreshCw className={`h-5 w-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
            </div>
            <div className="text-left">
              <div className="font-semibold">Refresh</div>
              <div className="text-xs text-gray-500">Update data</div>
            </div>
          </div>
        </Button>
      </div>

      {/* Module Consumption Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="h-5 w-5 mr-2 text-blue-600" />
            Module Consumption Summary
          </CardTitle>
          <CardDescription>
            Monthly consumption across all integrated modules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {moduleConsumption.map((module) => (
              <div key={module.module} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    {getModuleIcon(module.module)}
                    <span className="ml-2 font-medium">{module.module.replace('_', ' ')}</span>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">
                    {module.totalConsumptions} procedures
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Cost</span>
                    <span className="font-medium">${module.totalCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Top Item</span>
                    <span className="font-medium truncate ml-2">
                      {module.topConsumedItems[0]?.itemName || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2 text-green-600" />
            Recent Cross-Module Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentConsumptions.map((consumption, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  {getModuleIcon(consumption.module)}
                  <div>
                    <p className="font-medium text-gray-900">{consumption.procedureType}</p>
                    <p className="text-sm text-gray-600">
                      {consumption.module.replace('_', ' ')} • {consumption.performedBy}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">${consumption.totalCost.toFixed(2)}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(consumption.consumptionDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderConsumptionTracking = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">Consumption Tracking</h3>
        <Button onClick={() => setActiveSection('overview')} variant="outline">
          Back to Overview
        </Button>
      </div>

      {/* Consumption Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Procedures</p>
                <p className="text-2xl font-bold text-gray-900">{consumptionMetrics.totalConsumptions}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">+12.5% this month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Cost</p>
                <p className="text-2xl font-bold text-gray-900">${consumptionMetrics.totalCost.toFixed(2)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="h-4 w-4 text-red-500 mr-1 rotate-180" />
              <span className="text-sm text-green-600">-3.1% cost reduction</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Efficiency Rate</p>
                <p className="text-2xl font-bold text-gray-900">{consumptionMetrics.utilizationRate}%</p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-4 flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">Above 95% target</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Waste Rate</p>
                <p className="text-2xl font-bold text-gray-900">{consumptionMetrics.wastePercentage}%</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-4 flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">Below 5% target</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Consumption Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Consumption Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Module</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Procedure</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Performed By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentConsumptions.map((consumption, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getModuleIcon(consumption.module)}
                        <span className="ml-2 text-sm font-medium text-gray-900">
                          {consumption.module.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {consumption.procedureType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {consumption.performedBy}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${consumption.totalCost.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(consumption.consumptionDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={`${
                        consumption.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        consumption.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {consumption.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderProcurement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">Procurement Management</h3>
        <Button onClick={() => setActiveSection('overview')} variant="outline">
          Back to Overview
        </Button>
      </div>

      {/* Procurement Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Orders</p>
                <p className="text-2xl font-bold text-gray-900">{procurementMetrics.activeOrders}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Spend</p>
                <p className="text-2xl font-bold text-gray-900">${procurementMetrics.monthlySpend.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Suppliers</p>
                <p className="text-2xl font-bold text-gray-900">{procurementMetrics.supplierCount}</p>
              </div>
              <Building2 className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Procurement Actions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="text-lg font-semibold text-blue-900 mb-4">Quick Procurement Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Purchase Order
          </Button>
          <Button className="bg-green-600 hover:bg-green-700">
            <Building2 className="h-4 w-4 mr-2" />
            Manage Suppliers
          </Button>
          <Button className="bg-purple-600 hover:bg-purple-700">
            <TrendingUp className="h-4 w-4 mr-2" />
            View Reorder Alerts
          </Button>
        </div>
      </div>

      {/* Coming Soon Features */}
      <Card>
        <CardHeader>
          <CardTitle>Procurement Features</CardTitle>
          <CardDescription>Advanced procurement management capabilities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-gray-900 mb-2">🔄 Automated Reordering</h5>
              <p className="text-sm text-gray-600">Smart reorder suggestions based on consumption patterns</p>
              <Badge className="mt-2 bg-yellow-100 text-yellow-800">Coming Soon</Badge>
            </div>
            <div className="border rounded-lg p-4">
              <h5 className="font-semibold text-gray-900 mb-2">📊 Supplier Analytics</h5>
              <p className="text-sm text-gray-600">Performance tracking and cost analysis</p>
              <Badge className="mt-2 bg-yellow-100 text-yellow-800">Coming Soon</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">Advanced Analytics</h3>
        <Button onClick={() => setActiveSection('overview')} variant="outline">
          Back to Overview
        </Button>
      </div>

      {/* Analytics Coming Soon */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
            Analytics Dashboard
          </CardTitle>
          <CardDescription>Comprehensive business intelligence and reporting</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h4 className="text-xl font-semibold text-gray-900 mb-2">Advanced Analytics Dashboard</h4>
            <p className="text-gray-600 mb-6">Comprehensive analytics with predictive insights, cost optimization, and performance metrics</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="border rounded-lg p-4">
                <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                <h5 className="font-semibold">Predictive Analytics</h5>
                <p className="text-sm text-gray-600">AI-powered forecasting</p>
              </div>
              <div className="border rounded-lg p-4">
                <Trophy className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <h5 className="font-semibold">Performance Metrics</h5>
                <p className="text-sm text-gray-600">KPI tracking & benchmarking</p>
              </div>
              <div className="border rounded-lg p-4">
                <Target className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <h5 className="font-semibold">Cost Optimization</h5>
                <p className="text-sm text-gray-600">Efficiency recommendations</p>
              </div>
            </div>
            
            <Badge className="bg-purple-100 text-purple-800">Advanced Analytics Coming Soon</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const sections = [
    { id: 'overview', name: 'Integration Overview', component: renderOverview },
    { id: 'consumption', name: 'Consumption Tracking', component: renderConsumptionTracking },
    { id: 'procurement', name: 'Procurement Management', component: renderProcurement },
    { id: 'analytics', name: 'Advanced Analytics', component: renderAnalytics },
  ];

  const activeComponent = sections.find(section => section.id === activeSection)?.component || renderOverview;

  return (
    <div className="space-y-6">
      {/* Navigation Pills */}
      <div className="flex space-x-2 overflow-x-auto">
        {sections.map((section) => (
          <Button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            variant={activeSection === section.id ? "default" : "outline"}
            className="whitespace-nowrap"
          >
            {section.name}
          </Button>
        ))}
      </div>

      {/* Content */}
      {activeComponent()}
    </div>
  );
}; 