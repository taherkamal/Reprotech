import React, { useState } from 'react';
import { 
  Beaker, 
  Database, 
  BarChart3, 
  Settings, 
  FlaskConical,
  Archive,
  FileText,
  Target,
  Layers,
  Activity
} from 'lucide-react';

// import MediaPreparationPage from './MediaPreparationPage';
// import MediaMasterPage from './MediaMasterPage';
// import MediaStockTracker from './MediaStockTracker';
// import MediaDashboard from './MediaDashboard';
// import MediaAuditLog from './MediaAuditLog';
// import MultiMediaBuilder from './MultiMediaBuilder';
// import MediaPerformanceTracker from './MediaPerformanceTracker';
// import MediaSelectorDemo from './MediaSelectorDemo';

const MediaPreparationPage = () => <div>Media Preparation Placeholder</div>;
const MediaMasterPage = () => <div>Media Master Placeholder</div>;
const MediaStockTracker = () => <div>Media Stock Tracker Placeholder</div>;
const MediaDashboard = () => <div>Media Dashboard Placeholder</div>;
const MediaAuditLog = () => <div>Media Audit Log Placeholder</div>;
const MultiMediaBuilder = () => <div>Multi Media Builder Placeholder</div>;
const MediaPerformanceTracker = () => <div>Media Performance Tracker Placeholder</div>;
const MediaSelectorDemo = () => <div>Media Selector Demo Placeholder</div>;

type MediaTab = 
  | 'preparation' 
  | 'formulas' 
  | 'stock' 
  | 'dashboard' 
  | 'builder' 
  | 'performance' 
  | 'audit' 
  | 'demo';

export const MediaManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MediaTab>('preparation');

  const tabs = [
    // Media Management Group
    { 
      id: 'preparation', 
      name: 'Media Preparation', 
      icon: Beaker, 
      description: 'Batch preparation and quality control',
      group: 'management'
    },
    { 
      id: 'formulas', 
      name: 'Formula Library', 
      icon: Database, 
      description: 'Media formula definitions and specifications',
      group: 'management'
    },
    { 
      id: 'stock', 
      name: 'Stock Management', 
      icon: Archive, 
      description: 'Inventory tracking and consumption',
      group: 'management'
    },
    
    // Analytics Group  
    { 
      id: 'dashboard', 
      name: 'Analytics Dashboard', 
      icon: BarChart3, 
      description: 'Overview statistics and alerts',
      group: 'analytics'
    },
    { 
      id: 'performance', 
      name: 'Performance Tracker', 
      icon: Target, 
      description: 'Media batch performance analysis',
      group: 'analytics'
    },
    { 
      id: 'audit', 
      name: 'Audit Log', 
      icon: FileText, 
      description: 'Complete lifecycle audit trails',
      group: 'analytics'
    },
    
    // Advanced Tools Group
    { 
      id: 'builder', 
      name: 'Multi-Media Builder', 
      icon: Layers, 
      description: 'Complex formulation designer',
      group: 'tools'
    },
    { 
      id: 'demo', 
      name: 'Media Selector', 
      icon: Activity, 
      description: 'Reusable selection component',
      group: 'tools'
    }
  ];

  const getGroupedTabs = () => {
    const groups = {
      management: tabs.filter(tab => tab.group === 'management'),
      analytics: tabs.filter(tab => tab.group === 'analytics'), 
      tools: tabs.filter(tab => tab.group === 'tools')
    };
    return groups;
  };

  const groupedTabs = getGroupedTabs();

  const renderTabContent = () => {
    switch (activeTab) {
      case 'preparation':
        return <MediaPreparationPage />;
      case 'formulas':
        return <MediaMasterPage />;
      case 'stock':
        return <MediaStockTracker />;
      case 'dashboard':
        return <MediaDashboard />;
      case 'performance':
        return <MediaPerformanceTracker />;
      case 'audit':
        return <MediaAuditLog />;
      case 'builder':
        return <MultiMediaBuilder />;
      case 'demo':
        return <MediaSelectorDemo />;
      default:
        return <MediaPreparationPage />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <FlaskConical className="h-7 w-7 mr-3 text-blue-600" />
              Media Management System
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive media preparation, tracking, and performance analysis
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              8 MODULES UNIFIED
            </span>
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              CONSOLIDATED
            </span>
          </div>
        </div>
      </div>

      {/* Grouped Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200 p-4">
          <div className="space-y-4">
            {/* Management Group */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Media Management</h3>
              <div className="flex flex-wrap gap-2">
                {groupedTabs.management.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as MediaTab)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-gray-200'
                      }`}
                    >
                      <IconComponent className="h-4 w-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Analytics Group */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Analytics & Reporting</h3>
              <div className="flex flex-wrap gap-2">
                {groupedTabs.analytics.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as MediaTab)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                        activeTab === tab.id
                          ? 'bg-green-100 text-green-700 border border-green-200'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-gray-200'
                      }`}
                    >
                      <IconComponent className="h-4 w-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tools Group */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Advanced Tools</h3>
              <div className="flex flex-wrap gap-2">
                {groupedTabs.tools.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as MediaTab)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                        activeTab === tab.id
                          ? 'bg-purple-100 text-purple-700 border border-purple-200'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-gray-200'
                      }`}
                    >
                      <IconComponent className="h-4 w-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        
        {/* Tab Description */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          {tabs.find(tab => tab.id === activeTab) && (
            <p className="text-sm text-gray-600">
              {tabs.find(tab => tab.id === activeTab)?.description}
            </p>
          )}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-screen">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default MediaManagementPage; 