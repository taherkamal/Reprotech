import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  TrendingUp, 
  BarChart3, 
  Activity,
  CheckCircle,
  AlertCircle,
  XCircle,
  ArrowRight,
  Filter,
  Download
} from 'lucide-react';

export interface TimelineEvent {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  type: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  category?: string;
  metadata?: Record<string, any>;
  duration?: number;
  user?: {
    name: string;
    avatar?: string;
  };
  module?: string;
  status?: 'completed' | 'in_progress' | 'pending' | 'failed';
}

export interface ChartDataPoint {
  label: string;
  value: number;
  timestamp: string;
  category?: string;
}

export interface ActivityTimelineProps {
  title?: string;
  subtitle?: string;
  events?: TimelineEvent[];
  chartData?: ChartDataPoint[];
  viewMode?: 'timeline' | 'chart' | 'hybrid';
  chartType?: 'line' | 'bar' | 'area';
  timeRange?: '24h' | '7d' | '30d' | '90d' | 'all';
  showFilters?: boolean;
  showExport?: boolean;
  maxEvents?: number;
  groupBy?: 'hour' | 'day' | 'week' | 'month';
  loading?: boolean;
  error?: string;
  onEventClick?: (event: TimelineEvent) => void;
  onTimeRangeChange?: (range: string) => void;
  onExport?: () => void;
  className?: string;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  title = 'Activity Timeline',
  subtitle,
  events = [],
  chartData = [],
  viewMode = 'timeline',
  chartType = 'line',
  timeRange = '7d',
  showFilters = true,
  showExport = false,
  maxEvents = 50,
  groupBy = 'day',
  loading = false,
  error,
  onEventClick,
  onTimeRangeChange,
  onExport,
  className = ''
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Get event type icon and color
  const getEventTypeIcon = (type: string, status?: string) => {
    const iconClass = "h-4 w-4";
    
    switch (type) {
      case 'success':
        return <CheckCircle className={`${iconClass} text-green-500`} />;
      case 'warning':
        return <AlertCircle className={`${iconClass} text-yellow-500`} />;
      case 'error':
        return <XCircle className={`${iconClass} text-red-500`} />;
      case 'info':
        return <Activity className={`${iconClass} text-blue-500`} />;
      default:
        return <Activity className={`${iconClass} text-gray-500`} />;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-100 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'error':
        return 'bg-red-100 border-red-200 text-red-800';
      case 'info':
        return 'bg-blue-100 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-200 text-gray-800';
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 168) {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Filter events
  const filteredEvents = events
    .filter(event => selectedCategory === 'all' || event.category === selectedCategory)
    .filter(event => selectedType === 'all' || event.type === selectedType)
    .slice(0, maxEvents);

  // Get unique categories and types for filters
  const categories = Array.from(new Set(events.map(e => e.category).filter(Boolean)));
  const types = Array.from(new Set(events.map(e => e.type)));

  // Simple chart rendering (for demo purposes)
  const renderChart = () => {
    if (!chartData.length) return null;

    const maxValue = Math.max(...chartData.map(d => d.value));
    
    return (
      <div className="h-48 flex items-end space-x-1 p-4">
        {chartData.slice(-20).map((point, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-blue-500 rounded-t min-h-[4px] transition-all duration-300 hover:bg-blue-600"
              style={{ height: `${(point.value / maxValue) * 100}%` }}
              title={`${point.label}: ${point.value}`}
            ></div>
            <span className="text-xs text-gray-500 mt-1 transform -rotate-45 origin-center">
              {point.label}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // Render timeline event
  const renderTimelineEvent = (event: TimelineEvent, index: number) => (
    <div 
      key={event.id}
      className={`relative flex items-start space-x-3 pb-6 ${
        onEventClick ? 'cursor-pointer hover:bg-gray-50 rounded-lg p-2 -m-2' : ''
      }`}
      onClick={() => onEventClick?.(event)}
    >
      {/* Timeline line */}
      {index < filteredEvents.length - 1 && (
        <div className="absolute left-4 top-8 w-0.5 h-full bg-gray-200"></div>
      )}
      
      {/* Event icon */}
      <div className={`relative flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full border-2 bg-white ${
        event.type === 'success' ? 'border-green-200' :
        event.type === 'warning' ? 'border-yellow-200' :
        event.type === 'error' ? 'border-red-200' :
        event.type === 'info' ? 'border-blue-200' :
        'border-gray-200'
      }`}>
        {getEventTypeIcon(event.type, event.status)}
      </div>
      
      {/* Event content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h4 className="text-sm font-medium text-gray-900">{event.title}</h4>
            {event.module && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                {event.module}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500">{formatTimestamp(event.timestamp)}</span>
            {onEventClick && <ArrowRight className="h-3 w-3 text-gray-400" />}
          </div>
        </div>
        
        {event.description && (
          <p className="mt-1 text-sm text-gray-600">{event.description}</p>
        )}
        
        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
          {event.user && (
            <div className="flex items-center space-x-1">
              {event.user.avatar ? (
                <img 
                  src={event.user.avatar} 
                  alt={event.user.name}
                  className="w-4 h-4 rounded-full"
                />
              ) : (
                <div className="w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-xs font-medium">
                    {event.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <span>{event.user.name}</span>
            </div>
          )}
          
          {event.duration && (
            <div className="flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{event.duration}s</span>
            </div>
          )}
          
          {event.status && (
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getEventTypeColor(event.type)}`}>
              {event.status}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg border border-red-200 p-6 ${className}`}>
        <div className="text-center">
          <XCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <h3 className="text-sm font-medium text-red-900">Failed to load timeline</h3>
          <p className="text-sm text-red-700 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            {subtitle && (
              <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {/* View mode toggle */}
            <div className="flex rounded-md shadow-sm">
              <button
                onClick={() => {/* setViewMode('timeline') */}}
                className={`px-3 py-1 text-xs font-medium rounded-l-md border ${
                  viewMode === 'timeline' 
                    ? 'bg-blue-50 text-blue-700 border-blue-200' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Timeline
              </button>
              <button
                onClick={() => {/* setViewMode('chart') */}}
                className={`px-3 py-1 text-xs font-medium border-t border-b ${
                  viewMode === 'chart' 
                    ? 'bg-blue-50 text-blue-700 border-blue-200' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Chart
              </button>
              <button
                onClick={() => {/* setViewMode('hybrid') */}}
                className={`px-3 py-1 text-xs font-medium rounded-r-md border ${
                  viewMode === 'hybrid' 
                    ? 'bg-blue-50 text-blue-700 border-blue-200' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Both
              </button>
            </div>

            {showExport && (
              <button
                onClick={onExport}
                className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <Download className="h-3 w-3 mr-1" />
                Export
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        {showFilters && (categories.length > 0 || types.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {categories.length > 0 && (
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-xs border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            )}

            {types.length > 0 && (
              <div className="flex items-center space-x-2">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="text-xs border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Types</option>
                  {types.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="text-xs text-gray-500">
              {filteredEvents.length} of {events.length} events
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {(viewMode === 'chart' || viewMode === 'hybrid') && chartData.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Activity Chart</h4>
            {renderChart()}
          </div>
        )}

        {(viewMode === 'timeline' || viewMode === 'hybrid') && (
          <div>
            {viewMode === 'hybrid' && <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Events</h4>}
            
            {filteredEvents.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <h4 className="text-sm font-medium text-gray-900 mb-1">No events found</h4>
                <p className="text-sm text-gray-500">There are no events to display for the selected filters.</p>
              </div>
            ) : (
              <div className="space-y-0">
                {filteredEvents.map((event, index) => renderTimelineEvent(event, index))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityTimeline; 