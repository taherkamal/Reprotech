import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, Radar, ComposedChart, Area, AreaChart
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Users, Award, AlertTriangle, Calendar,
  Target, CheckCircle, Clock, Star, Activity, BarChart3, PieChart as PieChartIcon
} from 'lucide-react';
import { performanceService } from '../services/performanceService';
import { PerformanceDashboard } from '../types/performanceTypes';

const PerformanceReviewDashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<PerformanceDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardData();
  }, [selectedPeriod]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await performanceService.getPerformanceSummary(selectedPeriod);
      setDashboard(data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No dashboard data available</p>
      </div>
    );
  }

  const KPICard = ({ title, value, change, trend, icon: Icon, color }: any) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <div className="flex items-center mt-1">
              {trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {change}
              </span>
            </div>
          )}
        </div>
        <Icon className="h-12 w-12 text-gray-400" style={{ color }} />
      </div>
    </div>
  );

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Reviews"
          value={dashboard.totalEvaluations}
          change="+8.2%"
          trend="up"
          icon={Users}
          color="#3B82F6"
        />
        <KPICard
          title="Avg. Rating"
          value={dashboard.averageRating.toFixed(1)}
          change="+0.3"
          trend="up"
          icon={Star}
          color="#10B981"
        />
        <KPICard
          title="Pending Reviews"
          value={dashboard.pendingEvaluations}
          change="-12.5%"
          trend="down"
          icon={Clock}
          color="#F59E0B"
        />
        <KPICard
          title="Goal Completion"
          value={`${dashboard.goalStatistics.completionRate.toFixed(1)}%`}
          change="+5.2%"
          trend="up"
          icon={Target}
          color="#8B5CF6"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <PieChartIcon className="h-5 w-5 mr-2 text-blue-600" />
            Rating Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboard.ratingDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {dashboard.ratingDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Trends */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
            Performance Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboard.performanceTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="averageRating" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Average Rating"
              />
              <Line 
                type="monotone" 
                dataKey="reviewCount" 
                stroke="#10B981" 
                strokeWidth={2}
                name="Review Count"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department Performance */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
          Department Performance
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={dashboard.departmentPerformance}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="department" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="averageRating" fill="#3B82F6" name="Average Rating" />
            <Bar dataKey="goalCompletionRate" fill="#10B981" name="Goal Completion %" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const AnalyticsTab = () => (
    <div className="space-y-6">
      {/* Score Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Score Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dashboard.scoreDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="range" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Goal Completion Trends */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Goal Completion Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={dashboard.goalCompletionTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="completedGoals" fill="#10B981" name="Completed Goals" />
            <Line 
              type="monotone" 
              dataKey="completionRate" 
              stroke="#3B82F6" 
              strokeWidth={2}
              name="Completion Rate %"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* KPI Performance Radar */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">KPI Performance Radar</h3>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={dashboard.kpiPerformance}>
            <PolarGrid />
            <PolarAngleAxis dataKey="title" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} />
            <Radar
              name="Average Score"
              dataKey="averageScore"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.6}
            />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const TopPerformersTab = () => (
    <div className="space-y-6">
      {/* Top Performers */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Award className="h-5 w-5 mr-2 text-yellow-600" />
          Top Performers
        </h3>
        <div className="space-y-4">
          {dashboard.topPerformers.map((performer, index) => (
            <div key={performer.employeeId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="bg-yellow-100 text-yellow-800 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-3">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{performer.employeeName}</p>
                  <p className="text-sm text-gray-500">{performer.department} • {performer.position}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">{performer.score.toFixed(1)}</p>
                <p className="text-sm text-gray-500">{performer.reviewCount} reviews</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Improvement Needed */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
          Improvement Needed
        </h3>
        <div className="space-y-4">
          {dashboard.improvementNeeded.map((candidate) => (
            <div key={candidate.employeeId} className="p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-gray-900">{candidate.employeeName}</p>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  candidate.riskLevel === 'high' ? 'bg-red-100 text-red-800' :
                  candidate.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {candidate.riskLevel.toUpperCase()} RISK
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{candidate.department} • {candidate.position}</p>
              <p className="text-sm text-gray-500">Score: {candidate.score.toFixed(1)}</p>
              <div className="mt-2">
                <p className="text-sm font-medium text-gray-700">Recommended Actions:</p>
                <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                  {candidate.recommendedActions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg">
        <h1 className="text-3xl font-bold mb-2">Performance Review Dashboard</h1>
        <p className="text-blue-100">Comprehensive performance analytics and insights</p>
      </div>

      {/* Period Selector */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {dashboard.periodLabel} Performance Overview
            </h2>
            <p className="text-sm text-gray-500">
              {dashboard.totalEmployees} employees • {dashboard.completedEvaluations} completed reviews
            </p>
          </div>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="current">Current Period</option>
            <option value="2024-Q1">Q1 2024</option>
            <option value="2024-Q2">Q2 2024</option>
            <option value="2024-Q3">Q3 2024</option>
            <option value="2024-Q4">Q4 2024</option>
          </select>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white shadow-md rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'performers', label: 'Top Performers', icon: Award }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center px-3 py-4 text-sm font-medium border-b-2 ${
                  activeTab === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'analytics' && <AnalyticsTab />}
          {activeTab === 'performers' && <TopPerformersTab />}
        </div>
      </div>

      {/* Quick Stats Footer */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {dashboard.totalBonusRecommendations.toLocaleString()}
            </div>
            <p className="text-sm text-gray-600">Total Bonus Recommendations ($)</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {dashboard.averageBonusPercentage.toFixed(1)}%
            </div>
            <p className="text-sm text-gray-600">Average Bonus Percentage</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {dashboard.salaryAdjustmentRecommendations}
            </div>
            <p className="text-sm text-gray-600">Salary Adjustment Recommendations</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceReviewDashboard; 