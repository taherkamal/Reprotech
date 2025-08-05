import React from 'react';
import DashboardLayout from './DashboardLayout';
import { KPIGroup, ActivityTimeline, SummaryTable, QuickActionCard } from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { Heart, Zap, Users, TrendingUp, Plus, Calendar, Activity, Beaker } from 'lucide-react';

export const ReproDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, error: kpisError, refetch: refetchKPIs } = useMockKPIs('repro');
  const { activities, loading: activitiesLoading, error: activitiesError } = useMockActivities('repro');
  const { events, chartData, loading: timelineLoading, error: timelineError } = useMockTimeline('repro');

  const getKPIIcon = (kpiId: string) => {
    const iconMap = {
      'pregnancy-rate': <Heart className="h-6 w-6" />,
      'embryo-transfers': <Zap className="h-6 w-6" />,
      'active-donors': <Users className="h-6 w-6" />,
      'conception-rate': <TrendingUp className="h-6 w-6" />
    };
    return iconMap[kpiId] || <Heart className="h-6 w-6" />;
  };

  const quickActions = [
    {
      title: 'New Embryo Transfer',
      description: 'Schedule embryo transfer procedure',
      icon: <Zap className="h-6 w-6" />,
      onClick: () => console.log('New embryo transfer'),
      color: 'blue' as const,
      actionType: 'create' as const,
      variant: 'gradient' as const
    },
    {
      title: 'Breeding Schedule',
      description: 'Manage breeding calendar',
      icon: <Calendar className="h-6 w-6" />,
      onClick: () => console.log('Breeding schedule'),
      color: 'green' as const,
      actionType: 'navigate' as const,
      count: 15
    },
    {
      title: 'Pregnancy Monitoring',
      description: 'Track pregnancy progress',
      icon: <Heart className="h-6 w-6" />,
      onClick: () => console.log('Pregnancy monitoring'),
      color: 'red' as const,
      actionType: 'view' as const
    },
    {
      title: 'Genetic Analysis',
      description: 'Analyze genetic data',
      icon: <Beaker className="h-6 w-6" />,
      onClick: () => console.log('Genetic analysis'),
      color: 'purple' as const,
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
      title="Reproduction Dashboard"
      subtitle="Reproductive technology and breeding management"
      showRefresh={true}
      showExport={true}
      onRefresh={refetchKPIs}
    >
      <div className="space-y-8">
        <KPIGroup
          title="Reproductive Metrics"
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
            title="Recent Procedures"
            columns={activityColumns}
            data={activities}
            loading={activitiesLoading}
            error={activitiesError || undefined}
            pageSize={8}
          />
          
          <ActivityTimeline
            title="Reproductive Timeline"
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

export default ReproDashboard; 