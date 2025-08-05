import React, { useState } from 'react';
import { 
  UserRole, 
  MOCK_USERS, 
  getRolePermissions,
  Permission
} from '../types/roleTypes';
import { useRole, useRoleInfo } from '../contexts/RoleContext';
import { 
  User, 
  Shield, 
  ChevronDown, 
  Eye, 
  Lock,
  Settings,
  Crown,
  Briefcase,
  Calculator,
  Users
} from 'lucide-react';

const RoleSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, switchRole } = useRole();
  const roleInfo = useRoleInfo();

  if (!user || !roleInfo) return null;

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.FINANCE_MANAGER:
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case UserRole.ACCOUNTANT:
        return <Calculator className="w-4 h-4 text-blue-500" />;
      case UserRole.BILLING_STAFF:
        return <Briefcase className="w-4 h-4 text-green-500" />;
      case UserRole.DEPARTMENT_HEAD:
        return <Users className="w-4 h-4 text-purple-500" />;
      case UserRole.ADMIN:
        return <Shield className="w-4 h-4 text-red-500" />;
      default:
        return <User className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case UserRole.FINANCE_MANAGER:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case UserRole.ACCOUNTANT:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case UserRole.BILLING_STAFF:
        return 'bg-green-100 text-green-800 border-green-200';
      case UserRole.DEPARTMENT_HEAD:
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case UserRole.ADMIN:
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleRoleSwitch = (newRole: UserRole) => {
    switchRole(newRole);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Current Role Display */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${getRoleColor(user.role)} hover:shadow-md`}
      >
        <div className="flex items-center space-x-2">
          {getRoleIcon(user.role)}
          <div className="flex items-center space-x-1">
            <span className="text-sm font-medium">{user.name}</span>
            <span className="text-xs opacity-75">({user.role.replace('_', ' ')})</span>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Role Statistics */}
      <div className="mt-2 flex items-center space-x-4 text-xs text-gray-600">
        <div className="flex items-center space-x-1">
          <Eye className="w-3 h-3" />
          <span>{roleInfo.tabCount} tabs</span>
        </div>
        <div className="flex items-center space-x-1">
          <Lock className="w-3 h-3" />
          <span>{roleInfo.permissionCount} permissions</span>
        </div>
      </div>

      {/* Role Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-medium text-gray-900 mb-1">Switch User Role</h3>
            <p className="text-sm text-gray-600">Test different access levels (Development Mode)</p>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {MOCK_USERS.map((mockUser) => {
              const rolePermissions = getRolePermissions(mockUser.role);
              const isActive = user.id === mockUser.id;
              
              return (
                <button
                  key={mockUser.id}
                  onClick={() => handleRoleSwitch(mockUser.role)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    isActive ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {getRoleIcon(mockUser.role)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{mockUser.name}</span>
                        {isActive && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {mockUser.role.replace('_', ' ')} • {mockUser.department}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {rolePermissions.description}
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{rolePermissions.tabAccess.length} tabs</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Lock className="w-3 h-3" />
                          <span>{rolePermissions.permissions.length} permissions</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-2 text-xs text-gray-600">
              <Settings className="w-3 h-3" />
              <span>Role switching is for development testing only</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleSwitcher; 