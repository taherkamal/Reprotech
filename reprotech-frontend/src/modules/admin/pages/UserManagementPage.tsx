import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/Input';
import {
  Users,
  UserPlus,
  Settings,
  Activity,
  Shield,
  BarChart3,
  Search,
  Filter,
  Download,
  Upload,
  Trash2,
  Edit,
  Eye,
  Lock,
  Unlock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  RefreshCw,
  UserCheck,
  Globe,
  Database,
  Zap,
  TrendingUp,
  Sparkles,
  Plus,
  Grid,
  Package
} from 'lucide-react';
import { 
  AdminUser, 
  UserStatus, 
  UserSearchFilters,
  SystemStats,
  UserActivity,
  BulkUserOperation,
  UserTableColumn
} from '../types/adminTypes';
import { UserRole } from '@/auth/types';
import { userManagementService } from '../services/userManagementService';
import { UserTable } from '../components/UserTable';
import { UserForm } from '../components/UserForm';
import { UserDetailsModal } from '../components/UserDetailsModal';
import { BulkOperationsPanel } from '../components/BulkOperationsPanel';
import { SystemStatsWidget } from '../components/SystemStatsWidget';
import { ActivityFeed } from '../components/ActivityFeed';
import RoleManagement from '../components/RoleManagement';
import PermissionMatrix from '../components/PermissionMatrix';
import PageAccessControl from '../components/PageAccessControl';

type TabType = 'overview' | 'users' | 'roles' | 'permissions' | 'page-access' | 'activity' | 'bulk-ops' | 'settings';

export const UserManagementPage: React.FC = () => {
  // State Management
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [showBulkPanel, setShowBulkPanel] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);

  // Filters
  const [filters, setFilters] = useState<UserSearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  // Load initial data
  useEffect(() => {
    loadData();
  }, [currentPage, pageSize, filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load users
      const usersResponse = await userManagementService.getUsers(currentPage, pageSize, filters);
      setUsers(usersResponse.users);
      setTotalUsers(usersResponse.total);
      
      // Load system stats
      const statsResponse = await userManagementService.getSystemStats();
      setSystemStats(statsResponse.stats);
      
      // Load recent activity
      const activityData = await userManagementService.getUserActivity(undefined, 20);
      setActivities(activityData);
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowUserForm(true);
  };

  const handleEditUser = (user: AdminUser) => {
    setEditingUser(user);
    setShowUserForm(true);
  };

  const handleViewUser = (user: AdminUser) => {
    setSelectedUser(user);
    setShowUserDetails(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userManagementService.deleteUser(userId);
        loadData();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleBulkSelect = (userIds: string[]) => {
    setSelectedUsers(userIds);
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setFilters(prev => ({ ...prev, searchTerm: term }));
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: UserSearchFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const getStatusColor = (status: UserStatus): string => {
    switch (status) {
      case UserStatus.ACTIVE: return 'bg-green-100 text-green-800';
      case UserStatus.INACTIVE: return 'bg-gray-100 text-gray-800';
      case UserStatus.SUSPENDED: return 'bg-red-100 text-red-800';
      case UserStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
      case UserStatus.LOCKED: return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: UserRole): string => {
    switch (role) {
      case UserRole.ADMIN: return 'bg-purple-100 text-purple-800';
      case UserRole.VETERINARIAN: return 'bg-blue-100 text-blue-800';
      case UserRole.LAB_TECHNICIAN: return 'bg-indigo-100 text-indigo-800';
      case UserRole.CUSTOMER: return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const tabs = [
    { 
      id: 'overview', 
      name: 'Overview', 
      icon: BarChart3, 
      description: 'System statistics and insights',
      count: null
    },
    { 
      id: 'users', 
      name: 'User Management', 
      icon: Users, 
      description: 'Manage user accounts and profiles',
      count: systemStats?.users.total
    },
    { 
      id: 'roles', 
      name: 'Role Management', 
      icon: Shield, 
      description: 'Configure roles and permissions',
      count: null
    },
    { 
      id: 'permissions', 
      name: 'Permission Matrix', 
      icon: Grid, 
      description: 'Advanced permission configuration',
      count: null
    },
    { 
      id: 'page-access', 
      name: 'Page Access Control', 
      icon: Database, 
      description: 'Control access to specific pages and data',
      count: null
    },
    { 
      id: 'activity', 
      name: 'Activity Logs', 
      icon: Activity, 
      description: 'User activity and audit trails',
      count: systemStats?.activity.totalToday
    },
    { 
      id: 'bulk-ops', 
      name: 'Bulk Operations', 
      icon: Package, 
      description: 'Mass user operations',
      count: selectedUsers.length > 0 ? selectedUsers.length : null
    },
    { 
      id: 'settings', 
      name: 'System Settings', 
      icon: Settings, 
      description: 'User management configuration',
      count: null
    }
  ];

  if (loading && !systemStats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading user management system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600">Manage users, roles, and permissions</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUserForm(true)}
              className="btn btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Create User
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon size={16} />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {activeTab === 'overview' && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Total Users</p>
                      <p className="text-3xl font-bold">{systemStats?.users.total}</p>
                      <p className="text-blue-100 text-sm mt-1">
                        +{systemStats?.users.newThisMonth} new this month
                      </p>
                    </div>
                    <Users className="text-blue-200" size={32} />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">Active Users</p>
                      <p className="text-3xl font-bold">{systemStats?.users.active}</p>
                      <p className="text-green-100 text-sm mt-1">
                        {systemStats?.users.online} online now
                      </p>
                    </div>
                    <UserCheck className="text-green-200" size={32} />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Today's Activity</p>
                      <p className="text-3xl font-bold">{systemStats?.activity.totalToday}</p>
                      <p className="text-orange-100 text-sm mt-1">
                        {systemStats?.activity.totalThisWeek} this week
                      </p>
                    </div>
                    <Activity className="text-orange-200" size={32} />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-red-100 text-sm font-medium">Security Alerts</p>
                      <p className="text-3xl font-bold">{systemStats?.security.lockedAccounts + systemStats?.security.suspiciousActivity}</p>
                      <p className="text-red-100 text-sm mt-1">
                        {systemStats?.security.failedLogins} failed logins
                      </p>
                    </div>
                    <AlertTriangle className="text-red-200" size={32} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">User Distribution by Role</h3>
                  <div className="space-y-3">
                    {Object.entries(systemStats?.users.byRole || {}).map(([role, count]) => (
                      <div key={role} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 capitalize">{role}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${(count / systemStats?.users.total) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {activities.slice(0, 5).map(activity => (
                      <div key={activity.id} className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">{activity.userName}</span>
                            <span className="text-gray-500"> {activity.action.toLowerCase()} </span>
                            <span className="font-medium">{activity.resource}</span>
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(activity.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="p-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
                <div className="flex items-center space-x-4 w-full lg:w-auto">
                  <div className="relative flex-1 lg:w-96">
                    <SearchInput
                      placeholder="Search users by name, email, or ID..."
                      onSearch={handleSearch}
                      value={searchTerm}
                      className="pr-10"
                    />
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center space-x-2 ${showFilters ? 'bg-blue-50 text-blue-600' : ''}`}
                  >
                    <Filter className="h-4 w-4" />
                    <span>Filters</span>
                  </Button>
                </div>

                <div className="flex items-center space-x-3">
                  {selectedUsers.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => setShowBulkPanel(true)}
                      className="flex items-center space-x-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                    >
                      <Database className="h-4 w-4" />
                      <span>Bulk Actions ({selectedUsers.length})</span>
                    </Button>
                  )}
                  
                  <Button variant="outline" className="flex items-center space-x-2">
                    <Download className="h-4 w-4" />
                    <span>Export</span>
                  </Button>
                </div>
              </div>

              {showFilters && (
                <Card className="border-blue-200 bg-blue-50/50 mt-4">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                        <select 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          onChange={(e) => handleFilterChange({
                            ...filters,
                            role: e.target.value ? [e.target.value as UserRole] : undefined
                          })}
                        >
                          <option value="">All Roles</option>
                          <option value={UserRole.ADMIN}>Administrator</option>
                          <option value={UserRole.VETERINARIAN}>Veterinarian</option>
                          <option value={UserRole.LAB_TECHNICIAN}>Lab Technician</option>
                          <option value={UserRole.CUSTOMER}>Customer</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                        <select 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          onChange={(e) => handleFilterChange({
                            ...filters,
                            status: e.target.value ? [e.target.value as UserStatus] : undefined
                          })}
                        >
                          <option value="">All Statuses</option>
                          <option value={UserStatus.ACTIVE}>Active</option>
                          <option value={UserStatus.INACTIVE}>Inactive</option>
                          <option value={UserStatus.SUSPENDED}>Suspended</option>
                          <option value={UserStatus.PENDING}>Pending</option>
                          <option value={UserStatus.LOCKED}>Locked</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Online Status</label>
                        <select 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          onChange={(e) => handleFilterChange({
                            ...filters,
                            isOnline: e.target.value === '' ? undefined : e.target.value === 'true'
                          })}
                        >
                          <option value="">All Users</option>
                          <option value="true">Online</option>
                          <option value="false">Offline</option>
                        </select>
                      </div>

                      <div className="flex items-end">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setFilters({});
                            setSearchTerm('');
                          }}
                          className="w-full"
                        >
                          Clear Filters
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <UserTable
                users={users}
                loading={loading}
                selectedUsers={selectedUsers}
                onSelectUsers={handleBulkSelect}
                onViewUser={handleViewUser}
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
                currentPage={currentPage}
                pageSize={pageSize}
                totalUsers={totalUsers}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="p-6">
              <RoleManagement />
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="p-6">
              <PermissionMatrix />
            </div>
          )}

          {activeTab === 'page-access' && (
            <div className="p-6">
              <PageAccessControl />
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Activity Logs</h3>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search activities..."
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="">All Actions</option>
                    <option value="LOGIN">Login</option>
                    <option value="CREATE">Create</option>
                    <option value="UPDATE">Update</option>
                    <option value="DELETE">Delete</option>
                  </select>
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Resource
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {activities.map(activity => (
                      <tr key={activity.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-600">
                                {activity.userName.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{activity.userName}</div>
                              <div className="text-sm text-gray-500">{activity.userId}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            {activity.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {activity.resource}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(activity.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            activity.success 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {activity.success ? 'Success' : 'Failed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'bulk-ops' && (
            <div className="p-6">
              <BulkOperationsPanel
                selectedUsers={selectedUsers}
                onOperation={(operation) => {
                  console.log('Bulk operation:', operation);
                  // Handle bulk operation
                }}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="p-6">
              <div className="max-w-4xl mx-auto">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">System Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">Security Settings</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Password Policy
                        </label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                          <option>Standard (8+ characters)</option>
                          <option>Strong (12+ characters, mixed case)</option>
                          <option>Very Strong (16+ characters, special chars)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Session Timeout (minutes)
                        </label>
                        <input
                          type="number"
                          defaultValue="30"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            defaultChecked
                            className="rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Require two-factor authentication
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">Notification Settings</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            defaultChecked
                            className="rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Email notifications for failed logins
                          </span>
                        </label>
                      </div>
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            defaultChecked
                            className="rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            SMS alerts for critical actions
                          </span>
                        </label>
                      </div>
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            className="rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Daily activity reports
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">System Maintenance</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Backup Schedule
                        </label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                          <option>Daily at 2:00 AM</option>
                          <option>Weekly on Sunday</option>
                          <option>Monthly on 1st</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Data Retention (days)
                        </label>
                        <input
                          type="number"
                          defaultValue="365"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
                        Save Settings
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">Integration Settings</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            defaultChecked
                            className="rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Enable API access
                          </span>
                        </label>
                      </div>
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            className="rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Allow external authentication
                          </span>
                        </label>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          API Rate Limit (requests/hour)
                        </label>
                        <input
                          type="number"
                          defaultValue="1000"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showUserForm && (
        <UserForm
          user={editingUser}
          onClose={() => setShowUserForm(false)}
          onSave={() => {
            setShowUserForm(false);
            loadData();
          }}
        />
      )}

      {showUserDetails && selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setShowUserDetails(false)}
          onEdit={() => {
            setEditingUser(selectedUser);
            setShowUserDetails(false);
            setShowUserForm(true);
          }}
        />
      )}

      {showBulkPanel && (
        <BulkOperationsPanel
          selectedUsers={selectedUsers}
          onClose={() => setShowBulkPanel(false)}
          onOperation={(operation) => {
            console.log('Bulk operation:', operation);
            setShowBulkPanel(false);
            loadData();
          }}
        />
      )}
    </div>
  );
};

export default UserManagementPage; 