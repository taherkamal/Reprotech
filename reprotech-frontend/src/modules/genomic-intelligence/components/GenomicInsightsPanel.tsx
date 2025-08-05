// Genomic Insights Panel Component
// Step 3.11: Genomic Insights Engine

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Brain,
  AlertTriangle,
  Heart,
  Shield,
  TrendingUp,
  Users,
  Activity,
  Search,
  Filter,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  MessageCircle,
  Sparkles,
  Download,
  Settings,
  BarChart3,
  Target,
  Flag,
  Calendar,
  User
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import GenomicInsightsService from '@/services/genomicInsightsService';
import { 
  InsightRecord, 
  AnimalInsightSummary,
  GenomicAISummary,
  InsightFilter,
  InsightType,
  InsightSeverity,
  InsightStatus,
  INSIGHT_TYPE_CONFIG,
  SEVERITY_CONFIG,
  STATUS_CONFIG,
  INSIGHT_PERMISSIONS,
  InsightPermissionRole
} from '@/shared/types/genomicInsights';

interface GenomicInsightsPanelProps {
  animalId?: string;
  showAllAnimals?: boolean;
  className?: string;
}

const GenomicInsightsPanel: React.FC<GenomicInsightsPanelProps> = ({ 
  animalId, 
  showAllAnimals = false,
  className 
}) => {
  // State management
  const [activeTab, setActiveTab] = useState<'insights' | 'summary' | 'ai' | 'audit'>('insights');
  const [insights, setInsights] = useState<InsightRecord[]>([]);
  const [summaries, setSummaries] = useState<AnimalInsightSummary[]>([]);
  const [aiSummary, setAiSummary] = useState<GenomicAISummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<InsightType | 'ALL'>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<InsightSeverity | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<InsightStatus | 'ALL'>('ALL');
  const [selectedInsight, setSelectedInsight] = useState<InsightRecord | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [userRole] = useState<InsightPermissionRole>('genomics_manager'); // Mock user role

  // Load insights data
  useEffect(() => {
    loadInsightsData();
  }, [animalId, showAllAnimals]);

  const loadInsightsData = async () => {
    setIsLoading(true);
    try {
      const filter: InsightFilter = {};
      if (animalId && !showAllAnimals) {
        filter.animalIds = [animalId];
      }

      const [insightsData, summariesData] = await Promise.all([
        GenomicInsightsService.getInsights(filter),
        GenomicInsightsService.getAnimalSummaries(animalId ? [animalId] : undefined)
      ]);

      setInsights(insightsData);
      setSummaries(summariesData);

      // Load AI summary for single animal
      if (animalId && !showAllAnimals) {
        const aiSummaryData = await GenomicInsightsService.getAISummary(animalId);
        setAiSummary(aiSummaryData);
      }
    } catch (error) {
      console.error('Error loading insights data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter insights based on current filters
  const filteredInsights = useMemo(() => {
    let filtered = [...insights];

    if (searchQuery) {
      filtered = filtered.filter(insight => 
        insight.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        insight.animalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        insight.suggestedAction.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType !== 'ALL') {
      filtered = filtered.filter(insight => insight.insightType === filterType);
    }

    if (filterSeverity !== 'ALL') {
      filtered = filtered.filter(insight => insight.severity === filterSeverity);
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(insight => insight.status === filterStatus);
    }

    return filtered.sort((a, b) => 
      SEVERITY_CONFIG[b.severity].priority - SEVERITY_CONFIG[a.severity].priority ||
      b.generatedAt.getTime() - a.generatedAt.getTime()
    );
  }, [insights, searchQuery, filterType, filterSeverity, filterStatus]);

  // Handle insight status update
  const handleStatusUpdate = async (insightId: string, status: InsightStatus, notes?: string) => {
    if (!GenomicInsightsService.hasPermission(userRole, 'canReview')) {
      alert('You do not have permission to update insight status');
      return;
    }

    try {
      await GenomicInsightsService.updateInsightStatus(insightId, status, userRole, notes);
      await loadInsightsData();
    } catch (error) {
      console.error('Error updating insight status:', error);
    }
  };

  // Generate AI summary
  const handleGenerateAISummary = async () => {
    if (!animalId || !GenomicInsightsService.hasPermission(userRole, 'canManageAI')) {
      return;
    }

    try {
      const summary = await GenomicInsightsService.generateAISummary(animalId, userRole);
      setAiSummary(summary);
    } catch (error) {
      console.error('Error generating AI summary:', error);
    }
  };

  // Get insight type icon and styling
  const getInsightTypeConfig = (type: InsightType) => {
    return INSIGHT_TYPE_CONFIG[type];
  };

  // Get severity styling
  const getSeverityConfig = (severity: InsightSeverity) => {
    return SEVERITY_CONFIG[severity];
  };

  // Get status styling
  const getStatusConfig = (status: InsightStatus) => {
    return STATUS_CONFIG[status];
  };

  // Render insight card
  const renderInsightCard = (insight: InsightRecord) => {
    const typeConfig = getInsightTypeConfig(insight.insightType);
    const severityConfig = getSeverityConfig(insight.severity);
    const statusConfig = getStatusConfig(insight.status);

    return (
      <div 
        key={insight.id}
        className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        onClick={() => setSelectedInsight(insight)}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{typeConfig.icon}</span>
            <div>
              <h4 className="font-medium text-gray-900">{typeConfig.label}</h4>
              <p className="text-sm text-gray-500">{insight.animalName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`${severityConfig.bgColor} ${severityConfig.textColor} border-none`}>
              {severityConfig.icon} {severityConfig.label}
            </Badge>
            <Badge className={`${statusConfig.bgColor} ${statusConfig.textColor} border-none`}>
              {statusConfig.label}
            </Badge>
          </div>
        </div>

        <p className="text-gray-700 mb-3">{insight.message}</p>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Target className="w-3 h-3" />
            {insight.confidenceScore}% confidence
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {insight.generatedAt.toLocaleDateString()}
          </span>
        </div>

        {insight.suggestedAction && (
          <div className="mt-3 p-2 bg-blue-50 rounded text-sm text-blue-800">
            <strong>Suggested Action:</strong> {insight.suggestedAction}
          </div>
        )}
      </div>
    );
  };

  // Render summary cards
  const renderSummaryCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {summaries.map(summary => (
        <div key={summary.animalId} className="bg-white border rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-medium text-gray-900">{summary.animalName}</h4>
              <p className="text-sm text-gray-500">{summary.animalId}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{summary.totalInsights}</div>
              <div className="text-xs text-gray-500">insights</div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1 mb-3">
            <div className="text-center">
              <div className="text-sm font-medium text-red-600">{summary.criticalCount}</div>
              <div className="text-xs text-gray-500">Critical</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-orange-600">{summary.highCount}</div>
              <div className="text-xs text-gray-500">High</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-yellow-600">{summary.mediumCount}</div>
              <div className="text-xs text-gray-500">Medium</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-blue-600">{summary.lowCount}</div>
              <div className="text-xs text-gray-500">Low</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-gray-600">{summary.infoCount}</div>
              <div className="text-xs text-gray-500">Info</div>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-sm mb-1">
              <span>Risk Score</span>
              <span>{summary.overallRiskScore}/100</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  summary.overallRiskScore > 70 ? 'bg-red-500' :
                  summary.overallRiskScore > 40 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${summary.overallRiskScore}%` }}
              />
            </div>
          </div>

          <div className="text-center">
            <Badge 
              className={`${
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
        </div>
      ))}
    </div>
  );

  // Render AI summary
  const renderAISummary = () => (
    <div className="space-y-6">
      {aiSummary ? (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">AI Genomic Summary</h3>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-purple-100 text-purple-800 border-none">
                {aiSummary.confidenceScore}% Confidence
              </Badge>
              <Badge className={`${aiSummary.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'} border-none`}>
                {aiSummary.isApproved ? 'Approved' : 'Pending Review'}
              </Badge>
            </div>
          </div>

          <div className="prose prose-sm max-w-none mb-6">
            <p className="text-gray-700">{aiSummary.summaryText}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Key Highlights</h4>
              <ul className="space-y-1">
                {aiSummary.keyHighlights.map((highlight, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start gap-1">
                    <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Risk Factors</h4>
              <ul className="space-y-1">
                {aiSummary.riskFactors.map((risk, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start gap-1">
                    <AlertTriangle className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                    {risk}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Opportunities</h4>
              <ul className="space-y-1">
                {aiSummary.opportunities.map((opportunity, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start gap-1">
                    <TrendingUp className="w-3 h-3 text-blue-500 mt-0.5 flex-shrink-0" />
                    {opportunity}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Recommended Actions</h4>
              <ul className="space-y-1">
                {aiSummary.recommendedActions.map((action, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start gap-1">
                    <Target className="w-3 h-3 text-indigo-500 mt-0.5 flex-shrink-0" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between text-xs text-gray-500">
            <span>Generated: {aiSummary.generatedAt.toLocaleString()}</span>
            <span>Model: {aiSummary.model} | Tokens: {aiSummary.tokensUsed}</span>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-lg p-6 shadow-sm text-center">
          <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No AI Summary Available</h3>
          <p className="text-gray-500 mb-4">Generate an AI-powered genomic summary for this animal</p>
          {GenomicInsightsService.hasPermission(userRole, 'canManageAI') && (
            <Button onClick={handleGenerateAISummary} className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Generate AI Summary
            </Button>
          )}
        </div>
      )}
    </div>
  );

  // Render insight detail modal
  const renderInsightModal = () => {
    if (!selectedInsight) return null;

    const typeConfig = getInsightTypeConfig(selectedInsight.insightType);
    const severityConfig = getSeverityConfig(selectedInsight.severity);
    const statusConfig = getStatusConfig(selectedInsight.status);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{typeConfig.icon}</span>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{typeConfig.label}</h2>
                  <p className="text-gray-500">{selectedInsight.animalName} ({selectedInsight.animalId})</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInsight(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <Badge className={`${severityConfig.bgColor} ${severityConfig.textColor} border-none w-full`}>
                  {severityConfig.icon} {severityConfig.label}
                </Badge>
              </div>
              <div className="text-center">
                <Badge className={`${statusConfig.bgColor} ${statusConfig.textColor} border-none w-full`}>
                  {statusConfig.label}
                </Badge>
              </div>
              <div className="text-center">
                <Badge className="bg-blue-100 text-blue-800 border-none w-full">
                  {selectedInsight.confidenceScore}% Confidence
                </Badge>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Message</h4>
                <p className="text-gray-700">{selectedInsight.message}</p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Detailed Description</h4>
                <p className="text-gray-700">{selectedInsight.detailedDescription}</p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Suggested Action</h4>
                <p className="text-gray-700">{selectedInsight.suggestedAction}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-900">Source Module:</span>
                  <span className="ml-2 text-gray-600">{selectedInsight.sourceModule}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-900">Data Source:</span>
                  <span className="ml-2 text-gray-600">{selectedInsight.dataSource}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-900">Generated:</span>
                  <span className="ml-2 text-gray-600">{selectedInsight.generatedAt.toLocaleString()}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-900">Rule:</span>
                  <span className="ml-2 text-gray-600">{selectedInsight.triggerRule}</span>
                </div>
              </div>

              {selectedInsight.reviewedBy && (
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Review Information</h4>
                  <div className="space-y-1 text-sm">
                    <div>
                      <span className="font-medium text-gray-900">Reviewed by:</span>
                      <span className="ml-2 text-gray-600">{selectedInsight.reviewedBy}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Review date:</span>
                      <span className="ml-2 text-gray-600">{selectedInsight.reviewedAt?.toLocaleString()}</span>
                    </div>
                    {selectedInsight.reviewerNotes && (
                      <div>
                        <span className="font-medium text-gray-900">Notes:</span>
                        <p className="text-gray-600 mt-1">{selectedInsight.reviewerNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {GenomicInsightsService.hasPermission(userRole, 'canReview') && (
              <div className="flex gap-2 mt-6 pt-6 border-t">
                {selectedInsight.status === 'ACTIVE' && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => handleStatusUpdate(selectedInsight.id, 'UNDER_REVIEW')}
                      className="flex items-center gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      Under Review
                    </Button>
                    <Button
                      onClick={() => handleStatusUpdate(selectedInsight.id, 'RESOLVED', 'Resolved by veterinarian')}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Resolve
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleStatusUpdate(selectedInsight.id, 'DISMISSED', 'Dismissed - not applicable')}
                      className="flex items-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Dismiss
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading genomic insights...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Genomic Insights</h2>
          <p className="text-gray-500 mt-1">
            {animalId && !showAllAnimals 
              ? 'AI-powered genomic analysis and smart alerts for this animal'
              : 'Comprehensive genomic insights across all animals'
            }
          </p>
        </div>
        
        <div className="flex items-center gap-4 mt-4 lg:mt-0">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
          </Button>
          
          <Button
            onClick={loadInsightsData}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('insights')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'insights'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Insights ({filteredInsights.length})
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('summary')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'summary'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Summary
            </div>
          </button>
          
          {animalId && (
            <button
              onClick={() => setActiveTab('ai')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'ai'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Summary
              </div>
            </button>
          )}
        </nav>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search insights..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as InsightType | 'ALL')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">All Types</option>
                {Object.entries(INSIGHT_TYPE_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value as InsightSeverity | 'ALL')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">All Severities</option>
                {Object.entries(SEVERITY_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as InsightStatus | 'ALL')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">All Statuses</option>
                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div>
        {activeTab === 'insights' && (
          <div className="space-y-4">
            {filteredInsights.length > 0 ? (
              filteredInsights.map(insight => renderInsightCard(insight))
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Insights Found</h3>
                <p className="text-gray-500">
                  {searchQuery || filterType !== 'ALL' || filterSeverity !== 'ALL' || filterStatus !== 'ALL'
                    ? 'Try adjusting your filters to see more insights.'
                    : 'No genomic insights have been generated for this selection.'
                  }
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'summary' && renderSummaryCards()}
        {activeTab === 'ai' && renderAISummary()}
      </div>

      {/* Insight Detail Modal */}
      {renderInsightModal()}
    </div>
  );
};

export default GenomicInsightsPanel; 