import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, TestTube, Dna, Activity, AlertTriangle, CheckCircle, Clock, Bell } from 'lucide-react';
import { ModuleTemplate } from '@/components/ui/ModuleTemplate';
import { useTranslation } from 'react-i18next';
import { useAutoTranslation } from '@/services/autoTranslationService';
import realApiService from '@/services/realApiService';

interface RecentActivity {
  id: string;
  type: string;
  description: string;
  status: string;
  time: string;
  customer?: string;
  location?: string;
}

interface SystemAlert {
  id: string;
  level: 'high' | 'medium' | 'low';
  message: string;
  source: string;
  timestamp: string;
}

interface KeyMetrics {
    total_animals: number;
    animals_change: string;
    success_rate: number;
    success_change: string;
    lab_tests: number;
    lab_change: string;
    active_projects: number;
    projects_change: string;
}

export const AnalyticsDashboardPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { translateObjectArray, translateText, currentLanguage } = useAutoTranslation();
  
  const [keyMetrics, setKeyMetrics] = useState<KeyMetrics | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [systemAlerts, setSystemAlerts] = useState<SystemAlert[]>([]);
  const [translatedActivities, setTranslatedActivities] = useState<RecentActivity[]>([]);
  const [translatedAlerts, setTranslatedAlerts] = useState<SystemAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await realApiService.getDashboardData();
        setKeyMetrics(data.key_metrics);
        setRecentActivities(data.recent_activities);
        setSystemAlerts(data.system_alerts);
        setError(null);
      } catch (err) {
        setError('Failed to fetch dashboard data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Auto-translate dynamic data when language changes
  useEffect(() => {
    if (recentActivities.length > 0) {
      translateObjectArray(recentActivities, ['type', 'description', 'status', 'customer', 'location']).then(data => setTranslatedActivities(data as RecentActivity[]));
    }
    if (systemAlerts.length > 0) {
      translateObjectArray(systemAlerts, ['message', 'source']).then(data => setTranslatedAlerts(data as SystemAlert[]));
    }
  }, [recentActivities, systemAlerts, currentLanguage, translateObjectArray]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  const StatCard = ({ icon, label, value, change, changeColor }) => (
    <div className="bg-white p-4 rounded-lg shadow-md flex items-center justify-between border-l-4">
      <div className="flex-1 min-w-0 mr-4">
        <p className="text-sm font-medium text-gray-600 truncate">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
        <p className={`text-sm ${changeColor} font-medium`}>{change}</p>
      </div>
      <div className="h-12 w-12 flex items-center justify-center rounded-full bg-blue-50">
        {icon}
      </div>
    </div>
  );

  const ActivityItem = ({ activity }) => (
    <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg mb-3">
      {getStatusIcon(activity.status)}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{activity.type}</p>
        <p className="text-sm text-gray-600">{activity.description}</p>
        <div className="flex items-center space-x-2 mt-1">
          <span className="text-xs text-gray-500">{activity.customer}</span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500">{activity.location}</span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500">{activity.time}</span>
        </div>
      </div>
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        activity.status.toLowerCase().includes('completed') || activity.status.toLowerCase().includes('success') || 
        activity.status.includes('مكتمل') || activity.status.includes('نجح')
          ? 'bg-green-100 text-green-800'
          : activity.status.toLowerCase().includes('progress') || activity.status.includes('قيد التنفيذ')
          ? 'bg-blue-100 text-blue-800'
          : 'bg-yellow-100 text-yellow-800'
      }`}>
        {activity.status}
      </span>
    </div>
  );

  const AlertItem = ({ alert }) => (
    <div className={`p-3 rounded-lg border ${getAlertColor(alert.level)} mb-3`}>
      <div className="flex items-start space-x-3">
        <AlertTriangle className="h-4 w-4 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium">{alert.message}</p>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xs opacity-75">{alert.source}</span>
            <span className="text-xs opacity-50">•</span>
            <span className="text-xs opacity-75">{alert.timestamp}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const features = [
    t('modules.dashboard.analyticsFeatures.performance'),
    t('modules.dashboard.analyticsFeatures.breeding'),
    t('modules.dashboard.analyticsFeatures.labEfficiency'),
    t('modules.dashboard.analyticsFeatures.geneticDiversity'),
    t('modules.dashboard.analyticsFeatures.customerSatisfaction'),
    t('modules.dashboard.analyticsFeatures.financial'),
    t('modules.dashboard.analyticsFeatures.predictive'),
    t('modules.dashboard.analyticsFeatures.customDashboard')
  ];

  const handleCreateReport = () => {
    console.log('Creating new report...');
  };

  const handleImportData = () => {
    console.log('Importing analytics data...');
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'مكتمل':
      case 'نجح':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in progress':
      case 'قيد التنفيذ':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'pending':
      case 'قيد الانتظار':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'high': return 'border-red-200 bg-red-50 text-red-800';
      case 'medium': return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      case 'low': return 'border-green-200 bg-green-50 text-green-800';
      default: return 'border-gray-200 bg-gray-50 text-gray-800';
    }
  };

  const DashboardContent = () => (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard 
          icon={<Users className="h-6 w-6 text-blue-500" />}
          label="Total Animals"
          value={keyMetrics?.total_animals}
          change={keyMetrics?.animals_change}
          changeColor="text-green-500"
        />
        <StatCard 
          icon={<TrendingUp className="h-6 w-6 text-green-500" />}
          label="Success Rate"
          value={`${keyMetrics?.success_rate}%`}
          change={keyMetrics?.success_change}
          changeColor="text-green-500"
        />
        <StatCard 
          icon={<TestTube className="h-6 w-6 text-purple-500" />}
          label="Lab Tests"
          value={keyMetrics?.lab_tests}
          change={keyMetrics?.lab_change}
          changeColor="text-green-500"
        />
        <StatCard 
          icon={<Dna className="h-6 w-6 text-yellow-500" />}
          label="Active Projects"
          value={keyMetrics?.active_projects}
          change={keyMetrics?.projects_change}
          changeColor="text-red-500"
        />
      </div>

      {/* Charts and Dynamic Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Charts Section */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('modules.dashboard.charts.breedingTrends')}</h3>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-gray-500">{t('modules.dashboard.charts.chartPlaceholder')}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('modules.dashboard.charts.geneticDiversity')}</h3>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Dna className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-gray-500">{t('modules.dashboard.charts.geneticPlaceholder')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Content Section - Auto-Translated */}
        <div className="space-y-6">
          {/* Recent Activities with Auto-Translation */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('modules.dashboard.recentActivities.title')}</h3>
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
            <div className="space-y-3">
              {translatedActivities.map(activity => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          </div>

          {/* System Alerts with Auto-Translation */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('modules.dashboard.systemAlerts.title')}</h3>
              <Bell className="h-5 w-5 text-orange-600" />
            </div>
            <div className="space-y-3">
              {translatedAlerts.map(alert => (
                <AlertItem key={alert.id} alert={alert} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ModuleTemplate
      title={t('modules.dashboard.analytics')}
      description={t('modules.dashboard.analyticsDesc')}
      icon={BarChart3}
      color="blue"
      badge="LIVE"
      features={features}
      actions={{
        primary: { label: t('modules.dashboard.actions.createReport'), onClick: handleCreateReport },
        secondary: { label: t('modules.dashboard.actions.importData'), onClick: handleImportData }
      }}
    >
      <DashboardContent />
    </ModuleTemplate>
  );
};