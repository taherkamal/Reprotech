import React, { useState } from 'react';
import { 
  Menu, 
  X, 
  ChevronDown, 
  ChevronUp,
  Smartphone,
  BarChart3,
  FileText,
  Building,
  Settings,
  Package,
  Receipt,
  CreditCard,
  Users,
  Wallet,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';
import { useRole } from '../contexts/RoleContext';

interface WorkflowSection {
  id: string;
  name: string;
  description: string;
  tabs: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<any>;
  }>;
}

interface MobileNavigationProps {
  workflowSections: WorkflowSection[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const MobileNavigation: React.FC<MobileNavigationProps> = ({
  workflowSections,
  activeTab,
  onTabChange
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['dashboard']));
  const { hasTabAccess } = useRole();

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const handleTabSelect = (tabId: string) => {
    if (hasTabAccess(tabId)) {
      onTabChange(tabId);
      setIsOpen(false);
    }
  };

  const getCurrentTabInfo = () => {
    for (const section of workflowSections) {
      const tab = section.tabs.find(t => t.id === activeTab);
      if (tab) {
        return { section: section.name, tab: tab.label, icon: tab.icon };
      }
    }
    return { section: 'Dashboard', tab: 'Financial Dashboard', icon: BarChart3 };
  };

  const currentTab = getCurrentTabInfo();
  const CurrentIcon = currentTab.icon;

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center space-x-3 text-gray-700 hover:text-gray-900"
          >
            <Menu className="h-6 w-6" />
            <div className="flex items-center space-x-2">
              <CurrentIcon className="h-5 w-5 text-blue-600" />
              <div className="text-left">
                <div className="font-medium text-sm">{currentTab.tab}</div>
                <div className="text-xs text-gray-500">{currentTab.section}</div>
              </div>
            </div>
          </button>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 px-2 py-1 bg-blue-50 rounded-full">
              <Smartphone className="h-3 w-3 text-blue-600" />
              <span className="text-xs text-blue-700 font-medium">Mobile</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Overlay Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Sliding Menu */}
          <div className="lg:hidden fixed inset-y-0 left-0 w-80 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out">
            <div className="flex flex-col h-full">
              {/* Menu Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">Finance Module</h2>
                    <p className="text-xs text-gray-500">Mobile Navigation</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              {/* Navigation Sections */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-3">
                  {workflowSections.map((section) => {
                    const isExpanded = expandedSections.has(section.id);
                    const hasAccessibleTabs = section.tabs.some(tab => hasTabAccess(tab.id));
                    
                    if (!hasAccessibleTabs) return null;

                    return (
                      <div key={section.id} className="border border-gray-200 rounded-lg">
                        {/* Section Header */}
                        <button
                          onClick={() => toggleSection(section.id)}
                          className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 rounded-t-lg"
                        >
                          <div>
                            <div className="font-medium text-gray-900">{section.name}</div>
                            <div className="text-xs text-gray-500 mt-1">{section.description}</div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-gray-400" />
                          )}
                        </button>

                        {/* Section Tabs */}
                        {isExpanded && (
                          <div className="border-t border-gray-200">
                            {section.tabs.map((tab) => {
                              const Icon = tab.icon;
                              const isActive = activeTab === tab.id;
                              const hasAccess = hasTabAccess(tab.id);
                              
                              if (!hasAccess) return null;

                              return (
                                <button
                                  key={tab.id}
                                  onClick={() => handleTabSelect(tab.id)}
                                  className={`w-full flex items-center space-x-3 p-3 text-left transition-colors ${
                                    isActive
                                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                                      : 'text-gray-700 hover:bg-gray-50'
                                  }`}
                                >
                                  <Icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                                  <span className="text-sm font-medium">{tab.label}</span>
                                  {isActive && (
                                    <div className="ml-auto">
                                      <div className="h-2 w-2 bg-blue-600 rounded-full"></div>
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Menu Footer */}
              <div className="p-4 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-2">Optimized for Mobile</div>
                  <div className="flex items-center justify-center space-x-2 text-xs text-gray-400">
                    <Smartphone className="h-3 w-3" />
                    <span>Touch-friendly Interface</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default MobileNavigation; 