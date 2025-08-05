import React, { useState } from 'react';
import { 
  BarChart3, Target, Settings, History, User, Plus, 
  Award, TrendingUp, Users, Calendar, Star, ClipboardList
} from 'lucide-react';
import PerformanceReviewDashboard from '../performance/PerformanceReviewDashboard';
import PerformanceReviewForm from '../performance/PerformanceReviewForm';
import GoalSetting from '../performance/GoalSetting';
import KPIManager from '../performance/KPIManager';
import ReviewHistory from '../performance/ReviewHistory';
import EmployeePerformanceProfile from '../performance/EmployeePerformanceProfile';

const PerformanceManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Performance analytics and insights',
      component: <PerformanceReviewDashboard />
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: ClipboardList,
      description: 'Conduct and manage performance reviews',
      component: (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Performance Reviews</h2>
                <p className="text-sm text-gray-600">Create and manage employee performance reviews</p>
              </div>
              <button
                onClick={() => setShowReviewForm(true)}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Review
              </button>
            </div>
          </div>
          <ReviewHistory />
          {showReviewForm && (
            <PerformanceReviewForm
              isOpen={showReviewForm}
              onClose={() => setShowReviewForm(false)}
              onSuccess={() => {
                setShowReviewForm(false);
                // Refresh data if needed
              }}
            />
          )}
        </div>
      )
    },
    {
      id: 'goals',
      label: 'Goals',
      icon: Target,
      description: 'Set and track employee goals',
      component: <GoalSetting />
    },
    {
      id: 'kpis',
      label: 'KPIs',
      icon: TrendingUp,
      description: 'Manage Key Performance Indicators',
      component: <KPIManager />
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      description: 'Review historical performance data',
      component: <ReviewHistory />
    },
    {
      id: 'profiles',
      label: 'Employee Profiles',
      icon: User,
      description: 'Individual employee performance profiles',
      component: <EmployeePerformanceProfile />
    }
  ];

  const getCurrentTab = () => {
    return tabs.find(tab => tab.id === activeTab);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Performance Management</h1>
            <p className="text-blue-100">
              Comprehensive performance review system for employee development and evaluation
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <Award className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-md rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon, description }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center px-3 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${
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

        {/* Tab Description */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center">
            {getCurrentTab()?.icon && (
              React.createElement(getCurrentTab()!.icon, {
                className: "h-5 w-5 text-gray-400 mr-2"
              })
            )}
            <span className="text-sm text-gray-600">{getCurrentTab()?.description}</span>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {getCurrentTab()?.component}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setShowReviewForm(true)}
            className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Plus className="h-6 w-6 text-blue-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">New Review</div>
              <div className="text-sm text-gray-600">Start a performance review</div>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('goals')}
            className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <Target className="h-6 w-6 text-green-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Set Goals</div>
              <div className="text-sm text-gray-600">Create employee goals</div>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('kpis')}
            className="flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <TrendingUp className="h-6 w-6 text-purple-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">Manage KPIs</div>
              <div className="text-sm text-gray-600">Define performance indicators</div>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('profiles')}
            className="flex items-center p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            <User className="h-6 w-6 text-indigo-600 mr-3" />
            <div className="text-left">
              <div className="font-medium text-gray-900">View Profiles</div>
              <div className="text-sm text-gray-600">Employee performance profiles</div>
            </div>
          </button>
        </div>
      </div>

      {/* Review Form Modal */}
      {showReviewForm && (
        <PerformanceReviewForm
          isOpen={showReviewForm}
          onClose={() => setShowReviewForm(false)}
          onSuccess={() => {
            setShowReviewForm(false);
            // Refresh data if needed
          }}
        />
      )}
    </div>
  );
};

export default PerformanceManagementPage; 