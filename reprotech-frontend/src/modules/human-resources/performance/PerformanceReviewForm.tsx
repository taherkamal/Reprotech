import React, { useState, useEffect } from 'react';
import { X, Save, User, Calendar, Star, Target, MessageSquare, TrendingUp, DollarSign, Award, Plus, Minus } from 'lucide-react';
import { performanceService } from '../services/performanceService';
import { 
  PerformanceReviewForm as FormData,
  KPI,
  PERFORMANCE_GRADES,
  KPI_CATEGORIES,
  MEASUREMENT_TYPES
} from '../types/performanceTypes';

interface PerformanceReviewFormProps {
  isOpen: boolean;
  onClose: () => void;
  reviewId?: string;
  employeeId?: string;
  onSuccess?: () => void;
}

const PerformanceReviewForm: React.FC<PerformanceReviewFormProps> = ({
  isOpen,
  onClose,
  reviewId,
  employeeId,
  onSuccess
}) => {
  const [formData, setFormData] = useState<FormData>({
    employeeId: employeeId || '',
    reviewPeriod: '',
    reviewDate: '',
    dueDate: '',
    goalsAchieved: [],
    kpis: [],
    overallRating: 5,
    comments: '',
    strengths: [''],
    areasForImprovement: [''],
    nextSteps: '',
    developmentPlan: '',
    bonusRecommendation: 0,
    salaryAdjustment: 0,
    promotionRecommendation: false
  });

  const [employees, setEmployees] = useState<{ id: string; name: string; department: string }[]>([]);
  const [availableGoals, setAvailableGoals] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (isOpen) {
      loadEmployees();
      loadGoals();
      if (reviewId) {
        loadReview();
      }
    }
  }, [isOpen, reviewId]);

  const loadEmployees = async () => {
    try {
      const employeeList = await performanceService.getEmployeeList();
      setEmployees(employeeList);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadGoals = async () => {
    try {
      const goals = await performanceService.getAllGoals();
      setAvailableGoals(goals.map(goal => goal.title));
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  };

  const loadReview = async () => {
    try {
      const review = await performanceService.getReviewById(reviewId!);
      if (review) {
        setFormData({
          employeeId: review.employeeId,
          reviewPeriod: review.reviewPeriod,
          reviewDate: review.reviewDate,
          dueDate: review.dueDate,
          goalsAchieved: review.goalsAchieved,
          kpis: review.kpis,
          overallRating: review.overallRating,
          comments: review.comments,
          strengths: review.strengths,
          areasForImprovement: review.areasForImprovement,
          nextSteps: review.nextSteps,
          developmentPlan: review.developmentPlan,
          bonusRecommendation: review.bonusRecommendation,
          salaryAdjustment: review.salaryAdjustment,
          promotionRecommendation: review.promotionRecommendation
        });
      }
    } catch (error) {
      console.error('Error loading review:', error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.employeeId) {
      newErrors.employeeId = 'Employee is required';
    }
    if (!formData.reviewPeriod) {
      newErrors.reviewPeriod = 'Review period is required';
    }
    if (!formData.reviewDate) {
      newErrors.reviewDate = 'Review date is required';
    }
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required';
    }
    if (!formData.comments.trim()) {
      newErrors.comments = 'Comments are required';
    }
    if (formData.strengths.every(s => !s.trim())) {
      newErrors.strengths = 'At least one strength is required';
    }
    if (formData.areasForImprovement.every(a => !a.trim())) {
      newErrors.areasForImprovement = 'At least one area for improvement is required';
    }
    if (!formData.nextSteps.trim()) {
      newErrors.nextSteps = 'Next steps are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (reviewId) {
        await performanceService.updatePerformanceReview(reviewId, formData);
      } else {
        await performanceService.addPerformanceReview(formData);
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error saving review:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleArrayFieldChange = (
    field: 'strengths' | 'areasForImprovement',
    index: number,
    value: string
  ) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData(prev => ({ ...prev, [field]: newArray }));
  };

  const addArrayField = (field: 'strengths' | 'areasForImprovement') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayField = (field: 'strengths' | 'areasForImprovement', index: number) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, [field]: newArray }));
  };

  const addKPI = () => {
    const newKPI: KPI = {
      id: `kpi-${Date.now()}`,
      title: '',
      description: '',
      target: '',
      achieved: '',
      score: 0,
      weight: 10,
      category: 'Quality',
      measurementType: 'Percentage',
      comments: ''
    };
    setFormData(prev => ({ ...prev, kpis: [...prev.kpis, newKPI] }));
  };

  const updateKPI = (index: number, field: keyof KPI, value: any) => {
    const newKPIs = [...formData.kpis];
    newKPIs[index] = { ...newKPIs[index], [field]: value };
    setFormData(prev => ({ ...prev, kpis: newKPIs }));
  };

  const removeKPI = (index: number) => {
    const newKPIs = formData.kpis.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, kpis: newKPIs }));
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-blue-600';
    if (rating >= 2.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 3.5) return 'Good';
    if (rating >= 2.5) return 'Satisfactory';
    return 'Needs Improvement';
  };

  if (!isOpen) return null;

  const BasicInfoTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Employee *
          </label>
          <select
            value={formData.employeeId}
            onChange={(e) => setFormData(prev => ({ ...prev, employeeId: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.employeeId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select Employee</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.name} - {emp.department}
              </option>
            ))}
          </select>
          {errors.employeeId && (
            <p className="mt-1 text-sm text-red-600">{errors.employeeId}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Review Period *
          </label>
          <select
            value={formData.reviewPeriod}
            onChange={(e) => setFormData(prev => ({ ...prev, reviewPeriod: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.reviewPeriod ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select Period</option>
            <option value="2024-Q1">Q1 2024</option>
            <option value="2024-Q2">Q2 2024</option>
            <option value="2024-Q3">Q3 2024</option>
            <option value="2024-Q4">Q4 2024</option>
            <option value="2024-Annual">Annual 2024</option>
          </select>
          {errors.reviewPeriod && (
            <p className="mt-1 text-sm text-red-600">{errors.reviewPeriod}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Review Date *
          </label>
          <input
            type="date"
            value={formData.reviewDate}
            onChange={(e) => setFormData(prev => ({ ...prev, reviewDate: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.reviewDate ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.reviewDate && (
            <p className="mt-1 text-sm text-red-600">{errors.reviewDate}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Due Date *
          </label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.dueDate ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.dueDate && (
            <p className="mt-1 text-sm text-red-600">{errors.dueDate}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Goals Achieved
        </label>
        <div className="space-y-2">
          {availableGoals.map(goal => (
            <label key={goal} className="flex items-center">
              <input
                type="checkbox"
                checked={formData.goalsAchieved.includes(goal)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData(prev => ({ ...prev, goalsAchieved: [...prev.goalsAchieved, goal] }));
                  } else {
                    setFormData(prev => ({ 
                      ...prev, 
                      goalsAchieved: prev.goalsAchieved.filter(g => g !== goal) 
                    }));
                  }
                }}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">{goal}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Overall Rating *
        </label>
        <div className="flex items-center space-x-4">
          <input
            type="range"
            min="1"
            max="5"
            step="0.1"
            value={formData.overallRating}
            onChange={(e) => setFormData(prev => ({ ...prev, overallRating: parseFloat(e.target.value) }))}
            className="flex-1"
          />
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map(star => (
              <Star
                key={star}
                className={`h-5 w-5 ${
                  star <= formData.overallRating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                }`}
              />
            ))}
            <span className={`ml-2 font-medium ${getRatingColor(formData.overallRating)}`}>
              {formData.overallRating.toFixed(1)} - {getRatingLabel(formData.overallRating)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const KPITab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Key Performance Indicators</h3>
        <button
          type="button"
          onClick={addKPI}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add KPI
        </button>
      </div>

      {formData.kpis.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p>No KPIs added yet. Click "Add KPI" to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {formData.kpis.map((kpi, index) => (
            <div key={kpi.id} className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-sm font-medium text-gray-900">KPI #{index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeKPI(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={kpi.title}
                    onChange={(e) => updateKPI(index, 'title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="KPI Title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={kpi.category}
                    onChange={(e) => updateKPI(index, 'category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {KPI_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target
                  </label>
                  <input
                    type="text"
                    value={kpi.target}
                    onChange={(e) => updateKPI(index, 'target', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Target value"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Achieved
                  </label>
                  <input
                    type="text"
                    value={kpi.achieved}
                    onChange={(e) => updateKPI(index, 'achieved', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Achieved value"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Score (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={kpi.score}
                    onChange={(e) => updateKPI(index, 'score', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Weight (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={kpi.weight}
                    onChange={(e) => updateKPI(index, 'weight', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={kpi.description}
                  onChange={(e) => updateKPI(index, 'description', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="KPI description"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const FeedbackTab = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Overall Comments *
        </label>
        <textarea
          value={formData.comments}
          onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
          rows={4}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.comments ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Provide detailed feedback on the employee's performance..."
        />
        {errors.comments && (
          <p className="mt-1 text-sm text-red-600">{errors.comments}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Strengths *
        </label>
        {formData.strengths.map((strength, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={strength}
              onChange={(e) => handleArrayFieldChange('strengths', index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter a strength"
            />
            {formData.strengths.length > 1 && (
              <button
                type="button"
                onClick={() => removeArrayField('strengths', index)}
                className="text-red-600 hover:text-red-700"
              >
                <Minus className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayField('strengths')}
          className="text-blue-600 hover:text-blue-700 flex items-center text-sm"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Strength
        </button>
        {errors.strengths && (
          <p className="mt-1 text-sm text-red-600">{errors.strengths}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Areas for Improvement *
        </label>
        {formData.areasForImprovement.map((area, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={area}
              onChange={(e) => handleArrayFieldChange('areasForImprovement', index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter an area for improvement"
            />
            {formData.areasForImprovement.length > 1 && (
              <button
                type="button"
                onClick={() => removeArrayField('areasForImprovement', index)}
                className="text-red-600 hover:text-red-700"
              >
                <Minus className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayField('areasForImprovement')}
          className="text-blue-600 hover:text-blue-700 flex items-center text-sm"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Area for Improvement
        </button>
        {errors.areasForImprovement && (
          <p className="mt-1 text-sm text-red-600">{errors.areasForImprovement}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Next Steps *
        </label>
        <textarea
          value={formData.nextSteps}
          onChange={(e) => setFormData(prev => ({ ...prev, nextSteps: e.target.value }))}
          rows={3}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.nextSteps ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Outline the next steps for the employee..."
        />
        {errors.nextSteps && (
          <p className="mt-1 text-sm text-red-600">{errors.nextSteps}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Development Plan
        </label>
        <textarea
          value={formData.developmentPlan}
          onChange={(e) => setFormData(prev => ({ ...prev, developmentPlan: e.target.value }))}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Describe the development plan for this employee..."
        />
      </div>
    </div>
  );

  const RecommendationsTab = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Performance Recommendations</h3>
        <p className="text-sm text-blue-700">
          Based on the performance review, provide recommendations for compensation and career development.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bonus Recommendation ($)
          </label>
          <input
            type="number"
            min="0"
            step="100"
            value={formData.bonusRecommendation}
            onChange={(e) => setFormData(prev => ({ ...prev, bonusRecommendation: parseFloat(e.target.value) || 0 }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Salary Adjustment (%)
          </label>
          <input
            type="number"
            min="0"
            max="50"
            step="0.5"
            value={formData.salaryAdjustment}
            onChange={(e) => setFormData(prev => ({ ...prev, salaryAdjustment: parseFloat(e.target.value) || 0 }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.promotionRecommendation}
            onChange={(e) => setFormData(prev => ({ ...prev, promotionRecommendation: e.target.checked }))}
            className="mr-2"
          />
          <span className="text-sm font-medium text-gray-700">
            Recommend for promotion
          </span>
        </label>
      </div>

      {(formData.bonusRecommendation > 0 || formData.salaryAdjustment > 0 || formData.promotionRecommendation) && (
        <div className="bg-green-50 p-4 rounded-lg">
          <h4 className="font-medium text-green-900 mb-2">Recommendation Summary:</h4>
          <ul className="text-sm text-green-700 space-y-1">
            {formData.bonusRecommendation > 0 && (
              <li>• Bonus: ${formData.bonusRecommendation.toLocaleString()}</li>
            )}
            {formData.salaryAdjustment > 0 && (
              <li>• Salary increase: {formData.salaryAdjustment}%</li>
            )}
            {formData.promotionRecommendation && (
              <li>• Recommended for promotion</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {reviewId ? 'Edit Performance Review' : 'New Performance Review'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="flex space-x-8">
              {[
                { id: 'basic', label: 'Basic Info', icon: User },
                { id: 'kpi', label: 'KPIs', icon: Target },
                { id: 'feedback', label: 'Feedback', icon: MessageSquare },
                { id: 'recommendations', label: 'Recommendations', icon: Award }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center px-3 py-2 text-sm font-medium border-b-2 ${
                    activeTab === id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="mb-6">
            {activeTab === 'basic' && <BasicInfoTab />}
            {activeTab === 'kpi' && <KPITab />}
            {activeTab === 'feedback' && <FeedbackTab />}
            {activeTab === 'recommendations' && <RecommendationsTab />}
          </div>

          {/* Footer */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Review
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PerformanceReviewForm; 