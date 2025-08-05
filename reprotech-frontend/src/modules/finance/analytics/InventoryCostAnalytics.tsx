import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/Select';
import {
  Package,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Calculator,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Zap,
  Activity,
  ShoppingCart,
  Factory,
  FlaskConical
} from 'lucide-react';

import { inventoryConsumptionService, ModuleConsumptionSummary, ProcedureCostAnalysis } from '@/modules/inventory/services/inventoryConsumptionService';

interface CostBreakdown {
  category: string;
  cost: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  items: Array<{
    name: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
  }>;
}

interface ProcedureCostSummary {
  procedureType: string;
  module: string;
  totalCost: number;
  totalProcedures: number;
  averageCost: number;
  costPerUnit: number;
  profitMargin: number;
  recommendedPrice: number;
}

interface InventoryCostAnalyticsProps {
  onCostDataUpdate?: (data: any) => void;
}

export const InventoryCostAnalytics: React.FC<InventoryCostAnalyticsProps> = ({
  onCostDataUpdate
}) => {
  const [loading, setLoading] = useState(false);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [consumptionSummary, setConsumptionSummary] = useState<ModuleConsumptionSummary[]>([]);
  const [procedureAnalysis, setProcedureAnalysis] = useState<ProcedureCostAnalysis[]>([]);
  const [costBreakdowns, setCostBreakdowns] = useState<CostBreakdown[]>([]);
  const [totalInventoryCost, setTotalInventoryCost] = useState(0);
  const [costPerProcedure, setCostPerProcedure] = useState(0);
  const [profitMargins, setProfitMargins] = useState<ProcedureCostSummary[]>([]);

  useEffect(() => {
    loadInventoryCostData();
  }, [timeframe, selectedModule]);

  const loadInventoryCostData = async () => {
    setLoading(true);
    try {
      // Load consumption summary by module
      const summaryData = await inventoryConsumptionService.getModuleConsumptionSummary(timeframe);
      setConsumptionSummary(summaryData);

      // Load procedure cost analysis
      const analysisData = await inventoryConsumptionService.analyzeProcedureCosts(
        undefined, // all procedure types
        selectedModule === 'all' ? undefined : selectedModule
      );
      setProcedureAnalysis(analysisData);

      // Calculate derived analytics
      calculateCostBreakdowns(summaryData);
      calculateProfitMargins(analysisData);
      
      const totalCost = summaryData.reduce((sum, module) => sum + module.totalCost, 0);
      setTotalInventoryCost(totalCost);

      const totalProcedures = analysisData.reduce((sum, proc) => sum + proc.totalProcedures, 0);
      setCostPerProcedure(totalProcedures > 0 ? totalCost / totalProcedures : 0);

      // Notify parent component of cost data updates
      onCostDataUpdate?.({
        totalInventoryCost: totalCost,
        costPerProcedure: totalProcedures > 0 ? totalCost / totalProcedures : 0,
        modules: summaryData,
        procedures: analysisData
      });

    } catch (error) {
      console.error('Error loading inventory cost data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCostBreakdowns = (summaryData: ModuleConsumptionSummary[]) => {
    const breakdowns: CostBreakdown[] = [];
    
    // Group by categories
    const categoryMap = new Map();
    
    summaryData.forEach(module => {
      module.topConsumedItems.forEach(item => {
        // Categorize items (simplified categorization)
        let category = 'Other';
        if (item.itemName.toLowerCase().includes('media') || item.itemName.toLowerCase().includes('culture')) {
          category = 'Culture Media';
        } else if (item.itemName.toLowerCase().includes('kit') || item.itemName.toLowerCase().includes('extraction')) {
          category = 'Laboratory Kits';
        } else if (item.itemName.toLowerCase().includes('reagent') || item.itemName.toLowerCase().includes('pcr')) {
          category = 'Reagents';
        } else if (item.itemName.toLowerCase().includes('semen') || item.itemName.toLowerCase().includes('embryo')) {
          category = 'Biological Samples';
        } else if (item.itemName.toLowerCase().includes('catheter') || item.itemName.toLowerCase().includes('consumable')) {
          category = 'Consumables';
        }

        if (!categoryMap.has(category)) {
          categoryMap.set(category, {
            category,
            cost: 0,
            items: []
          });
        }

        const categoryData = categoryMap.get(category);
        categoryData.cost += item.totalCost;
        categoryData.items.push({
          name: item.itemName,
          quantity: item.totalQuantity,
          unitCost: item.totalCost / item.totalQuantity,
          totalCost: item.totalCost
        });
      });
    });

    const totalCost = Array.from(categoryMap.values()).reduce((sum, cat) => sum + cat.cost, 0);
    
    categoryMap.forEach((categoryData) => {
      breakdowns.push({
        ...categoryData,
        percentage: totalCost > 0 ? (categoryData.cost / totalCost) * 100 : 0,
        trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable' // Mock trend
      });
    });

    setCostBreakdowns(breakdowns.sort((a, b) => b.cost - a.cost));
  };

  const calculateProfitMargins = (analysisData: ProcedureCostAnalysis[]) => {
    const margins: ProcedureCostSummary[] = analysisData.map(proc => {
      // Calculate recommended pricing with standard profit margins
      const markupPercentage = getRecommendedMarkup(proc.module);
      const recommendedPrice = proc.averageCost * (1 + markupPercentage / 100);
      
      return {
        procedureType: proc.procedureType,
        module: proc.module,
        totalCost: proc.averageCost * proc.totalProcedures,
        totalProcedures: proc.totalProcedures,
        averageCost: proc.averageCost,
        costPerUnit: proc.efficiency.costPerUnit,
        profitMargin: markupPercentage,
        recommendedPrice
      };
    });

    setProfitMargins(margins);
  };

  const getRecommendedMarkup = (module: string): number => {
    // Standard markup percentages by module type
    switch (module.toUpperCase()) {
      case 'MEDIA_PREPARATION': return 35; // 35% markup
      case 'REPRODUCTION': return 50; // 50% markup for specialized procedures
      case 'GENOMIC': return 60; // 60% markup for high-tech analysis
      case 'LABORATORY': return 40;
      case 'CLINICAL': return 45;
      default: return 40;
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-green-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getModuleIcon = (module: string) => {
    switch (module.toUpperCase()) {
      case 'MEDIA_PREPARATION':
        return <FlaskConical className="h-5 w-5 text-blue-600" />;
      case 'REPRODUCTION':
        return <Factory className="h-5 w-5 text-pink-600" />;
      case 'GENOMIC':
        return <Zap className="h-5 w-5 text-purple-600" />;
      default:
        return <Package className="h-5 w-5 text-gray-600" />;
    }
  };

  const exportCostAnalysis = () => {
    const data = {
      summary: {
        totalInventoryCost,
        costPerProcedure,
        timeframe,
        generatedAt: new Date().toISOString()
      },
      moduleConsumption: consumptionSummary,
      procedureAnalysis,
      costBreakdowns,
      profitMargins
    };

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-cost-analysis-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Package className="h-6 w-6 mr-2 text-green-600" />
            Inventory Cost Analytics
          </h2>
          <p className="text-gray-600 mt-1">
            Track inventory consumption costs across all modules and procedures
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Select value={timeframe} onValueChange={(value: any) => setTimeframe(value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedModule} onValueChange={setSelectedModule}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select module" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modules</SelectItem>
              <SelectItem value="MEDIA_PREPARATION">Media Preparation</SelectItem>
              <SelectItem value="REPRODUCTION">Reproduction</SelectItem>
              <SelectItem value="GENOMIC">Genomic</SelectItem>
              <SelectItem value="LABORATORY">Laboratory</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={loadInventoryCostData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          
          <Button onClick={exportCostAnalysis} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Inventory Cost</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${totalInventoryCost.toFixed(2)}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">+8.2% from last period</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cost Per Procedure</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${costPerProcedure.toFixed(2)}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calculator className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">-3.1% efficiency gain</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Modules</p>
                <p className="text-2xl font-bold text-gray-900">
                  {consumptionSummary.length}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">All integrated</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Profit Margin</p>
                <p className="text-2xl font-bold text-gray-900">
                  {profitMargins.length > 0 
                    ? `${(profitMargins.reduce((sum, p) => sum + p.profitMargin, 0) / profitMargins.length).toFixed(1)}%`
                    : '0%'
                  }
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">Optimized pricing</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Module Consumption Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
            Module Consumption Summary
          </CardTitle>
          <CardDescription>
            Inventory costs and consumption patterns by module
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {consumptionSummary.map((module, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {getModuleIcon(module.module)}
                    <div>
                      <h4 className="font-semibold text-gray-900">{module.module.replace('_', ' ')}</h4>
                      <p className="text-sm text-gray-600">
                        {module.totalConsumptions} procedures • ${module.totalCost.toFixed(2)} total cost
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      ${(module.totalCost / module.totalConsumptions).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">per procedure</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {module.topConsumedItems.slice(0, 3).map((item, itemIndex) => (
                    <div key={itemIndex} className="bg-gray-50 p-3 rounded">
                      <p className="font-medium text-sm text-gray-900">{item.itemName}</p>
                      <p className="text-xs text-gray-600">
                        {item.totalQuantity} units • ${item.totalCost.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.consumptionCount} procedures
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {consumptionSummary.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No consumption data available for the selected timeframe</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cost Breakdown by Category */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <PieChart className="h-5 w-5 mr-2 text-green-600" />
            Cost Breakdown by Category
          </CardTitle>
          <CardDescription>
            Inventory spending distribution across item categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {costBreakdowns.map((breakdown, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="h-4 w-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{breakdown.category}</h4>
                      <p className="text-sm text-gray-600">
                        {breakdown.percentage.toFixed(1)}% of total inventory cost
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {getTrendIcon(breakdown.trend)}
                    <p className="text-lg font-bold text-gray-900">
                      ${breakdown.cost.toFixed(2)}
                    </p>
                  </div>
                </div>
                
                <div className="bg-gray-200 rounded-full h-2 mb-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                    style={{ width: `${breakdown.percentage}%` }}
                  ></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {breakdown.items.slice(0, 6).map((item, itemIndex) => (
                    <div key={itemIndex} className="bg-gray-50 p-2 rounded text-xs">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-gray-600">
                        {item.quantity} × ${item.unitCost.toFixed(2)} = ${item.totalCost.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Procedure Cost Analysis & Pricing Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2 text-orange-600" />
            Procedure Cost Analysis & Pricing Recommendations
          </CardTitle>
          <CardDescription>
            Cost analysis with recommended pricing for profitability
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Procedure</th>
                  <th className="text-left py-3 px-4">Module</th>
                  <th className="text-right py-3 px-4">Avg Cost</th>
                  <th className="text-right py-3 px-4">Recommended Price</th>
                  <th className="text-right py-3 px-4">Profit Margin</th>
                  <th className="text-right py-3 px-4">Total Procedures</th>
                  <th className="text-right py-3 px-4">Potential Revenue</th>
                </tr>
              </thead>
              <tbody>
                {profitMargins.map((proc, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{proc.procedureType}</p>
                        <p className="text-sm text-gray-600">{proc.totalProcedures} procedures</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className="text-xs">
                        {proc.module.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="font-medium">${proc.averageCost.toFixed(2)}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="font-medium text-green-600">${proc.recommendedPrice.toFixed(2)}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Badge 
                        className={`${
                          proc.profitMargin >= 50 
                            ? 'bg-green-100 text-green-800' 
                            : proc.profitMargin >= 30 
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {proc.profitMargin.toFixed(1)}%
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="text-gray-900">{proc.totalProcedures}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="font-medium text-blue-600">
                        ${(proc.recommendedPrice * proc.totalProcedures).toFixed(2)}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {profitMargins.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No procedure cost analysis available</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryCostAnalytics; 