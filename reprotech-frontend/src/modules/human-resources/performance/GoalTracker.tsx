import React, { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Plus,
  Edit3,
  Trash2,
  Filter,
  Search,
  User,
  Trophy,
  Flag,
  BarChart3,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  PlayCircle,
  PauseCircle,
  RefreshCw,
  FileText,
  Users,
  Star
} from 'lucide-react';
import { 
  PerformanceGoal, 
  GoalStatus, 
  GoalCategory, 
  GoalPriority,
  GoalMilestone,
  GoalUpdate,
  GOAL_STATUS_OPTIONS 
} from '../types/performanceTypes';
import { performanceService } from '../services/performanceService';

interface GoalTrackerProps {
  employeeId?: string;
  showEmployeeFilter?: boolean;
  onGoalSelect?: (goal: PerformanceGoal) => void;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({
  employeeId,
  showEmployeeFilter = true,
  onGoalSelect
}) => {
  const [goals, setGoals] = useState<PerformanceGoal[]>([]);
  const [filteredGoals, setFilteredGoals] = useState<PerformanceGoal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<PerformanceGoal | null>(null);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: '' as GoalStatus | '',
    category: '' as GoalCategory | '',
    priority: '' as GoalPriority | '',
    employee: employeeId || ''
  });

  // Mock employees for filtering
  const employees = [
    { id: 'EMP-001', name: 'Sarah Johnson', department: 'Research & Development' },
    { id: 'EMP-002', name: 'Dr. Ahmed Hassan', department: 'Clinical Operations' },
    { id: 'EMP-003', name: 'Lisa Chen', department: 'Quality Assurance' },
    { id: 'EMP-004', name: 'Michael Rodriguez', department: 'IT Support' },
    { id: 'EMP-005', name: 'Emily Watson', department: 'Regulatory Affairs' }
  ];

  const categories: GoalCategory[] = [
    'Performance', 'Skill Development', 'Leadership', 'Innovation', 
    'Process Improvement', 'Team Building', 'Customer Satisfaction', 
    'Cost Reduction', 'Revenue Growth', 'Quality Improvement', 
    'Compliance', 'Personal Development'
  ];

  const priorities: GoalPriority[] = ['Low', 'Medium', 'High', 'Critical'];

  useEffect(() => {
    fetchGoals();
  }, [employeeId]);

  useEffect(() => {
    applyFilters();
  }, [goals, filters]);

  const fetchGoals = async () => {
    setIsLoading(true);
    try {
      let fetchedGoals: PerformanceGoal[];
      if (employeeId) {
        fetchedGoals = await performanceService.getGoalsByEmployee(employeeId);
      } else {
        fetchedGoals = await performanceService.getAllGoals();
      }
      setGoals(fetchedGoals);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...goals];

    if (filters.search) {
      filtered = filtered.filter(goal => 
        goal.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        goal.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        goal.employeeName.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.status) {
      filtered = filtered.filter(goal => goal.status === filters.status);
    }

    if (filters.category) {
      filtered = filtered.filter(goal => goal.category === filters.category);
    }

    if (filters.priority) {
      filtered = filtered.filter(goal => goal.priority === filters.priority);
    }

    if (filters.employee) {
      filtered = filtered.filter(goal => goal.employeeId === filters.employee);
    }

    setFilteredGoals(filtered);
  };

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      category: '',
      priority: '',
      employee: employeeId || ''
    });
  };

  const getStatusColor = (status: GoalStatus) => {
    const statusInfo = GOAL_STATUS_OPTIONS.find(s => s.value === status);
    return statusInfo?.color || 'gray';
  };

  const getPriorityColor = (priority: GoalPriority) => {
    switch (priority) {
      case 'Critical': return 'red';
      case 'High': return 'orange';
      case 'Medium': return 'yellow';
      case 'Low': return 'green';
      default: return 'gray';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return 'text-green-600';
    if (progress >= 70) return 'text-blue-600';
    if (progress >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = (goal: PerformanceGoal) => {
    const today = new Date();
    const targetDate = new Date(goal.targetDate);
    return targetDate < today && goal.status !== 'Completed';
  };

  const daysUntilDue = (goal: PerformanceGoal) => {
    const today = new Date();
    const targetDate = new Date(goal.targetDate);
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleUpdateGoalStatus = async (goalId: string, status: GoalStatus, progress: number) => {
    try {
      await performanceService.updateGoalStatus(goalId, status, progress);
      await fetchGoals();
      setShowUpdateModal(false);
    } catch (error) {
      console.error('Error updating goal status:', error);
    }
  };

  const handleGoalClick = (goal: PerformanceGoal) => {
    setSelectedGoal(goal);
    if (onGoalSelect) {
      onGoalSelect(goal);
    }
  };

  const getGoalStats = () => {
    const stats = {
      total: filteredGoals.length,
      completed: filteredGoals.filter(g => g.status === 'Completed').length,
      inProgress: filteredGoals.filter(g => g.status === 'In Progress' || g.status === 'On Track').length,
      atRisk: filteredGoals.filter(g => g.status === 'At Risk' || g.status === 'Behind Schedule').length,
      overdue: filteredGoals.filter(g => isOverdue(g)).length,
      avgProgress: filteredGoals.length > 0 
        ? filteredGoals.reduce((sum, g) => sum + g.progress, 0) / filteredGoals.length 
        : 0
    };
    return stats;
  };

  const stats = getGoalStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
            <Target className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Goal Tracker</h1>
            <p className="text-gray-500">
              {employeeId ? 'Employee Goals' : 'All Goals'} • {stats.total} Total Goals
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowGoalForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Goals</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Target className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
            </div>
            <PlayCircle className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">At Risk</p>
              <p className="text-2xl font-bold text-orange-600">{stats.atRisk}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
            </div>
            <Clock className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Progress</p>
              <p className="text-2xl font-bold text-purple-600">{stats.avgProgress.toFixed(0)}%</p>
            </div>
            <BarChart3 className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <h3 className="text-sm font-medium text-gray-700">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search goals..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              {GOAL_STATUS_OPTIONS.map(status => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Priorities</option>
              {priorities.map(priority => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
          </div>

          {showEmployeeFilter && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
              <select
                value={filters.employee}
                onChange={(e) => handleFilterChange('employee', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Employees</option>
                {employees.map(employee => (
                  <option key={employee.id} value={employee.id}>{employee.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        {filteredGoals.length === 0 ? (
          <div className="text-center py-12">
            <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No goals found</h3>
            <p className="text-gray-500 mb-4">
              {filters.search || filters.status || filters.category || filters.priority
                ? 'Try adjusting your filters to see more goals.'
                : 'Create your first goal to get started.'}
            </p>
            <button
              onClick={() => setShowGoalForm(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Goal</span>
            </button>
          </div>
        ) : (
          filteredGoals.map((goal) => (
            <div
              key={goal.id}
              onClick={() => handleGoalClick(goal)}
              className={`bg-white p-6 rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow ${
                selectedGoal?.id === goal.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{goal.title}</h3>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium 
                      ${getStatusColor(goal.status) === 'green' ? 'bg-green-100 text-green-800' : 
                        getStatusColor(goal.status) === 'blue' ? 'bg-blue-100 text-blue-800' :
                        getStatusColor(goal.status) === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                        getStatusColor(goal.status) === 'orange' ? 'bg-orange-100 text-orange-800' :
                        getStatusColor(goal.status) === 'red' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'}`}>
                      {goal.status}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium 
                      ${getPriorityColor(goal.priority) === 'red' ? 'bg-red-100 text-red-800' : 
                        getPriorityColor(goal.priority) === 'orange' ? 'bg-orange-100 text-orange-800' :
                        getPriorityColor(goal.priority) === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'}`}>
                      {goal.priority}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{goal.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>{goal.employeeName}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Flag className="h-4 w-4" />
                      <span>{goal.category}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Due: {formatDate(goal.targetDate)}</span>
                      {isOverdue(goal) && (
                        <span className="text-red-600 font-medium">(Overdue)</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${getProgressColor(goal.progress)}`}>
                    {goal.progress}%
                  </div>
                  <div className="text-sm text-gray-500">Progress</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-sm text-gray-500">{goal.progress}% Complete</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      goal.progress >= 90 ? 'bg-green-600' :
                      goal.progress >= 70 ? 'bg-blue-600' :
                      goal.progress >= 50 ? 'bg-yellow-600' :
                      'bg-red-600'
                    }`}
                    style={{ width: `${goal.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Milestones */}
              {goal.milestones && goal.milestones.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Key Milestones</h4>
                  <div className="space-y-2">
                    {goal.milestones.slice(0, 3).map((milestone) => (
                      <div key={milestone.id} className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          milestone.status === 'Completed' ? 'bg-green-600' :
                          milestone.status === 'In Progress' ? 'bg-blue-600' :
                          milestone.status === 'Overdue' ? 'bg-red-600' :
                          'bg-gray-300'
                        }`}></div>
                        <span className="text-sm text-gray-600">{milestone.title}</span>
                        <span className="text-xs text-gray-500">({milestone.status})</span>
                      </div>
                    ))}
                    {goal.milestones.length > 3 && (
                      <div className="text-sm text-gray-500">
                        +{goal.milestones.length - 3} more milestones
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Success Criteria */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Success Criteria</h4>
                <div className="space-y-1">
                  {goal.successCriteria.slice(0, 2).map((criteria, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                      <span className="text-sm text-gray-600">{criteria}</span>
                    </div>
                  ))}
                  {goal.successCriteria.length > 2 && (
                    <div className="text-sm text-gray-500">
                      +{goal.successCriteria.length - 2} more criteria
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedGoal(goal);
                      setShowUpdateModal(true);
                    }}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Update</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle edit goal
                    }}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>
                    {daysUntilDue(goal) > 0 
                      ? `${daysUntilDue(goal)} days left` 
                      : isOverdue(goal) 
                        ? `${Math.abs(daysUntilDue(goal))} days overdue`
                        : 'Due today'
                    }
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Status Update Modal */}
      {showUpdateModal && selectedGoal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Goal Progress</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  defaultValue={selectedGoal.status}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {GOAL_STATUS_OPTIONS.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Progress (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  defaultValue={selectedGoal.progress}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Update Notes</label>
                <textarea
                  rows={3}
                  placeholder="Add notes about this update..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowUpdateModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Handle update
                  setShowUpdateModal(false);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Update Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalTracker; 