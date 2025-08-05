/**
 * Production Backend Dashboard - Main dashboard showing all 6 phases
 * Demonstrates integration with the full production backend
 */

import React, { useState, useEffect } from 'react';
import { 
  useAuth, 
  useBackendHealth, 
  useCustomers, 
  useEmployees, 
  useSelectors,
  useAnalytics 
} from '../hooks/useProductionBackend';
import { productionBackend } from '../services/productionBackendService';

interface DashboardStats {
  customers: number;
  animals: number;
  employees: number;
  equipment: number;
  reproductionRecords: number;
  transactions: number;
}

const ProductionDashboard: React.FC = () => {
  const { isAuthenticated, user, devLogin, logout, loading: authLoading } = useAuth();
  const { health, isHealthy, loading: healthLoading } = useBackendHealth();
  const { customers, total: totalCustomers, loading: customersLoading } = useCustomers();
  const { employees, loading: employeesLoading } = useEmployees();
  const { availableSelectors, loading: selectorsLoading } = useSelectors();
  
  const [stats, setStats] = useState<DashboardStats>({
    customers: 0,
    animals: 0,
    employees: 0,
    equipment: 0,
    reproductionRecords: 0,
    transactions: 0
  });
  
  const [activePhase, setActivePhase] = useState<number>(1);
  const [testResults, setTestResults] = useState<any[]>([]);

  // Load dashboard statistics
  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardStats();
    }
  }, [isAuthenticated]);

  const loadDashboardStats = async () => {
    try {
      // Phase 1: Customers
      const customersData = await productionBackend.getCustomers({ limit: 1 });
      
      // Phase 2: Animals (if accessible)
      let animalsCount = 0;
      try {
        const animalsData = await productionBackend.getAnimals({ limit: 1 });
        animalsCount = animalsData.total || 0;
      } catch (err) {
        console.log('Animals endpoint may require specific permissions');
      }
      
      // Phase 3: Employees
      const employeesData = await productionBackend.getEmployees({ limit: 1 });
      
      // Phase 4: Equipment
      let equipmentCount = 0;
      try {
        const equipmentData = await productionBackend.getLabEquipment();
        equipmentCount = equipmentData.equipment?.length || 0;
      } catch (err) {
        console.log('Equipment data not available');
      }
      
      // Phase 5: Reproduction records
      let reproductionCount = 0;
      try {
        const reproductionData = await productionBackend.getReproductionRecords({ limit: 1 });
        reproductionCount = reproductionData.total || 0;
      } catch (err) {
        console.log('Reproduction data not available');
      }
      
      setStats({
        customers: customersData.total || 0,
        animals: animalsCount,
        employees: employeesData.pagination?.total || 0,
        equipment: equipmentCount,
        reproductionRecords: reproductionCount,
        transactions: 0
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const handleDevLogin = async () => {
    try {
      await devLogin();
    } catch (error) {
      console.error('Dev login failed:', error);
    }
  };

  const runPhaseTests = async (phase: number) => {
    const results: any[] = [];
    
    try {
      switch (phase) {
        case 1: // Customer Management
          results.push({ 
            test: 'Get Customers', 
            status: 'success', 
            data: await productionBackend.getCustomers({ limit: 5 })
          });
          break;
          
        case 2: // Animal Management
          try {
            results.push({ 
              test: 'Get Animals', 
              status: 'success', 
              data: await productionBackend.getAnimals({ limit: 5 })
            });
            results.push({ 
              test: 'Get Species', 
              status: 'success', 
              data: await productionBackend.getSpecies()
            });
          } catch (err: any) {
            results.push({ 
              test: 'Animal Management', 
              status: 'error', 
              error: err.message 
            });
          }
          break;
          
        case 3: // HR Management
          results.push({ 
            test: 'Get Employees', 
            status: 'success', 
            data: await productionBackend.getEmployees()
          });
          break;
          
        case 4: // Laboratory
          results.push({ 
            test: 'Get Lab Equipment', 
            status: 'success', 
            data: await productionBackend.getLabEquipment()
          });
          break;
          
        case 5: // Reproduction & Inventory
          results.push({ 
            test: 'Get Reproduction Records', 
            status: 'success', 
            data: await productionBackend.getReproductionRecords()
          });
          break;
          
        case 6: // Financial
          try {
            results.push({ 
              test: 'Get Financial Transactions', 
              status: 'success', 
              data: await productionBackend.getFinancialTransactions()
            });
          } catch (err: any) {
            results.push({ 
              test: 'Financial Management', 
              status: 'error', 
              error: err.message 
            });
          }
          break;
      }
    } catch (error: any) {
      results.push({ 
        test: `Phase ${phase} Test`, 
        status: 'error', 
        error: error.message 
      });
    }
    
    setTestResults(results);
  };

  if (authLoading || healthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Production Backend...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-center mb-6">ReproTech Production Backend</h1>
          
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Backend Status</h2>
            <div className={`p-3 rounded-md ${isHealthy ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {isHealthy ? '✅ Backend is healthy' : '❌ Backend is not responding'}
            </div>
            {health && (
              <div className="mt-2 text-sm text-gray-600">
                <p>Version: {health.version}</p>
                <p>Environment: {health.environment}</p>
                <p>Services: {Object.keys(health.services || {}).join(', ')}</p>
              </div>
            )}
          </div>
          
          <button
            onClick={handleDevLogin}
            disabled={!isHealthy}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            Development Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">ReproTech Production Dashboard</h1>
              <p className="text-sm text-gray-600">Integrated with Full 6-Phase Backend</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Welcome, {user?.email}
              </div>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Backend Health Status */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Backend Status</h2>
            <div className="flex items-center space-x-4">
              <div className={`px-3 py-1 rounded-full text-sm ${isHealthy ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {isHealthy ? '✅ Healthy' : '❌ Unhealthy'}
              </div>
              {health && (
                <>
                  <span className="text-sm text-gray-600">Version: {health.version}</span>
                  <span className="text-sm text-gray-600">Environment: {health.environment}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Customers</h3>
            <p className="text-2xl font-bold text-blue-600">{stats.customers}</p>
            <p className="text-xs text-gray-400">Phase 1: Customer Management</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Animals</h3>
            <p className="text-2xl font-bold text-green-600">{stats.animals}</p>
            <p className="text-xs text-gray-400">Phase 2: Animal Management</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Employees</h3>
            <p className="text-2xl font-bold text-purple-600">{stats.employees}</p>
            <p className="text-xs text-gray-400">Phase 3: HR Management</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Lab Equipment</h3>
            <p className="text-2xl font-bold text-orange-600">{stats.equipment}</p>
            <p className="text-xs text-gray-400">Phase 4: Laboratory</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Reproduction Records</h3>
            <p className="text-2xl font-bold text-pink-600">{stats.reproductionRecords}</p>
            <p className="text-xs text-gray-400">Phase 5: Reproduction & Inventory</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500">Transactions</h3>
            <p className="text-2xl font-bold text-red-600">{stats.transactions}</p>
            <p className="text-xs text-gray-400">Phase 6: Financial Management</p>
          </div>
        </div>

        {/* Phase Testing Interface */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Phase Testing</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {[1, 2, 3, 4, 5, 6].map(phase => (
              <button
                key={phase}
                onClick={() => {
                  setActivePhase(phase);
                  runPhaseTests(phase);
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  activePhase === phase
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Phase {phase}
              </button>
            ))}
          </div>
          
          {testResults.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-medium">Phase {activePhase} Test Results:</h3>
              {testResults.map((result, index) => (
                <div key={index} className={`p-3 rounded-md text-sm ${
                  result.status === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                }`}>
                  <div className="font-medium">{result.test}</div>
                  {result.status === 'success' ? (
                    <div className="text-xs mt-1">✅ Success - Data loaded</div>
                  ) : (
                    <div className="text-xs mt-1">❌ Error: {result.error}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selector System Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Selector System</h2>
          {selectorsLoading ? (
            <div className="text-gray-600">Loading selectors...</div>
          ) : (
            <div>
              <p className="text-sm text-gray-600 mb-2">Available Selectors ({availableSelectors.length}):</p>
              <div className="flex flex-wrap gap-2">
                {availableSelectors.map(selector => (
                  <span key={selector} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs">
                    {selector}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recent Data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Customers</h2>
            {customersLoading ? (
              <div className="text-gray-600">Loading customers...</div>
            ) : (
              <div className="space-y-2">
                {customers.slice(0, 5).map(customer => (
                  <div key={customer.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                      <div className="font-medium">{customer.name}</div>
                      <div className="text-sm text-gray-600">{customer.email}</div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      customer.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {customer.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">HR Overview</h2>
            {employeesLoading ? (
              <div className="text-gray-600">Loading employees...</div>
            ) : (
              <div className="space-y-2">
                {employees.slice(0, 5).map(employee => (
                  <div key={employee.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                      <div className="font-medium">{employee.name}</div>
                      <div className="text-sm text-gray-600">{employee.email}</div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {employee.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductionDashboard;
