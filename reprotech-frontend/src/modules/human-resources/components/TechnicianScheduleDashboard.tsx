import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Filter,
  Download,
  FileText,
  TrendingUp,
  User,
  MapPin,
  Activity,
  Zap,
  Clock3,
  AlertTriangle,
  RefreshCw,
  Settings,
  BarChart3,
  Play,
  Pause,
  Plus,
  Bell,
  Target,
  Award,
  Calendar as CalendarIcon,
  ListChecks,
  Search,
  ChevronDown,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { 
  ScheduledEvent,
  TechnicianSchedule,
  ScheduleDashboardStats,
  EventFilter,
  EventStatus,
  EventPriority,
  EventModule
} from '@/shared/types/scheduledEvents';
import { mockScheduleService } from '@/services/mockScheduleService';

interface TechnicianScheduleDashboardProps {
  technicianId: string;
  technicianName?: string;
  isAdmin?: boolean;
}

interface DashboardFilter {
  timeRange: 'Today' | 'This Week' | 'This Month' | 'All';
  status: EventStatus | 'All';
  priority: EventPriority | 'All';
  module: EventModule | 'All';
}

interface WorkloadMetrics {
  totalHours: number;
  completionRate: number;
  onTimeRate: number;
  avgDelayMinutes: number;
  productivityScore: number;
}

const TechnicianScheduleDashboard: React.FC<TechnicianScheduleDashboardProps> = ({
  technicianId,
  technicianName,
  isAdmin = false
}) => {
  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'missed' | 'all' | 'performance'>('today');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [todaySchedule, setTodaySchedule] = useState<TechnicianSchedule | null>(null);
  const [allEvents, setAllEvents] = useState<ScheduledEvent[]>([]);
  const [dashboardStats, setDashboardStats] = useState<ScheduleDashboardStats | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<DashboardFilter>({
    timeRange: 'Today',
    status: 'All',
    priority: 'All',
    module: 'All'
  });
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadDashboardData();
  }, [technicianId, selectedDate]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [schedule, stats, events] = await Promise.all([
        mockScheduleService.getTechnicianSchedule(technicianId, selectedDate),
        mockScheduleService.getDashboardStats(selectedDate),
        mockScheduleService.getEvents({ technicianId })
      ]);
      
      setTodaySchedule(schedule);
      setDashboardStats(stats);
      setAllEvents(events);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleEventStatusChange = async (eventId: string, newStatus: EventStatus) => {
    try {
      await mockScheduleService.updateEvent(eventId, {
        status: newStatus,
        ...(newStatus === 'Completed' && {
          completedAt: new Date().toISOString(),
          completedBy: technicianId
        })
      });
      
      // Refresh data
      loadDashboardData();
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update event');
    }
  };

  const toggleEventExpansion = (eventId: string) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);
    }
    setExpandedEvents(newExpanded);
  };

  const getFilteredEvents = (): ScheduledEvent[] => {
    let events = allEvents;

    // Apply time range filter
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    switch (filter.timeRange) {
      case 'Today':
        events = events.filter(e => e.scheduledDate === todayStr);
        break;
      case 'This Week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        events = events.filter(e => {
          const eventDate = new Date(e.scheduledDate);
          return eventDate >= weekStart && eventDate <= weekEnd;
        });
        break;
      case 'This Month':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        events = events.filter(e => {
          const eventDate = new Date(e.scheduledDate);
          return eventDate >= monthStart && eventDate <= monthEnd;
        });
        break;
    }

    // Apply other filters
    if (filter.status !== 'All') {
      events = events.filter(e => e.status === filter.status);
    }
    if (filter.priority !== 'All') {
      events = events.filter(e => e.priority === filter.priority);
    }
    if (filter.module !== 'All') {
      events = events.filter(e => e.module === filter.module);
    }

    // Apply search query
    if (searchQuery) {
      events = events.filter(e => 
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.animalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.internalNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return events.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
  };

  const getTabEvents = (): ScheduledEvent[] => {
    const filteredEvents = getFilteredEvents();
    
    switch (activeTab) {
      case 'today':
        return filteredEvents.filter(e => e.scheduledDate === selectedDate);
      case 'upcoming':
        return filteredEvents.filter(e => 
          e.status === 'Scheduled' && 
          new Date(e.scheduledDate) > new Date()
        );
      case 'missed':
        return filteredEvents.filter(e => 
          e.status === 'Missed' || 
          (e.status === 'Scheduled' && e.isOverdue)
        );
      case 'all':
        return filteredEvents;
      default:
        return filteredEvents;
    }
  };

  const calculateWorkloadMetrics = (): WorkloadMetrics => {
    const completedEvents = allEvents.filter(e => e.status === 'Completed');
    const totalEvents = allEvents.length;
    
    return {
      totalHours: allEvents.reduce((sum, e) => sum + (e.estimatedDuration || 0), 0) / 60,
      completionRate: totalEvents > 0 ? (completedEvents.length / totalEvents) * 100 : 0,
      onTimeRate: completedEvents.length > 0 ? 
        (completedEvents.filter(e => !e.isOverdue).length / completedEvents.length) * 100 : 0,
      avgDelayMinutes: 15, // Mock data
      productivityScore: 85 // Mock data
    };
  };

  const exportToPDF = () => {
    // Mock PDF export functionality
    const printContent = `
      <html>
        <head>
          <title>Technician Schedule - ${technicianName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .event { margin: 10px 0; padding: 10px; border: 1px solid #ddd; }
            .high-priority { border-color: #f59e0b; }
            .critical { border-color: #ef4444; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Technician Schedule</h1>
            <h2>${technicianName}</h2>
            <p>Date: ${selectedDate}</p>
          </div>
          ${getTabEvents().map(event => `
            <div class="event ${event.priority === 'High' ? 'high-priority' : ''} ${event.priority === 'Critical' ? 'critical' : ''}">
              <h3>${event.title}</h3>
              <p><strong>Animal:</strong> ${event.animalName} (${event.internalNumber})</p>
              <p><strong>Time:</strong> ${event.scheduledTime || 'Not specified'}</p>
              <p><strong>Duration:</strong> ${event.estimatedDuration || 'Not specified'} minutes</p>
              <p><strong>Status:</strong> ${event.status}</p>
              <p><strong>Priority:</strong> ${event.priority}</p>
              <p><strong>Module:</strong> ${event.module}</p>
              ${event.description ? `<p><strong>Description:</strong> ${event.description}</p>` : ''}
            </div>
          `).join('')}
        </body>
      </html>
    `;
    
    const newWindow = window.open('', '_blank');
    newWindow?.document.write(printContent);
    newWindow?.document.close();
    newWindow?.print();
  };

  const getEventStatusIcon = (event: ScheduledEvent) => {
    switch (event.status) {
      case 'Completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'In Progress':
        return <Play className="h-4 w-4 text-blue-500" />;
      case 'Missed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'Cancelled':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return event.isOverdue ? 
          <AlertCircle className="h-4 w-4 text-orange-500" /> :
          <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getEventStatusColor = (event: ScheduledEvent) => {
    switch (event.status) {
      case 'Completed':
        return 'bg-green-50 border-green-200';
      case 'In Progress':
        return 'bg-blue-50 border-blue-200';
      case 'Missed':
        return 'bg-red-50 border-red-200';
      case 'Cancelled':
        return 'bg-gray-50 border-gray-200';
      default:
        return event.isOverdue ? 
          'bg-orange-50 border-orange-200' :
          'bg-white border-gray-200';
    }
  };

  const getModuleIcon = (module: EventModule) => {
    const icons = {
      ultrasound: '🔬',
      injection: '💉',
      breeding: '🐄',
      flushing: '🧪',
      transfer: '🧬',
      notes: '📝',
      opu: '🥚',
      vaccinations: '💊'
    };
    return icons[module] || '⚡';
  };

  const getModuleColor = (module: EventModule) => {
    const colors = {
      ultrasound: 'bg-blue-100 text-blue-800',
      injection: 'bg-green-100 text-green-800',
      breeding: 'bg-pink-100 text-pink-800',
      flushing: 'bg-purple-100 text-purple-800',
      transfer: 'bg-indigo-100 text-indigo-800',
      notes: 'bg-gray-100 text-gray-800',
      opu: 'bg-yellow-100 text-yellow-800',
      vaccinations: 'bg-red-100 text-red-800'
    };
    return colors[module] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority: EventPriority) => {
    const colors = {
      Low: 'bg-gray-100 text-gray-700',
      Normal: 'bg-blue-100 text-blue-700',
      High: 'bg-orange-100 text-orange-700',
      Critical: 'bg-red-100 text-red-700'
    };
    return colors[priority] || 'bg-gray-100 text-gray-700';
  };

  const tabConfig = [
    { id: 'today', label: 'Today', icon: CalendarIcon },
    { id: 'upcoming', label: 'Upcoming', icon: Clock },
    { id: 'missed', label: 'Missed', icon: AlertTriangle },
    { id: 'all', label: 'All', icon: ListChecks },
    { id: 'performance', label: 'Performance', icon: BarChart3 }
  ];

  const workloadMetrics = calculateWorkloadMetrics();
  const tabEvents = getTabEvents();

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-600">{error}</p>
            <button
              onClick={loadDashboardData}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Technician Schedule Dashboard
            </h2>
            <p className="text-sm text-gray-600">
              {technicianName} • {selectedDate}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
            <button
              onClick={loadDashboardData}
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={exportToPDF}
              className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        {todaySchedule && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{todaySchedule.workload.totalEvents}</div>
              <div className="text-sm text-blue-700">Total Events</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{Math.round(todaySchedule.completionRate)}%</div>
              <div className="text-sm text-green-700">Completion Rate</div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{todaySchedule.workload.highPriorityEvents}</div>
              <div className="text-sm text-orange-700">High Priority</div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{todaySchedule.workload.overdueEvents}</div>
              <div className="text-sm text-red-700">Overdue</div>
            </div>
          </div>
        )}

        {/* Alerts */}
        {todaySchedule && todaySchedule.alerts.length > 0 && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />
              <span className="font-medium text-yellow-800">Alerts</span>
            </div>
            <div className="mt-2 space-y-1">
              {todaySchedule.alerts.map((alert, index) => (
                <div key={index} className="text-sm text-yellow-700">
                  • {alert.message}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-1 p-1">
          {tabConfig.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Filters */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            />
          </div>
          <select
            value={filter.timeRange}
            onChange={(e) => setFilter({...filter, timeRange: e.target.value as DashboardFilter['timeRange']})}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
            <option value="All">All Time</option>
          </select>
          <select
            value={filter.status}
            onChange={(e) => setFilter({...filter, status: e.target.value as EventStatus | 'All'})}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            <option value="All">All Status</option>
            <option value="Scheduled">Scheduled</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Missed">Missed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select
            value={filter.priority}
            onChange={(e) => setFilter({...filter, priority: e.target.value as EventPriority | 'All'})}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            <option value="All">All Priority</option>
            <option value="Low">Low</option>
            <option value="Normal">Normal</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
          <select
            value={filter.module}
            onChange={(e) => setFilter({...filter, module: e.target.value as EventModule | 'All'})}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            <option value="All">All Modules</option>
            <option value="ultrasound">Ultrasound</option>
            <option value="injection">Injection</option>
            <option value="breeding">Breeding</option>
            <option value="flushing">Flushing</option>
            <option value="transfer">Transfer</option>
            <option value="opu">OPU</option>
            <option value="vaccinations">Vaccinations</option>
            <option value="notes">Notes</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'performance' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-700">Total Work Hours</p>
                    <p className="text-2xl font-bold text-blue-900">{workloadMetrics.totalHours.toFixed(1)}h</p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-700">Completion Rate</p>
                    <p className="text-2xl font-bold text-green-900">{workloadMetrics.completionRate.toFixed(1)}%</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-700">On-Time Rate</p>
                    <p className="text-2xl font-bold text-purple-900">{workloadMetrics.onTimeRate.toFixed(1)}%</p>
                  </div>
                  <Target className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-4">Performance Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Average Delay</p>
                  <p className="text-lg font-semibold text-gray-900">{workloadMetrics.avgDelayMinutes} minutes</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Productivity Score</p>
                  <p className="text-lg font-semibold text-gray-900">{workloadMetrics.productivityScore}/100</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {tabEvents.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No events found for the selected criteria</p>
              </div>
            ) : (
              tabEvents.map((event) => {
                const isExpanded = expandedEvents.has(event.id);
                
                return (
                  <div
                    key={event.id}
                    className={`border rounded-lg p-4 transition-colors ${getEventStatusColor(event)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getEventStatusIcon(event)}
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getModuleColor(event.module)}`}>
                            {getModuleIcon(event.module)} {event.module}
                          </span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(event.priority)}`}>
                            {event.priority}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{event.title}</h4>
                          <p className="text-sm text-gray-600">
                            {event.animalName} ({event.internalNumber})
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{event.scheduledDate}</span>
                          </div>
                          {event.scheduledTime && (
                            <div className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>{event.scheduledTime}</span>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => toggleEventExpansion(event.id)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Event Details</h5>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div>Duration: {event.estimatedDuration || 'Not specified'} minutes</div>
                              {event.description && <div>Description: {event.description}</div>}
                              {event.metadata?.location && <div>Location: {event.metadata.location}</div>}
                              {event.metadata?.specialInstructions && (
                                <div>Instructions: {event.metadata.specialInstructions}</div>
                              )}
                            </div>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Status</h5>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div>Current Status: {event.status}</div>
                              {event.completedAt && (
                                <div>Completed: {new Date(event.completedAt).toLocaleString()}</div>
                              )}
                              {event.completionNotes && (
                                <div>Notes: {event.completionNotes}</div>
                              )}
                            </div>
                          </div>
                        </div>

                        {event.status === 'Scheduled' && (
                          <div className="flex items-center space-x-2 mt-4 pt-4 border-t border-gray-200">
                            <button
                              onClick={() => handleEventStatusChange(event.id, 'In Progress')}
                              className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center"
                            >
                              <Play className="h-3 w-3 mr-1" />
                              Start
                            </button>
                            <button
                              onClick={() => handleEventStatusChange(event.id, 'Completed')}
                              className="px-3 py-1 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Mark Complete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TechnicianScheduleDashboard; 