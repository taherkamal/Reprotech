import React, { useState } from 'react';
import { Target, Microscope, Layers, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import SNPPanelBuilder from './SNPPanelBuilder';
import SNPPanelBuilderPro from './SNPPanelBuilderPro';

interface SNPPanelBuilderWrapperProps {
  className?: string;
}

const SNPPanelBuilderWrapper: React.FC<SNPPanelBuilderWrapperProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'standard' | 'pro'>('standard');

  const tabs = [
    {
      id: 'standard',
      name: 'Standard Builder',
      icon: Target,
      description: 'Classic step-by-step panel creation with quality filtering',
      badge: 'Stable',
      badgeColor: 'bg-green-100 text-green-800'
    },
    {
      id: 'pro',
      name: 'Pro Builder',
      icon: Microscope,
      description: 'Advanced inheritance analysis, simulation, and validation',
      badge: 'New',
      badgeColor: 'bg-purple-100 text-purple-800'
    }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Tab Navigation */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">SNP Panel Builder Suite</h1>
              <p className="text-gray-600">Choose your panel building approach</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge className="bg-blue-100 text-blue-800">
              <Zap className="h-3 w-3 mr-1" />
              AI-Enhanced
            </Badge>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-white/50 p-1 rounded-lg border border-white/20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'standard' | 'pro')}
                className={`
                  flex-1 flex items-center justify-center space-x-3 px-6 py-4 rounded-lg font-medium text-sm transition-all duration-200
                  ${activeTab === tab.id
                    ? 'bg-white text-blue-900 shadow-sm border border-blue-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/30'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <div className="text-left">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold">{tab.name}</span>
                    <Badge className={`text-xs ${tab.badgeColor}`}>
                      {tab.badge}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 hidden md:block">
                    {tab.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Tab Description */}
        <div className="mt-4 p-4 bg-white/60 rounded-lg border border-white/30">
          <div className="text-sm text-gray-700">
            {activeTab === 'standard' ? (
              <div>
                <div className="font-medium text-gray-900 mb-2">Standard Panel Builder Features:</div>
                <ul className="space-y-1 text-gray-600">
                  <li>• Step-by-step guided workflow</li>
                  <li>• Quality filtering and validation</li>
                  <li>• Species-specific optimization</li>
                  <li>• Basic panel statistics and preview</li>
                </ul>
              </div>
            ) : (
              <div>
                <div className="font-medium text-gray-900 mb-2">Pro Builder Features:</div>
                <ul className="space-y-1 text-gray-600">
                  <li>• Advanced SNP selection with inheritance analysis</li>
                  <li>• Mendelian inheritance validation across family trios</li>
                  <li>• Panel simulation with predictive power assessment</li>
                  <li>• Phenotype-genotype linkage mapping</li>
                  <li>• Comprehensive optimization recommendations</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-screen">
        {activeTab === 'standard' && (
          <div className="animate-in fade-in duration-300">
            <SNPPanelBuilder />
          </div>
        )}
        
        {activeTab === 'pro' && (
          <div className="animate-in fade-in duration-300">
            <SNPPanelBuilderPro />
          </div>
        )}
      </div>
    </div>
  );
};

export default SNPPanelBuilderWrapper; 