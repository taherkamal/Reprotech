import React, { useState } from 'react';
import { Shield, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { RoleTestComponent } from '../components';
import CustomersPage from './CustomersPage';
import { RBACService, ROLES, UserRole } from '../services/rbacService';

const RoleTestPage: React.FC = () => {
  const [showCustomersPage, setShowCustomersPage] = useState(false);
  const [testResults, setTestResults] = useState<Array<{
    role: string;
    tested: boolean;
    passed: boolean;
    errors: string[];
  }>>([]);

  const handleRoleChange = (role: UserRole) => {
    // Force re-render of customer page when role changes
    setShowCustomersPage(false);
    setTimeout(() => setShowCustomersPage(true), 100);
  };

  const runRoleTest = async (role: UserRole) => {
    try {
      // Set the role
      RBACService.setCurrentUser({
        id: `${role.id}-test`,
        name: `${role.name} Test User`,
        email: `${role.id}@reprotech.com`,
        role: role
      });

      // Get permissions
      const permissions = RBACService.getUserPermissions();
      
      // Test expected permissions based on role
      const errors: string[] = [];
      
      switch (role.id) {
        case 'admin':
          // Admin should have all permissions
          Object.entries(permissions).forEach(([key, value]) => {
            if (!value) {
              errors.push(`Admin missing permission: ${key}`);
            }
          });
          break;
          
        case 'finance':
          // Finance should have specific permissions
          if (!permissions.viewFinancial) errors.push('Finance missing viewFinancial permission');
          if (!permissions.editCustomer) errors.push('Finance missing editCustomer permission');
          if (!permissions.createCustomer) errors.push('Finance missing createCustomer permission');
          if (!permissions.exportData) errors.push('Finance missing exportData permission');
          if (permissions.deleteCustomer) errors.push('Finance should not have deleteCustomer permission');
          if (permissions.configurePortal) errors.push('Finance should not have configurePortal permission');
          break;
          
        case 'sales':
          // Sales should have specific permissions
          if (!permissions.configurePortal) errors.push('Sales missing configurePortal permission');
          if (!permissions.editCustomer) errors.push('Sales missing editCustomer permission');
          if (!permissions.createCustomer) errors.push('Sales missing createCustomer permission');
          if (!permissions.manageDocuments) errors.push('Sales missing manageDocuments permission');
          if (permissions.viewFinancial) errors.push('Sales should not have viewFinancial permission');
          if (permissions.deleteCustomer) errors.push('Sales should not have deleteCustomer permission');
          break;
          
        case 'viewer':
          // Viewer should only have view permission
          if (!permissions.viewCustomer) errors.push('Viewer missing viewCustomer permission');
          if (permissions.editCustomer) errors.push('Viewer should not have editCustomer permission');
          if (permissions.createCustomer) errors.push('Viewer should not have createCustomer permission');
          if (permissions.deleteCustomer) errors.push('Viewer should not have deleteCustomer permission');
          if (permissions.viewFinancial) errors.push('Viewer should not have viewFinancial permission');
          break;
      }

      // Update test results
      setTestResults(prev => [
        ...prev.filter(r => r.role !== role.name),
        {
          role: role.name,
          tested: true,
          passed: errors.length === 0,
          errors
        }
      ]);

    } catch (error) {
      console.error('Error testing role:', error);
      setTestResults(prev => [
        ...prev.filter(r => r.role !== role.name),
        {
          role: role.name,
          tested: true,
          passed: false,
          errors: ['Test execution failed']
        }
      ]);
    }
  };

  const runAllTests = async () => {
    setTestResults([]);
    for (const role of Object.values(ROLES)) {
      await runRoleTest(role);
      await new Promise(resolve => setTimeout(resolve, 100)); // Small delay between tests
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Customer Management RBAC Test</h1>
          </div>
          <p className="text-gray-600 max-w-3xl">
            This page allows you to test the Role-Based Access Control (RBAC) functionality 
            of the Customer Management system. Switch between different roles to verify 
            that permissions are correctly enforced.
          </p>
        </div>

        {/* Test Controls */}
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Test Controls</h2>
            <button
              onClick={runAllTests}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Run All Tests
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setShowCustomersPage(!showCustomersPage)}
              className={`p-4 rounded-lg border-2 transition-all ${
                showCustomersPage 
                  ? 'border-green-500 bg-green-50 text-green-700' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {showCustomersPage ? 'Hide' : 'Show'} Customer Management Page
            </button>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">
                Current User: <span className="font-medium">{RBACService.getCurrentUser().name}</span>
              </div>
              <div className="text-sm text-gray-600">
                Role: <span className="font-medium">{RBACService.getCurrentUser().role.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Test Results */}
        {testResults.length > 0 && (
          <div className="mb-8 bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Results</h2>
            <div className="space-y-4">
              {testResults.map((result) => (
                <div
                  key={result.role}
                  className={`p-4 rounded-lg border-2 ${
                    result.passed 
                      ? 'border-green-200 bg-green-50' 
                      : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {result.passed ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <div className="font-medium text-gray-900">
                        {result.role} Role - {result.passed ? 'PASSED' : 'FAILED'}
                      </div>
                      {result.errors.length > 0 && (
                        <div className="mt-2 text-sm text-red-600">
                          <ul className="list-disc list-inside space-y-1">
                            {result.errors.map((error, index) => (
                              <li key={index}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Role Test Component */}
        <div className="mb-8">
          <RoleTestComponent onRoleChange={handleRoleChange} />
        </div>

        {/* Customer Management Page */}
        {showCustomersPage && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-4 flex items-center space-x-3">
              <Info className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Customer Management Page (Role: {RBACService.getCurrentUser().role.name})
              </h2>
            </div>
            <div className="border-t pt-4">
              <CustomersPage />
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Testing Instructions</h3>
          <div className="text-sm text-gray-700 space-y-2">
            <p>1. <strong>Use the Role Test Component</strong> to switch between different roles</p>
            <p>2. <strong>Check the Permission Matrix</strong> to see which permissions each role has</p>
            <p>3. <strong>Show the Customer Management Page</strong> to test actual functionality</p>
            <p>4. <strong>Verify</strong> that buttons/actions are hidden or show permission alerts based on role</p>
            <p>5. <strong>Run All Tests</strong> to automatically verify all roles have correct permissions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleTestPage; 