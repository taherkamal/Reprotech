import React from 'react';
import DashboardLayout from './DashboardLayout';
import { 
  KPIGroup, 
  ActivityTimeline, 
  SummaryTable, 
  QuickActionCard 
} from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { 
  Users, 
  Settings, 
  Shield, 
  Database, 
  Server,
  Monitor,
  HardDrive,
  Activity,
  UserPlus,
  Key,
  Archive,
  AlertTriangle,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, error: kpisError, refetch: refetchKPIs } = useMockKPIs('admin');
  const { activities, loading: activitiesLoading, error: activitiesError } = useMockActivities('admin');
  const { events, chartData, loading: timelineLoading, error: timelineError } = useMockTimeline('admin');

  const breadcrumbs = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Admin Overview' }
  ];

  const filters = [
    {
      key: 'timeRange',
      label: 'Time Range',
      type: 'select' as const,
      options: [
        { value: '24h', label: 'Last 24 Hours' },
        { value: '7d', label: 'Last 7 Days' },
        { value: '30d', label: 'Last 30 Days' },
        { value: '90d', label: 'Last 90 Days' }
      ]
    },
    {
      key: 'module',
      label: 'Module',
      type: 'select' as const,
      options: [
        { value: 'users', label: 'User Management' },
        { value: 'system', label: 'System Settings' },
        { value: 'security', label: 'Security' },
        { value: 'backup', label: 'Backup & Storage' }
      ]
    }
  ];

  // Table columns for recent activities
  const activityColumns = [
    {
      key: 'module',
      title: 'Module',
      sortable: true,
      render: (value: string) => (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value}
        </span>
      )
    },
    {
      key: 'action',
      title: 'Action',
      sortable: true,
      className: 'font-medium text-gray-900'
    },
    {
      key: 'user',
      title: 'User',
      sortable: true
    },
    {
      key: 'timestamp',
      title: 'Time',
      sortable: true,
      render: (value: string) => new Date(value).toLocaleString()
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true
    }
  ];

  // Table actions
  const activityActions = [
    {
      label: 'View Details',
      icon: <Eye className="h-4 w-4" />,
      onClick: (row: any) => console.log('View details', row),
      color: 'blue' as const
    },
    {
      label: 'Edit',
      icon: <Edit className="h-4 w-4" />,
      onClick: (row: any) => console.log('Edit', row),
      color: 'gray' as const,
      show: (row: any) => row.status === 'pending'
    }
  ];

  // Quick Actions
  const quickActions = [
    {
      title: 'User Management',
      description: 'Manage user accounts and permissions',
      icon: <Users className="h-6 w-6" />,
      onClick: () => console.log('Navigate to user management'),
      color: 'blue' as const,
      actionType: 'navigate' as const,
      count: 47
    },
    {
      title: 'System Settings',
      description: 'Configure system parameters',
      icon: <Settings className="h-6 w-6" />,
      onClick: () => console.log('Navigate to system settings'),
      color: 'gray' as const,
      actionType: 'edit' as const
    },
    {
      title: 'Security Center',
      description: 'Monitor security alerts and policies',
      icon: <Shield className="h-6 w-6" />,
      onClick: () => console.log('Navigate to security center'),
      color: 'red' as const,
      actionType: 'view' as const,
      badge: '3'
    },
    {
      title: 'Database Management',
      description: 'Backup and maintenance tools',
      icon: <Database className="h-6 w-6" />,
      onClick: () => console.log('Navigate to database management'),
      color: 'purple' as const,
      actionType: 'navigate' as const
    },
    {
      title: 'Create New User',
      description: 'Add a new user to the system',
      icon: <UserPlus className="h-6 w-6" />,
      onClick: () => console.log('Create new user'),
      color: 'green' as const,
      actionType: 'create' as const,
      variant: 'gradient' as const
    },
    {
      title: 'System Logs',
      description: 'View detailed system logs',
      icon: <Monitor className="h-6 w-6" />,
      onClick: () => console.log('View system logs'),
      color: 'indigo' as const,
      actionType: 'view' as const
    }
  ];

  const handleRefresh = () => {
    refetchKPIs();
  };

  const handleExport = () => {
    console.log('Export dashboard data');
  };

  const handleSettings = () => {
    console.log('Open dashboard settings');
  };

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="System overview and management tools"
      breadcrumbs={breadcrumbs}
      filters={filters}
      showRefresh={true}
      showExport={true}
      showSettings={true}
      onRefresh={handleRefresh}
      onExport={handleExport}
      onSettings={handleSettings}
    >
      <div className="space-y-8">
        {/* KPI Overview */}
        <section>
          <KPIGroup
            title="System Overview"
            subtitle="Key performance indicators for system health and usage"
            kpis={kpis.map(kpi => ({ ...kpi, icon: getKPIIcon(kpi.id) }))}
            loading={kpisLoading}
            error={kpisError || undefined}
            onRetry={refetchKPIs}
            columns={4}
            layout="grid"
          />
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h2>
            <p className="text-sm text-gray-600">Common administrative tasks and shortcuts</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <QuickActionCard
                key={index}
                {...action}
              />
            ))}
          </div>
        </section>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activities */}
          <section>
            <SummaryTable
              title="Recent Activities"
              subtitle="Latest system activities and user actions"
              columns={activityColumns}
              data={activities}
              actions={activityActions}
              loading={activitiesLoading}
              error={activitiesError || undefined}
              searchable={true}
              searchPlaceholder="Search activities..."
              pageSize={8}
              onExport={() => console.log('Export activities')}
            />
          </section>

          {/* System Timeline */}
          <section>
            <ActivityTimeline
              title="System Timeline"
              subtitle="Recent system events and alerts"
              events={events}
              chartData={chartData}
              loading={timelineLoading}
              error={timelineError || undefined}
              viewMode="hybrid"
              maxEvents={10}
              showFilters={true}
              showExport={true}
              onEventClick={(event) => console.log('Event clicked', event)}
              onExport={() => console.log('Export timeline')}
            />
          </section>
        </div>

        {/* System Status Cards */}
        <section>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">System Status</h2>
            <p className="text-sm text-gray-600">Current status of system components</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <SystemStatusCard
              title="Web Server"
              status="online"
              icon={<Server className="h-6 w-6" />}
              details="Last restart: 2 days ago"
            />
            <SystemStatusCard
              title="Database"
              status="online"
              icon={<Database className="h-6 w-6" />}
              details="Query time: 45ms avg"
            />
            <SystemStatusCard
              title="Storage"
              status="warning"
              icon={<HardDrive className="h-6 w-6" />}
              details="78% capacity used"
            />
            <SystemStatusCard
              title="Backup System"
              status="online"
              icon={<Archive className="h-6 w-6" />}
              details="Last backup: 6 hours ago"
            />
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

// Helper function to get KPI icons
const getKPIIcon = (kpiId: string) => {
  const iconMap = {
    'total-users': <Users className="h-6 w-6" />,
    'active-sessions': <Activity className="h-6 w-6" />,
    'system-uptime': <Server className="h-6 w-6" />,
    'storage-used': <HardDrive className="h-6 w-6" />
  };
  return iconMap[kpiId] || <Monitor className="h-6 w-6" />;
};

// System Status Card Component
interface SystemStatusCardProps {
  title: string;
  status: 'online' | 'offline' | 'warning' | 'error';
  icon: React.ReactNode;
  details: string;
}

const SystemStatusCard: React.FC<SystemStatusCardProps> = ({ title, status, icon, details }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'online':
        return 'text-green-600 bg-green-100';
      case 'warning':
        return 'text-yellow-600 bg-yellow-100';
      case 'error':
        return 'text-red-600 bg-red-100';
      case 'offline':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'online':
        return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case 'warning':
        return <AlertTriangle className="h-3 w-3 text-yellow-500" />;
      case 'error':
        return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
      case 'offline':
        return <div className="w-3 h-3 bg-gray-400 rounded-full"></div>;
      default:
        return <div className="w-3 h-3 bg-gray-400 rounded-full"></div>;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg ${getStatusColor()}`}>
          {icon}
        </div>
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          <span className="text-sm font-medium text-gray-600 capitalize">{status}</span>
        </div>
      </div>
      
      <h3 className="font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{details}</p>
    </div>
  );
};

export default AdminDashboard; 