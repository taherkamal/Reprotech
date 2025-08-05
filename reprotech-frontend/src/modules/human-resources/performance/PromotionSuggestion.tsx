import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Award, 
  Target,
  AlertCircle,
  CheckCircle,
  Star,
  Brain,
  ArrowRight,
  Calendar,
  DollarSign,
  BookOpen
} from 'lucide-react';
import { performanceService } from '../services/performanceService';
import { 
  PerformanceAction, 
  EmployeePerformance, 
  PerformanceStatus,
  PerformanceTrend,
  ActionType,
  Priority
} from '../types/performanceTypes';

interface PromotionSuggestionProps {
  employeeId?: string;
  onActionRecommended?: (action: PerformanceAction) => void;
  onPromotionInitiated?: (employeeId: string) => void;
}

const PromotionSuggestion: React.FC<PromotionSuggestionProps> = ({
  employeeId,
  onActionRecommended,
  onPromotionInitiated
}) => {
  const [employees, setEmployees] = useState<EmployeePerformance[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState(employeeId || '');
  const [promotionReadiness, setPromotionReadiness] = useState<{
    score: number;
    level: string;
    recommendations: string[];
    risks: string[];
    timeline: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      analyzePromotionReadiness();
    }
  }, [selectedEmployee]);

  const loadEmployees = async () => {
    try {
      const response = await performanceService.getAllEmployees();
      if (response.success) {
        setEmployees(response.data.filter(emp => emp.overallScore >= 70)); // Only show promotion-eligible employees
      }
    } catch (error) {
      setError('Failed to load employees');
      console.error('Error loading employees:', error);
    }
  };

  const analyzePromotionReadiness = async () => {
    if (!selectedEmployee) return;

    setLoading(true);
    try {
      const employee = employees.find(emp => emp.employeeId === selectedEmployee);
      if (!employee) return;

      // AI-powered promotion readiness analysis
      const score = calculatePromotionReadiness(employee);
      const level = getPromotionLevel(score);
      const recommendations = generateRecommendations(employee, score);
      const risks = identifyRisks(employee, score);
      const timeline = estimateTimeline(score);

      setPromotionReadiness({
        score,
        level,
        recommendations,
        risks,
        timeline
      });
    } catch (error) {
      setError('Failed to analyze promotion readiness');
      console.error('Error analyzing promotion readiness:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePromotionReadiness = (employee: EmployeePerformance): number => {
    let score = 0;
    
    // Performance score (40%)
    score += (employee.overallScore / 100) * 40;
    
    // Trend analysis (20%)
    const trendScore = employee.trend === PerformanceTrend.IMPROVING ? 20 : 
                      employee.trend === PerformanceTrend.STABLE ? 15 : 10;
    score += trendScore;
    
    // Status evaluation (20%)
    const statusScore = employee.status === PerformanceStatus.EXCELLENT ? 20 :
                       employee.status === PerformanceStatus.GOOD ? 15 : 10;
    score += statusScore;
    
    // Experience factor (20%)
    score += 15; // Mock experience score
    
    return Math.min(Math.round(score), 100);
  };

  const getPromotionLevel = (score: number): string => {
    if (score >= 85) return 'Highly Ready';
    if (score >= 70) return 'Ready';
    if (score >= 55) return 'Developing';
    return 'Not Ready';
  };

  const generateRecommendations = (employee: EmployeePerformance, score: number): string[] => {
    const recommendations: string[] = [];
    
    if (score >= 85) {
      recommendations.push('Immediate promotion consideration');
      recommendations.push('Leadership development program');
      recommendations.push('Strategic project assignments');
    } else if (score >= 70) {
      recommendations.push('6-month promotion track');
      recommendations.push('Advanced skill development');
      recommendations.push('Cross-functional exposure');
    } else {
      recommendations.push('Focus on performance improvement');
      recommendations.push('Skill gap analysis and training');
      recommendations.push('Regular coaching sessions');
    }
    
    return recommendations;
  };

  const identifyRisks = (employee: EmployeePerformance, score: number): string[] => {
    const risks: string[] = [];
    
    if (employee.trend === PerformanceTrend.DECLINING) {
      risks.push('Declining performance trend');
    }
    
    if (score < 70) {
      risks.push('Below promotion threshold');
    }
    
    if (employee.status === PerformanceStatus.NEEDS_IMPROVEMENT) {
      risks.push('Performance concerns');
    }
    
    return risks;
  };

  const estimateTimeline = (score: number): string => {
    if (score >= 85) return 'Immediate (0-3 months)';
    if (score >= 70) return 'Short-term (3-6 months)';
    if (score >= 55) return 'Medium-term (6-12 months)';
    return 'Long-term (12+ months)';
  };

  const handlePromotionAction = async (actionType: ActionType) => {
    if (!selectedEmployee) return;

    try {
      const employee = employees.find(emp => emp.employeeId === selectedEmployee);
      if (!employee) return;

      const action: PerformanceAction = {
        id: `action-${Date.now()}`,
        employeeId: selectedEmployee,
        type: actionType,
        description: `${actionType} recommended for ${employee.employeeName}`,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending' as any,
        priority: Priority.HIGH,
        assignedTo: 'HR Director',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (onActionRecommended) {
        onActionRecommended(action);
      }

      if (actionType === ActionType.PROMOTION && onPromotionInitiated) {
        onPromotionInitiated(selectedEmployee);
      }

      setSuccess(`${actionType} action initiated successfully`);
    } catch (error) {
      setError('Failed to initiate action');
      console.error('Error initiating action:', error);
    }
  };

  const selectedEmployeeData = employees.find(emp => emp.employeeId === selectedEmployee);

  const getReadinessColor = (level: string) => {
    switch (level) {
      case 'Highly Ready':
        return 'text-green-600 bg-green-100';
      case 'Ready':
        return 'text-blue-600 bg-blue-100';
      case 'Developing':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-red-600 bg-red-100';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 55) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">AI Promotion Suggestions</h2>
            <p className="text-sm text-gray-600">Smart recommendations for employee career advancement</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3 py-1 bg-purple-100 rounded-lg">
            <Brain className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700">AI Powered</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {/* Employee Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Employee for Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((employee) => (
            <div
              key={employee.employeeId}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedEmployee === employee.employeeId
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedEmployee(employee.employeeId)}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{employee.employeeName}</p>
                  <p className="text-sm text-gray-600">{employee.position}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs font-medium text-gray-900">{employee.overallScore}%</span>
                    <span className="text-xs text-gray-500">{employee.department}</span>
                  </div>
                </div>
                {selectedEmployee === employee.employeeId && (
                  <CheckCircle className="w-5 h-5 text-purple-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promotion Analysis */}
      {selectedEmployee && selectedEmployeeData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Readiness Score */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Promotion Readiness</h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : promotionReadiness ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className={`text-4xl font-bold mb-2 ${getScoreColor(promotionReadiness.score)}`}>
                    {promotionReadiness.score}%
                  </div>
                  <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getReadinessColor(promotionReadiness.level)}`}>
                    {promotionReadiness.level}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Performance Score</span>
                    <span className="text-sm font-medium text-gray-900">{selectedEmployeeData.overallScore}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Trend</span>
                    <span className="text-sm font-medium text-gray-900">{selectedEmployeeData.trend}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className="text-sm font-medium text-gray-900">{selectedEmployeeData.status}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Timeline</span>
                    <span className="text-sm font-medium text-gray-900">{promotionReadiness.timeline}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Employee Profile */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Employee Profile</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedEmployeeData.employeeName}</p>
                  <p className="text-sm text-gray-600">{selectedEmployeeData.position}</p>
                  <p className="text-xs text-gray-500">{selectedEmployeeData.department}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-xl font-bold text-gray-900">{selectedEmployeeData.overallScore}%</div>
                  <div className="text-xs text-gray-600">Overall Score</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-xl font-bold text-gray-900">{selectedEmployeeData.kpiScore}%</div>
                  <div className="text-xs text-gray-600">KPI Score</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Review</span>
                  <span className="text-sm font-medium text-gray-900">{selectedEmployeeData.lastReviewDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Next Review</span>
                  <span className="text-sm font-medium text-gray-900">{selectedEmployeeData.nextReviewDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations & Actions */}
      {promotionReadiness && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Recommendations */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Brain className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">AI Recommendations</h3>
            </div>

            <div className="space-y-3">
              {promotionReadiness.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{recommendation}</span>
                </div>
              ))}
            </div>

            {promotionReadiness.risks.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Risk Factors</h4>
                <div className="space-y-2">
                  {promotionReadiness.risks.map((risk, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{risk}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Center */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <ArrowRight className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handlePromotionAction(ActionType.PROMOTION)}
                disabled={promotionReadiness.score < 70}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Award className="w-5 h-5" />
                <span>Initiate Promotion</span>
              </button>

              <button
                onClick={() => handlePromotionAction(ActionType.BONUS)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <DollarSign className="w-5 h-5" />
                <span>Recommend Bonus</span>
              </button>

              <button
                onClick={() => handlePromotionAction(ActionType.SKILL_DEVELOPMENT)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <BookOpen className="w-5 h-5" />
                <span>Skill Development</span>
              </button>

              <button
                onClick={() => handlePromotionAction(ActionType.COACHING)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                <Users className="w-5 h-5" />
                <span>Coaching Program</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromotionSuggestion; 