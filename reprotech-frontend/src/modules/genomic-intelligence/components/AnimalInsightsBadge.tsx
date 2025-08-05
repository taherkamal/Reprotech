// Animal Insights Badge Component
// Step 3.11: Genomic Insights Engine

import React, { useState, useEffect } from 'react';
import { Brain, AlertTriangle, Info, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import GenomicInsightsService from '@/services/genomicInsightsService';
import { AnimalInsightSummary, SEVERITY_CONFIG } from '@/shared/types/genomicInsights';

interface AnimalInsightsBadgeProps {
  animalId: string;
  animalName?: string;
  showTooltip?: boolean;
  onClick?: () => void;
  className?: string;
}

const AnimalInsightsBadge: React.FC<AnimalInsightsBadgeProps> = ({ 
  animalId, 
  animalName,
  showTooltip = true,
  onClick,
  className 
}) => {
  const [summary, setSummary] = useState<AnimalInsightSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showTooltipContent, setShowTooltipContent] = useState(false);

  // Load animal insights summary
  useEffect(() => {
    loadInsightsSummary();
  }, [animalId]);

  const loadInsightsSummary = async () => {
    setIsLoading(true);
    try {
      const summaries = await GenomicInsightsService.getAnimalSummaries([animalId]);
      setSummary(summaries[0] || null);
    } catch (error) {
      console.error('Error loading insights summary:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate alert level based on insights
  const getAlertLevel = () => {
    if (!summary) return null;
    
    if (summary.criticalCount > 0) return 'critical';
    if (summary.highCount > 0) return 'high';
    if (summary.mediumCount > 0) return 'medium';
    if (summary.lowCount > 0 || summary.infoCount > 0) return 'low';
    return null;
  };

  // Get badge styling based on alert level
  const getBadgeConfig = (level: string | null) => {
    switch (level) {
      case 'critical':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: '🚨',
          label: 'Critical',
          count: summary?.criticalCount || 0
        };
      case 'high':
        return {
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: '⚡',
          label: 'High',
          count: summary?.highCount || 0
        };
      case 'medium':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: '⚠️',
          label: 'Medium',
          count: summary?.mediumCount || 0
        };
      case 'low':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: 'ℹ️',
          label: 'Info',
          count: (summary?.lowCount || 0) + (summary?.infoCount || 0)
        };
      default:
        return {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: '✅',
          label: 'Clear',
          count: 0
        };
    }
  };

  // Render tooltip content
  const renderTooltip = () => {
    if (!summary || !showTooltip || !showTooltipContent) return null;

    return (
      <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-80 top-full mt-1 left-0">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium text-gray-900">{animalName || animalId}</h4>
          <Badge className="bg-blue-100 text-blue-800 border-none text-xs">
            {summary.totalInsights} Total
          </Badge>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-3">
          <div className="text-center">
            <div className="text-xs font-medium text-red-600">{summary.criticalCount}</div>
            <div className="text-xs text-gray-500">Critical</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-medium text-orange-600">{summary.highCount}</div>
            <div className="text-xs text-gray-500">High</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-medium text-yellow-600">{summary.mediumCount}</div>
            <div className="text-xs text-gray-500">Medium</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-medium text-blue-600">{summary.lowCount}</div>
            <div className="text-xs text-gray-500">Low</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-medium text-gray-600">{summary.infoCount}</div>
            <div className="text-xs text-gray-500">Info</div>
          </div>
        </div>

        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">Risk Score</span>
            <span className="font-medium">{summary.overallRiskScore}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div 
              className={`h-1.5 rounded-full ${
                summary.overallRiskScore > 70 ? 'bg-red-500' :
                summary.overallRiskScore > 40 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(summary.overallRiskScore, 100)}%` }}
            />
          </div>
        </div>

        <div className="text-center mb-3">
          <Badge 
            className={`text-xs ${
              summary.breedingRecommendation === 'HIGHLY_RECOMMENDED' ? 'bg-green-100 text-green-800' :
              summary.breedingRecommendation === 'RECOMMENDED' ? 'bg-blue-100 text-blue-800' :
              summary.breedingRecommendation === 'CONDITIONAL' ? 'bg-yellow-100 text-yellow-800' :
              summary.breedingRecommendation === 'NOT_RECOMMENDED' ? 'bg-orange-100 text-orange-800' :
              'bg-red-100 text-red-800'
            } border-none`}
          >
            {summary.breedingRecommendation.replace('_', ' ')}
          </Badge>
        </div>

        {summary.topInsights.length > 0 && (
          <div>
            <h5 className="text-xs font-medium text-gray-700 mb-2">Top Insights:</h5>
            <div className="space-y-1">
              {summary.topInsights.slice(0, 2).map((insight) => (
                <div key={insight.id} className="text-xs text-gray-600 flex items-start gap-1">
                  <span>{SEVERITY_CONFIG[insight.severity].icon}</span>
                  <span className="line-clamp-2">{insight.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {onClick && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltipContent(false);
                onClick();
              }}
              className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <Eye className="w-3 h-3" />
              View All Insights
            </button>
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={`inline-flex items-center ${className}`}>
        <div className="animate-pulse bg-gray-200 rounded-full px-2 py-1">
          <Brain className="w-3 h-3 text-gray-400" />
        </div>
      </div>
    );
  }

  if (!summary || summary.totalInsights === 0) {
    return (
      <div className={`inline-flex items-center ${className}`}>
        <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
          <span className="mr-1">✅</span>
          Clear
        </Badge>
      </div>
    );
  }

  const alertLevel = getAlertLevel();
  const badgeConfig = getBadgeConfig(alertLevel);

  return (
    <div 
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setShowTooltipContent(true)}
      onMouseLeave={() => setShowTooltipContent(false)}
    >
      <Badge 
        className={`${badgeConfig.color} border text-xs cursor-pointer hover:opacity-80 transition-opacity`}
        onClick={onClick}
      >
        <span className="mr-1">{badgeConfig.icon}</span>
        {badgeConfig.count > 0 ? (
          <>
            {badgeConfig.count} {badgeConfig.label}
            {badgeConfig.count !== summary.totalInsights && (
              <span className="ml-1 text-gray-500">
                (+{summary.totalInsights - badgeConfig.count})
              </span>
            )}
          </>
        ) : (
          badgeConfig.label
        )}
      </Badge>
      
      {renderTooltip()}
    </div>
  );
};

export default AnimalInsightsBadge; 