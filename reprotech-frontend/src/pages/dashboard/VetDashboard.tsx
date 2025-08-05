import React from 'react';
import DashboardLayout from './DashboardLayout';
import { KPIGroup, ActivityTimeline, SummaryTable } from '../../shared/components/dashboard';
import { useMockKPIs, useMockActivities, useMockTimeline } from '../../services/mockDashboardServices';
import { Heart, Shield, Activity, TrendingUp } from 'lucide-react';

export const VetDashboard: React.FC = () => {
  const { kpis, loading: kpisLoading, refetch } = useMockKPIs('vet');
  const { activities, loading: activitiesLoading } = useMockActivities('vet');
  const { events, chartData, loading: timelineLoading } = useMockTimeline('vet');

  const getKPIIcon = (kpiId: string) => {
    const iconMap = {
      'animals-examined': <Activity className="h-6 w-6" />,
      'health-score': <Heart className="h-6 w-6" />,
      'vaccinations': <Shield className="h-6 w-6" />,
      'treatment-success': <TrendingUp className="h-6 w-6" />
    };
    return iconMap[kpiId] || <Heart className="h-6 w-6" />;
  };

  return (
    <DashboardLayout title="Veterinary Dashboard" subtitle="Animal health and medical management" showRefresh onRefresh={refetch}>
      <div className="space-y-8">
        <KPIGroup
          title="Veterinary Metrics"
          kpis={kpis.map(kpi => ({ ...kpi, icon: getKPIIcon(kpi.id) }))}
          loading={kpisLoading}
          columns={4}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SummaryTable
            title="Recent Medical Activities"
            columns={[
              { key: 'module', title: 'Treatment Type', sortable: true },
              { key: 'action', title: 'Action', sortable: true },
              { key: 'user', title: 'Veterinarian', sortable: true },
              { key: 'status', title: 'Status', sortable: true }
            ]}
            data={activities}
            loading={activitiesLoading}
            pageSize={8}
          />
          <ActivityTimeline
            title="Medical Timeline"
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

export default VetDashboard; 