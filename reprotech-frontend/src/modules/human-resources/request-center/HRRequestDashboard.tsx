import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Plus,
  Filter,
  Search,
  FileText,
  TrendingUp,
  User,
  Bell,
  Download,
  RefreshCw,
  Eye,
  Edit3,
  Trash2,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import { requestService } from '../services/requestService';
import { 
  HRRequest, 
  RequestAnalytics, 
  RequestFilter, 
  RequestType,
  RequestStatus,
  REQUEST_TYPES,
  REQUEST_STATUSES,
  PRIORITY_LEVELS
} from '../types/requestTypes';

// Import Form Components
import LeaveRequestForm from './LeaveRequestForm';
import TravelRequestForm from './TravelRequestForm';
import DeviceRequestForm from './DeviceRequestForm';
import TrainingRequestForm from './TrainingRequestForm';

interface HRRequestDashboardProps {
  employeeId?: string;
  isAdmin?: boolean;
}

const HRRequestDashboard: React.FC<HRRequestDashboardProps> = ({ 
  employeeId = 'EMP-001', 
  isAdmin = false 
}) => {
  const [requests, setRequests] = useState<HRRequest[]>([]);
  const [analytics, setAnalytics] = useState<RequestAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<HRRequest | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedRequestType, setSelectedRequestType] = useState<RequestType>('Leave');
  const [filters, setFilters] = useState<RequestFilter>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRequest, setExpandedRequest] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [employeeId, isAdmin, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [requestsResponse, analyticsData] = await Promise.all([
        isAdmin 
          ? requestService.getAllRequests(filters)
          : requestService.getRequestsByUser(employeeId, filters),
        requestService.getRequestAnalytics()
      ]);

      if (requestsResponse.success) {
        setRequests(requestsResponse.data);
      }
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequest = async (formData: any) => {
    try {
      const response = await requestService.submitRequest(formData, employeeId);
      if (response.success) {
        setShowRequestForm(false);
        loadData();
        // Show success notification
        alert('Request submitted successfully!');
      } else {
        alert(`Error: ${response.message}`);
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request');
    }
  };

  const getStatusColor = (status: RequestStatus) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Under Review': return 'bg-blue-100 text-blue-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'text-red-600';
      case 'High': return 'text-orange-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getRequestTypeIcon = (type: RequestType) => {
    switch (type) {
      case 'Leave': return '📅';
      case 'Travel': return '✈️';
      case 'Device': return '💻';
      case 'Training': return '📚';
      default: return '📄';
    }
  };

  const filteredRequests = requests.filter(request => {
    if (searchQuery) {
      return request.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
             request.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
             request.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const renderRequestForm = () => {
    const formProps = {
      onSubmit: handleSubmitRequest,
      onCancel: () => setShowRequestForm(false),
      employeeId
    };

    switch (selectedRequestType) {
      case 'Leave':
        return <LeaveRequestForm {...formProps} />;
      case 'Travel':
        return <TravelRequestForm {...formProps} />;
      case 'Device':
        return <DeviceRequestForm {...formProps} />;
      case 'Training':
        return <TrainingRequestForm {...formProps} />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading requests...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin ? 'HR Request Center - Admin' : 'My Requests'}
          </h1>
          <p className="text-gray-600">
            {isAdmin ? 'Manage all employee requests' : 'Submit and track your requests'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => loadData()}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          
          {!isAdmin && (
            <div className="relative">
              <button
                onClick={() => setShowRequestForm(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>New Request</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalRequests}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{analytics.pendingRequests}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{analytics.approvedRequests}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Processing</p>
                <p className="text-2xl font-bold text-blue-600">{analytics.averageProcessingTime.toFixed(1)} days</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>
      )}

      {/* Request Type Distribution */}
      {analytics && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Request Distribution</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {REQUEST_TYPES.map(type => (
              <div key={type.value} className="flex items-center space-x-3">
                <span className="text-2xl">{type.icon}</span>
                <div>
                  <p className="text-sm text-gray-600">{type.label}</p>
                  <p className="text-lg font-semibold">
                    {analytics.requestsByType[type.value.toLowerCase() as keyof typeof analytics.requestsByType]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search requests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={filters.types?.[0] || ''}
              onChange={(e) => setFilters({
                ...filters,
                types: e.target.value ? [e.target.value as RequestType] : undefined
              })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Types</option>
              {REQUEST_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            
            <select
              value={filters.statuses?.[0] || ''}
              onChange={(e) => setFilters({
                ...filters,
                statuses: e.target.value ? [e.target.value as RequestStatus] : undefined
              })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              {REQUEST_STATUSES.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {isAdmin ? 'All Requests' : 'Your Requests'} ({filteredRequests.length})
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No requests found</p>
            </div>
          ) : (
            filteredRequests.map(request => (
              <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{getRequestTypeIcon(request.type)}</div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900">{request.subject}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                        <span className={`text-xs font-medium ${getPriorityColor(request.priority)}`}>
                          {request.priority}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span>#{request.id}</span>
                        <span>{request.type}</span>
                        {isAdmin && <span>{request.employeeName}</span>}
                        <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setExpandedRequest(
                        expandedRequest === request.id ? null : request.id
                      )}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {expandedRequest === request.id ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                
                {expandedRequest === request.id && (
                  <div className="mt-4 pl-12 pr-6 border-l-2 border-blue-200">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Description</p>
                        <p className="text-sm text-gray-600">{request.description}</p>
                      </div>
                      
                      {request.startDate && (
                        <div className="flex items-center space-x-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Start Date</p>
                            <p className="text-sm text-gray-600">{new Date(request.startDate).toLocaleDateString()}</p>
                          </div>
                          {request.endDate && (
                            <div>
                              <p className="text-sm font-medium text-gray-900">End Date</p>
                              <p className="text-sm text-gray-600">{new Date(request.endDate).toLocaleDateString()}</p>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {request.metadata && (
                        <div>
                          <p className="text-sm font-medium text-gray-900">Details</p>
                          <div className="text-sm text-gray-600 space-y-1">
                            {request.type === 'Leave' && request.metadata.leaveType && (
                              <p>Leave Type: {request.metadata.leaveType}</p>
                            )}
                            {request.type === 'Travel' && request.metadata.destination && (
                              <p>Destination: {request.metadata.destination}</p>
                            )}
                            {request.type === 'Device' && request.metadata.deviceType && (
                              <p>Device Type: {request.metadata.deviceType}</p>
                            )}
                            {request.type === 'Training' && request.metadata.trainingType && (
                              <p>Training Type: {request.metadata.trainingType}</p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {request.response && (
                        <div>
                          <p className="text-sm font-medium text-gray-900">Response</p>
                          <p className="text-sm text-gray-600">{request.response}</p>
                          {request.approverName && (
                            <p className="text-xs text-gray-500 mt-1">
                              Reviewed by: {request.approverName}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Request Form Modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">New Request</h3>
                <button
                  onClick={() => setShowRequestForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="mt-4">
                <div className="flex space-x-2">
                  {REQUEST_TYPES.map(type => (
                    <button
                      key={type.value}
                      onClick={() => setSelectedRequestType(type.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedRequestType === type.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {type.icon} {type.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-6">
              {renderRequestForm()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRRequestDashboard; 