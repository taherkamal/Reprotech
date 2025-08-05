import React from 'react';
import DashboardLayout from './DashboardLayout';
import { KPIGroup, ActivityTimeline, SummaryTable } from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { TrendingUp, Users, Target, DollarSign } from 'lucide-react';

export const SalesDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, refetch } = useMockKPIs('sales');
  const { activities, loading: activitiesLoading } = useMockActivities('sales');
  const { events, chartData, loading: timelineLoading } = useMockTimeline('sales');

  const getKPIIcon = (kpiId: string) => {
    const iconMap = {
      'monthly-sales': <TrendingUp className="h-6 w-6" />,
      'conversion-rate': <Target className="h-6 w-6" />,
      'active-leads': <Users className="h-6 w-6" />,
      'customer-satisfaction': <DollarSign className="h-6 w-6" />
    };
    return iconMap[kpiId] || <TrendingUp className="h-6 w-6" />;
  };

  return (
    <DashboardLayout title="Sales Dashboard" subtitle="Sales performance and customer management" showRefresh onRefresh={refetch}>
      <div className="space-y-8">
        <KPIGroup
          title="Sales Metrics"
          kpis={kpis.map(kpi => ({ ...kpi, icon: getKPIIcon(kpi.id) }))}
          loading={kpisLoading}
          columns={4}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SummaryTable
            title="Recent Sales Activities"
            columns={[
              { key: 'module', title: 'Type', sortable: true },
              { key: 'action', title: 'Action', sortable: true },
              { key: 'user', title: 'Sales Rep', sortable: true },
              { key: 'status', title: 'Status', sortable: true }
            ]}
            data={activities}
            loading={activitiesLoading}
            pageSize={8}
          />
          <ActivityTimeline
            title="Sales Timeline"
            events={events}
            chartData={chartData}
            loading={timelineLoading}
            viewMode="hybrid"
            maxEvents={10}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SalesDashboard; 