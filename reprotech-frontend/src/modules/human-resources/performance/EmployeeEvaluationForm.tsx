import React, { useState, useEffect } from 'react';
import { 
  User, 
  Calendar, 
  Star, 
  TrendingUp, 
  Target, 
  Award, 
  CheckCircle, 
  AlertCircle,
  Save,
  Send,
  FileText,
  DollarSign,
  PlusCircle,
  Trash2,
  Edit3,
  Clock,
  BarChart3
} from 'lucide-react';
import { 
  EmployeeEvaluation, 
  EvaluationMetric, 
  MetricScore, 
  PerformanceGrade,
  EvaluationStatus,
  EvaluationType,
  PERFORMANCE_GRADES,
  EVALUATION_STATUS_OPTIONS 
} from '../types/performanceTypes';
import { performanceService } from '../services/performanceService';

interface EmployeeEvaluationFormProps {
  evaluationId?: string;
  employeeId?: string;
  onSave?: (evaluation: EmployeeEvaluation) => void;
  onSubmit?: (evaluation: EmployeeEvaluation) => void;
  onCancel?: () => void;
}

const EmployeeEvaluationForm: React.FC<EmployeeEvaluationFormProps> = ({
  evaluationId,
  employeeId,
  onSave,
  onSubmit,
  onCancel
}) => {
  const [evaluation, setEvaluation] = useState<EmployeeEvaluation | null>(null);
  const [metrics, setMetrics] = useState<EvaluationMetric[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'metrics' | 'feedback' | 'outcomes'>('basic');
  const [errors, setErrors] = useState<string[]>([]);

  // Mock employees for selection
  const employees = [
    { id: 'EMP-001', name: 'Sarah Johnson', department: 'Research & Development', position: 'Research Scientist' },
    { id: 'EMP-002', name: 'Dr. Ahmed Hassan', department: 'Clinical Operations', position: 'Clinical Manager' },
    { id: 'EMP-003', name: 'Lisa Chen', department: 'Quality Assurance', position: 'QA Specialist' },
    { id: 'EMP-004', name: 'Michael Rodriguez', department: 'IT Support', position: 'IT Specialist' },
    { id: 'EMP-005', name: 'Emily Watson', department: 'Regulatory Affairs', position: 'Regulatory Specialist' }
  ];

  const evaluationTypes: EvaluationType[] = [
    'Annual Review',
    'Quarterly Review',
    'Probation Review',
    'Project Review',
    '360-Degree Review',
    'Self Assessment',
    'Promotion Review',
    'Ad-hoc Review'
  ];

  const periods = [
    { value: '2025-Q1', label: 'Q1 2025' },
    { value: '2025-Q2', label: 'Q2 2025' },
    { value: '2025-Q3', label: 'Q3 2025' },
    { value: '2025-Q4', label: 'Q4 2025' },
    { value: '2024-Q4', label: 'Q4 2024' },
    { value: '2024-Q3', label: 'Q3 2024' }
  ];

  useEffect(() => {
    initializeForm();
  }, [evaluationId, employeeId]);

  const initializeForm = async () => {
    setIsLoading(true);
    try {
      const defaultMetrics = performanceService.getDefaultMetrics();
      setMetrics(defaultMetrics);

      if (evaluationId) {
        // Load existing evaluation
        const evaluations = await performanceService.getAllEvaluations();
        const existingEvaluation = evaluations.find(e => e.id === evaluationId);
        if (existingEvaluation) {
          setEvaluation(existingEvaluation);
        }
      } else if (employeeId) {
        // Create new evaluation for specific employee
        const selectedEmployee = employees.find(emp => emp.id === employeeId);
        if (selectedEmployee) {
          const newEvaluation: EmployeeEvaluation = {
            id: `EVAL-${Date.now()}`,
            employeeId,
            employeeName: selectedEmployee.name,
            department: selectedEmployee.department,
            position: selectedEmployee.position,
            period: '2025-Q1',
            periodLabel: 'Q1 2025',
            evaluationType: 'Quarterly Review',
            evaluator: 'MGR-001',
            evaluatorName: 'Current Manager',
            evaluatorRole: 'Manager',
            metrics: defaultMetrics.map(metric => ({
              metricId: metric.id,
              metricTitle: metric.title,
              score: 0,
              maxScore: metric.scale,
              weight: metric.weight,
              comment: ''
            })),
            overallScore: 0,
            gradeLevel: 'Meets Expectations',
            strengths: [],
            improvementAreas: [],
            status: 'Draft',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: 'MGR-001',
            version: 1
          };
          setEvaluation(newEvaluation);
        }
      } else {
        // Create blank evaluation
        const newEvaluation: EmployeeEvaluation = {
          id: `EVAL-${Date.now()}`,
          employeeId: '',
          employeeName: '',
          department: '',
          position: '',
          period: '2025-Q1',
          periodLabel: 'Q1 2025',
          evaluationType: 'Quarterly Review',
          evaluator: 'MGR-001',
          evaluatorName: 'Current Manager',
          evaluatorRole: 'Manager',
          metrics: defaultMetrics.map(metric => ({
            metricId: metric.id,
            metricTitle: metric.title,
            score: 0,
            maxScore: metric.scale,
            weight: metric.weight,
            comment: ''
          })),
          overallScore: 0,
          gradeLevel: 'Meets Expectations',
          strengths: [],
          improvementAreas: [],
          status: 'Draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: 'MGR-001',
          version: 1
        };
        setEvaluation(newEvaluation);
      }
    } catch (error) {
      console.error('Error initializing form:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmployeeChange = (employeeId: string) => {
    const selectedEmployee = employees.find(emp => emp.id === employeeId);
    if (selectedEmployee && evaluation) {
      setEvaluation({
        ...evaluation,
        employeeId,
        employeeName: selectedEmployee.name,
        department: selectedEmployee.department,
        position: selectedEmployee.position
      });
    }
  };

  const handleBasicInfoChange = (field: keyof EmployeeEvaluation, value: any) => {
    if (evaluation) {
      setEvaluation({
        ...evaluation,
        [field]: value,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const handleMetricScoreChange = (metricId: string, field: keyof MetricScore, value: any) => {
    if (evaluation) {
      const updatedMetrics = evaluation.metrics.map(metric => {
        if (metric.metricId === metricId) {
          return { ...metric, [field]: value };
        }
        return metric;
      });

      const overallScore = performanceService.calculateOverallScore(updatedMetrics);
      const gradeLevel = performanceService.getPerformanceGrade(overallScore);

      setEvaluation({
        ...evaluation,
        metrics: updatedMetrics,
        overallScore,
        gradeLevel,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const handleListChange = (field: 'strengths' | 'improvementAreas', value: string[]) => {
    if (evaluation) {
      setEvaluation({
        ...evaluation,
        [field]: value,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const addListItem = (field: 'strengths' | 'improvementAreas') => {
    if (evaluation) {
      const currentList = evaluation[field] || [];
      setEvaluation({
        ...evaluation,
        [field]: [...currentList, ''],
        updatedAt: new Date().toISOString()
      });
    }
  };

  const removeListItem = (field: 'strengths' | 'improvementAreas', index: number) => {
    if (evaluation) {
      const currentList = evaluation[field] || [];
      const newList = currentList.filter((_, i) => i !== index);
      setEvaluation({
        ...evaluation,
        [field]: newList,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const updateListItem = (field: 'strengths' | 'improvementAreas', index: number, value: string) => {
    if (evaluation) {
      const currentList = evaluation[field] || [];
      const newList = [...currentList];
      newList[index] = value;
      setEvaluation({
        ...evaluation,
        [field]: newList,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!evaluation?.employeeId) {
      newErrors.push('Please select an employee');
    }

    if (!evaluation?.period) {
      newErrors.push('Please select an evaluation period');
    }

    if (!evaluation?.evaluationType) {
      newErrors.push('Please select an evaluation type');
    }

    const hasIncompleteMetrics = evaluation?.metrics.some(metric => metric.score === 0);
    if (hasIncompleteMetrics) {
      newErrors.push('Please complete all metric scores');
    }

    if (evaluation?.strengths.length === 0) {
      newErrors.push('Please add at least one strength');
    }

    if (evaluation?.improvementAreas.length === 0) {
      newErrors.push('Please add at least one improvement area');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSave = async () => {
    if (!evaluation) return;

    setIsSaving(true);
    try {
      const savedEvaluation = await performanceService.updateEvaluation(evaluation.id, evaluation);
      setEvaluation(savedEvaluation);
      
      if (onSave) {
        onSave(savedEvaluation);
      }
    } catch (error) {
      console.error('Error saving evaluation:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!evaluation || !validateForm()) return;

    setIsSaving(true);
    try {
      const submittedEvaluation = await performanceService.submitEvaluation(evaluation.id);
      setEvaluation(submittedEvaluation);
      
      if (onSubmit) {
        onSubmit(submittedEvaluation);
      }
    } catch (error) {
      console.error('Error submitting evaluation:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getGradeColor = (grade: PerformanceGrade) => {
    const gradeInfo = PERFORMANCE_GRADES.find(g => g.value === grade);
    return gradeInfo?.color || 'gray';
  };

  const getStatusColor = (status: EvaluationStatus) => {
    const statusInfo = EVALUATION_STATUS_OPTIONS.find(s => s.value === status);
    return statusInfo?.color || 'gray';
  };

  const calculateBonusRecommendation = () => {
    if (!evaluation || !evaluation.overallScore) return { amount: 0, percentage: 0 };
    
    const baseSalary = employees.find(emp => emp.id === evaluation.employeeId)?.baseSalary || 15000;
    const bonusCalc = performanceService.calculateBonusRecommendation(evaluation.overallScore, baseSalary);
    
    return {
      amount: bonusCalc.bonusAmount,
      percentage: bonusCalc.bonusPercentage
    };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Evaluation</h3>
        <p className="text-gray-500">Unable to load evaluation data. Please try again.</p>
      </div>
    );
  }

  const bonus = calculateBonusRecommendation();

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Employee Evaluation</h1>
            <p className="text-gray-500">
              {evaluation.employeeName || 'Select Employee'} • {evaluation.periodLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium 
            ${getStatusColor(evaluation.status) === 'green' ? 'bg-green-100 text-green-800' : 
              getStatusColor(evaluation.status) === 'blue' ? 'bg-blue-100 text-blue-800' :
              getStatusColor(evaluation.status) === 'purple' ? 'bg-purple-100 text-purple-800' :
              getStatusColor(evaluation.status) === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'}`}>
            {evaluation.status}
          </span>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium 
            ${getGradeColor(evaluation.gradeLevel) === 'emerald' ? 'bg-emerald-100 text-emerald-800' : 
              getGradeColor(evaluation.gradeLevel) === 'green' ? 'bg-green-100 text-green-800' :
              getGradeColor(evaluation.gradeLevel) === 'blue' ? 'bg-blue-100 text-blue-800' :
              getGradeColor(evaluation.gradeLevel) === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'}`}>
            {evaluation.gradeLevel}
          </span>
        </div>
      </div>

      {/* Overall Score Display */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full">
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Overall Performance Score</h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-3xl font-bold text-blue-600">{evaluation.overallScore.toFixed(1)}</span>
                <span className="text-gray-500">/ 10.0</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600 mb-1">Bonus Recommendation</div>
            <div className="text-2xl font-bold text-green-600">{bonus.percentage}%</div>
            <div className="text-sm text-gray-500">SAR {bonus.amount.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-medium text-red-800">Please fix the following errors:</h3>
          </div>
          <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'basic', label: 'Basic Information', icon: User },
            { id: 'metrics', label: 'Performance Metrics', icon: TrendingUp },
            { id: 'feedback', label: 'Feedback & Development', icon: Target },
            { id: 'outcomes', label: 'Outcomes & Actions', icon: Award }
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
        {activeTab === 'basic' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
              <select
                value={evaluation.employeeId}
                onChange={(e) => handleEmployeeChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={evaluation.status !== 'Draft'}
              >
                <option value="">Select Employee</option>
                {employees.map(employee => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} - {employee.department}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Evaluation Period</label>
              <select
                value={evaluation.period}
                onChange={(e) => handleBasicInfoChange('period', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={evaluation.status !== 'Draft'}
              >
                {periods.map(period => (
                  <option key={period.value} value={period.value}>{period.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Evaluation Type</label>
              <select
                value={evaluation.evaluationType}
                onChange={(e) => handleBasicInfoChange('evaluationType', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={evaluation.status !== 'Draft'}
              >
                {evaluationTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Evaluator</label>
              <input
                type="text"
                value={evaluation.evaluatorName}
                onChange={(e) => handleBasicInfoChange('evaluatorName', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={evaluation.status !== 'Draft'}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Evaluator Notes</label>
              <textarea
                value={evaluation.evaluatorNotes || ''}
                onChange={(e) => handleBasicInfoChange('evaluatorNotes', e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Additional notes about this evaluation..."
              />
            </div>
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="space-y-6">
            {evaluation.metrics.map((metric, index) => (
              <div key={metric.metricId} className="bg-gray-50 p-6 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{metric.metricTitle}</h3>
                    <p className="text-sm text-gray-600">Weight: {metric.weight}% • Max Score: {metric.maxScore}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{metric.score}</div>
                    <div className="text-sm text-gray-500">/ {metric.maxScore}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Score</label>
                    <input
                      type="number"
                      min="0"
                      max={metric.maxScore}
                      step="0.1"
                      value={metric.score}
                      onChange={(e) => handleMetricScoreChange(metric.metricId, 'score', parseFloat(e.target.value) || 0)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Performance Level
                    </label>
                    <div className="flex items-center space-x-2">
                      {[...Array(metric.maxScore)].map((_, i) => (
                        <button
                          key={i}
                          onClick={() => handleMetricScoreChange(metric.metricId, 'score', i + 1)}
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-colors ${
                            i < metric.score 
                              ? 'bg-blue-500 border-blue-500 text-white' 
                              : 'border-gray-300 text-gray-400 hover:border-blue-300'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
                  <textarea
                    value={metric.comment || ''}
                    onChange={(e) => handleMetricScoreChange(metric.metricId, 'comment', e.target.value)}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Comments about this metric..."
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Strengths</h3>
                <button
                  onClick={() => addListItem('strengths')}
                  className="flex items-center space-x-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Add Strength</span>
                </button>
              </div>
              <div className="space-y-3">
                {evaluation.strengths.map((strength, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <input
                      type="text"
                      value={strength}
                      onChange={(e) => updateListItem('strengths', index, e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter a strength..."
                    />
                    <button
                      onClick={() => removeListItem('strengths', index)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Areas for Improvement</h3>
                <button
                  onClick={() => addListItem('improvementAreas')}
                  className="flex items-center space-x-2 px-3 py-1 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Add Area</span>
                </button>
              </div>
              <div className="space-y-3">
                {evaluation.improvementAreas.map((area, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <input
                      type="text"
                      value={area}
                      onChange={(e) => updateListItem('improvementAreas', index, e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter an improvement area..."
                    />
                    <button
                      onClick={() => removeListItem('improvementAreas', index)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'outcomes' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-6 rounded-lg">
                <div className="flex items-center space-x-3 mb-4">
                  <DollarSign className="h-6 w-6 text-green-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Bonus Recommendation</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bonus Percentage</label>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      step="0.5"
                      value={evaluation.bonusPercentage || 0}
                      onChange={(e) => handleBasicInfoChange('bonusPercentage', parseFloat(e.target.value) || 0)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bonus Amount (SAR)</label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={evaluation.bonusRecommendation || 0}
                      onChange={(e) => handleBasicInfoChange('bonusRecommendation', parseFloat(e.target.value) || 0)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg">
                <div className="flex items-center space-x-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Career Development</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Salary Adjustment (SAR)</label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={evaluation.salaryAdjustment || 0}
                      onChange={(e) => handleBasicInfoChange('salaryAdjustment', parseFloat(e.target.value) || 0)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={evaluation.promotionRecommendation || false}
                      onChange={(e) => handleBasicInfoChange('promotionRecommendation', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">Recommend for Promotion</label>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">HR Notes</label>
              <textarea
                value={evaluation.hrNotes || ''}
                onChange={(e) => handleBasicInfoChange('hrNotes', e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="HR notes and recommendations..."
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || evaluation.status !== 'Draft'}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="h-4 w-4" />
            <span>{isSaving ? 'Submitting...' : 'Submit Evaluation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeEvaluationForm; 