import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  MessageCircle, 
  User, 
  Calendar,
  DollarSign,
  AlertCircle,
  Filter,
  Search,
  Eye,
  FileText,
  Send,
  Download,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  Info
} from 'lucide-react';

import { requestService } from '../services/requestService';
import { 
  HRRequest, 
  RequestReviewPayload, 
  RequestFilter, 
  RequestType,
  RequestStatus,
  REQUEST_TYPES,
  REQUEST_STATUSES
} from '../types/requestTypes';

interface AdminRequestReviewProps {
  adminId?: string;
}

const AdminRequestReview: React.FC<AdminRequestReviewProps> = ({ 
  adminId = 'MGR-001' 
}) => {
  const [requests, setRequests] = useState<HRRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<HRRequest | null>(null);
  const [reviewResponse, setReviewResponse] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [filters, setFilters] = useState<RequestFilter>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [currentTab, setCurrentTab] = useState<'pending' | 'all' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    loadRequests();
  }, [filters, currentTab]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const tabFilters = getTabFilters();
      const response = await requestService.getAllRequests({ ...filters, ...tabFilters });
      if (response.success) {
        setRequests(response.data);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTabFilters = () => {
    switch (currentTab) {
      case 'pending':
        return { statuses: ['Pending', 'Under Review'] as RequestStatus[] };
      case 'approved':
        return { statuses: ['Approved'] as RequestStatus[] };
      case 'rejected':
        return { statuses: ['Rejected'] as RequestStatus[] };
      default:
        return {};
    }
  };

  const handleApprove = async (requestId: string) => {
    if (!reviewResponse.trim()) {
      alert('Please provide a response before approving');
      return;
    }

    setIsProcessing(true);
    try {
      const payload: RequestReviewPayload = {
        requestId,
        status: 'Approved',
        response: reviewResponse,
        approverId: adminId
      };

      const response = await requestService.approveRequest(payload);
      if (response.success) {
        setSelectedRequest(null);
        setReviewResponse('');
        loadRequests();
        alert('Request approved successfully!');
      } else {
        alert(`Error: ${response.message}`);
      }
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Failed to approve request');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!reviewResponse.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setIsProcessing(true);
    try {
      const payload: RequestReviewPayload = {
        requestId,
        status: 'Rejected',
        response: reviewResponse,
        approverId: adminId
      };

      const response = await requestService.rejectRequest(payload);
      if (response.success) {
        setSelectedRequest(null);
        setReviewResponse('');
        loadRequests();
        alert('Request rejected successfully!');
      } else {
        alert(`Error: ${response.message}`);
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusColor = (status: RequestStatus) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Under Review': return 'bg-blue-100 text-blue-800';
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
             request.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
             request.department.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const getTabCounts = () => {
    return {
      pending: requests.filter(r => ['Pending', 'Under Review'].includes(r.status)).length,
      approved: requests.filter(r => r.status === 'Approved').length,
      rejected: requests.filter(r => r.status === 'Rejected').length,
      all: requests.length
    };
  };

  const tabCounts = getTabCounts();

  const renderRequestDetails = (request: HRRequest) => {
    return (
      <div className="space-y-6">
        {/* Request Header */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">{getRequestTypeIcon(request.type)}</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{request.subject}</h3>
                <p className="text-sm text-gray-600">#{request.id}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                {request.status}
              </span>
              <span className={`text-xs font-medium ${getPriorityColor(request.priority)}`}>
                {request.priority}
              </span>
            </div>
          </div>
        </div>

        {/* Employee Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-900">{request.employeeName}</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <span className="text-sm text-gray-900">{request.department}</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <span className="text-sm text-gray-900">{request.employeeEmail}</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Submitted</label>
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-900">
                {new Date(request.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Request Details */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{request.description}</p>
        </div>

        {/* Request-specific Details */}
        {request.metadata && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {request.type} Details
            </label>
            <div className="bg-gray-50 p-3 rounded-lg space-y-2">
              {request.type === 'Leave' && (
                <>
                  <div className="flex justify-between text-sm">
                    <span>Leave Type:</span>
                    <span className="font-medium">{request.metadata.leaveType}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Duration:</span>
                    <span className="font-medium">{request.metadata.totalDays} days</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Dates:</span>
                    <span className="font-medium">
                      {request.startDate} to {request.endDate}
                    </span>
                  </div>
                  {request.metadata.coveringEmployee && (
                    <div className="flex justify-between text-sm">
                      <span>Covering Employee:</span>
                      <span className="font-medium">{request.metadata.coveringEmployee}</span>
                    </div>
                  )}
                </>
              )}
              
              {request.type === 'Travel' && (
                <>
                  <div className="flex justify-between text-sm">
                    <span>Destination:</span>
                    <span className="font-medium">{request.metadata.destination}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Purpose:</span>
                    <span className="font-medium">{request.metadata.purpose}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Estimated Cost:</span>
                    <span className="font-medium">
                      {request.metadata.estimatedCost} {request.metadata.currency}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Duration:</span>
                    <span className="font-medium">
                      {request.startDate} to {request.endDate}
                    </span>
                  </div>
                </>
              )}
              
              {request.type === 'Device' && (
                <>
                  <div className="flex justify-between text-sm">
                    <span>Device Type:</span>
                    <span className="font-medium">{request.metadata.deviceType}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Urgency:</span>
                    <span className="font-medium">{request.metadata.urgency}</span>
                  </div>
                  <div className="text-sm">
                    <span>Specification:</span>
                    <p className="font-medium mt-1">{request.metadata.specification}</p>
                  </div>
                </>
              )}
              
              {request.type === 'Training' && (
                <>
                  <div className="flex justify-between text-sm">
                    <span>Training Type:</span>
                    <span className="font-medium">{request.metadata.trainingType}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Provider:</span>
                    <span className="font-medium">{request.metadata.provider}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Duration:</span>
                    <span className="font-medium">{request.metadata.duration}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Cost:</span>
                    <span className="font-medium">{request.metadata.cost} SAR</span>
                  </div>
                  <div className="text-sm">
                    <span>Expected Outcome:</span>
                    <p className="font-medium mt-1">{request.metadata.expectedOutcome}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Previous Response */}
        {request.response && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Previous Response</label>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-900">{request.response}</p>
              <p className="text-xs text-blue-700 mt-1">
                By: {request.approverName} on {new Date(request.reviewedAt!).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {(request.status === 'Pending' || request.status === 'Under Review') && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Response *
              </label>
              <textarea
                value={reviewResponse}
                onChange={(e) => setReviewResponse(e.target.value)}
                rows={4}
                placeholder="Provide your review comments, feedback, or reason for decision..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="flex items-center justify-end space-x-4">
              <button
                onClick={() => handleReject(request.id)}
                disabled={isProcessing}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-300 transition-colors"
              >
                <ThumbsDown className="w-4 h-4" />
                <span>{isProcessing ? 'Processing...' : 'Reject'}</span>
              </button>
              
              <button
                onClick={() => handleApprove(request.id)}
                disabled={isProcessing}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-300 transition-colors"
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{isProcessing ? 'Processing...' : 'Approve'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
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
          <h1 className="text-2xl font-bold text-gray-900">Request Review Center</h1>
          <p className="text-gray-600">Review and manage employee requests</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => loadRequests()}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'pending', label: 'Pending Review', count: tabCounts.pending },
          { id: 'approved', label: 'Approved', count: tabCounts.approved },
          { id: 'rejected', label: 'Rejected', count: tabCounts.rejected },
          { id: 'all', label: 'All Requests', count: tabCounts.all }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id as any)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentTab === tab.id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{tab.label}</span>
            <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by employee, subject, or department..."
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
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Requests List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Requests ({filteredRequests.length})
              </h3>
            </div>
            
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {filteredRequests.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No requests found</p>
                </div>
              ) : (
                filteredRequests.map(request => (
                  <div
                    key={request.id}
                    onClick={() => {
                      setSelectedRequest(request);
                      setReviewResponse('');
                    }}
                    className={`p-4 cursor-pointer transition-colors ${
                      selectedRequest?.id === request.id 
                        ? 'bg-blue-50 border-r-4 border-blue-500' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="text-lg">{getRequestTypeIcon(request.type)}</div>
                        <div>
                          <h4 className="font-medium text-gray-900">{request.subject}</h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span>{request.employeeName}</span>
                            <span>•</span>
                            <span>{request.department}</span>
                            <span>•</span>
                            <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                        <span className={`text-xs font-medium ${getPriorityColor(request.priority)}`}>
                          {request.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Request Details */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Request Details</h3>
            </div>
            
            <div className="p-4">
              {selectedRequest ? (
                renderRequestDetails(selectedRequest)
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Eye className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a request to view details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRequestReview; 