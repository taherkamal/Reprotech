import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Activity, 
  Heart, 
  Brain, 
  Eye, 
  Thermometer, 
  Pill, 
  Clock, 
  Calendar, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Users, 
  BarChart3, 
  FileText, 
  Search, 
  Filter,
  Plus,
  Download,
  Bell,
  Zap,
  Target,
  Monitor,
  Gauge,
  Shield,
  RefreshCw,
  Building,
  Star,
  Award
} from 'lucide-react';
import TreatmentTracker from '../components/TreatmentTracker';
import ClinicalExaminationManager from '../components/ClinicalExaminationManager';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';

interface InternalMedicineStats {
  totalPatients: number;
  activePatients: number;
  todayExaminations: number;
  activeTreatments: number;
  criticalCases: number;
  emergencyVisits: number;
  followUpNeeded: number;
  treatmentCompliance: number;
  avgRecoveryTime: number;
  diagnosticAccuracy: number;
  customerSatisfaction: number;
  revenueThisMonth: number;
}

interface TrendData {
  month: string;
  examinations: number;
  treatments: number;
  recovery: number;
  satisfaction: number;
}

interface DiagnosisDistribution {
  condition: string;
  count: number;
  percentage: number;
  avgTreatmentTime: number;
  successRate: number;
}

interface AlertItem {
  id: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  patientName: string;
  time: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface PerformanceMetrics {
  diagnosticAccuracy: number;
  treatmentSuccess: number;
  patientSatisfaction: number;
  responseTime: number;
  costEfficiency: number;
  qualityScore: number;
}

export const InternalMedicinePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<InternalMedicineStats | null>(null);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [diagnostics, setDiagnostics] = useState<DiagnosisDistribution[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      // Simulate API calls - replace with actual API endpoints
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock dashboard data
      setStats({
        totalPatients: 1247,
        activePatients: 89,
        todayExaminations: 23,
        activeTreatments: 67,
        criticalCases: 4,
        emergencyVisits: 12,
        followUpNeeded: 18,
        treatmentCompliance: 87.5,
        avgRecoveryTime: 12.3,
        diagnosticAccuracy: 94.2,
        customerSatisfaction: 91.8,
        revenueThisMonth: 45760.50
      });

      setTrends([
        { month: 'Jan', examinations: 178, treatments: 145, recovery: 89, satisfaction: 92 },
        { month: 'Feb', examinations: 195, treatments: 167, recovery: 91, satisfaction: 90 },
        { month: 'Mar', examinations: 223, treatments: 189, recovery: 88, satisfaction: 93 },
        { month: 'Apr', examinations: 201, treatments: 172, recovery: 93, satisfaction: 91 },
        { month: 'May', examinations: 234, treatments: 201, recovery: 90, satisfaction: 94 },
        { month: 'Jun', examinations: 267, treatments: 230, recovery: 92, satisfaction: 92 }
      ]);

      setDiagnostics([
        { condition: 'Respiratory Infections', count: 89, percentage: 24.3, avgTreatmentTime: 8.5, successRate: 96.2 },
        { condition: 'Digestive Disorders', count: 67, percentage: 18.3, avgTreatmentTime: 12.1, successRate: 89.7 },
        { condition: 'Lameness/Orthopedic', count: 54, percentage: 14.8, avgTreatmentTime: 18.7, successRate: 82.4 },
        { condition: 'Reproductive Issues', count: 43, percentage: 11.7, avgTreatmentTime: 14.2, successRate: 91.5 },
        { condition: 'Skin Conditions', count: 38, percentage: 10.4, avgTreatmentTime: 9.8, successRate: 94.1 },
        { condition: 'Metabolic Disorders', count: 29, percentage: 7.9, avgTreatmentTime: 21.3, successRate: 78.9 },
        { condition: 'Neurological', count: 18, percentage: 4.9, avgTreatmentTime: 25.6, successRate: 71.2 },
        { condition: 'Other', count: 28, percentage: 7.7, avgTreatmentTime: 11.4, successRate: 87.3 }
      ]);

      setAlerts([
        { id: '1', type: 'CRITICAL', title: 'Severe Colic Case', description: 'Patient showing signs of severe abdominal pain', patientName: 'Luna (RT-E-2024-0156)', time: '10 minutes ago', priority: 'HIGH' },
        { id: '2', type: 'WARNING', title: 'Treatment Overdue', description: 'Antibiotic administration 2 hours overdue', patientName: 'Thunder (RT-B-2024-0289)', time: '45 minutes ago', priority: 'MEDIUM' },
        { id: '3', type: 'INFO', title: 'Lab Results Available', description: 'Blood work results ready for review', patientName: 'Bella (RT-C-2024-0234)', time: '1 hour ago', priority: 'LOW' },
        { id: '4', type: 'WARNING', title: 'Follow-up Needed', description: 'Patient requires follow-up examination', patientName: 'Storm (RT-E-2024-0178)', time: '2 hours ago', priority: 'MEDIUM' }
      ]);

      setMetrics({
        diagnosticAccuracy: 94.2,
        treatmentSuccess: 89.7,
        patientSatisfaction: 91.8,
        responseTime: 12.4,
        costEfficiency: 87.3,
        qualityScore: 92.1
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const getStatusColor = (type: string) => {
    switch (type) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'WARNING': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'INFO': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'CRITICAL': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'WARNING': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'INFO': return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default: return <CheckCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    icon: React.ReactNode; 
    color: string;
    trend?: string;
    percentage?: string;
  }> = ({ title, value, subtitle, icon, color, trend, percentage }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <div className="flex items-center space-x-2 mt-1">
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {percentage && (
              <span className={`text-sm ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
                {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'} {percentage}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Patients"
          value={stats?.totalPatients.toLocaleString() || '0'}
          subtitle="All time registry"
          icon={<Users className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
          trend="up"
          percentage="12.3%"
        />
        <StatCard
          title="Active Patients"
          value={stats?.activePatients || '0'}
          subtitle="Currently under treatment"
          icon={<Activity className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
          trend="up"
          percentage="8.7%"
        />
        <StatCard
          title="Today's Examinations"
          value={stats?.todayExaminations || '0'}
          subtitle="Scheduled and completed"
          icon={<Eye className="h-6 w-6 text-purple-600" />}
          color="bg-purple-50"
          trend="up"
          percentage="15.4%"
        />
        <StatCard
          title="Critical Cases"
          value={stats?.criticalCases || '0'}
          subtitle="Requiring immediate attention"
          icon={<AlertCircle className="h-6 w-6 text-red-600" />}
          color="bg-red-50"
          trend="down"
          percentage="5.2%"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Treatment Compliance"
          value={`${stats?.treatmentCompliance || 0}%`}
          subtitle="Adherence to protocols"
          icon={<CheckCircle className="h-6 w-6 text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          title="Avg Recovery Time"
          value={`${stats?.avgRecoveryTime || 0} days`}
          subtitle="Time to full recovery"
          icon={<Clock className="h-6 w-6 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          title="Diagnostic Accuracy"
          value={`${stats?.diagnosticAccuracy || 0}%`}
          subtitle="First-time correct diagnosis"
          icon={<Target className="h-6 w-6 text-purple-600" />}
          color="bg-purple-50"
        />
        <StatCard
          title="Customer Satisfaction"
          value={`${stats?.customerSatisfaction || 0}%`}
          subtitle="Based on feedback surveys"
          icon={<Star className="h-6 w-6 text-yellow-600" />}
          color="bg-yellow-50"
        />
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
          <div className="space-y-4">
            {trends.map((trend, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-600 w-8">{trend.month}</span>
                  <div className="flex space-x-4">
                    <span className="text-xs text-blue-600">Exams: {trend.examinations}</span>
                    <span className="text-xs text-green-600">Treatments: {trend.treatments}</span>
                    <span className="text-xs text-purple-600">Recovery: {trend.recovery}%</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-gray-600">{trend.satisfaction}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Diagnosis Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Common Diagnoses</h3>
          <div className="space-y-3">
            {diagnostics.slice(0, 6).map((diagnosis, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{diagnosis.condition}</span>
                    <span className="text-xs text-gray-500">{diagnosis.count} cases</span>
                  </div>
                  <div className="mt-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${diagnosis.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-500">{diagnosis.percentage}%</span>
                    <span className="text-xs text-green-600">{diagnosis.successRate}% success</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time Alerts */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Real-time Alerts</h3>
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5 text-gray-400" />
            <span className="text-sm text-gray-500">{alerts.length} active alerts</span>
          </div>
        </div>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className={`p-4 rounded-lg border ${getStatusColor(alert.type)}`}>
              <div className="flex items-start space-x-3">
                {getStatusIcon(alert.type)}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{alert.title}</h4>
                    <span className="text-xs text-gray-500">{alert.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                  <p className="text-xs text-gray-500 mt-1">Patient: {alert.patientName}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Metrics */}
      {metrics && (
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{metrics.diagnosticAccuracy}%</div>
              <div className="text-xs text-gray-500">Diagnostic Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{metrics.treatmentSuccess}%</div>
              <div className="text-xs text-gray-500">Treatment Success</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{metrics.patientSatisfaction}%</div>
              <div className="text-xs text-gray-500">Patient Satisfaction</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{metrics.responseTime}h</div>
              <div className="text-xs text-gray-500">Response Time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">{metrics.costEfficiency}%</div>
              <div className="text-xs text-gray-500">Cost Efficiency</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-600">{metrics.qualityScore}%</div>
              <div className="text-xs text-gray-500">Quality Score</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-purple-100 rounded-lg">
            <Stethoscope className="h-8 w-8 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Internal Medicine</h1>
            <p className="text-gray-600">Comprehensive clinical care and patient management</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Overview Dashboard</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('examinations')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'examinations'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>Clinical Examinations</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('treatments')}
            className={`py-2 px-4 border-b-2 font-medium text-sm ${
              activeTab === 'treatments'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Pill className="h-4 w-4" />
              <span>Treatment Tracking</span>
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'examinations' && <ClinicalExaminationManager />}
        {activeTab === 'treatments' && <TreatmentTracker />}
      </div>
    </div>
  );
}; 