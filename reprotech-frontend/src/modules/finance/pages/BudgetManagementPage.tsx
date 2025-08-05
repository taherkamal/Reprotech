import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Plus, 
  AlertTriangle, 
  BarChart3, 
  Settings,
  TrendingUp,
  Bell,
  Users,
  Building2,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import BudgetAllocationForm from '../tax-budget/BudgetAllocationForm';
import BudgetUsageDashboard from '../tax-budget/BudgetUsageDashboard';
import BudgetAlerts from '../tax-budget/BudgetAlerts';
import { budgetService } from '../services/budgetService';
import { 
  BudgetAllocation, 
  BudgetAlert, 
  BudgetStats 
} from '../types/budgetTypes';

type TabKey = 'dashboard' | 'allocations' | 'alerts' | 'reports';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  badge?: number;
}

export const BudgetManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetAllocation | null>(null);
  const [budgets, setBudgets] = useState<BudgetAllocation[]>([]);
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [stats, setStats] = useState<BudgetStats | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [budgetData, alertData, statsData] = await Promise.all([
        budgetService.getAllBudgets(),
        budgetService.checkAlerts(),
        budgetService.getBudgetStats()
      ]);
      setBudgets(budgetData);
      setAlerts(alertData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading budget data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
    loadData();
  };

  const handleBudgetSave = (budget: BudgetAllocation) => {
    // Update local state
    if (editingBudget) {
      setBudgets(prev => prev.map(b => b.id === budget.id ? budget : b));
    } else {
      setBudgets(prev => [...prev, budget]);
    }
    
    setIsFormOpen(false);
    setEditingBudget(null);
    handleRefresh();
  };

  const handleEditBudget = (budget: BudgetAllocation) => {
    setEditingBudget(budget);
    setIsFormOpen(true);
  };

  const handleBudgetSelect = (budget: BudgetAllocation) => {
    // Handle budget selection from dashboard
    setActiveTab('allocations');
  };

  const handleAlertAction = (alert: BudgetAlert, action: 'acknowledge' | 'view') => {
    if (action === 'view') {
      // Find the related budget and switch to allocations tab
      const relatedBudget = budgets.find(b => b.id === alert.budgetId);
      if (relatedBudget) {
        setActiveTab('allocations');
      }
    }
    // Refresh alerts after action
    handleRefresh();
  };

  const pendingAlertsCount = alerts.filter(a => !a.isAcknowledged).length;
  const criticalAlertsCount = alerts.filter(a => a.severity === 'Critical' && !a.isAcknowledged).length;

  const tabs: TabConfig[] = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Overview and analytics'
    },
    {
      key: 'allocations',
      label: 'Budget Allocations',
      icon: DollarSign,
      description: 'Manage budget assignments'
    },
    {
      key: 'alerts',
      label: 'Alerts',
      icon: Bell,
      description: 'Monitor thresholds',
      badge: pendingAlertsCount
    },
    {
      key: 'reports',
      label: 'Reports',
      icon: TrendingUp,
      description: 'Budget reports and forecasts'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <BudgetUsageDashboard
            refreshTrigger={refreshTrigger}
            onBudgetSelect={handleBudgetSelect}
          />
        );

      case 'allocations':
        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Budget Allocations</h2>
                <p className="text-gray-600">Create and manage budget assignments for cost centers and suppliers</p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button onClick={handleRefresh} variant="secondary">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
                
                <Button
                  onClick={() => setIsFormOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Budget
                </Button>
              </div>
            </div>

            {/* Summary Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Budgets</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalBudgets}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {stats.budgetsByType.supplier} suppliers, {stats.budgetsByType.costCenter} cost centers
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Allocated</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'SAR',
                          minimumFractionDigits: 0
                        }).format(stats.totalAllocated)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {stats.overallUtilization.toFixed(1)}% utilized
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Alerts</p>
                      <p className="text-2xl font-bold text-gray-900">{pendingAlertsCount}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {criticalAlertsCount} critical
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Budgets Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <div className="p-6 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Budget Allocations</h3>
              </div>
              
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600">Loading budgets...</span>
                </div>
              ) : budgets.length === 0 ? (
                <div className="p-12 text-center">
                  <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Budget Allocations</h3>
                  <p className="text-gray-600 mb-4">Create your first budget allocation to get started.</p>
                  <Button
                    onClick={() => setIsFormOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Budget
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Entity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Period
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Allocated
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Spent
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Remaining
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {budgets.map((budget) => {
                        const utilization = budget.amount > 0 ? (budget.committed / budget.amount) * 100 : 0;
                        return (
                          <tr key={budget.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                                  budget.entityType === 'CostCenter' ? 'bg-blue-100' : 'bg-green-100'
                                }`}>
                                  {budget.entityType === 'CostCenter' ? (
                                    <Building2 className={`h-4 w-4 ${budget.entityType === 'CostCenter' ? 'text-blue-600' : 'text-green-600'}`} />
                                  ) : (
                                    <Users className="h-4 w-4 text-green-600" />
                                  )}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{budget.entityName}</div>
                                  <div className="text-sm text-gray-500">{budget.entityType}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {budget.period === 'Monthly' && budget.month 
                                  ? new Date(budget.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                                  : budget.year
                                }
                              </div>
                              <div className="text-sm text-gray-500">{budget.period}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Intl.NumberFormat('en-US', {
                                style: 'currency',
                                currency: 'SAR',
                                minimumFractionDigits: 0
                              }).format(budget.amount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Intl.NumberFormat('en-US', {
                                style: 'currency',
                                currency: 'SAR',
                                minimumFractionDigits: 0
                              }).format(budget.committed)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`text-sm font-medium ${budget.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {new Intl.NumberFormat('en-US', {
                                  style: 'currency',
                                  currency: 'SAR',
                                  minimumFractionDigits: 0
                                }).format(budget.remaining)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full ${
                                      utilization >= 100 ? 'bg-red-500' :
                                      utilization >= 80 ? 'bg-yellow-500' : 'bg-green-500'
                                    }`}
                                    style={{ width: `${Math.min(utilization, 100)}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm text-gray-600">{utilization.toFixed(1)}%</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <Button
                                onClick={() => handleEditBudget(budget)}
                                variant="secondary"
                                size="sm"
                              >
                                Edit
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      case 'alerts':
        return (
          <BudgetAlerts
            refreshTrigger={refreshTrigger}
            onAlertAction={handleAlertAction}
          />
        );

      case 'reports':
        return (
          <div className="space-y-6">
            <div className="text-center py-12">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Budget Reports</h3>
              <p className="text-gray-600">Advanced reporting and forecasting features coming soon.</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Budget Management</h1>
                <p className="text-sm text-gray-600">Procurement budget limits & alert system</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {pendingAlertsCount > 0 && (
                <div className="flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  {pendingAlertsCount} alert{pendingAlertsCount !== 1 ? 's' : ''}
                </div>
              )}
              
              <Button onClick={handleRefresh} variant="secondary">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {tab.label}
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTabContent()}
      </div>

      {/* Budget Allocation Form Modal */}
      <BudgetAllocationForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingBudget(null);
        }}
        onSave={handleBudgetSave}
        editingBudget={editingBudget}
        mode={editingBudget ? 'edit' : 'create'}
      />
    </div>
  );
};

export default BudgetManagementPage; 