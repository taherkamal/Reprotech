import React, { useState, useEffect } from 'react';
import { 
  User, Star, Target, TrendingUp, Award, Calendar, 
  CheckCircle, Clock, AlertCircle, BarChart3, 
  LineChart, Users, BookOpen, Shield, Activity
} from 'lucide-react';
import { 
  LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar
} from 'recharts';
import { performanceService } from '../services/performanceService';
import { EmployeePerformanceProfile } from '../types/performanceTypes';

const EmployeePerformanceProfileComponent: React.FC = () => {
  const [employees, setEmployees] = useState<{ id: string; name: string; department: string }[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [profile, setProfile] = useState<EmployeePerformanceProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployeeId) {
      loadProfile();
    }
  }, [selectedEmployeeId]);

  const loadEmployees = async () => {
    try {
      const employeesData = await performanceService.getEmployeeList();
      setEmployees(employeesData);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profileData = await performanceService.getEmployeePerformanceProfile(selectedEmployeeId);
      setProfile(profileData);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-blue-600';
    if (rating >= 2.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Not Started': return 'bg-gray-100 text-gray-800';
      case 'Behind Schedule': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPotentialColor = (potential: string) => {
    switch (potential) {
      case 'High': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!profile && !loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-lg">
          <h1 className="text-3xl font-bold mb-2">Employee Performance Profile</h1>
          <p className="text-blue-100">Select an employee to view their comprehensive performance profile</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="max-w-md">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Employee
            </label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose an employee...</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.department}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Employee profile not found.</p>
      </div>
    );
  }

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Rating</p>
              <div className="flex items-center mt-1">
                {getRatingStars(profile.currentRating)}
                <span className={`ml-2 text-lg font-bold ${getRatingColor(profile.currentRating)}`}>
                  {profile.currentRating}
                </span>
              </div>
            </div>
            <Star className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Goals Completed</p>
              <p className="text-2xl font-bold text-gray-900">{profile.completedGoals.length}</p>
              <p className="text-sm text-gray-500">of {profile.goals.length} total</p>
            </div>
            <Target className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Potential</p>
              <p className={`text-2xl font-bold ${getPotentialColor(profile.potentialRating)}`}>
                {profile.potentialRating}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Risk Level</p>
              <p className={`text-2xl font-bold ${getRiskColor(profile.riskLevel)}`}>
                {profile.riskLevel}
              </p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Performance Trend */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Performance Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RechartsLineChart data={profile.ratingHistory}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis domain={[0, 5]} />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="rating" 
              stroke="#3B82F6" 
              strokeWidth={2}
              name="Rating"
            />
            <Line 
              type="monotone" 
              dataKey="score" 
              stroke="#10B981" 
              strokeWidth={2}
              name="Score"
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h4 className="text-sm font-medium text-gray-600 mb-2">Strengths</h4>
          <ul className="space-y-1">
            {profile.strengths.slice(0, 3).map((strength, index) => (
              <li key={index} className="text-sm text-gray-700 flex items-center">
                <CheckCircle className="h-3 w-3 text-green-500 mr-2" />
                {strength}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h4 className="text-sm font-medium text-gray-600 mb-2">Development Areas</h4>
          <ul className="space-y-1">
            {profile.developmentAreas.slice(0, 3).map((area, index) => (
              <li key={index} className="text-sm text-gray-700 flex items-center">
                <AlertCircle className="h-3 w-3 text-yellow-500 mr-2" />
                {area}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h4 className="text-sm font-medium text-gray-600 mb-2">Recommended Actions</h4>
          <ul className="space-y-1">
            {profile.recommendedActions.slice(0, 3).map((action, index) => (
              <li key={index} className="text-sm text-gray-700 flex items-center">
                <Activity className="h-3 w-3 text-blue-500 mr-2" />
                {action}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  const GoalsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Current Goals</h3>
          <div className="space-y-4">
            {profile.currentGoals.map((goal, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{goal.title}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(goal.status)}`}>
                    {goal.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Due: {new Date(goal.endDate).toLocaleDateString()}
                  </span>
                  <div className="flex items-center">
                    <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${goal.progress}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{goal.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Completed Goals</h3>
          <div className="space-y-4">
            {profile.completedGoals.map((goal, index) => (
              <div key={index} className="border rounded-lg p-4 bg-green-50">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{goal.title}</h4>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
                <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Completed: {goal.completionDate ? new Date(goal.completionDate).toLocaleDateString() : 'N/A'}
                  </span>
                  <span className="text-sm text-green-600 font-medium">100%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const ReviewsTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Review History</h3>
        <div className="space-y-4">
          {profile.reviews.map((review, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-medium text-gray-900">{review.reviewPeriod}</h4>
                  <p className="text-sm text-gray-500">
                    Reviewed by {review.reviewerName} on {new Date(review.reviewDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center">
                  {getRatingStars(review.overallRating)}
                  <span className="ml-2 text-sm text-gray-600">{review.overallRating}</span>
                </div>
              </div>
              <p className="text-sm text-gray-700 mb-2">{review.comments}</p>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${getRatingColor(review.overallScore)}`}>
                  Grade: {review.gradeLevel}
                </span>
                <span className="text-sm text-gray-500">Score: {review.overallScore}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const AchievementsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Recent Achievements</h3>
          <div className="space-y-4">
            {profile.achievements.map((achievement, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start">
                  <Award className="h-5 w-5 text-yellow-500 mr-3 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">
                        {new Date(achievement.date).toLocaleDateString()}
                      </span>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {achievement.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Career Growth</h3>
          <div className="space-y-4">
            {profile.careerGrowth.map((growth, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start">
                  <TrendingUp className="h-5 w-5 text-green-500 mr-3 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">{growth.action}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {growth.from} → {growth.to}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{growth.reason}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">
                        {new Date(growth.date).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-green-600 font-medium">
                        Score: {growth.performanceScore}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Training & Certifications</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Training Completed</h4>
            <div className="space-y-2">
              {profile.trainingCompleted.map((training, index) => (
                <div key={index} className="flex items-center">
                  <BookOpen className="h-4 w-4 text-blue-500 mr-2" />
                  <span className="text-sm text-gray-700">{training}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Certifications</h4>
            <div className="space-y-2">
              {profile.certifications.map((cert, index) => (
                <div key={index} className="flex items-center">
                  <Shield className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-700">{cert}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{profile.employeeName}</h1>
            <p className="text-blue-100">
              {profile.position} • {profile.department} • 
              Joined {new Date(profile.joinDate).toLocaleDateString()}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end mb-2">
              {getRatingStars(profile.currentRating)}
              <span className="ml-2 text-xl font-bold">{profile.currentRating}</span>
            </div>
            <p className="text-sm text-blue-100">Current Performance Rating</p>
          </div>
        </div>
      </div>

      {/* Employee Selector */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div className="max-w-md">
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select another employee...</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.department}
                </option>
              ))}
            </select>
          </div>
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white shadow-md rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'goals', label: 'Goals', icon: Target },
              { id: 'reviews', label: 'Reviews', icon: Star },
              { id: 'achievements', label: 'Achievements', icon: Award }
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
          {activeTab === 'goals' && <GoalsTab />}
          {activeTab === 'reviews' && <ReviewsTab />}
          {activeTab === 'achievements' && <AchievementsTab />}
        </div>
      </div>
    </div>
  );
};

export default EmployeePerformanceProfileComponent; 