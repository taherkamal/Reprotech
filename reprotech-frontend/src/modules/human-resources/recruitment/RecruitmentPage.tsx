import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  FileText, 
  User, 
  BarChart3, 
  Plus,
  Search,
  Filter,
  Download
} from 'lucide-react';

// Import all recruitment components
import RecruitmentDashboard from './RecruitmentDashboard';
import CandidateForm from './CandidateForm';
import CandidateTable from './CandidateTable';
import InterviewScheduler from './InterviewScheduler';
import OfferLetterGenerator from './OfferLetterGenerator';
import OnboardingChecklist from './OnboardingChecklist';
import { Candidate } from '../types/recruitmentTypes';

const RecruitmentPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  // Modal states
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [showInterviewScheduler, setShowInterviewScheduler] = useState(false);
  const [showOfferGenerator, setShowOfferGenerator] = useState(false);
  const [showOnboardingChecklist, setShowOnboardingChecklist] = useState(false);
  
  // Current candidate for actions
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);

  const tabs = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: BarChart3,
      description: 'Overview of recruitment metrics and activities',
      color: 'blue'
    },
    {
      id: 'candidates',
      name: 'Candidates',
      icon: Users,
      description: 'Manage candidate applications and profiles',
      color: 'green'
    },
    {
      id: 'interviews',
      name: 'Interviews',
      icon: Calendar,
      description: 'Schedule and manage interviews',
      color: 'purple'
    },
    {
      id: 'offers',
      name: 'Offers',
      icon: FileText,
      description: 'Generate and manage offer letters',
      color: 'orange'
    },
    {
      id: 'onboarding',
      name: 'Onboarding',
      icon: User,
      description: 'Track new employee onboarding progress',
      color: 'indigo'
    }
  ];

  const handleSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleScheduleInterview = (candidateId: string) => {
    setSelectedCandidateId(candidateId);
    setShowInterviewScheduler(true);
  };

  const handleGenerateOffer = (candidateId: string) => {
    setSelectedCandidateId(candidateId);
    setShowOfferGenerator(true);
  };

  const handleStartOnboarding = (candidateId: string) => {
    setSelectedCandidateId(candidateId);
    setShowOnboardingChecklist(true);
  };

  const handleEditCandidate = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setShowCandidateForm(true);
  };

  const handleAddCandidate = () => {
    setEditingCandidate(null);
    setShowCandidateForm(true);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <RecruitmentDashboard />;
      case 'candidates':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Candidate Management</h2>
                <p className="text-gray-600">Manage candidate applications and track their progress</p>
              </div>
              <button
                onClick={handleAddCandidate}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add New Candidate
              </button>
            </div>
            <CandidateTable
              onScheduleInterview={handleScheduleInterview}
              onGenerateOffer={handleGenerateOffer}
              onStartOnboarding={handleStartOnboarding}
              onEditCandidate={handleEditCandidate}
              refreshTrigger={refreshTrigger}
            />
          </div>
        );
      case 'interviews':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Interview Management</h2>
                <p className="text-gray-600">Schedule, manage, and track interview sessions</p>
              </div>
              <div className="flex space-x-3">
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Filter className="h-5 w-5 mr-2" />
                  Filters
                </button>
                <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  <Calendar className="h-5 w-5 mr-2" />
                  Schedule Interview
                </button>
              </div>
            </div>
            
            {/* Interview Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Today's Interviews</p>
                    <p className="text-2xl font-bold text-gray-900">5</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">2 completed, 3 pending</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">This Week</p>
                    <p className="text-2xl font-bold text-gray-900">18</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <p className="text-sm text-green-600 mt-2">↑ 12% vs last week</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Success Rate</p>
                    <p className="text-2xl font-bold text-gray-900">78%</p>
                  </div>
                  <div className="bg-purple-100 p-3 rounded-full">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">Above average</p>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Interviews</h3>
              <div className="space-y-4">
                {/* Mock interview data */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Sarah Johnson</p>
                      <p className="text-sm text-gray-600">Veterinarian • Today at 2:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">In-Person</span>
                    <button className="text-blue-600 hover:text-blue-800">View Details</button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Michael Chen</p>
                      <p className="text-sm text-gray-600">Lab Technician • Tomorrow at 10:00 AM</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-sm rounded-full">Video Call</span>
                    <button className="text-green-600 hover:text-green-800">View Details</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'offers':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Offer Management</h2>
                <p className="text-gray-600">Generate, send, and track offer letters</p>
              </div>
              <div className="flex space-x-3">
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Download className="h-5 w-5 mr-2" />
                  Export
                </button>
                <button className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
                  <FileText className="h-5 w-5 mr-2" />
                  Generate Offer
                </button>
              </div>
            </div>
            
            {/* Offer Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Offers</p>
                    <p className="text-2xl font-bold text-gray-900">24</p>
                  </div>
                  <div className="bg-orange-100 p-3 rounded-full">
                    <FileText className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Response</p>
                    <p className="text-2xl font-bold text-gray-900">8</p>
                  </div>
                  <div className="bg-yellow-100 p-3 rounded-full">
                    <Calendar className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Accepted</p>
                    <p className="text-2xl font-bold text-gray-900">12</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Acceptance Rate</p>
                    <p className="text-2xl font-bold text-gray-900">75%</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <BarChart3 className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Offers</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Candidate</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Position</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Salary</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Valid Until</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">Michael Chen</div>
                        <div className="text-sm text-gray-600">michael.chen@email.com</div>
                      </td>
                      <td className="py-3 px-4 text-gray-900">Lab Technician</td>
                      <td className="py-3 px-4 text-gray-900">45,000 SAR</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-sm rounded-full">Accepted</span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">Jan 30, 2024</td>
                      <td className="py-3 px-4">
                        <button className="text-blue-600 hover:text-blue-800">View</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 'onboarding':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Onboarding Management</h2>
                <p className="text-gray-600">Track new employee onboarding progress and checklists</p>
              </div>
              <div className="flex space-x-3">
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Search className="h-5 w-5 mr-2" />
                  Search
                </button>
                <button className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  <User className="h-5 w-5 mr-2" />
                  View Checklists
                </button>
              </div>
            </div>
            
            {/* Onboarding Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Onboarding</p>
                    <p className="text-2xl font-bold text-gray-900">3</p>
                  </div>
                  <div className="bg-indigo-100 p-3 rounded-full">
                    <User className="h-6 w-6 text-indigo-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">15</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg. Completion</p>
                    <p className="text-2xl font-bold text-gray-900">7</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-1">days</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Success Rate</p>
                    <p className="text-2xl font-bold text-gray-900">94%</p>
                  </div>
                  <div className="bg-purple-100 p-3 rounded-full">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Onboarding</h3>
              <div className="space-y-4">
                {/* Mock onboarding data */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="bg-indigo-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Emily Rodriguez</p>
                      <p className="text-sm text-gray-600">Research Scientist • Day 3 of onboarding</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">7/10 items completed</p>
                      <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                        <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '70%' }}></div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleStartOnboarding('3')}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      View Checklist
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <RecruitmentDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Recruitment & Onboarding</h1>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                Complete Workflow
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleAddCandidate}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Candidate
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? `border-${tab.color}-500 text-${tab.color}-600`
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTabContent()}
      </div>

      {/* Modals */}
      <CandidateForm
        isOpen={showCandidateForm}
        onClose={() => {
          setShowCandidateForm(false);
          setEditingCandidate(null);
        }}
        onSuccess={handleSuccess}
      />

      <InterviewScheduler
        isOpen={showInterviewScheduler}
        candidateId={selectedCandidateId}
        onClose={() => {
          setShowInterviewScheduler(false);
          setSelectedCandidateId(null);
        }}
        onSuccess={handleSuccess}
      />

      <OfferLetterGenerator
        isOpen={showOfferGenerator}
        candidateId={selectedCandidateId}
        onClose={() => {
          setShowOfferGenerator(false);
          setSelectedCandidateId(null);
        }}
        onSuccess={handleSuccess}
      />

      <OnboardingChecklist
        isOpen={showOnboardingChecklist}
        candidateId={selectedCandidateId}
        onClose={() => {
          setShowOnboardingChecklist(false);
          setSelectedCandidateId(null);
        }}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

export default RecruitmentPage; 