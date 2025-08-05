import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Award, 
  Users, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Star,
  FileText,
  BarChart3
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  ResponsiveContainer 
} from 'recharts';
import { trainingService } from '../services/trainingService';
import { TrainingStatistics } from '../types/trainingTypes';

interface TrainingDashboardProps {
  className?: string;
}

const TrainingDashboard: React.FC<TrainingDashboardProps> = ({ className = "" }) => {
  const [statistics, setStatistics] = useState<TrainingStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const stats = await trainingService.getTrainingStatistics();
      setStatistics(stats);
    } catch (err) {
      setError('Failed to load training statistics');
      console.error('Error loading training statistics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading training statistics...</span>
        </div>
      </div>
    );
  }

  if (error || !statistics) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-600">{error || 'Failed to load statistics'}</p>
            <button 
              onClick={loadStatistics}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Total Sessions',
      value: statistics.totalSessions,
      icon: BookOpen,
      color: 'bg-blue-50 text-blue-600',
      bgColor: 'bg-blue-600',
      description: 'All training sessions'
    },
    {
      title: 'Active Certifications',
      value: statistics.validCertifications,
      icon: Award,
      color: 'bg-green-50 text-green-600',
      bgColor: 'bg-green-600',
      description: 'Valid certifications'
    },
    {
      title: 'Upcoming Sessions',
      value: statistics.upcomingSessions,
      icon: Calendar,
      color: 'bg-purple-50 text-purple-600',
      bgColor: 'bg-purple-600',
      description: 'Scheduled sessions'
    },
    {
      title: 'Expiring This Month',
      value: statistics.expiringThisMonth,
      icon: AlertTriangle,
      color: 'bg-orange-50 text-orange-600',
      bgColor: 'bg-orange-600',
      description: 'Certifications expiring'
    },
    {
      title: 'Completed Sessions',
      value: statistics.completedSessions,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
      bgColor: 'bg-emerald-600',
      description: 'Successfully completed'
    },
    {
      title: 'Average Attendance',
      value: Math.round(statistics.averageAttendance),
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
      bgColor: 'bg-indigo-600',
      description: 'Per session'
    }
  ];

  // Certification Status Data for Pie Chart
  const certificationStatusData = [
    { name: 'Valid', value: statistics.validCertifications, color: '#10B981' },
    { name: 'Expired', value: statistics.expiredCertifications, color: '#EF4444' },
    { name: 'Pending', value: statistics.pendingCertifications, color: '#F59E0B' },
  ];

  // Colors for charts
  const chartColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Training & Certification Dashboard</h2>
            <p className="text-gray-600">Overview of training activities and certification status</p>
          </div>
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            <span className="text-sm text-gray-500">Last updated: {new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiCards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                <p className="text-sm text-gray-500 mt-1">{card.description}</p>
              </div>
              <div className={`p-3 rounded-full ${card.color}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Certification Status Pie Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Certification Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={certificationStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {certificationStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Training Completion by Department */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Training by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statistics.trainingByDepartment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="department" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalSessions" fill="#3B82F6" name="Total Sessions" />
                <Bar dataKey="completedSessions" fill="#10B981" name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Trends and Top Trainers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Training Trends */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Training Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={statistics.monthlyTrainingTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sessions" stroke="#3B82F6" name="Sessions" />
                <Line type="monotone" dataKey="attendees" stroke="#10B981" name="Attendees" />
                <Line type="monotone" dataKey="completions" stroke="#F59E0B" name="Completions" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Trainers */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Trainers</h3>
          <div className="space-y-3">
            {statistics.topTrainers.map((trainer, index) => (
              <div key={trainer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                    <span className="text-sm font-semibold text-blue-600">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{trainer.name}</p>
                    <p className="text-sm text-gray-500">{trainer.sessionsCount} sessions</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium text-gray-900">{trainer.averageRating.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Certification Categories */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Certifications by Category</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {statistics.certificationsByCategory.map((category, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{category.category}</h4>
                <span className="text-sm text-gray-500">{category.count}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${category.percentage}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{category.percentage.toFixed(1)}% of total</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="flex items-center space-x-2 p-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
            <BookOpen className="h-5 w-5" />
            <span className="font-medium">Schedule Session</span>
          </button>
          <button className="flex items-center space-x-2 p-3 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
            <Award className="h-5 w-5" />
            <span className="font-medium">Add Certification</span>
          </button>
          <button className="flex items-center space-x-2 p-3 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors">
            <Users className="h-5 w-5" />
            <span className="font-medium">Assign Trainer</span>
          </button>
          <button className="flex items-center space-x-2 p-3 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors">
            <FileText className="h-5 w-5" />
            <span className="font-medium">Generate Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainingDashboard; 