import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Users, 
  Star, 
  Calendar, 
  Target,
  CheckCircle,
  Save,
  Send,
  Plus,
  Edit
} from 'lucide-react';
import { performanceService } from '../services/performanceService';
import { 
  Review, 
  EmployeePerformance, 
  ReviewType, 
  ReviewOutcome, 
  ReviewStatus,
  CompetencyRating,
  Goal,
  Priority,
  GoalStatus
} from '../types/performanceTypes';

interface EmployeeReviewFormProps {
  employeeId?: string;
  reviewId?: string;
  onReviewCompleted?: (review: Review) => void;
  onReviewSaved?: (review: Review) => void;
}

const EmployeeReviewForm: React.FC<EmployeeReviewFormProps> = ({
  employeeId,
  reviewId,
  onReviewCompleted,
  onReviewSaved
}) => {
  const [employees, setEmployees] = useState<EmployeePerformance[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState(employeeId || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'competencies' | 'goals' | 'feedback'>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [reviewData, setReviewData] = useState({
    reviewer: '',
    reviewerRole: '',
    period: '',
    reviewType: ReviewType.QUARTERLY,
    comments: '',
    score: 0,
    outcome: ReviewOutcome.RETAIN,
    improvementAreas: [''],
    strengths: [''],
    competencies: [] as CompetencyRating[],
    goals: [] as Goal[]
  });

  const competencyFrameworks = [
    { name: 'Technical Skills', weight: 25 },
    { name: 'Communication', weight: 20 },
    { name: 'Leadership', weight: 20 },
    { name: 'Problem Solving', weight: 15 },
    { name: 'Team Collaboration', weight: 10 },
    { name: 'Innovation', weight: 10 }
  ];

  useEffect(() => {
    loadEmployees();
    initializeCompetencies();
  }, []);

  const loadEmployees = async () => {
    try {
      const response = await performanceService.getAllEmployees();
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (error) {
      setError('Failed to load employees');
      console.error('Error loading employees:', error);
    }
  };

  const initializeCompetencies = () => {
    const initialCompetencies = competencyFrameworks.map((framework, index) => ({
      id: `comp-${index}`,
      competency: framework.name,
      rating: 3,
      weight: framework.weight,
      comments: '',
      examples: []
    }));
    setReviewData(prev => ({ ...prev, competencies: initialCompetencies }));
  };

  const handleSaveReview = async () => {
    if (!selectedEmployee) {
      setError('Please select an employee');
      return;
    }

    setLoading(true);
    try {
      const review: Omit<Review, 'id' | 'createdAt' | 'updatedAt'> = {
        employeeId: selectedEmployee,
        reviewer: reviewData.reviewer,
        reviewerRole: reviewData.reviewerRole,
        period: reviewData.period,
        reviewType: reviewData.reviewType,
        comments: reviewData.comments,
        score: reviewData.score,
        outcome: reviewData.outcome,
        date: new Date().toISOString(),
        goals: reviewData.goals,
        competencies: reviewData.competencies,
        improvementAreas: reviewData.improvementAreas.filter(area => area.trim()),
        strengths: reviewData.strengths.filter(strength => strength.trim()),
        nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        status: ReviewStatus.COMPLETED,
        hrApproval: false,
        employeeAcknowledgment: false
      };

      // In a real implementation, this would call the API
      setSuccess('Review saved successfully');
      if (onReviewSaved) {
        onReviewSaved(review as Review);
      }
    } catch (error) {
      setError('Failed to save review');
      console.error('Error saving review:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReview = async () => {
    await handleSaveReview();
    if (onReviewCompleted) {
      // Mock review object for completion
      const completedReview = {
        id: `review-${Date.now()}`,
        employeeId: selectedEmployee,
        ...reviewData,
        date: new Date().toISOString(),
        status: ReviewStatus.COMPLETED,
        hrApproval: true,
        employeeAcknowledgment: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as Review;
      onReviewCompleted(completedReview);
    }
  };

  const updateCompetencyRating = (index: number, field: keyof CompetencyRating, value: any) => {
    setReviewData(prev => ({
      ...prev,
      competencies: prev.competencies.map((comp, i) => 
        i === index ? { ...comp, [field]: value } : comp
      )
    }));
  };

  const addStrength = () => {
    setReviewData(prev => ({
      ...prev,
      strengths: [...prev.strengths, '']
    }));
  };

  const addImprovementArea = () => {
    setReviewData(prev => ({
      ...prev,
      improvementAreas: [...prev.improvementAreas, '']
    }));
  };

  const selectedEmployeeData = employees.find(emp => emp.employeeId === selectedEmployee);

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'fill-current text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <FileText className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Performance Review</h2>
            <p className="text-sm text-gray-600">Conduct comprehensive employee performance evaluation</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleSaveReview}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button
            onClick={handleCompleteReview}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Complete Review</span>
          </button>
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
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Employee Selection</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Employee
            </label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose an employee...</option>
              {employees.map((employee) => (
                <option key={employee.employeeId} value={employee.employeeId}>
                  {employee.employeeName} - {employee.position}
                </option>
              ))}
            </select>
          </div>

          {selectedEmployeeData && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedEmployeeData.employeeName}</p>
                  <p className="text-sm text-gray-600">{selectedEmployeeData.position}</p>
                  <p className="text-xs text-gray-500">{selectedEmployeeData.department}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Form */}
      {selectedEmployee && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {(['overview', 'competencies', 'goals', 'feedback'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reviewer Name
                    </label>
                    <input
                      type="text"
                      value={reviewData.reviewer}
                      onChange={(e) => setReviewData(prev => ({ ...prev, reviewer: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reviewer Role
                    </label>
                    <input
                      type="text"
                      value={reviewData.reviewerRole}
                      onChange={(e) => setReviewData(prev => ({ ...prev, reviewerRole: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Review Period
                    </label>
                    <input
                      type="text"
                      value={reviewData.period}
                      onChange={(e) => setReviewData(prev => ({ ...prev, period: e.target.value }))}
                      placeholder="e.g., Q2 2024"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Review Type
                    </label>
                    <select
                      value={reviewData.reviewType}
                      onChange={(e) => setReviewData(prev => ({ ...prev, reviewType: e.target.value as ReviewType }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={ReviewType.QUARTERLY}>Quarterly</option>
                      <option value={ReviewType.ANNUAL}>Annual</option>
                      <option value={ReviewType.MONTHLY}>Monthly</option>
                      <option value={ReviewType.PROBATIONARY}>Probationary</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Overall Comments
                  </label>
                  <textarea
                    value={reviewData.comments}
                    onChange={(e) => setReviewData(prev => ({ ...prev, comments: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Provide overall feedback about the employee's performance..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Overall Score (0-100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={reviewData.score}
                      onChange={(e) => setReviewData(prev => ({ ...prev, score: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Recommended Outcome
                    </label>
                    <select
                      value={reviewData.outcome}
                      onChange={(e) => setReviewData(prev => ({ ...prev, outcome: e.target.value as ReviewOutcome }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={ReviewOutcome.RETAIN}>Retain</option>
                      <option value={ReviewOutcome.PROMOTE}>Promote</option>
                      <option value={ReviewOutcome.BONUS}>Bonus</option>
                      <option value={ReviewOutcome.TRAINING}>Training</option>
                      <option value={ReviewOutcome.WARNING}>Warning</option>
                      <option value={ReviewOutcome.COACHING}>Coaching</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'competencies' && (
              <div className="space-y-6">
                <div className="mb-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Competency Assessment</h4>
                  <p className="text-sm text-gray-600">Rate each competency on a scale of 1-5</p>
                </div>
                
                {reviewData.competencies.map((competency, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h5 className="font-medium text-gray-900">{competency.competency}</h5>
                        <p className="text-sm text-gray-600">Weight: {competency.weight}%</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getRatingStars(competency.rating)}
                        <span className={`text-sm font-medium ${getRatingColor(competency.rating)}`}>
                          {competency.rating}/5
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Rating (1-5)
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={competency.rating}
                          onChange={(e) => updateCompetencyRating(index, 'rating', parseInt(e.target.value))}
                          className="w-full"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Comments
                        </label>
                        <textarea
                          value={competency.comments}
                          onChange={(e) => updateCompetencyRating(index, 'comments', e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Provide specific feedback..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'goals' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold text-gray-900">Performance Goals</h4>
                  <button
                    onClick={() => {
                      const newGoal: Goal = {
                        id: `goal-${Date.now()}`,
                        employeeId: selectedEmployee,
                        title: '',
                        description: '',
                        target: '',
                        deadline: '',
                        priority: Priority.MEDIUM,
                        status: 'Not Started',
                        progress: 0,
                        metrics: [],
                        supportRequired: '',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                      };
                      setReviewData(prev => ({ ...prev, goals: [...prev.goals, newGoal] }));
                    }}
                    className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Goal</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {reviewData.goals.map((goal, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Goal Title
                          </label>
                          <input
                            type="text"
                            value={goal.title}
                            onChange={(e) => {
                              const updatedGoals = [...reviewData.goals];
                              updatedGoals[index] = { ...goal, title: e.target.value };
                              setReviewData(prev => ({ ...prev, goals: updatedGoals }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Deadline
                          </label>
                          <input
                            type="date"
                            value={goal.deadline}
                            onChange={(e) => {
                              const updatedGoals = [...reviewData.goals];
                              updatedGoals[index] = { ...goal, deadline: e.target.value };
                              setReviewData(prev => ({ ...prev, goals: updatedGoals }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                        <textarea
                          value={goal.description}
                          onChange={(e) => {
                            const updatedGoals = [...reviewData.goals];
                            updatedGoals[index] = { ...goal, description: e.target.value };
                            setReviewData(prev => ({ ...prev, goals: updatedGoals }));
                          }}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'feedback' && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">Strengths</h4>
                    <button
                      onClick={addStrength}
                      className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Strength</span>
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {reviewData.strengths.map((strength, index) => (
                      <input
                        key={index}
                        type="text"
                        value={strength}
                        onChange={(e) => {
                          const updatedStrengths = [...reviewData.strengths];
                          updatedStrengths[index] = e.target.value;
                          setReviewData(prev => ({ ...prev, strengths: updatedStrengths }));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter a strength..."
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">Areas for Improvement</h4>
                    <button
                      onClick={addImprovementArea}
                      className="flex items-center space-x-2 px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Area</span>
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {reviewData.improvementAreas.map((area, index) => (
                      <input
                        key={index}
                        type="text"
                        value={area}
                        onChange={(e) => {
                          const updatedAreas = [...reviewData.improvementAreas];
                          updatedAreas[index] = e.target.value;
                          setReviewData(prev => ({ ...prev, improvementAreas: updatedAreas }));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter an area for improvement..."
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeReviewForm; 