import React from 'react';
import DashboardLayout from './DashboardLayout';
import { KPIGroup, ActivityTimeline, SummaryTable, QuickActionCard } from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { TestTube, Activity, Target, Zap } from 'lucide-react';

export const LabDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, error: kpisError, refetch } = useMockKPIs('lab');
  const { activities, loading: activitiesLoading } = useMockActivities('lab');
  const { events, chartData, loading: timelineLoading } = useMockTimeline('lab');

  return (
    <DashboardLayout title="Laboratory Dashboard" subtitle="Lab management and testing" showRefresh onRefresh={refetch}>
      <div className="space-y-8">
        <KPIGroup
          title="Lab Metrics"
          kpis={kpis.map(kpi => ({ ...kpi, icon: <TestTube className="h-6 w-6" /> }))}
          loading={kpisLoading}
          columns={4}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SummaryTable
            title="Recent Tests"
            columns={[
              { key: 'module', title: 'Test Type', sortable: true },
              { key: 'action', title: 'Action', sortable: true },
              { key: 'user', title: 'Technician', sortable: true },
              { key: 'status', title: 'Status', sortable: true }
            ]}
            data={activities}
            loading={activitiesLoading}
            pageSize={8}
          />
          <ActivityTimeline
            title="Lab Timeline"
            events={events}
            chartData={chartData}
            loading={timelineLoading}
            viewMode="timeline"
            maxEvents={10}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LabDashboard; 