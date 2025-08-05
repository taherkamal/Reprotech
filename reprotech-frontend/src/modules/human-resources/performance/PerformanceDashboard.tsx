import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Target, 
  Award, 
  AlertCircle,
  Calendar,
  DollarSign,
  Star,
  Clock,
  FileText,
  Download,
  Filter,
  RefreshCw,
  Eye,
  ChevronUp,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  XCircle,
  Minus,
  Plus,
  PieChart,
  LineChart
} from 'lucide-react';
import { 
  PerformanceDashboardStats, 
  DepartmentPerformanceStats, 
  TopPerformer, 
  ImprovementCandidate,
  PerformanceGrade,
  PERFORMANCE_GRADES 
} from '../types/performanceTypes';
import { performanceService } from '../services/performanceService';

interface PerformanceDashboardProps {
  period?: string;
  onPeriodChange?: (period: string) => void;
}

const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  period = '2025-Q1',
  onPeriodChange
}) => {
  const [stats, setStats] = useState<PerformanceDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'departments' | 'employees' | 'goals' | 'trends'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const periods = [
    { value: '2025-Q1', label: 'Q1 2025' },
    { value: '2025-Q2', label: 'Q2 2025' },
    { value: '2024-Q4', label: 'Q4 2024' },
    { value: '2024-Q3', label: 'Q3 2024' },
    { value: '2024-Q2', label: 'Q2 2024' },
    { value: '2024-Q1', label: 'Q1 2024' }
  ];

  useEffect(() => {
    fetchDashboardStats();
  }, [period]);

  const fetchDashboardStats = async () => {
    setIsLoading(true);
    try {
      const dashboardStats = await performanceService.getDashboardStats(period);
      setStats(dashboardStats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardStats();
    setIsRefreshing(false);
  };

  const handlePeriodChange = (newPeriod: string) => {
    if (onPeriodChange) {
      onPeriodChange(newPeriod);
    }
  };

  const getGradeColor = (grade: PerformanceGrade) => {
    const gradeInfo = PERFORMANCE_GRADES.find(g => g.value === grade);
    return gradeInfo?.color || 'gray';
  };

  const getScoreColor = (score: number) => {
    if (score >= 9.0) return 'text-emerald-600';
    if (score >= 7.0) return 'text-green-600';
    if (score >= 5.0) return 'text-blue-600';
    if (score >= 3.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 9.0) return 'bg-emerald-50';
    if (score >= 7.0) return 'bg-green-50';
    if (score >= 5.0) return 'bg-blue-50';
    if (score >= 3.0) return 'bg-yellow-50';
    return 'bg-red-50';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const generateScoreDistributionChart = () => {
    if (!stats) return null;

    const maxCount = Math.max(...stats.scoreDistribution.map(d => d.count));
    
    return (
      <div className="space-y-3">
        {stats.scoreDistribution.map((distribution, index) => (
          <div key={distribution.grade} className="flex items-center space-x-3">
            <div className="w-24 text-sm font-medium text-gray-700">
              {distribution.grade}
            </div>
            <div className="flex-1 flex items-center space-x-2">
              <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                <div 
                  className={`h-6 rounded-full transition-all duration-300 ${
                    getGradeColor(distribution.grade) === 'emerald' ? 'bg-emerald-500' :
                    getGradeColor(distribution.grade) === 'green' ? 'bg-green-500' :
                    getGradeColor(distribution.grade) === 'blue' ? 'bg-blue-500' :
                    getGradeColor(distribution.grade) === 'yellow' ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${maxCount > 0 ? (distribution.count / maxCount) * 100 : 0}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-medium text-white">
                    {distribution.count}
                  </span>
                </div>
              </div>
              <div className="w-16 text-sm text-gray-600">
                {distribution.percentage.toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
        <p className="text-gray-500">Unable to load performance dashboard data.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg">
            <BarChart3 className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Performance Dashboard</h1>
            <p className="text-gray-500">
              {stats.periodLabel} • {stats.totalEvaluations} Total Evaluations
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {periods.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
                <BarChart3 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(stats.averageScore)}`}>
                  {stats.averageScore.toFixed(1)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">out of 10.0</div>
              <div className="flex items-center space-x-1 mt-1">
                <ArrowUp className="h-3 w-3 text-green-600" />
                <span className="text-xs text-green-600">+5.2%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.totalEvaluations > 0 
                    ? ((stats.completedEvaluations / stats.totalEvaluations) * 100).toFixed(1)
                    : '0.0'}%
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">
                {stats.completedEvaluations} / {stats.totalEvaluations}
              </div>
              <div className="flex items-center space-x-1 mt-1">
                <ArrowUp className="h-3 w-3 text-green-600" />
                <span className="text-xs text-green-600">+12%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bonuses</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(stats.totalBonusRecommendations)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">
                {stats.averageBonusPercentage.toFixed(1)}% avg
              </div>
              <div className="flex items-center space-x-1 mt-1">
                <ArrowUp className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-purple-600">+8.5%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-orange-100 rounded-lg">
                <Target className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Goal Completion</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.totalGoals > 0 
                    ? ((stats.completedGoals / stats.totalGoals) * 100).toFixed(1)
                    : '0.0'}%
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">
                {stats.completedGoals} / {stats.totalGoals}
              </div>
              <div className="flex items-center space-x-1 mt-1">
                <ArrowUp className="h-3 w-3 text-orange-600" />
                <span className="text-xs text-orange-600">+15%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'departments', label: 'Departments', icon: Users },
            { id: 'employees', label: 'Top Performers', icon: Star },
            { id: 'goals', label: 'Goals Analysis', icon: Target },
            { id: 'trends', label: 'Trends', icon: LineChart }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-3 px-1 border-b-2 text-sm font-medium transition-colors ${
                activeTab === tab.id 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Grade Distribution */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Performance Grade Distribution</h3>
                <PieChart className="h-5 w-5 text-gray-500" />
              </div>
              {generateScoreDistributionChart()}
            </div>

            {/* Quick Stats */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Statistics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Evaluations Completed</span>
                  <span className="text-sm font-medium text-gray-900">
                    {stats.completedEvaluations} / {stats.totalEvaluations}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Pending Evaluations</span>
                  <span className="text-sm font-medium text-gray-900">{stats.pendingEvaluations}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Overdue Evaluations</span>
                  <span className="text-sm font-medium text-red-600">{stats.overdueEvaluations}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Goals On Track</span>
                  <span className="text-sm font-medium text-green-600">{stats.onTrackGoals}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Goals At Risk</span>
                  <span className="text-sm font-medium text-orange-600">{stats.atRiskGoals}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Overdue Goals</span>
                  <span className="text-sm font-medium text-red-600">{stats.overdueGoals}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'departments' && (
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Performance</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Department</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Employees</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Avg Score</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Completed</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Pending</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Goal Rate</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Avg Bonus</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.departmentStats.map((dept) => (
                        <tr 
                          key={dept.department}
                          className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                          onClick={() => setSelectedDepartment(
                            selectedDepartment === dept.department ? null : dept.department
                          )}
                        >
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900">{dept.department}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm text-gray-600">{dept.employeeCount}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className={`font-medium ${getScoreColor(dept.averageScore)}`}>
                              {dept.averageScore.toFixed(1)}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm text-gray-600">{dept.completedEvaluations}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm text-gray-600">{dept.pendingEvaluations}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm text-gray-600">{dept.goalCompletionRate.toFixed(1)}%</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm text-gray-600">{dept.averageBonusPercentage.toFixed(1)}%</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performers */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <h3 className="text-lg font-semibold text-gray-900">Top Performers</h3>
                </div>
                <div className="space-y-4">
                  {stats.topPerformers.map((performer, index) => (
                    <div key={performer.employeeId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-yellow-100 rounded-full">
                          <span className="text-sm font-bold text-yellow-800">{index + 1}</span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{performer.employeeName}</div>
                          <div className="text-sm text-gray-600">{performer.department}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${getScoreColor(performer.overallScore)}`}>
                          {performer.overallScore.toFixed(1)}
                        </div>
                        <div className="text-sm text-gray-600">{performer.grade}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Improvement Needed */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  <h3 className="text-lg font-semibold text-gray-900">Improvement Needed</h3>
                </div>
                <div className="space-y-4">
                  {stats.improvementNeeded.map((candidate) => (
                    <div key={candidate.employeeId} className="p-4 bg-orange-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="font-medium text-gray-900">{candidate.employeeName}</div>
                          <div className="text-sm text-gray-600">{candidate.department}</div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold ${getScoreColor(candidate.overallScore)}`}>
                            {candidate.overallScore.toFixed(1)}
                          </div>
                          <div className="text-sm text-gray-600">{candidate.grade}</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <strong>Key Weaknesses:</strong> {candidate.keyWeaknesses.join(', ')}
                      </div>
                      <div className="text-sm text-gray-600">
                        <strong>Recommended Actions:</strong> {candidate.recommendedActions.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'goals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Goal Status Distribution */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Goal Status Distribution</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Completed</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{stats.completedGoals}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">On Track</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{stats.onTrackGoals}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">At Risk</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{stats.atRiskGoals}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Overdue</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{stats.overdueGoals}</span>
                </div>
              </div>
            </div>

            {/* Goal Completion Trends */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Goal Completion Trends</h3>
              <div className="space-y-4">
                {stats.goalCompletionTrends.map((trend) => (
                  <div key={trend.period} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-sm font-medium text-gray-900">{trend.periodLabel}</div>
                      <div className="text-sm text-gray-600">
                        {trend.completedGoals} / {trend.totalGoals}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {trend.completionRate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {trend.onTimeCompletion} on time
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends</h3>
              <div className="space-y-4">
                {stats.performanceTrends.map((trend) => (
                  <div key={trend.period} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium text-gray-900">{trend.periodLabel}</div>
                      <div className="text-sm text-gray-600">
                        {trend.evaluationCount} evaluations
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className={`font-medium ${getScoreColor(trend.averageScore)}`}>
                          {trend.averageScore.toFixed(1)}
                        </div>
                        <div className="text-xs text-gray-500">Average Score</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <ArrowUp className="h-3 w-3 text-green-600" />
                          <span className="text-sm text-green-600">+{trend.improvementRate.toFixed(1)}%</span>
                        </div>
                        <div className="text-xs text-gray-500">Improvement</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Export and Actions */}
      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4" />
            <span>Export Report</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <FileText className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard; 