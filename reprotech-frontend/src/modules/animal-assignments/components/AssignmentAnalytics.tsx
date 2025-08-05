import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Package,
  Truck,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Filter,
  RefreshCw,
  Info,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { 
  AnimalAssignment,
  AssignmentType,
  AssignmentPurpose,
  AssignmentStatus
} from '@/shared/types/farmOperations';

interface AssignmentAnalyticsProps {
  assignments: AnimalAssignment[];
  onRefresh: () => void;
}

interface AnalyticsData {
  totalAssignments: number;
  activeAssignments: number;
  pendingAssignments: number;
  completedAssignments: number;
  transferredAssignments: number;
  averageDuration: number;
  byPurpose: Record<string, number>;
  byStatus: Record<string, number>;
  byFarm: Record<string, number>;
  byType: Record<string, number>;
  recentActivity: Array<{
    id: string;
    action: string;
    animalName: string;
    date: string;
    status: string;
  }>;
  topPerformingFarms: Array<{
    farmName: string;
    assignments: number;
    successRate: number;
  }>;
  transferStats: {
    total: number;
    thisMonth: number;
    averageTime: number;
    byMethod: Record<string, number>;
  };
}

const AssignmentAnalytics: React.FC<AssignmentAnalyticsProps> = ({
  assignments,
  onRefresh
}) => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [showDetails, setShowDetails] = useState(true);

  // Calculate analytics data
  const calculateAnalytics = (): AnalyticsData => {
    const now = new Date();
    const filteredAssignments = assignments.filter(assignment => {
      const assignmentDate = new Date(assignment.assignedDate);
      const daysDiff = (now.getTime() - assignmentDate.getTime()) / (1000 * 60 * 60 * 24);
      
      switch (timeRange) {
        case '7d': return daysDiff <= 7;
        case '30d': return daysDiff <= 30;
        case '90d': return daysDiff <= 90;
        case '1y': return daysDiff <= 365;
        default: return true;
      }
    });

    const byPurpose: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    const byFarm: Record<string, number> = {};
    const byType: Record<string, number> = {};

    let totalDuration = 0;
    let completedCount = 0;

    filteredAssignments.forEach(assignment => {
      // Count by purpose
      byPurpose[assignment.purpose] = (byPurpose[assignment.purpose] || 0) + 1;
      
      // Count by status
      byStatus[assignment.status] = (byStatus[assignment.status] || 0) + 1;
      
      // Count by farm
      byFarm[assignment.farmName] = (byFarm[assignment.farmName] || 0) + 1;
      
      // Count by type
      byType[assignment.type] = (byType[assignment.type] || 0) + 1;

      // Calculate duration for completed assignments
      if (assignment.status === 'COMPLETED' && assignment.expectedEndDate) {
        const start = new Date(assignment.assignedDate);
        const end = new Date(assignment.expectedEndDate);
        totalDuration += (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        completedCount++;
      }
    });

    // Calculate top performing farms
    const farmStats = Object.entries(byFarm).map(([farmName, count]) => {
      const farmAssignments = filteredAssignments.filter(a => a.farmName === farmName);
      const completed = farmAssignments.filter(a => a.status === 'COMPLETED').length;
      const successRate = count > 0 ? (completed / count) * 100 : 0;
      
      return {
        farmName,
        assignments: count,
        successRate: Math.round(successRate)
      };
    }).sort((a, b) => b.successRate - a.successRate).slice(0, 5);

    // Mock recent activity
    const recentActivity = [
      {
        id: '1',
        action: 'New Assignment',
        animalName: 'Daisy',
        date: new Date().toISOString(),
        status: 'ACTIVE'
      },
      {
        id: '2',
        action: 'Transfer Completed',
        animalName: 'Max',
        date: new Date(Date.now() - 86400000).toISOString(),
        status: 'TRANSFERRED'
      },
      {
        id: '3',
        action: 'Assignment Updated',
        animalName: 'Bella',
        date: new Date(Date.now() - 172800000).toISOString(),
        status: 'ACTIVE'
      }
    ];

    // Mock transfer stats
    const transferStats = {
      total: 45,
      thisMonth: 12,
      averageTime: 2.5,
      byMethod: {
        TRUCK: 30,
        PLANE: 8,
        SHIP: 5,
        WALKING: 2
      }
    };

    return {
      totalAssignments: filteredAssignments.length,
      activeAssignments: byStatus['ACTIVE'] || 0,
      pendingAssignments: byStatus['PENDING'] || 0,
      completedAssignments: byStatus['COMPLETED'] || 0,
      transferredAssignments: byStatus['TRANSFERRED'] || 0,
      averageDuration: completedCount > 0 ? Math.round(totalDuration / completedCount) : 0,
      byPurpose,
      byStatus,
      byFarm,
      byType,
      recentActivity,
      topPerformingFarms: farmStats,
      transferStats
    };
  };

  const analytics = calculateAnalytics();

  const getStatusColor = (status: string) => {
    const colors = {
      ACTIVE: 'text-green-600 bg-green-100',
      PENDING: 'text-yellow-600 bg-yellow-100',
      COMPLETED: 'text-blue-600 bg-blue-100',
      TRANSFERRED: 'text-purple-600 bg-purple-100'
    };
    return colors[status as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  };

  const getPurposeIcon = (purpose: string) => {
    const icons = {
      PRODUCTION: '🥛',
      BREEDING: '🐄',
      FATTENING: '🥩',
      QUARANTINE: '🏥',
      MEDICAL_CARE: '💊',
      RESEARCH: '🔬',
      SHOW: '🏆',
      TRAINING: '📚'
    };
    return icons[purpose as keyof typeof icons] || '📍';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Assignment Analytics</h2>
          <p className="text-sm text-gray-600">Comprehensive insights into animal assignments</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-2"
          >
            {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showDetails ? 'Hide Details' : 'Show Details'}
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Assignments</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalAssignments}</p>
              <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3" />
                +12% from last period
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Assignments</p>
              <p className="text-2xl font-bold text-green-600">{analytics.activeAssignments}</p>
              <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3" />
                +8% from last period
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Assignments</p>
              <p className="text-2xl font-bold text-yellow-600">{analytics.pendingAssignments}</p>
              <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                <ArrowDownRight className="w-3 h-3" />
                -5% from last period
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Duration</p>
              <p className="text-2xl font-bold text-blue-600">{analytics.averageDuration} days</p>
              <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3" />
                +2 days from last period
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Purpose Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Assignments by Purpose</h3>
            <PieChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {Object.entries(analytics.byPurpose)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 5)
              .map(([purpose, count]) => (
                <div key={purpose} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{getPurposeIcon(purpose)}</span>
                    <span className="text-sm font-medium text-gray-900">{purpose}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(count / analytics.totalAssignments) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Assignments by Status</h3>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {Object.entries(analytics.byStatus)
              .sort(([,a], [,b]) => b - a)
              .map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(status)}`}>
                      {status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${(count / analytics.totalAssignments) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Transfer Statistics */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Transfer Statistics</h3>
          <Truck className="w-5 h-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{analytics.transferStats.total}</p>
            <p className="text-sm text-gray-600">Total Transfers</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{analytics.transferStats.thisMonth}</p>
            <p className="text-sm text-gray-600">This Month</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{analytics.transferStats.averageTime}</p>
            <p className="text-sm text-gray-600">Avg Days</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{analytics.transferredAssignments}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
        </div>
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Transfers by Method</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(analytics.transferStats.byMethod).map(([method, count]) => (
              <div key={method} className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-lg font-semibold text-gray-900">{count}</p>
                <p className="text-xs text-gray-600">{method}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performing Farms */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Top Performing Farms</h3>
          <Target className="w-5 h-5 text-gray-400" />
        </div>
        <div className="space-y-4">
          {analytics.topPerformingFarms.map((farm, index) => (
            <div key={farm.farmName} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{farm.farmName}</p>
                  <p className="text-sm text-gray-600">{farm.assignments} assignments</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">{farm.successRate}%</p>
                <p className="text-xs text-gray-600">Success Rate</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      {showDetails && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {analytics.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Package className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.animalName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(activity.status)}`}>
                    {activity.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{formatDate(activity.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Export Analytics</h3>
            <p className="text-sm text-gray-600">Download detailed reports and insights</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export Excel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentAnalytics; 