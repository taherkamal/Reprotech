import React from 'react';
import DashboardLayout from './DashboardLayout';
import { KPIGroup, ActivityTimeline, SummaryTable, QuickActionCard } from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { Users, UserPlus, Award, Calendar, TrendingUp, Clock, Target, Briefcase } from 'lucide-react';

export const HRDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, error: kpisError, refetch: refetchKPIs } = useMockKPIs('hr');
  const { activities, loading: activitiesLoading, error: activitiesError } = useMockActivities('hr');
  const { events, chartData, loading: timelineLoading, error: timelineError } = useMockTimeline('hr');

  const getKPIIcon = (kpiId: string) => {
    const iconMap = {
      'total-employees': <Users className="h-6 w-6" />,
      'attendance-rate': <Clock className="h-6 w-6" />,
      'open-positions': <Briefcase className="h-6 w-6" />,
      'employee-satisfaction': <Award className="h-6 w-6" />
    };
    return iconMap[kpiId] || <Users className="h-6 w-6" />;
  };

  const quickActions = [
    {
      title: 'Add Employee',
      description: 'Onboard a new team member',
      icon: <UserPlus className="h-6 w-6" />,
      onClick: () => console.log('Add employee'),
      color: 'green' as const,
      actionType: 'create' as const,
      variant: 'gradient' as const
    },
    {
      title: 'Performance Reviews',
      description: 'Manage employee evaluations',
      icon: <Target className="h-6 w-6" />,
      onClick: () => console.log('Performance reviews'),
      color: 'blue' as const,
      actionType: 'navigate' as const,
      count: 8
    },
    {
      title: 'Attendance Tracking',
      description: 'Monitor attendance patterns',
      icon: <Clock className="h-6 w-6" />,
      onClick: () => console.log('Attendance tracking'),
      color: 'purple' as const,
      actionType: 'view' as const
    },
    {
      title: 'Employee Directory',
      description: 'Browse all employees',
      icon: <Users className="h-6 w-6" />,
      onClick: () => console.log('Employee directory'),
      color: 'indigo' as const,
      actionType: 'navigate' as const
    }
  ];

  const activityColumns = [
    { key: 'module', title: 'Module', sortable: true },
    { key: 'action', title: 'Action', sortable: true },
    { key: 'user', title: 'User', sortable: true },
    { key: 'timestamp', title: 'Time', sortable: true, render: (value: string) => new Date(value).toLocaleString() },
    { key: 'status', title: 'Status', sortable: true }
  ];

  return (
    <DashboardLayout
      title="HR Dashboard"
      subtitle="Human resources overview and management"
      showRefresh={true}
      showExport={true}
      onRefresh={refetchKPIs}
    >
      <div className="space-y-8">
        <KPIGroup
          title="Employee Metrics"
          kpis={kpis.map(kpi => ({ ...kpi, icon: getKPIIcon(kpi.id) }))}
          loading={kpisLoading}
          error={kpisError || undefined}
          onRetry={refetchKPIs}
          columns={4}
        />

        <section>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <QuickActionCard key={index} {...action} />
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SummaryTable
            title="Recent HR Activities"
            columns={activityColumns}
            data={activities}
            loading={activitiesLoading}
            error={activitiesError || undefined}
            pageSize={8}
          />
          
          <ActivityTimeline
            title="HR Timeline"
            events={events}
            chartData={chartData}
            loading={timelineLoading}
            error={timelineError || undefined}
            viewMode="hybrid"
            maxEvents={10}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HRDashboard; 