import React, { useState } from 'react';
import { Shield, Users, Settings, Eye, Plus, Edit, Trash2, Download, Upload, FileText, PieChart, Receipt, Bell } from 'lucide-react';
import { RBACService, ROLES, UserRole } from '../services/rbacService';

interface RoleTestComponentProps {
  onRoleChange?: (role: UserRole) => void;
}

const RoleTestComponent: React.FC<RoleTestComponentProps> = ({ onRoleChange }) => {
  const [currentUser, setCurrentUser] = useState(() => RBACService.getCurrentUser());
  
  const handleRoleChange = (role: UserRole) => {
    RBACService.setCurrentUser({
      ...currentUser,
      role: role
    });
    setCurrentUser(RBACService.getCurrentUser());
    onRoleChange?.(role);
  };

  const permissions = RBACService.getUserPermissions();

  const permissionTests = [
    { key: 'viewCustomer', label: 'View Customer', icon: Eye, color: 'text-blue-600' },
    { key: 'createCustomer', label: 'Create Customer', icon: Plus, color: 'text-green-600' },
    { key: 'editCustomer', label: 'Edit Customer', icon: Edit, color: 'text-yellow-600' },
    { key: 'deleteCustomer', label: 'Delete Customer', icon: Trash2, color: 'text-red-600' },
    { key: 'viewFinancial', label: 'View Financial', icon: Receipt, color: 'text-purple-600' },
    { key: 'configurePortal', label: 'Configure Portal', icon: Shield, color: 'text-indigo-600' },
    { key: 'manageDocuments', label: 'Manage Documents', icon: FileText, color: 'text-orange-600' },
    { key: 'accessAnalytics', label: 'Access Analytics', icon: PieChart, color: 'text-pink-600' },
    { key: 'bulkOperations', label: 'Bulk Operations', icon: Upload, color: 'text-teal-600' },
    { key: 'exportData', label: 'Export Data', icon: Download, color: 'text-gray-600' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Role-Based Access Control Test</h2>
        <p className="text-gray-600">Test different user roles and their permissions in the Customer Management system</p>
      </div>

      {/* Role Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Select Role to Test:
        </label>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {Object.values(ROLES).map((role) => (
            <button
              key={role.id}
              onClick={() => handleRoleChange(role)}
              className={`p-4 rounded-lg border-2 transition-all ${
                currentUser.role.id === role.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">{role.name}</div>
                  <div className="text-sm text-gray-500">Level {role.level}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Current User Info */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <Users className="h-5 w-5 text-blue-600" />
          <div>
            <div className="font-medium text-gray-900">Current User: {currentUser.name}</div>
            <div className="text-sm text-gray-600">Role: {currentUser.role.name} (Level {currentUser.role.level})</div>
            <div className="text-sm text-gray-600">Email: {currentUser.email}</div>
          </div>
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Permission Matrix</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {permissionTests.map((test) => {
            const IconComponent = test.icon;
            const hasPermission = permissions[test.key as keyof typeof permissions];
            
            return (
              <div
                key={test.key}
                className={`p-4 rounded-lg border-2 ${
                  hasPermission 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent 
                    className={`h-5 w-5 ${hasPermission ? 'text-green-600' : 'text-red-600'}`} 
                  />
                  <div>
                    <div className="font-medium text-gray-900">{test.label}</div>
                    <div className={`text-sm font-medium ${
                      hasPermission ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {hasPermission ? 'ALLOWED' : 'DENIED'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Role Descriptions */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Role Descriptions</h3>
        <div className="space-y-4">
          {Object.values(ROLES).map((role) => (
            <div key={role.id} className="p-4 border rounded-lg">
              <div className="flex items-start space-x-3">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">{role.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Level {role.level} • {role.permissions.length} permissions
                  </div>
                  <div className="text-sm text-gray-500 mt-2">
                    Permissions: {role.permissions.join(', ')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Test Actions */}
      <div className="p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Test Actions</h3>
        <div className="text-sm text-gray-600 space-y-2">
          <p>• <strong>ADMIN:</strong> Full access to all features including delete, financial, and bulk operations</p>
          <p>• <strong>FINANCE:</strong> Can view financials and manage customers but cannot delete or configure portals</p>
          <p>• <strong>SALES:</strong> Can manage customers and configure portals but cannot view financials or delete</p>
          <p>• <strong>VIEWER:</strong> Can only view customer information, no modification permissions</p>
        </div>
      </div>
    </div>
  );
};

export default RoleTestComponent; 