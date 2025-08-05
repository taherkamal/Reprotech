import React, { useState, useEffect, useRef } from 'react';
import { 
  HelpCircle, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  Play, 
  Pause, 
  RotateCcw,
  CheckCircle,
  Info,
  Lightbulb,
  Video,
  FileText,
  ExternalLink,
  Smartphone,
  Monitor,
  BarChart3,
  Receipt,
  Users
} from 'lucide-react';
import { useRole } from '../contexts/RoleContext';

interface HelpStep {
  id: string;
  title: string;
  content: string;
  target: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  icon?: React.ComponentType<any>;
}

interface HelpTour {
  id: string;
  title: string;
  description: string;
  steps: HelpStep[];
  roleSpecific?: string[];
}

interface ContextualHelpProps {
  currentTab: string;
}

const ContextualHelp: React.FC<ContextualHelpProps> = ({ currentTab }) => {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [activeTour, setActiveTour] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTooltips, setShowTooltips] = useState(false);
  const tourInterval = useRef<NodeJS.Timeout | null>(null);
  const { user } = useRole();

  const helpTours: HelpTour[] = [
    {
      id: 'getting-started',
      title: 'Getting Started with Finance Module',
      description: 'Learn the basics of navigation and core features',
      steps: [
        {
          id: 'welcome',
          title: 'Welcome to Finance Module',
          content: 'This comprehensive finance module helps you manage all financial operations. Let\'s take a quick tour!',
          target: '.finance-header',
          position: 'bottom',
          icon: BookOpen
        },
        {
          id: 'role-switcher',
          title: 'Role-Based Access',
          content: 'Switch between different user roles to see how the interface adapts to your permissions.',
          target: '.role-switcher',
          position: 'bottom',
          icon: HelpCircle
        },
        {
          id: 'navigation',
          title: 'Logical Workflow Navigation',
          content: 'Navigate through the workflow sections: Dashboard → Setup → Operations → Analysis → Reports',
          target: '.workflow-navigation',
          position: 'top',
          icon: ChevronRight
        },
        {
          id: 'quick-actions',
          title: 'Quick Actions',
          content: 'Access common actions like creating invoices, generating reports, and smart finance features.',
          target: '.quick-actions',
          position: 'bottom',
          icon: Play
        }
      ]
    },
    {
      id: 'role-specific-dashboard',
      title: 'Role-Specific Features',
      description: 'Discover features available for your current role',
      roleSpecific: ['FINANCE_MANAGER', 'ACCOUNTANT'],
      steps: [
        {
          id: 'dashboard-overview',
          title: 'Financial Dashboard',
          content: 'View real-time financial metrics, KPIs, and performance indicators tailored to your role.',
          target: '.dashboard-content',
          position: 'top',
          icon: BarChart3
        },
        {
          id: 'permissions',
          title: 'Your Permissions',
          content: 'Based on your role, certain features and actions are available. Restricted areas are clearly marked.',
          target: '.permissions-info',
          position: 'left',
          icon: CheckCircle
        }
      ]
    },
    {
      id: 'mobile-tour',
      title: 'Mobile Interface Tour',
      description: 'Learn how to use the mobile-optimized interface',
      steps: [
        {
          id: 'mobile-nav',
          title: 'Mobile Navigation',
          content: 'On mobile devices, use the hamburger menu to access all finance sections.',
          target: '.mobile-header',
          position: 'bottom',
          icon: Smartphone
        },
        {
          id: 'touch-interactions',
          title: 'Touch-Friendly Controls',
          content: 'All buttons and controls are optimized for touch interaction with proper spacing.',
          target: '.mobile-actions',
          position: 'top',
          icon: Info
        }
      ]
    }
  ];

  const helpTopics = [
    {
      id: 'chart-of-accounts',
      title: 'Chart of Accounts',
      description: 'How to manage your chart of accounts',
      icon: FileText,
      content: 'Learn how to create, edit, and organize your chart of accounts for better financial tracking.'
    },
    {
      id: 'invoicing',
      title: 'Invoicing & Billing',
      description: 'Create and manage invoices',
      icon: Receipt,
      content: 'Step-by-step guide to creating professional invoices, managing billing cycles, and tracking payments.'
    },
    {
      id: 'role-permissions',
      title: 'Role & Permissions',
      description: 'Understanding user roles',
      icon: Users,
      content: 'Learn about different user roles and what permissions each role has in the finance module.'
    },
    {
      id: 'mobile-usage',
      title: 'Mobile Usage',
      description: 'Using the mobile interface',
      icon: Smartphone,
      content: 'Tips and tricks for using the finance module on mobile devices effectively.'
    }
  ];

  const startTour = (tourId: string) => {
    setActiveTour(tourId);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const nextStep = () => {
    const tour = helpTours.find(t => t.id === activeTour);
    if (tour && currentStep < tour.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      endTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const endTour = () => {
    setActiveTour(null);
    setCurrentStep(0);
    setIsPlaying(false);
    if (tourInterval.current) {
      clearInterval(tourInterval.current);
    }
  };

  const toggleAutoPlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (tourInterval.current) {
        clearInterval(tourInterval.current);
      }
    } else {
      setIsPlaying(true);
      tourInterval.current = setInterval(() => {
        nextStep();
      }, 3000);
    }
  };

  useEffect(() => {
    return () => {
      if (tourInterval.current) {
        clearInterval(tourInterval.current);
      }
    };
  }, []);

  const currentTour = helpTours.find(t => t.id === activeTour);
  const currentStepData = currentTour?.steps[currentStep];

  const getRelevantTours = () => {
    return helpTours.filter(tour => {
      if (!tour.roleSpecific) return true;
      return user && tour.roleSpecific.includes(user.role);
    });
  };

  return (
    <>
      {/* Help Button */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          onClick={() => setIsHelpOpen(!isHelpOpen)}
          className="h-12 w-12 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 flex items-center justify-center transition-all duration-200 hover:scale-105"
        >
          <HelpCircle className="h-6 w-6" />
        </button>
      </div>

      {/* Help Panel */}
      {isHelpOpen && (
        <div className="fixed bottom-20 right-6 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-30 max-h-96 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              <h3 className="font-medium text-gray-900">Contextual Help</h3>
            </div>
            <button
              onClick={() => setIsHelpOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {/* Quick Actions */}
            <div className="p-4 border-b border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <button
                  onClick={() => setShowTooltips(!showTooltips)}
                  className={`w-full flex items-center space-x-2 p-2 rounded text-sm ${
                    showTooltips ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'
                  } hover:bg-green-100`}
                >
                  <Info className="h-4 w-4" />
                  <span>{showTooltips ? 'Hide' : 'Show'} Tooltips</span>
                </button>
              </div>
            </div>

            {/* Guided Tours */}
            <div className="p-4 border-b border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Guided Tours</h4>
              <div className="space-y-2">
                {getRelevantTours().map((tour) => (
                  <button
                    key={tour.id}
                    onClick={() => startTour(tour.id)}
                    className="w-full flex items-center justify-between p-2 rounded text-sm bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <div className="flex items-center space-x-2">
                      <Play className="h-3 w-3" />
                      <span>{tour.title}</span>
                    </div>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                ))}
              </div>
            </div>

            {/* Help Topics */}
            <div className="p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Help Topics</h4>
              <div className="space-y-2">
                {helpTopics.map((topic) => {
                  const Icon = topic.icon;
                  return (
                    <div
                      key={topic.id}
                      className="flex items-start space-x-2 p-2 rounded bg-gray-50 hover:bg-gray-100"
                    >
                      <Icon className="h-4 w-4 text-gray-400 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{topic.title}</div>
                        <div className="text-xs text-gray-600">{topic.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tour Overlay */}
      {activeTour && currentStepData && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40" />
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {currentStepData.icon && <currentStepData.icon className="h-5 w-5 text-blue-600" />}
                  <h3 className="font-medium text-gray-900">{currentStepData.title}</h3>
                </div>
                <button onClick={endTour} className="text-gray-400 hover:text-gray-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">{currentStepData.content}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleAutoPlay}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <span className="text-xs text-gray-500">
                    {currentStep + 1} of {currentTour?.steps.length}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={prevStep}
                    disabled={currentStep === 0}
                    className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={nextStep}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    {currentStep === (currentTour?.steps.length || 1) - 1 ? 'Finish' : 'Next'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Tooltips Overlay */}
      {showTooltips && (
        <div className="fixed top-4 right-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 z-30">
          <div className="flex items-center space-x-2">
            <Lightbulb className="h-4 w-4 text-yellow-600" />
            <span className="text-sm text-yellow-800">Tooltips enabled - hover over elements for help</span>
            <button
              onClick={() => setShowTooltips(false)}
              className="text-yellow-600 hover:text-yellow-800"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ContextualHelp; 