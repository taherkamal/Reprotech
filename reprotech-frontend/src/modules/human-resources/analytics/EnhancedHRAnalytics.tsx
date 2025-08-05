import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Calendar, 
  DollarSign, 
  Target,
  PieChart,
  Activity,
  Download,
  Filter,
  Search,
  Eye,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Brain,
  Zap,
  Star,
  Award,
  Bell,
  Settings,
  RefreshCw,
  LineChart,
  ArrowUp,
  ArrowDown,
  Minus,
  ThermometerSun,
  Shield,
  UserCheck,
  GraduationCap,
  Briefcase,
  TimerIcon,
  Mail,
  Smartphone,
  Calendar as CalendarIcon,
  User,
  Building,
  MapPin
} from 'lucide-react';

// Enhanced Analytics Data Interfaces
interface PredictiveInsight {
  id: string;
  type: 'trend' | 'alert' | 'recommendation' | 'prediction';
  category: 'attendance' | 'performance' | 'training' | 'turnover' | 'compliance';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  timeframe: string;
  suggestedActions: string[];
  predictedOutcome?: string;
  affectedEmployees?: number;
}

interface AdvancedMetrics {
  attendance: {
    currentRate: number;
    predictedRate: number;
    trend: 'up' | 'down' | 'stable';
    absenteeismCost: number;
    seasonalPattern: MonthlyTrend[];
    topAbsenteeReasons: AbsenteeReason[];
    departmentComparison: DepartmentMetric[];
    predictiveFactors: PredictiveFactor[];
  };
  performance: {
    averageRating: number;
    predictedImprovement: number;
    highPerformers: number;
    atRiskEmployees: number;
    performanceTrend: MonthlyTrend[];
    skillGapAnalysis: SkillGap[];
    promotionReadiness: PromotionCandidate[];
    goalAchievementRate: number;
  };
  training: {
    completionRate: number;
    effectivenessScore: number;
    skillDevelopmentIndex: number;
    trainingROI: number;
    upcomingRequirements: TrainingRequirement[];
    competencyMapping: CompetencyMap[];
    certificationStatus: CertificationStatus[];
    learningPaths: LearningPath[];
  };
  predictiveAnalytics: {
    turnoverRisk: TurnoverPrediction[];
    recruitmentNeeds: RecruitmentForecast[];
    salaryProjections: SalaryProjection[];
    workloadDistribution: WorkloadAnalysis[];
    successFactors: SuccessFactor[];
  };
}

interface MonthlyTrend {
  month: string;
  value: number;
  predicted?: number;
  benchmark?: number;
}

interface AbsenteeReason {
  reason: string;
  count: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
}

interface DepartmentMetric {
  department: string;
  current: number;
  target: number;
  variance: number;
  employeeCount: number;
}

interface PredictiveFactor {
  factor: string;
  impact: number;
  correlation: number;
  confidence: number;
}

interface SkillGap {
  skill: string;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  affectedRoles: string[];
}

interface PromotionCandidate {
  employeeId: string;
  name: string;
  currentRole: string;
  targetRole: string;
  readinessScore: number;
  timeToReady: number;
  skillsNeeded: string[];
}

interface TrainingRequirement {
  training: string;
  dueDate: string;
  employeesAffected: number;
  priority: 'low' | 'medium' | 'high' | 'mandatory';
  complianceRelated: boolean;
}

interface CompetencyMap {
  competency: string;
  averageLevel: number;
  targetLevel: number;
  gap: number;
  businessImpact: 'low' | 'medium' | 'high' | 'critical';
}

interface CertificationStatus {
  certification: string;
  certified: number;
  expiring: number;
  expired: number;
  required: number;
}

interface LearningPath {
  pathName: string;
  enrolled: number;
  completed: number;
  avgCompletionTime: number;
  successRate: number;
}

interface TurnoverPrediction {
  employeeId: string;
  name: string;
  department: string;
  riskScore: number;
  riskFactors: string[];
  retentionActions: string[];
  predictedDate?: string;
}

interface RecruitmentForecast {
  department: string;
  role: string;
  predictedOpenings: number;
  timeframe: string;
  difficulty: 'easy' | 'moderate' | 'difficult' | 'critical';
  recommendedActions: string[];
}

interface SalaryProjection {
  department: string;
  currentAverage: number;
  projectedIncrease: number;
  marketComparison: number;
  budgetImpact: number;
}

interface WorkloadAnalysis {
  department: string;
  currentUtilization: number;
  optimalUtilization: number;
  burnoutRisk: number;
  recommendations: string[];
}

interface SuccessFactor {
  factor: string;
  impact: number;
  currentScore: number;
  benchmark: number;
  improvement: string[];
}

const EnhancedHRAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('30d');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Enhanced Analytics Data
  const [metrics, setMetrics] = useState<AdvancedMetrics>({
    attendance: {
      currentRate: 94.2,
      predictedRate: 93.8,
      trend: 'down',
      absenteeismCost: 28500,
      seasonalPattern: [
        { month: 'Jan 2025', value: 94.2, predicted: 93.8, benchmark: 95.0 },
        { month: 'Feb 2025', value: 93.1, predicted: 92.9, benchmark: 95.0 },
        { month: 'Mar 2025', value: 95.3, predicted: 94.7, benchmark: 95.0 }
      ],
      topAbsenteeReasons: [
        { reason: 'Sick Leave', count: 45, percentage: 35.2, trend: 'up' },
        { reason: 'Personal Leave', count: 32, percentage: 25.0, trend: 'stable' },
        { reason: 'Family Emergency', count: 18, percentage: 14.1, trend: 'down' }
      ],
      departmentComparison: [
        { department: 'Veterinary', current: 96.5, target: 95.0, variance: 1.5, employeeCount: 45 },
        { department: 'Laboratory', current: 94.2, target: 95.0, variance: -0.8, employeeCount: 32 },
        { department: 'Field Operations', current: 91.8, target: 95.0, variance: -3.2, employeeCount: 28 }
      ],
      predictiveFactors: [
        { factor: 'Weather Conditions', impact: 0.85, correlation: 0.72, confidence: 89.2 },
        { factor: 'Workload Level', impact: 0.76, correlation: 0.68, confidence: 84.5 },
        { factor: 'Team Morale', impact: 0.71, correlation: 0.61, confidence: 78.9 }
      ]
    },
    performance: {
      averageRating: 4.3,
      predictedImprovement: 0.2,
      highPerformers: 67,
      atRiskEmployees: 12,
      performanceTrend: [
        { month: 'Oct 2024', value: 4.1, predicted: 4.2, benchmark: 4.0 },
        { month: 'Nov 2024', value: 4.2, predicted: 4.3, benchmark: 4.0 },
        { month: 'Dec 2024', value: 4.3, predicted: 4.4, benchmark: 4.0 }
      ],
      skillGapAnalysis: [
        { skill: 'Digital Veterinary Tools', currentLevel: 3.2, requiredLevel: 4.5, gap: 1.3, priority: 'high', affectedRoles: ['Veterinarian', 'Lab Tech'] },
        { skill: 'Data Analysis', currentLevel: 2.8, requiredLevel: 4.0, gap: 1.2, priority: 'medium', affectedRoles: ['Research', 'Analytics'] }
      ],
      promotionReadiness: [
        { employeeId: 'EMP-001', name: 'Dr. Sarah Ahmed', currentRole: 'Senior Veterinarian', targetRole: 'Department Head', readinessScore: 87.5, timeToReady: 3, skillsNeeded: ['Leadership', 'Budget Management'] }
      ],
      goalAchievementRate: 84.7
    },
    training: {
      completionRate: 89.4,
      effectivenessScore: 4.2,
      skillDevelopmentIndex: 78.9,
      trainingROI: 285.4,
      upcomingRequirements: [
        { training: 'Safety Compliance', dueDate: '2025-02-15', employeesAffected: 45, priority: 'mandatory', complianceRelated: true },
        { training: 'New Equipment Training', dueDate: '2025-03-01', employeesAffected: 28, priority: 'high', complianceRelated: false }
      ],
      competencyMapping: [
        { competency: 'Technical Skills', averageLevel: 4.1, targetLevel: 4.5, gap: 0.4, businessImpact: 'high' },
        { competency: 'Customer Service', averageLevel: 3.8, targetLevel: 4.2, gap: 0.4, businessImpact: 'medium' }
      ],
      certificationStatus: [
        { certification: 'Veterinary License', certified: 42, expiring: 3, expired: 0, required: 45 },
        { certification: 'Safety Certification', certified: 89, expiring: 8, expired: 2, required: 99 }
      ],
      learningPaths: [
        { pathName: 'Leadership Development', enrolled: 24, completed: 18, avgCompletionTime: 45, successRate: 92.3 },
        { pathName: 'Technical Excellence', enrolled: 56, completed: 42, avgCompletionTime: 62, successRate: 87.8 }
      ]
    },
    predictiveAnalytics: {
      turnoverRisk: [
        { employeeId: 'EMP-045', name: 'Dr. Ahmed Hassan', department: 'Laboratory', riskScore: 78.5, riskFactors: ['Workload', 'Compensation'], retentionActions: ['Workload review', 'Salary adjustment'], predictedDate: '2025-04-15' }
      ],
      recruitmentNeeds: [
        { department: 'Veterinary', role: 'Junior Veterinarian', predictedOpenings: 3, timeframe: 'Q2 2025', difficulty: 'moderate', recommendedActions: ['Start recruiting now', 'Partner with universities'] }
      ],
      salaryProjections: [
        { department: 'Veterinary', currentAverage: 125000, projectedIncrease: 8.5, marketComparison: -2.3, budgetImpact: 45000 }
      ],
      workloadDistribution: [
        { department: 'Laboratory', currentUtilization: 87.5, optimalUtilization: 85.0, burnoutRisk: 23.4, recommendations: ['Hire additional staff', 'Process optimization'] }
      ],
      successFactors: [
        { factor: 'Team Collaboration', impact: 0.89, currentScore: 4.2, benchmark: 4.0, improvement: ['Team building activities', 'Cross-training'] }
      ]
    }
  });

  const [insights, setInsights] = useState<PredictiveInsight[]>([
    {
      id: '1',
      type: 'alert',
      category: 'turnover',
      title: 'High Turnover Risk Detected',
      description: 'Dr. Ahmed Hassan shows 78.5% probability of leaving within 3 months',
      confidence: 89.2,
      impact: 'high',
      timeframe: '3 months',
      suggestedActions: ['Schedule retention meeting', 'Review compensation', 'Assess workload'],
      predictedOutcome: 'Potential knowledge loss and replacement cost of $45,000',
      affectedEmployees: 1
    },
    {
      id: '2',
      type: 'recommendation',
      category: 'training',
      title: 'Skills Gap Identified',
      description: 'Digital veterinary tools training needed for 34 employees',
      confidence: 92.7,
      impact: 'medium',
      timeframe: '6 months',
      suggestedActions: ['Design training program', 'Partner with tech vendors', 'Create learning paths'],
      predictedOutcome: '25% improvement in efficiency and patient outcomes',
      affectedEmployees: 34
    },
    {
      id: '3',
      type: 'prediction',
      category: 'attendance',
      title: 'Seasonal Attendance Drop Expected',
      description: 'Winter flu season predicted to reduce attendance by 3.2%',
      confidence: 84.1,
      impact: 'medium',
      timeframe: '2 months',
      suggestedActions: ['Increase flu vaccination campaign', 'Prepare backup staffing', 'Review sick leave policy'],
      predictedOutcome: 'Potential service disruption without preventive measures',
      affectedEmployees: 15
    }
  ]);

  // Auto-refresh functionality
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(() => {
        setLastUpdated(new Date());
        // In real implementation, this would fetch new data
      }, 30000); // Refresh every 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3, description: 'Executive dashboard with key insights' },
    { id: 'attendance', label: 'Attendance Analytics', icon: Calendar, description: 'Predictive attendance analysis' },
    { id: 'performance', label: 'Performance Intelligence', icon: TrendingUp, description: 'AI-powered performance insights' },
    { id: 'training', label: 'Training Analytics', icon: GraduationCap, description: 'Learning effectiveness and ROI' },
    { id: 'predictive', label: 'Predictive Insights', icon: Brain, description: 'AI predictions and recommendations' },
    { id: 'realtime', label: 'Real-Time Monitor', icon: Activity, description: 'Live HR metrics dashboard' }
  ];

  const departments = [
    { id: 'all', name: 'All Departments' },
    { id: 'veterinary', name: 'Veterinary Services' },
    { id: 'laboratory', name: 'Laboratory' },
    { id: 'field', name: 'Field Operations' },
    { id: 'administration', name: 'Administration' },
    { id: 'research', name: 'Research & Development' }
  ];

  const dateRanges = [
    { id: '7d', name: 'Last 7 Days' },
    { id: '30d', name: 'Last 30 Days' },
    { id: '90d', name: 'Last 90 Days' },
    { id: '1y', name: 'Last Year' },
    { id: 'custom', name: 'Custom Range' }
  ];

  const refreshData = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'alert': return AlertTriangle;
      case 'recommendation': return Brain; // Changed from Lightbulb to Brain
      case 'prediction': return Brain;
      case 'trend': return TrendingUp;
      default: return CheckCircle;
    }
  };

  const getInsightColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Attendance Card */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{metrics.attendance.currentRate}%</div>
              <div className="text-xs text-gray-500">Attendance Rate</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Predicted: {metrics.attendance.predictedRate}%
            </div>
            <div className={`flex items-center text-xs ${metrics.attendance.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {metrics.attendance.trend === 'up' ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
              {Math.abs(metrics.attendance.currentRate - metrics.attendance.predictedRate).toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Performance Card */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{metrics.performance.averageRating}</div>
              <div className="text-xs text-gray-500">Avg Performance</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              High Performers: {metrics.performance.highPerformers}
            </div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUp className="h-3 w-3 mr-1" />
              +{metrics.performance.predictedImprovement}
            </div>
          </div>
        </div>

        {/* Training Card */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <GraduationCap className="h-6 w-6 text-purple-600" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{metrics.training.completionRate}%</div>
              <div className="text-xs text-gray-500">Training Completion</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              ROI: {metrics.training.trainingROI}%
            </div>
            <div className="flex items-center text-xs text-purple-600">
              <Star className="h-3 w-3 mr-1" />
              {metrics.training.effectivenessScore}/5
            </div>
          </div>
        </div>

        {/* Predictive Insights Card */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Brain className="h-6 w-6 text-orange-600" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{insights.length}</div>
              <div className="text-xs text-gray-500">Active Insights</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Avg Confidence: 88.7%
            </div>
            <div className="flex items-center text-xs text-orange-600">
              <Zap className="h-3 w-3 mr-1" />
              AI Powered
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Brain className="h-5 w-5 text-indigo-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">AI-Powered Insights</h3>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {insights.map((insight) => {
              const IconComponent = getInsightIcon(insight.type);
              return (
                <div key={insight.id} className={`border rounded-lg p-4 ${getInsightColor(insight.impact)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <IconComponent className="h-5 w-5 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{insight.title}</h4>
                        <p className="text-sm mb-3">{insight.description}</p>
                        <div className="text-xs space-y-1">
                          <div>Confidence: {insight.confidence}% | Impact: {insight.impact} | Timeframe: {insight.timeframe}</div>
                          {insight.affectedEmployees && (
                            <div>Affected employees: {insight.affectedEmployees}</div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-1 hover:bg-gray-100 rounded">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="p-1 hover:bg-gray-100 rounded">
                        <Bell className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {insight.suggestedActions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <h5 className="text-xs font-semibold mb-2">Suggested Actions:</h5>
                      <ul className="text-xs space-y-1">
                        {insight.suggestedActions.map((action, index) => (
                          <li key={index} className="flex items-center">
                            <CheckCircle className="h-3 w-3 mr-2" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Department Performance Comparison */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Department Performance Overview</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.attendance.departmentComparison.map((dept) => (
              <div key={dept.department} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Building className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{dept.department}</h4>
                    <p className="text-sm text-gray-600">{dept.employeeCount} employees</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold">{dept.current}%</div>
                  <div className={`text-sm ${dept.variance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {dept.variance >= 0 ? '+' : ''}{dept.variance}% vs target
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAttendanceAnalytics = () => (
    <div className="space-y-6">
      {/* Attendance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h4 className="font-semibold mb-4">Current vs Predicted</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Current Rate</span>
              <span className="font-semibold text-lg">{metrics.attendance.currentRate}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Predicted Rate</span>
              <span className="font-semibold text-lg text-blue-600">{metrics.attendance.predictedRate}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Absenteeism Cost</span>
              <span className="font-semibold text-lg text-red-600">${metrics.attendance.absenteeismCost.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h4 className="font-semibold mb-4">Top Absence Reasons</h4>
          <div className="space-y-3">
            {metrics.attendance.topAbsenteeReasons.map((reason) => (
              <div key={reason.reason} className="flex justify-between items-center">
                <div>
                  <span className="text-sm font-medium">{reason.reason}</span>
                  <div className="text-xs text-gray-500">{reason.count} instances</div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold">{reason.percentage}%</span>
                  <div className={`text-xs ${reason.trend === 'up' ? 'text-red-500' : reason.trend === 'down' ? 'text-green-500' : 'text-gray-500'}`}>
                    {reason.trend}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h4 className="font-semibold mb-4">Predictive Factors</h4>
          <div className="space-y-3">
            {metrics.attendance.predictiveFactors.map((factor) => (
              <div key={factor.factor} className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">{factor.factor}</span>
                  <span className="text-xs text-gray-500">{factor.confidence}% confidence</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${factor.impact * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Seasonal Pattern Chart */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Attendance Trends & Predictions</h3>
        </div>
        <div className="p-6">
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
              <LineChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Interactive trend chart would be displayed here</p>
              <p className="text-sm text-gray-500">Showing current vs predicted vs benchmark</p>
            </div>
          </div>
        </div>
      </div>

      {/* Department Comparison */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Department Attendance Comparison</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.attendance.departmentComparison.map((dept) => (
              <div key={dept.department} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold">{dept.department}</h4>
                  <div className="text-right">
                    <div className="text-lg font-bold">{dept.current}%</div>
                    <div className="text-sm text-gray-500">Target: {dept.target}%</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Current Performance</span>
                    <span className={dept.variance >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {dept.variance >= 0 ? '+' : ''}{dept.variance}% vs target
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${dept.variance >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                      style={{ width: `${(dept.current / dept.target) * 100}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {dept.employeeCount} employees
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPerformanceIntelligence = () => (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Star className="h-8 w-8 text-yellow-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.performance.averageRating}</div>
              <div className="text-xs text-gray-500">Average Rating</div>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Predicted: +{metrics.performance.predictedImprovement}
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Award className="h-8 w-8 text-green-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.performance.highPerformers}</div>
              <div className="text-xs text-gray-500">High Performers</div>
            </div>
          </div>
          <div className="text-sm text-green-600">
            Top 25% of workforce
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="h-8 w-8 text-red-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.performance.atRiskEmployees}</div>
              <div className="text-xs text-gray-500">At Risk</div>
            </div>
          </div>
          <div className="text-sm text-red-600">
            Need intervention
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Target className="h-8 w-8 text-blue-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.performance.goalAchievementRate}%</div>
              <div className="text-xs text-gray-500">Goal Achievement</div>
            </div>
          </div>
          <div className="text-sm text-blue-600">
            Above target: 80%
          </div>
        </div>
      </div>

      {/* Skills Gap Analysis */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Skills Gap Analysis</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.performance.skillGapAnalysis.map((skill) => (
              <div key={skill.skill} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold">{skill.skill}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    skill.priority === 'critical' ? 'bg-red-100 text-red-800' :
                    skill.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    skill.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {skill.priority} priority
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <div className="text-sm text-gray-600">Current Level</div>
                    <div className="font-semibold">{skill.currentLevel}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Required Level</div>
                    <div className="font-semibold">{skill.requiredLevel}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Gap</div>
                    <div className="font-semibold text-red-600">{skill.gap}</div>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  Affected roles: {skill.affectedRoles.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Promotion Readiness */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Promotion Readiness</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.performance.promotionReadiness.map((candidate) => (
              <div key={candidate.employeeId} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{candidate.name}</h4>
                    <p className="text-sm text-gray-600">{candidate.currentRole} → {candidate.targetRole}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">{candidate.readinessScore}%</div>
                    <div className="text-sm text-gray-500">Ready in {candidate.timeToReady} months</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">Skills needed:</div>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skillsNeeded.map((skill) => (
                      <span key={skill} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTrainingAnalytics = () => (
    <div className="space-y-6">
      {/* Training Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.training.completionRate}%</div>
              <div className="text-xs text-gray-500">Completion Rate</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Star className="h-8 w-8 text-yellow-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.training.effectivenessScore}</div>
              <div className="text-xs text-gray-500">Effectiveness</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="h-8 w-8 text-blue-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.training.skillDevelopmentIndex}</div>
              <div className="text-xs text-gray-500">Skill Development</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <DollarSign className="h-8 w-8 text-green-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">{metrics.training.trainingROI}%</div>
              <div className="text-xs text-gray-500">Training ROI</div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Requirements */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Upcoming Training Requirements</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.training.upcomingRequirements.map((requirement) => (
              <div key={requirement.training} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold">{requirement.training}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    requirement.priority === 'mandatory' ? 'bg-red-100 text-red-800' :
                    requirement.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    requirement.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {requirement.priority}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Due Date:</span>
                    <div className="font-semibold">{requirement.dueDate}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Employees Affected:</span>
                    <div className="font-semibold">{requirement.employeesAffected}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Compliance:</span>
                    <div className={`font-semibold ${requirement.complianceRelated ? 'text-red-600' : 'text-green-600'}`}>
                      {requirement.complianceRelated ? 'Required' : 'Optional'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Competency Mapping */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Competency Mapping</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.training.competencyMapping.map((competency) => (
              <div key={competency.competency} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold">{competency.competency}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    competency.businessImpact === 'critical' ? 'bg-red-100 text-red-800' :
                    competency.businessImpact === 'high' ? 'bg-orange-100 text-orange-800' :
                    competency.businessImpact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {competency.businessImpact} impact
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <div className="text-sm text-gray-600">Current Avg</div>
                    <div className="font-semibold">{competency.averageLevel}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Target Level</div>
                    <div className="font-semibold">{competency.targetLevel}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Gap</div>
                    <div className="font-semibold text-red-600">{competency.gap}</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(competency.averageLevel / competency.targetLevel) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Certification Status */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Certification Status</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.training.certificationStatus.map((cert) => (
              <div key={cert.certification} className="border rounded-lg p-4">
                <h4 className="font-semibold mb-3">{cert.certification}</h4>
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div className="bg-green-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-green-600">{cert.certified}</div>
                    <div className="text-xs text-green-600">Certified</div>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-yellow-600">{cert.expiring}</div>
                    <div className="text-xs text-yellow-600">Expiring</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-red-600">{cert.expired}</div>
                    <div className="text-xs text-red-600">Expired</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-gray-600">{cert.required}</div>
                    <div className="text-xs text-gray-600">Required</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPredictiveInsights = () => (
    <div className="space-y-6">
      {/* Turnover Risk Analysis */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Turnover Risk Analysis</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.predictiveAnalytics.turnoverRisk.map((employee) => (
              <div key={employee.employeeId} className="border rounded-lg p-4 bg-red-50 border-red-200">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-red-900">{employee.name}</h4>
                    <p className="text-sm text-red-700">{employee.department}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">{employee.riskScore}%</div>
                    <div className="text-sm text-red-600">Risk Score</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <h5 className="text-sm font-semibold text-red-900 mb-2">Risk Factors:</h5>
                    <div className="flex flex-wrap gap-2">
                      {employee.riskFactors.map((factor) => (
                        <span key={factor} className="px-2 py-1 bg-red-200 text-red-800 rounded-full text-xs">
                          {factor}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="text-sm font-semibold text-red-900 mb-2">Recommended Actions:</h5>
                    <ul className="text-sm text-red-700 space-y-1">
                      {employee.retentionActions.map((action, index) => (
                        <li key={index} className="flex items-center">
                          <CheckCircle className="h-3 w-3 mr-2" />
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {employee.predictedDate && (
                    <div className="pt-2 border-t border-red-200">
                      <span className="text-sm text-red-700">
                        Predicted departure: {employee.predictedDate}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recruitment Forecast */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Recruitment Forecast</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.predictiveAnalytics.recruitmentNeeds.map((forecast, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{forecast.role}</h4>
                    <p className="text-sm text-gray-600">{forecast.department}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{forecast.predictedOpenings}</div>
                    <div className="text-sm text-gray-500">openings</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <span className="text-sm text-gray-600">Timeframe:</span>
                    <div className="font-semibold">{forecast.timeframe}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Difficulty:</span>
                    <div className={`font-semibold ${
                      forecast.difficulty === 'critical' ? 'text-red-600' :
                      forecast.difficulty === 'difficult' ? 'text-orange-600' :
                      forecast.difficulty === 'moderate' ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {forecast.difficulty}
                    </div>
                  </div>
                </div>
                <div>
                  <h5 className="text-sm font-semibold mb-2">Recommended Actions:</h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {forecast.recommendedActions.map((action, actionIndex) => (
                      <li key={actionIndex} className="flex items-center">
                        <CheckCircle className="h-3 w-3 mr-2" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Salary Projections */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Salary Projections</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {metrics.predictiveAnalytics.salaryProjections.map((projection, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h4 className="font-semibold mb-3">{projection.department}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">Current Average:</span>
                    <div className="font-semibold">${projection.currentAverage.toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Projected Increase:</span>
                    <div className="font-semibold text-green-600">+{projection.projectedIncrease}%</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Market Comparison:</span>
                    <div className={`font-semibold ${projection.marketComparison >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {projection.marketComparison >= 0 ? '+' : ''}{projection.marketComparison}%
                    </div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Budget Impact:</span>
                    <div className="font-semibold">${projection.budgetImpact.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderRealTimeMonitor = () => (
    <div className="space-y-6">
      {/* Real-time Status */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Real-Time HR Monitor</h2>
            <p className="text-blue-100 mt-1">Live metrics and alerts dashboard</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="h-3 w-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm">Live</span>
            </div>
            <button
              onClick={refreshData}
              disabled={loading}
              className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
            >
              <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Current Attendance */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Clock className="h-8 w-8 text-blue-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">94.2%</div>
              <div className="text-xs text-gray-500">Current Attendance</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <div className="h-2 w-2 bg-green-400 rounded-full mr-2"></div>
            <span className="text-green-600">Normal range</span>
          </div>
        </div>

        {/* Active Employees */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Users className="h-8 w-8 text-green-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">247</div>
              <div className="text-xs text-gray-500">Active Today</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <div className="h-2 w-2 bg-green-400 rounded-full mr-2"></div>
            <span className="text-green-600">235 on-site</span>
          </div>
        </div>

        {/* Pending Requests */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <FileText className="h-8 w-8 text-orange-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">23</div>
              <div className="text-xs text-gray-500">Pending Requests</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <div className="h-2 w-2 bg-orange-400 rounded-full mr-2"></div>
            <span className="text-orange-600">8 urgent</span>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Shield className="h-8 w-8 text-purple-500" />
            <div className="text-right">
              <div className="text-2xl font-bold">99.8%</div>
              <div className="text-xs text-gray-500">System Health</div>
            </div>
          </div>
          <div className="flex items-center text-sm">
            <div className="h-2 w-2 bg-green-400 rounded-full mr-2"></div>
            <span className="text-green-600">All systems operational</span>
          </div>
        </div>
      </div>

      {/* Real-time Activity Feed */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Real-Time Activity Feed</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
              <div className="p-1 bg-green-100 rounded-full">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm"><strong>Dr. Sarah Ahmed</strong> completed Safety Training</p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="p-1 bg-blue-100 rounded-full">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm"><strong>Ahmed Hassan</strong> submitted leave request</p>
                <p className="text-xs text-gray-500">5 minutes ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
              <div className="p-1 bg-yellow-100 rounded-full">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm"><strong>System Alert:</strong> High workload detected in Laboratory</p>
                <p className="text-xs text-gray-500">12 minutes ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
              <div className="p-1 bg-purple-100 rounded-full">
                <Calendar className="h-4 w-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm"><strong>Training Session:</strong> New Equipment Training scheduled</p>
                <p className="text-xs text-gray-500">15 minutes ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Auto-refresh Settings */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Monitor Settings</h3>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold">Auto-refresh</h4>
              <p className="text-sm text-gray-600">Automatically update data every 30 seconds</p>
            </div>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                autoRefresh ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  autoRefresh ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Enhanced HR Analytics</h1>
            <p className="text-indigo-100 mt-1">AI-powered predictive analytics for employee management</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <Brain className="h-4 w-4" />
              <span>AI Insights</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Activity className="h-4 w-4" />
              <span>Real-time</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-wrap items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-gray-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {dateRanges.map((range) => (
                  <option key={range.id} value={range.id}>{range.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Building className="h-5 w-5 text-gray-400" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Search className="h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={refreshData}
              disabled={loading}
              className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            
            <button className="flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'attendance' && renderAttendanceAnalytics()}
          {activeTab === 'performance' && renderPerformanceIntelligence()}
          {activeTab === 'training' && renderTrainingAnalytics()}
          {activeTab === 'predictive' && renderPredictiveInsights()}
          {activeTab === 'realtime' && renderRealTimeMonitor()}
        </div>
      </div>
    </div>
  );
};

export default EnhancedHRAnalytics; 