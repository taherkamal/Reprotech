import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from './useAuth';
import { UserRole } from './types';
import { Button } from '@/components/ui/Button';
import { 
  User, 
  LogOut, 
  Settings, 
  Shield, 
  ChevronDown, 
  CheckCircle,
  Clock
} from 'lucide-react';

export const UserProfile: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated || !user) {
    return null;
  }

  const getRoleColor = (role?: UserRole) => {
    if (!role) return 'bg-gray-100 text-gray-800';
    
    switch (role) {
      case UserRole.ADMIN:
        return 'bg-red-100 text-red-800';
      case UserRole.VETERINARIAN:
        return 'bg-blue-100 text-blue-800';
      case UserRole.LAB_TECHNICIAN:
        return 'bg-green-100 text-green-800';
      case UserRole.CUSTOMER:
        return 'bg-purple-100 text-purple-800';
      case UserRole.VIEWER:
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role?: UserRole) => {
    if (!role) return <User className="h-3 w-3" />;
    
    switch (role) {
      case UserRole.ADMIN:
        return <Shield className="h-3 w-3" />;
      case UserRole.VETERINARIAN:
        return <User className="h-3 w-3" />;
      case UserRole.LAB_TECHNICIAN:
        return <CheckCircle className="h-3 w-3" />;
      default:
        return <User className="h-3 w-3" />;
    }
  };

  const formatLastLogin = (lastLogin?: string) => {
    if (!lastLogin) return 'Never';
    
    const date = new Date(lastLogin);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        {/* Avatar */}
        <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
          <span className="text-sm font-medium text-white">
            {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
          </span>
        </div>
        
        {/* User Info */}
        <div className="text-left hidden sm:block">
          <div className="text-sm font-medium text-gray-900">
            {user.name || user.email}
          </div>
          <div className="text-xs text-gray-500">
            {user.role ? user.role.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) : 'User'}
          </div>
        </div>
        
        {/* Chevron */}
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${
          isOpen ? 'transform rotate-180' : ''
        }`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          {/* User Info Header */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-lg font-medium text-white">
                  {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{user.name || user.email}</div>
                <div className="text-sm text-gray-500">{user.email}</div>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                    {getRoleIcon(user.role)}
                    <span>{user.role ? user.role.replace('_', ' ') : 'User'}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Account Details */}
          <div className="p-4 border-b border-gray-100">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">User ID:</span>
                <span className="font-mono text-xs">{user.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Member since:</span>
                <span className="text-xs">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  Last login:
                </span>
                <span className="text-xs">{formatLastLogin(user.lastLogin)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="p-2">
            <button
              onClick={() => {
                setIsOpen(false);
                // Add settings navigation here
              }}
              className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
            >
              <Settings className="h-4 w-4" />
              <span>Account Settings</span>
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Compact version for mobile/small spaces
export const UserProfileCompact: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      {/* Avatar */}
      <div className="h-6 w-6 bg-blue-600 rounded-full flex items-center justify-center">
        <span className="text-xs font-medium text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
      </div>
      
      {/* Name */}
      <span className="text-sm font-medium text-gray-900">
        {user.name.split(' ')[0]}
      </span>
      
      {/* Logout Button */}
      <Button
        onClick={logout}
        variant="ghost"
        size="sm"
        className="p-1"
      >
        <LogOut className="h-3 w-3" />
      </Button>
    </div>
  );
}; 
