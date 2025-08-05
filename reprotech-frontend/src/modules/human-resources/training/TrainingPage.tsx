import React, { useState } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  Calendar, 
  Award, 
  FileText, 
  Users,
  GraduationCap,
  Target,
  TrendingUp,
  Settings
} from 'lucide-react';

// Training Components
import TrainingDashboard from './TrainingDashboard';
import TrainingSessionForm from './TrainingSessionForm';
import TrainingCalendar from './TrainingCalendar';
import CertificationManager from './CertificationManager';
import EmployeeTrainingLog from './EmployeeTrainingLog';
import TrainerAssignment from './TrainerAssignment';

interface TrainingPageProps {
  className?: string;
}

type TrainingTab = 'dashboard' | 'sessions' | 'calendar' | 'certifications' | 'logs' | 'trainers';

const TrainingPage: React.FC<TrainingPageProps> = ({ className = "" }) => {
  const [activeTab, setActiveTab] = useState<TrainingTab>('dashboard');
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);

  const tabs = [
    {
      id: 'dashboard' as TrainingTab,
      name: 'Dashboard',
      description: 'Overview & Analytics',
      icon: BarChart3,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      id: 'sessions' as TrainingTab,
      name: 'Sessions',
      description: 'Training Sessions',
      icon: BookOpen,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      id: 'calendar' as TrainingTab,
      name: 'Calendar',
      description: 'Schedule View',
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      id: 'certifications' as TrainingTab,
      name: 'Certifications',
      description: 'Certification Management',
      icon: Award,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      id: 'logs' as TrainingTab,
      name: 'Logs',
      description: 'Employee Training Logs',
      icon: FileText,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      id: 'trainers' as TrainingTab,
      name: 'Trainers',
      description: 'Trainer Management',
      icon: Users,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50'
    }
  ];

  const handleEditSession = (session: any) => {
    setEditingSession(session);
    setShowSessionForm(true);
  };

  const handleDeleteSession = (sessionId: string) => {
    console.log('Session deleted:', sessionId);
    // Refresh data or handle deletion
  };

  const handleSaveSession = (session: any) => {
    console.log('Session saved:', session);
    setEditingSession(null);
    // Refresh data or handle save
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <TrainingDashboard />;
      
      case 'sessions':
        return (
          <div className="space-y-6">
            {/* Session Management Header */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <BookOpen className="h-8 w-8 text-green-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Training Sessions</h2>
                    <p className="text-gray-600">Manage and organize training sessions</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSessionForm(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Schedule Session</span>
                </button>
              </div>
            </div>

            {/* Sessions Calendar View */}
            <TrainingCalendar 
              onEditSession={handleEditSession}
              onDeleteSession={handleDeleteSession}
            />
          </div>
        );
      
      case 'calendar':
        return (
          <div className="space-y-6">
            {/* Calendar Header */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Calendar className="h-8 w-8 text-purple-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Training Calendar</h2>
                    <p className="text-gray-600">View training sessions in calendar format</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    View and manage all training sessions
                  </span>
                </div>
              </div>
            </div>

            <TrainingCalendar 
              onEditSession={handleEditSession}
              onDeleteSession={handleDeleteSession}
            />
          </div>
        );
      
      case 'certifications':
        return (
          <div className="space-y-6">
            {/* Certification Header */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Award className="h-8 w-8 text-yellow-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Certification Management</h2>
                    <p className="text-gray-600">Track and manage employee certifications</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full">
                    Compliance Ready
                  </span>
                </div>
              </div>
            </div>

            <CertificationManager />
          </div>
        );
      
      case 'logs':
        return (
          <div className="space-y-6">
            {/* Logs Header */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <FileText className="h-8 w-8 text-indigo-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Employee Training Logs</h2>
                    <p className="text-gray-600">Track individual employee training progress</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-indigo-600" />
                  <span className="text-sm text-gray-500">
                    Performance Tracking
                  </span>
                </div>
              </div>
            </div>

            <EmployeeTrainingLog />
          </div>
        );
      
      case 'trainers':
        return (
          <div className="space-y-6">
            {/* Trainers Header */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Users className="h-8 w-8 text-pink-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Trainer Management</h2>
                    <p className="text-gray-600">Manage trainers and their assignments</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <GraduationCap className="h-5 w-5 text-pink-600" />
                  <span className="text-sm text-gray-500">
                    Expert Network
                  </span>
                </div>
              </div>
            </div>

            <TrainerAssignment />
          </div>
        );
      
      default:
        return <TrainingDashboard />;
    }
  };

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Main Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-full">
              <GraduationCap className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Training & Certification Tracker</h1>
              <p className="text-blue-100 mt-1">
                Comprehensive training management system for skill development and compliance
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm">Performance</span>
              </div>
              <div className="text-2xl font-bold mt-1">94.2%</div>
            </div>
            <div className="text-center">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span className="text-sm">Completion</span>
              </div>
              <div className="text-2xl font-bold mt-1">87.5%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    isActive
                      ? `border-blue-500 ${tab.color}`
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? tab.color : 'text-gray-400'}`} />
                  <div className="text-left">
                    <div className="font-medium">{tab.name}</div>
                    <div className="text-xs text-gray-500">{tab.description}</div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {renderTabContent()}
        </div>
      </div>

      {/* Training Session Form Modal */}
      {showSessionForm && (
        <TrainingSessionForm
          isOpen={showSessionForm}
          onClose={() => {
            setShowSessionForm(false);
            setEditingSession(null);
          }}
          onSave={handleSaveSession}
          initialData={editingSession}
        />
      )}

      {/* Footer */}
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">System Status: Online</span>
            </div>
            <div className="flex items-center space-x-2">
              <Settings className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">Last Updated: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>Training Management System v2.0</span>
            <span>•</span>
            <span>Saudi Arabia Compliance Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingPage; 