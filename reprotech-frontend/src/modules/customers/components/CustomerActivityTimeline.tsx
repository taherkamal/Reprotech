import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  User,
  FileText,
  Phone,
  Mail,
  DollarSign,
  Edit,
  Plus,
  Trash2,
  Shield,
  Building,
  Receipt,
  FileCheck,
  Search,
  Filter,
  Eye,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  XCircle,
  Activity,
  History,
  Brain,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  Heart,
  Target,
  Sparkles,
  Gauge
} from 'lucide-react';
import { predictiveEngagementService, CustomerEngagementProfile, PredictiveInsight } from '../services/predictiveEngagementService';

interface ActivityItem {
  id: string;
  type: 'customer_created' | 'customer_updated' | 'document_uploaded' | 'document_downloaded' | 'portal_accessed' | 'financial_transaction' | 'contract_signed' | 'communication_sent' | 'meeting_scheduled' | 'note_added' | 'status_changed' | 'service_provided';
  title: string;
  description: string;
  timestamp: string;
  user: {
    id: string;
    name: string;
    role: string;
  };
  metadata?: {
    [key: string]: any;
  };
  priority: 'low' | 'medium' | 'high';
  // Enhanced with predictive insights
  predictedImpact?: number;
  engagementScore?: number;
  riskFactors?: string[];
  recommendations?: string[];
}

interface CustomerActivityTimelineProps {
  customerId: string;
}

const CustomerActivityTimeline: React.FC<CustomerActivityTimelineProps> = ({ customerId }) => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filteredActivities, setFilteredActivities] = useState<ActivityItem[]>([]);
  
  // Enhanced with predictive analytics
  const [engagementProfile, setEngagementProfile] = useState<CustomerEngagementProfile | null>(null);
  const [predictiveInsights, setPredictiveInsights] = useState<PredictiveInsight[]>([]);
  const [showPredictiveInsights, setShowPredictiveInsights] = useState(true);
  const [activeInsightTab, setActiveInsightTab] = useState<'timeline' | 'insights' | 'trends'>('timeline');

  useEffect(() => {
    fetchCustomerActivities();
    fetchPredictiveAnalytics();
  }, [customerId]);

  useEffect(() => {
    filterActivities();
  }, [activities, searchTerm, typeFilter, dateFilter, userFilter]);

  const fetchCustomerActivities = async () => {
    try {
      setLoading(true);
      
      // Enhanced mock activities with predictive insights
      const mockActivities: ActivityItem[] = [
        {
          id: '1',
          type: 'customer_created',
          title: 'Customer Account Created',
          description: 'New customer account was created in the system',
          timestamp: '2024-01-15T10:30:00Z',
          user: { id: 'admin1', name: 'Admin User', role: 'Administrator' },
          priority: 'high',
          predictedImpact: 0.85,
          engagementScore: 0.75,
          riskFactors: ['New customer onboarding'],
          recommendations: ['Schedule welcome call', 'Provide onboarding materials']
        },
        {
          id: '2',
          type: 'document_uploaded',
          title: 'Contract Document Uploaded',
          description: 'Service agreement contract has been uploaded to document center',
          timestamp: '2024-01-16T14:20:00Z',
          user: { id: 'sales1', name: 'Sales Rep', role: 'Sales' },
          metadata: { documentName: 'Service_Agreement_2024.pdf', size: '2.4MB' },
          priority: 'medium',
          predictedImpact: 0.72,
          engagementScore: 0.68,
          riskFactors: ['Contract complexity'],
          recommendations: ['Follow up on contract questions', 'Schedule review meeting']
        },
        {
          id: '3',
          type: 'portal_accessed',
          title: 'Customer Portal Access',
          description: 'Customer logged into their portal and viewed service history',
          timestamp: '2024-01-17T09:15:00Z',
          user: { id: 'customer1', name: 'Customer User', role: 'Customer' },
          metadata: { ipAddress: '192.168.1.100', sessionDuration: '25 minutes' },
          priority: 'low',
          predictedImpact: 0.88,
          engagementScore: 0.92,
          riskFactors: [],
          recommendations: ['Encourage regular portal usage', 'Highlight new features']
        },
        {
          id: '4',
          type: 'financial_transaction',
          title: 'Payment Received',
          description: 'Payment of $2,500 received for reproductive services',
          timestamp: '2024-01-18T11:45:00Z',
          user: { id: 'finance1', name: 'Finance Manager', role: 'Finance' },
          metadata: { amount: 2500, currency: 'USD', method: 'Bank Transfer' },
          priority: 'high',
          predictedImpact: 0.95,
          engagementScore: 0.87,
          riskFactors: [],
          recommendations: ['Acknowledge payment', 'Offer additional services']
        },
        {
          id: '5',
          type: 'service_provided',
          title: 'IVF Service Completed',
          description: 'In-vitro fertilization procedure completed successfully',
          timestamp: '2024-01-19T16:30:00Z',
          user: { id: 'vet1', name: 'Dr. Veterinarian', role: 'Veterinarian' },
          metadata: { serviceType: 'IVF', animalId: 'A12345', success: true },
          priority: 'high',
          predictedImpact: 0.92,
          engagementScore: 0.89,
          riskFactors: [],
          recommendations: ['Follow-up on results', 'Offer related services']
        },
        {
          id: '6',
          type: 'communication_sent',
          title: 'Follow-up Email Sent',
          description: 'Post-procedure follow-up email sent to customer',
          timestamp: '2024-01-20T08:00:00Z',
          user: { id: 'sales1', name: 'Sales Rep', role: 'Sales' },
          metadata: { subject: 'IVF Procedure Follow-up', channel: 'Email' },
          priority: 'medium',
          predictedImpact: 0.78,
          engagementScore: 0.84,
          riskFactors: ['Response time'],
          recommendations: ['Monitor response', 'Schedule follow-up call if needed']
        },
        {
          id: '7',
          type: 'status_changed',
          title: 'Customer Status Updated',
          description: 'Customer status changed from Standard to Premium',
          timestamp: '2024-01-21T12:00:00Z',
          user: { id: 'admin1', name: 'Admin User', role: 'Administrator' },
          metadata: { previousStatus: 'Standard', newStatus: 'Premium' },
          priority: 'medium',
          predictedImpact: 0.89,
          engagementScore: 0.91,
          riskFactors: [],
          recommendations: ['Introduce premium features', 'Assign dedicated support']
        },
        {
          id: '8',
          type: 'contract_signed',
          title: 'Annual Contract Signed',
          description: 'Annual service contract digitally signed by customer',
          timestamp: '2024-01-22T15:30:00Z',
          user: { id: 'customer1', name: 'Customer User', role: 'Customer' },
          metadata: { contractValue: 15000, duration: '12 months' },
          priority: 'high',
          predictedImpact: 0.97,
          engagementScore: 0.94,
          riskFactors: [],
          recommendations: ['Celebrate milestone', 'Plan year-long engagement strategy']
        }
      ];

      setActivities(mockActivities);
    } catch (error) {
      console.error('Error fetching customer activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPredictiveAnalytics = async () => {
    try {
      const profile = await predictiveEngagementService.getCustomerEngagementProfile(customerId);
      setEngagementProfile(profile);
      setPredictiveInsights(profile.insights);
    } catch (error) {
      console.error('Error fetching predictive analytics:', error);
    }
  };

  const filterActivities = () => {
    let filtered = activities;

    if (searchTerm) {
      filtered = filtered.filter(activity => 
        activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.user.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter) {
      filtered = filtered.filter(activity => activity.type === typeFilter);
    }

    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      filtered = filtered.filter(activity => {
        const activityDate = new Date(activity.timestamp);
        return activityDate.toDateString() === filterDate.toDateString();
      });
    }

    if (userFilter) {
      filtered = filtered.filter(activity => activity.user.name.toLowerCase().includes(userFilter.toLowerCase()));
    }

    setFilteredActivities(filtered);
  };

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'customer_created': return <User className="h-4 w-4" />;
      case 'customer_updated': return <Edit className="h-4 w-4" />;
      case 'document_uploaded': return <FileText className="h-4 w-4" />;
      case 'document_downloaded': return <FileText className="h-4 w-4" />;
      case 'portal_accessed': return <Shield className="h-4 w-4" />;
      case 'financial_transaction': return <DollarSign className="h-4 w-4" />;
      case 'contract_signed': return <FileCheck className="h-4 w-4" />;
      case 'communication_sent': return <MessageSquare className="h-4 w-4" />;
      case 'meeting_scheduled': return <Calendar className="h-4 w-4" />;
      case 'note_added': return <Plus className="h-4 w-4" />;
      case 'status_changed': return <ArrowRight className="h-4 w-4" />;
      case 'service_provided': return <Activity className="h-4 w-4" />;
      default: return <History className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: ActivityItem['type']) => {
    switch (type) {
      case 'customer_created': return 'bg-blue-100 border-blue-200 text-blue-800';
      case 'customer_updated': return 'bg-indigo-100 border-indigo-200 text-indigo-800';
      case 'document_uploaded': return 'bg-orange-100 border-orange-200 text-orange-800';
      case 'document_downloaded': return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'portal_accessed': return 'bg-purple-100 border-purple-200 text-purple-800';
      case 'financial_transaction': return 'bg-green-100 border-green-200 text-green-800';
      case 'contract_signed': return 'bg-teal-100 border-teal-200 text-teal-800';
      case 'communication_sent': return 'bg-pink-100 border-pink-200 text-pink-800';
      case 'meeting_scheduled': return 'bg-cyan-100 border-cyan-200 text-cyan-800';
      case 'note_added': return 'bg-gray-100 border-gray-200 text-gray-800';
      case 'status_changed': return 'bg-emerald-100 border-emerald-200 text-emerald-800';
      case 'service_provided': return 'bg-red-100 border-red-200 text-red-800';
      default: return 'bg-gray-100 border-gray-200 text-gray-800';
    }
  };

  const getPriorityColor = (priority: ActivityItem['priority']) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEngagementScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-blue-600';
    if (score >= 0.4) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const groupActivitiesByDate = (activities: ActivityItem[]) => {
    const grouped: { [key: string]: ActivityItem[] } = {};
    
    activities.forEach(activity => {
      const date = new Date(activity.timestamp).toLocaleDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(activity);
    });
    
    return grouped;
  };

  const groupedActivities = groupActivitiesByDate(filteredActivities);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-500 mt-2">Loading activity timeline...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Predictive Insights */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <History className="h-5 w-5 text-blue-600" />
            <span>Enhanced Activity Timeline</span>
            <div className="flex items-center space-x-1 ml-2">
              <Brain className="h-4 w-4 text-purple-600" />
              <span className="text-sm text-purple-600">AI-Powered</span>
            </div>
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            Complete history with predictive insights and engagement analytics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">
            {filteredActivities.length} activities
          </span>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-1 rounded-lg text-sm border transition-colors ${
              showFilters 
                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4 inline mr-1" />
            Filters
          </button>
          <button
            onClick={() => setShowPredictiveInsights(!showPredictiveInsights)}
            className={`px-3 py-1 rounded-lg text-sm border transition-colors ${
              showPredictiveInsights 
                ? 'bg-purple-50 border-purple-200 text-purple-700' 
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Brain className="h-4 w-4 inline mr-1" />
            AI Insights
          </button>
        </div>
      </div>

      {/* Predictive Insights Panel */}
      {showPredictiveInsights && engagementProfile && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow border p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <span>Customer Engagement Insights</span>
            </h4>
            <div className="flex space-x-1 bg-white rounded-lg p-1">
              {[
                { key: 'timeline', label: 'Timeline', icon: History },
                { key: 'insights', label: 'Insights', icon: Lightbulb },
                { key: 'trends', label: 'Trends', icon: TrendingUp }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveInsightTab(key as any)}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-md text-sm transition-colors ${
                    activeInsightTab === key
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
          
          {activeInsightTab === 'timeline' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg p-4 border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Engagement Score</p>
                    <p className={`text-2xl font-bold ${getEngagementScoreColor(engagementProfile.engagementScore.overall)}`}>
                      {(engagementProfile.engagementScore.overall * 100).toFixed(1)}%
                    </p>
                  </div>
                  <Heart className="h-8 w-8 text-purple-600" />
                </div>
                <div className="mt-2 flex items-center">
                  {engagementProfile.engagementScore.trend === 'increasing' ? (
                    <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                  ) : engagementProfile.engagementScore.trend === 'decreasing' ? (
                    <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                  ) : (
                    <Gauge className="h-4 w-4 text-gray-600 mr-1" />
                  )}
                  <span className="text-sm text-gray-600 capitalize">
                    {engagementProfile.engagementScore.trend}
                  </span>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Risk Level</p>
                    <p className={`text-2xl font-bold ${
                      engagementProfile.engagementScore.category === 'at_risk' ? 'text-red-600' :
                      engagementProfile.engagementScore.category === 'low' ? 'text-yellow-600' :
                      engagementProfile.engagementScore.category === 'medium' ? 'text-blue-600' :
                      'text-green-600'
                    }`}>
                      {engagementProfile.engagementScore.category === 'at_risk' ? 'High' :
                       engagementProfile.engagementScore.category === 'low' ? 'Medium' :
                       engagementProfile.engagementScore.category === 'medium' ? 'Low' :
                       'Very Low'}
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-orange-600" />
                </div>
                <div className="mt-2">
                  <span className="text-sm text-gray-600">
                    {(engagementProfile.engagementScore.confidence * 100).toFixed(0)}% confidence
                  </span>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Insights</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {predictiveInsights.length}
                    </p>
                  </div>
                  <Brain className="h-8 w-8 text-blue-600" />
                </div>
                <div className="mt-2">
                  <span className="text-sm text-gray-600">
                    {predictiveInsights.filter(i => i.impact === 'high').length} high impact
                  </span>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Recommendations</p>
                    <p className="text-2xl font-bold text-green-600">
                      {engagementProfile.nextBestActions.length}
                    </p>
                  </div>
                  <Lightbulb className="h-8 w-8 text-green-600" />
                </div>
                <div className="mt-2">
                  <span className="text-sm text-gray-600">
                    {engagementProfile.nextBestActions.filter(a => a.priority === 'urgent' || a.priority === 'high').length} urgent
                  </span>
                </div>
              </div>
            </div>
          )}
          
          {activeInsightTab === 'insights' && (
            <div className="space-y-3">
              {predictiveInsights.slice(0, 3).map((insight) => (
                <div key={insight.id} className="bg-white rounded-lg p-4 border">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-medium text-gray-900">{insight.title}</h5>
                      <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                      insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {insight.impact.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {activeInsightTab === 'trends' && (
            <div className="bg-white rounded-lg p-4 border">
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Engagement trends visualization</p>
                <p className="text-sm text-gray-500">Interactive chart showing customer engagement over time</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Types</option>
              <option value="customer_created">Customer Created</option>
              <option value="customer_updated">Customer Updated</option>
              <option value="document_uploaded">Document Uploaded</option>
              <option value="portal_accessed">Portal Accessed</option>
              <option value="financial_transaction">Financial Transaction</option>
              <option value="contract_signed">Contract Signed</option>
              <option value="communication_sent">Communication Sent</option>
              <option value="service_provided">Service Provided</option>
              <option value="status_changed">Status Changed</option>
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <input
              type="text"
              placeholder="Filter by user..."
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}
      </div>

      {/* Enhanced Timeline */}
      <div className="space-y-6">
        {Object.keys(groupedActivities).length === 0 ? (
          <div className="p-8 text-center">
            <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No Activities Found</h4>
            <p className="text-gray-600">
              {searchTerm || typeFilter || dateFilter || userFilter 
                ? 'No activities match your current filters.' 
                : 'No activities recorded for this customer yet.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {Object.entries(groupedActivities).map(([date, dateActivities]) => (
              <div key={date} className="p-6">
                {/* Date Header */}
                <div className="flex items-center space-x-3 mb-4">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <h4 className="text-lg font-semibold text-gray-900">{date}</h4>
                  <span className="text-sm text-gray-500">
                    {dateActivities.length} {dateActivities.length === 1 ? 'activity' : 'activities'}
                  </span>
                </div>

                {/* Enhanced Activities for this date */}
                <div className="space-y-6">
                  {dateActivities.map((activity, index) => {
                    const { time } = formatTimestamp(activity.timestamp);
                    return (
                      <div key={activity.id} className="flex items-start space-x-4">
                        {/* Timeline line */}
                        <div className="flex flex-col items-center">
                          <div className={`p-2 rounded-full border-2 ${getActivityColor(activity.type)}`}>
                            {getActivityIcon(activity.type)}
                          </div>
                          {index < dateActivities.length - 1 && (
                            <div className="w-px h-8 bg-gray-200 mt-2"></div>
                          )}
                        </div>

                        {/* Enhanced Activity content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <h5 className="text-sm font-medium text-gray-900">{activity.title}</h5>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(activity.priority)}`}>
                                {activity.priority}
                              </span>
                              {activity.engagementScore && (
                                <span className={`px-2 py-1 text-xs font-medium rounded-full bg-blue-50 border border-blue-200 ${getEngagementScoreColor(activity.engagementScore)}`}>
                                  {(activity.engagementScore * 100).toFixed(0)}% engagement
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Clock className="h-4 w-4" />
                              <span>{time}</span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                          
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-600">{activity.user.name}</span>
                              <span className="text-xs text-gray-500">({activity.user.role})</span>
                            </div>
                            
                            {activity.predictedImpact && (
                              <div className="flex items-center space-x-2">
                                <Target className="h-4 w-4 text-purple-400" />
                                <span className="text-xs text-purple-600">
                                  {(activity.predictedImpact * 100).toFixed(0)}% impact
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Enhanced metadata with AI insights */}
                          {(activity.metadata || activity.riskFactors || activity.recommendations) && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              {activity.metadata && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                                  {Object.entries(activity.metadata).map(([key, value]) => (
                                    <div key={key} className="flex justify-between">
                                      <span className="text-xs text-gray-600 capitalize">
                                        {key.replace(/([A-Z])/g, ' $1').toLowerCase()}:
                                      </span>
                                      <span className="text-xs text-gray-900 font-medium">
                                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                              
                              {activity.riskFactors && activity.riskFactors.length > 0 && (
                                <div className="mb-2">
                                  <p className="text-xs font-medium text-gray-900 mb-1">Risk Factors:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {activity.riskFactors.map((factor, idx) => (
                                      <span key={idx} className="px-2 py-1 text-xs bg-red-50 text-red-700 rounded">
                                        {factor}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              {activity.recommendations && activity.recommendations.length > 0 && (
                                <div>
                                  <p className="text-xs font-medium text-gray-900 mb-1">AI Recommendations:</p>
                                  <div className="space-y-1">
                                    {activity.recommendations.map((rec, idx) => (
                                      <div key={idx} className="flex items-start space-x-2">
                                        <Lightbulb className="h-3 w-3 text-yellow-500 mt-0.5" />
                                        <span className="text-xs text-gray-700">{rec}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerActivityTimeline; 