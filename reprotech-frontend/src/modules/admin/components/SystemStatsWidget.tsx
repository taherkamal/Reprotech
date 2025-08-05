import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Users,
  Activity,
  Shield,
  Server,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  Eye
} from 'lucide-react';
import { SystemStats, UserStatus } from '../types/adminTypes';
import { UserRole } from '@/auth/types';

interface SystemStatsWidgetProps {
  stats: SystemStats;
  onRefresh: () => void;
}

export const SystemStatsWidget: React.FC<SystemStatsWidgetProps> = ({ stats, onRefresh }) => {
  const getHealthColor = (health: string) => {
    switch (health) {
      case 'HEALTHY': return 'text-green-600 bg-green-100';
      case 'WARNING': return 'text-yellow-600 bg-yellow-100';
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatUptime = (uptime: string) => {
    return uptime; // Already formatted as percentage
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Less than an hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* System Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">System Health</p>
                <p className="text-2xl font-bold text-blue-900">{stats.system.systemHealth}</p>
                <p className="text-xs text-blue-500 mt-1">
                  Uptime: {formatUptime(stats.system.uptime)}
                </p>
              </div>
              <div className="p-3 bg-blue-500 rounded-xl">
                <Server className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Active Users</p>
                <p className="text-2xl font-bold text-green-900">{stats.users.active}</p>
                <p className="text-xs text-green-500 mt-1">
                  {stats.users.online} currently online
                </p>
              </div>
              <div className="p-3 bg-green-500 rounded-xl">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-violet-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Daily Activity</p>
                <p className="text-2xl font-bold text-purple-900">{stats.activity.totalToday}</p>
                <p className="text-xs text-purple-500 mt-1">
                  {stats.activity.totalThisWeek} this week
                </p>
              </div>
              <div className="p-3 bg-purple-500 rounded-xl">
                <Activity className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-red-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Security Alerts</p>
                <p className="text-2xl font-bold text-orange-900">
                  {stats.security.lockedAccounts + stats.security.suspiciousActivity}
                </p>
                <p className="text-xs text-orange-500 mt-1">
                  {stats.security.failedLogins} failed logins
                </p>
              </div>
              <div className="p-3 bg-orange-500 rounded-xl">
                <Shield className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Distribution */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="h-5 w-5 text-blue-600" />
              <span>User Distribution by Role</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.users.byRole).map(([role, count]) => {
                const percentage = stats.users.total > 0 ? (count / stats.users.total * 100).toFixed(1) : '0';
                const roleColors: Record<string, string> = {
                  [UserRole.ADMIN]: 'bg-purple-500',
                  [UserRole.VETERINARIAN]: 'bg-blue-500',
                  [UserRole.LAB_TECHNICIAN]: 'bg-indigo-500',
                  [UserRole.CUSTOMER]: 'bg-emerald-500',
                  [UserRole.VIEWER]: 'bg-gray-500'
                };
                
                return (
                  <div key={role} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${roleColors[role] || 'bg-gray-500'}`}></div>
                      <span className="text-sm font-medium text-gray-900">
                        {role.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-900">{count}</span>
                      <span className="text-xs text-gray-500 ml-1">({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Activity by Module */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <span>Activity by Module</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.activity.byModule)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 6)
                .map(([module, count]) => {
                  const maxCount = Math.max(...Object.values(stats.activity.byModule));
                  const percentage = maxCount > 0 ? (count / maxCount * 100) : 0;
                  
                  return (
                    <div key={module} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900 capitalize">
                          {module.replace('-', ' ')}
                        </span>
                        <span className="text-sm font-bold text-gray-900">{count}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Status Distribution */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span>User Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats.users.byStatus).map(([status, count]) => {
                const statusColors: Record<string, string> = {
                  [UserStatus.ACTIVE]: 'text-green-700 bg-green-100',
                  [UserStatus.INACTIVE]: 'text-gray-700 bg-gray-100',
                  [UserStatus.SUSPENDED]: 'text-red-700 bg-red-100',
                  [UserStatus.PENDING]: 'text-yellow-700 bg-yellow-100',
                  [UserStatus.LOCKED]: 'text-orange-700 bg-orange-100'
                };
                
                return (
                  <div key={status} className="flex items-center justify-between">
                    <Badge className={`${statusColors[status]} border-0 text-xs`}>
                      {status}
                    </Badge>
                    <span className="text-sm font-bold text-gray-900">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Security Summary */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <span>Security Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">2FA Enabled</span>
                <span className="text-sm font-bold text-green-600">
                  {stats.security.twoFactorEnabled}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Locked Accounts</span>
                <span className="text-sm font-bold text-orange-600">
                  {stats.security.lockedAccounts}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Failed Logins</span>
                <span className="text-sm font-bold text-red-600">
                  {stats.security.failedLogins}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Suspicious Activity</span>
                <span className="text-sm font-bold text-red-600">
                  {stats.security.suspiciousActivity}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Information */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Server className="h-5 w-5 text-blue-600" />
              <span>System Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">System Health</span>
                <Badge className={`${getHealthColor(stats.system.systemHealth)} border-0 text-xs`}>
                  {stats.system.systemHealth}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Uptime</span>
                <span className="text-sm font-bold text-green-600">
                  {stats.system.uptime}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Active Connections</span>
                <span className="text-sm font-bold text-blue-600">
                  {stats.system.activeConnections}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Backup</span>
                <span className="text-sm font-bold text-gray-600">
                  {formatDate(stats.system.lastBackup)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <span>Quick Actions</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="justify-start">
              <Users className="h-4 w-4 mr-2" />
              View All Users
            </Button>
            <Button variant="outline" className="justify-start">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Security Alerts
            </Button>
            <Button variant="outline" className="justify-start">
              <Eye className="h-4 w-4 mr-2" />
              Activity Logs
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}; 