// Comprehensive Security Dashboard for RBAC System
import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  Eye, 
  Lock, 
  Activity, 
  AlertTriangle, 
  CheckCircle,
  TrendingUp,
  Database,
  Settings,
  FileText,
  BarChart3,
  UserCheck,
  Clock,
  Download,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import AuditLogViewer from '../../../components/security/AuditLogViewer';
import { useUserPermission, useAuditLogger } from '../../../hooks/useUserPermission';
import { GENOMIC_ACCESS_MATRIX } from '../../../shared/security/GenomicAccessMatrix';
import { UserRole, GenomicModule } from '../../../shared/types/rbac';

interface SecurityStats {
  totalUsers: number;
  activeUsers: number;
  totalPermissions: number;
  restrictedModules: number;
  auditEntries: number;
  failedLogins: number;
  dataExports: number;
  sensitiveAccess: number;
}

interface RoleDistribution {
  role: UserRole;
  count: number;
  percentage: number;
}

const SecurityDashboard: React.FC = () => {
  const [stats, setStats] = useState<SecurityStats>({
    totalUsers: 245,
    activeUsers: 189,
    totalPermissions: 672,
    restrictedModules: 8,
    auditEntries: 12847,
    failedLogins: 23,
    dataExports: 156,
    sensitiveAccess: 89
  });
  
  const [roleDistribution, setRoleDistribution] = useState<RoleDistribution[]>([
    { role: 'admin', count: 12, percentage: 4.9 },
    { role: 'researcher', count: 87, percentage: 35.5 },
    { role: 'technician', count: 98, percentage: 40.0 },
    { role: 'viewer', count: 34, percentage: 13.9 },
    { role: 'collaborator', count: 14, percentage: 5.7 }
  ]);
  
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [showAuditLogs, setShowAuditLogs] = useState(false);
  
  const { isAdmin, checkPermission } = useUserPermission('system_administration');
  const { getAuditLogs } = useAuditLogger();

  useEffect(() => {
    loadSecurityStats();
  }, [selectedTimeRange]);

  const loadSecurityStats = async () => {
    setLoading(true);
    try {
      // In production, this would fetch from API
      // Simulated delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate some mock stats based on time range
      const multiplier = selectedTimeRange === '24h' ? 0.1 : 
                        selectedTimeRange === '7d' ? 0.7 : 
                        selectedTimeRange === '30d' ? 2.5 : 1;
      
      setStats(prev => ({
        ...prev,
        auditEntries: Math.floor(prev.auditEntries * multiplier),
        failedLogins: Math.floor(prev.failedLogins * multiplier),
        dataExports: Math.floor(prev.dataExports * multiplier),
        sensitiveAccess: Math.floor(prev.sensitiveAccess * multiplier)
      }));
    } catch (error) {
      console.error('Failed to load security stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportSecurityReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      time_range: selectedTimeRange,
      statistics: stats,
      role_distribution: roleDistribution,
      audit_logs: getAuditLogs(undefined, undefined, 100)
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getModuleAccessStats = () => {
    const modules: GenomicModule[] = [
      'gwas_analysis', 'snp_panel_builder', 'kinship_analysis', 'parent_finder',
      'quality_control', 'genomic_prediction', 'marker_effect_simulator'
    ];
    
    return modules.map(module => {
      const accessible = Object.values(GENOMIC_ACCESS_MATRIX).filter(rolePermissions =>
        rolePermissions.some(rp => rp.module === module && rp.permissions.length > 0)
      ).length;
      
      return {
        module,
        accessible,
        total: Object.keys(GENOMIC_ACCESS_MATRIX).length,
        percentage: (accessible / Object.keys(GENOMIC_ACCESS_MATRIX).length) * 100
      };
    });
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'researcher': return 'bg-blue-100 text-blue-800';
      case 'technician': return 'bg-green-100 text-green-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      case 'collaborator': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatIcon = (type: string) => {
    switch (type) {
      case 'users': return <Users className="w-6 h-6" />;
      case 'permissions': return <Shield className="w-6 h-6" />;
      case 'activity': return <Activity className="w-6 h-6" />;
      case 'security': return <Lock className="w-6 h-6" />;
      default: return <BarChart3 className="w-6 h-6" />;
    }
  };

  const getStatColor = (type: string) => {
    switch (type) {
      case 'users': return 'text-blue-600';
      case 'permissions': return 'text-green-600';
      case 'activity': return 'text-orange-600';
      case 'security': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to view the security dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Security Dashboard</h1>
                <p className="text-gray-600 mt-1">Comprehensive security monitoring and access control</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
              <Button
                variant="outline"
                onClick={loadSecurityStats}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button onClick={handleExportSecurityReport}>
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className={`${getStatColor('users')} bg-blue-100 p-3 rounded-full`}>
                {getStatIcon('users')}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
                <p className="text-xs text-green-600">
                  {stats.activeUsers} active ({Math.round((stats.activeUsers / stats.totalUsers) * 100)}%)
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className={`${getStatColor('permissions')} bg-green-100 p-3 rounded-full`}>
                {getStatIcon('permissions')}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Permissions</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalPermissions}</p>
                <p className="text-xs text-amber-600">
                  {stats.restrictedModules} restricted modules
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className={`${getStatColor('activity')} bg-orange-100 p-3 rounded-full`}>
                {getStatIcon('activity')}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Audit Entries</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.auditEntries.toLocaleString()}</p>
                <p className="text-xs text-blue-600">
                  {stats.dataExports} data exports
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className={`${getStatColor('security')} bg-red-100 p-3 rounded-full`}>
                {getStatIcon('security')}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Security Events</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.failedLogins}</p>
                <p className="text-xs text-red-600">
                  {stats.sensitiveAccess} sensitive access
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Role Distribution and Module Access */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Role Distribution */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Role Distribution</h3>
            <div className="space-y-4">
              {roleDistribution.map((role) => (
                <div key={role.role} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(role.role)}`}>
                      {role.role.charAt(0).toUpperCase() + role.role.slice(1)}
                    </span>
                    <span className="text-sm text-gray-600">{role.count} users</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${role.percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600">{role.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Module Access Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Module Access Statistics</h3>
            <div className="space-y-4">
              {getModuleAccessStats().map((module) => (
                <div key={module.module} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-900">
                      {module.module.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {module.accessible}/{module.total} roles
                    </span>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${module.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Alerts */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Alerts</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <div>
                  <p className="font-medium text-red-900">Multiple Failed Login Attempts</p>
                  <p className="text-sm text-red-700">23 failed attempts in the last 24 hours</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Investigate
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="font-medium text-amber-900">Unusual Data Export Activity</p>
                  <p className="text-sm text-amber-700">156 exports in the last 7 days (3x normal)</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Review
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="font-medium text-green-900">All Security Checks Passed</p>
                  <p className="text-sm text-green-700">System security is operating normally</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Details
              </Button>
            </div>
          </div>
        </div>

        {/* Audit Log Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Audit Activity</h3>
              <Button
                variant="outline"
                onClick={() => setShowAuditLogs(!showAuditLogs)}
              >
                {showAuditLogs ? 'Hide' : 'Show'} Full Logs
              </Button>
            </div>
          </div>
          
          {showAuditLogs && (
            <AuditLogViewer
              maxHeight="400px"
              showFilters={true}
              autoRefresh={true}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard; 