import React, { useState, useEffect } from 'react';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Filter,
  Download,
  Search,
  Eye,
  Edit,
  FileText,
  Users,
  TrendingUp,
  MessageSquare,
  Send
} from 'lucide-react';

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedDate: string;
  approvedBy: string | null;
  approvedDate: string | null;
  notes: string;
  priority: 'low' | 'medium' | 'high';
  managerComments?: string;
}

interface ApprovalStats {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  averageProcessingTime: number;
  overdueApprovals: number;
}

const LeaveApprovalPanel: React.FC = () => {
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [allRequests, setAllRequests] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<ApprovalStats>({
    totalPending: 0,
    totalApproved: 0,
    totalRejected: 0,
    averageProcessingTime: 0,
    overdueApprovals: 0
  });
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject' | null>(null);
  const [approvalComments, setApprovalComments] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'processed' | 'analytics'>('pending');

  useEffect(() => {
    loadApprovalData();
  }, []);

  const loadApprovalData = async () => {
    // Mock data for approval panel
    const mockRequests: LeaveRequest[] = [
      {
        id: 'REQ-001',
        employeeId: 'EMP-001',
        employeeName: 'Dr. Sarah Johnson',
        department: 'Veterinary Services',
        leaveType: 'Annual Leave',
        startDate: '2025-02-15',
        endDate: '2025-02-20',
        days: 5,
        reason: 'Family vacation planned for months',
        status: 'pending',
        submittedDate: '2025-01-10',
        approvedBy: null,
        approvedDate: null,
        notes: 'Need to arrange coverage for ongoing projects',
        priority: 'medium'
      },
      {
        id: 'REQ-002',
        employeeId: 'EMP-002',
        employeeName: 'Ahmed Al-Mansouri',
        department: 'Laboratory',
        leaveType: 'Sick Leave',
        startDate: '2025-01-20',
        endDate: '2025-01-22',
        days: 3,
        reason: 'Medical appointment and recovery',
        status: 'pending',
        submittedDate: '2025-01-18',
        approvedBy: null,
        approvedDate: null,
        notes: 'Medical certificate attached',
        priority: 'high'
      },
      {
        id: 'REQ-003',
        employeeId: 'EMP-003',
        employeeName: 'Maria Rodriguez',
        department: 'Administration',
        leaveType: 'Emergency Leave',
        startDate: '2025-01-25',
        endDate: '2025-01-26',
        days: 2,
        reason: 'Family emergency - immediate attention required',
        status: 'pending',
        submittedDate: '2025-01-24',
        approvedBy: null,
        approvedDate: null,
        notes: 'Urgent request - needs immediate processing',
        priority: 'high'
      },
      {
        id: 'REQ-004',
        employeeId: 'EMP-004',
        employeeName: 'Dr. James Wilson',
        department: 'Veterinary Services',
        leaveType: 'Personal Leave',
        startDate: '2025-03-01',
        endDate: '2025-03-03',
        days: 3,
        reason: 'Personal matters to attend to',
        status: 'approved',
        submittedDate: '2025-01-15',
        approvedBy: 'HR Manager',
        approvedDate: '2025-01-16',
        notes: 'Approved with coverage arrangements',
        priority: 'low',
        managerComments: 'Approved. Good performance record.'
      },
      {
        id: 'REQ-005',
        employeeId: 'EMP-005',
        employeeName: 'Fatima Hassan',
        department: 'Laboratory',
        leaveType: 'Annual Leave',
        startDate: '2025-02-01',
        endDate: '2025-02-01',
        days: 1,
        reason: 'Personal appointment',
        status: 'rejected',
        submittedDate: '2025-01-12',
        approvedBy: 'HR Manager',
        approvedDate: '2025-01-13',
        notes: 'Short notice request',
        priority: 'low',
        managerComments: 'Rejected due to insufficient notice and critical project deadlines.'
      }
    ];

    const pending = mockRequests.filter(req => req.status === 'pending');
    const approved = mockRequests.filter(req => req.status === 'approved');
    const rejected = mockRequests.filter(req => req.status === 'rejected');

    setPendingRequests(pending);
    setAllRequests(mockRequests);
    setStats({
      totalPending: pending.length,
      totalApproved: approved.length,
      totalRejected: rejected.length,
      averageProcessingTime: 1.5,
      overdueApprovals: 1
    });
  };

  const handleApprovalAction = async (requestId: string, action: 'approve' | 'reject', comments: string = '') => {
    try {
      const updatedRequests = allRequests.map(req => {
        if (req.id === requestId) {
          return {
            ...req,
            status: action === 'approve' ? 'approved' : 'rejected',
            approvedBy: 'Current Manager',
            approvedDate: new Date().toISOString().split('T')[0],
            managerComments: comments
          };
        }
        return req;
      });

      setAllRequests(updatedRequests);
      setPendingRequests(updatedRequests.filter(req => req.status === 'pending'));
      
      // Update stats
      const pending = updatedRequests.filter(req => req.status === 'pending');
      const approved = updatedRequests.filter(req => req.status === 'approved');
      const rejected = updatedRequests.filter(req => req.status === 'rejected');
      
      setStats({
        ...stats,
        totalPending: pending.length,
        totalApproved: approved.length,
        totalRejected: rejected.length
      });

      setShowApprovalModal(false);
      setSelectedRequest(null);
      setApprovalComments('');
    } catch (error) {
      console.error('Error processing approval:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'Annual Leave': return 'text-blue-600 bg-blue-100';
      case 'Sick Leave': return 'text-red-600 bg-red-100';
      case 'Emergency Leave': return 'text-orange-600 bg-orange-100';
      case 'Personal Leave': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredRequests = allRequests.filter(request => {
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const matchesSearch = searchTerm === '' || 
      request.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.department.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const renderStatsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Pending Approval</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.totalPending}</p>
          </div>
          <Clock className="w-8 h-8 text-yellow-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Approved</p>
            <p className="text-2xl font-bold text-green-600">{stats.totalApproved}</p>
          </div>
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Rejected</p>
            <p className="text-2xl font-bold text-red-600">{stats.totalRejected}</p>
          </div>
          <XCircle className="w-8 h-8 text-red-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Avg. Processing</p>
            <p className="text-2xl font-bold text-blue-600">{stats.averageProcessingTime}d</p>
          </div>
          <TrendingUp className="w-8 h-8 text-blue-600" />
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Overdue</p>
            <p className="text-2xl font-bold text-orange-600">{stats.overdueApprovals}</p>
          </div>
          <AlertTriangle className="w-8 h-8 text-orange-600" />
        </div>
      </div>
    </div>
  );

  const renderPendingRequests = () => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Pending Approvals</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Employee</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Leave Type</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Dates</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Days</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Priority</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Submitted</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {pendingRequests.map((request) => (
              <tr key={request.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <div className="font-medium text-gray-900">{request.employeeName}</div>
                    <div className="text-sm text-gray-500">{request.department}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getLeaveTypeColor(request.leaveType)}`}>
                    {request.leaveType}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  <div>{request.startDate}</div>
                  <div className="text-gray-500">to {request.endDate}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{request.days} days</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                    {request.priority}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{request.submittedDate}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedRequest(request);
                        setApprovalAction('approve');
                        setShowApprovalModal(true);
                      }}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                      title="Approve"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(request);
                        setApprovalAction('reject');
                        setShowApprovalModal(true);
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Reject"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(request);
                        setShowApprovalModal(true);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderProcessedRequests = () => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Processed Requests</h3>
          <div className="flex items-center gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Employee</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Leave Type</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Dates</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Processed By</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredRequests.filter(req => req.status !== 'pending').map((request) => (
              <tr key={request.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <div className="font-medium text-gray-900">{request.employeeName}</div>
                    <div className="text-sm text-gray-500">{request.department}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getLeaveTypeColor(request.leaveType)}`}>
                    {request.leaveType}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {request.startDate} - {request.endDate}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                    {request.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  <div>{request.approvedBy}</div>
                  <div className="text-gray-500">{request.approvedDate}</div>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => {
                      setSelectedRequest(request);
                      setShowApprovalModal(true);
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ApprovalModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">
              {approvalAction === 'approve' ? 'Approve' : approvalAction === 'reject' ? 'Reject' : 'View'} Leave Request
            </h3>
            <button
              onClick={() => setShowApprovalModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>
        
        {selectedRequest && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Employee</label>
                <div className="mt-1 text-gray-900">{selectedRequest.employeeName}</div>
                <div className="text-sm text-gray-500">{selectedRequest.department}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Leave Type</label>
                <div className={`mt-1 inline-flex px-2 py-1 rounded-full text-xs font-medium ${getLeaveTypeColor(selectedRequest.leaveType)}`}>
                  {selectedRequest.leaveType}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Duration</label>
                <div className="mt-1 text-gray-900">{selectedRequest.days} days</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Priority</label>
                <div className={`mt-1 inline-flex px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedRequest.priority)}`}>
                  {selectedRequest.priority}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <div className="mt-1 text-gray-900">{selectedRequest.startDate}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <div className="mt-1 text-gray-900">{selectedRequest.endDate}</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Reason</label>
              <div className="mt-1 p-3 bg-gray-50 rounded-lg text-gray-900">{selectedRequest.reason}</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Employee Notes</label>
              <div className="mt-1 p-3 bg-gray-50 rounded-lg text-gray-900">{selectedRequest.notes}</div>
            </div>

            {selectedRequest.managerComments && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Manager Comments</label>
                <div className="mt-1 p-3 bg-blue-50 rounded-lg text-gray-900">{selectedRequest.managerComments}</div>
              </div>
            )}

            {(approvalAction === 'approve' || approvalAction === 'reject') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {approvalAction === 'approve' ? 'Approval' : 'Rejection'} Comments
                </label>
                <textarea
                  value={approvalComments}
                  onChange={(e) => setApprovalComments(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={`Enter ${approvalAction === 'approve' ? 'approval' : 'rejection'} comments...`}
                />
              </div>
            )}
          </div>
        )}
        
        <div className="p-6 border-t bg-gray-50">
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowApprovalModal(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            {approvalAction === 'approve' && (
              <button
                onClick={() => handleApprovalAction(selectedRequest!.id, 'approve', approvalComments)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 inline mr-2" />
                Approve Request
              </button>
            )}
            {approvalAction === 'reject' && (
              <button
                onClick={() => handleApprovalAction(selectedRequest!.id, 'reject', approvalComments)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <XCircle className="w-4 h-4 inline mr-2" />
                Reject Request
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Approval Panel</h2>
          <p className="text-gray-600">Review and approve employee leave requests</p>
        </div>
      </div>

      {/* Stats Cards */}
      {renderStatsCards()}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'pending'
                ? 'border-yellow-500 text-yellow-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            ⏳ Pending ({stats.totalPending})
          </button>
          <button
            onClick={() => setActiveTab('processed')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'processed'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            ✅ Processed ({stats.totalApproved + stats.totalRejected})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'analytics'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📊 Analytics
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'pending' && renderPendingRequests()}
      {activeTab === 'processed' && renderProcessedRequests()}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Analytics Dashboard</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-2">Approval Trends</h4>
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Chart visualization would go here</p>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-2">Department Breakdown</h4>
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Department stats would go here</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && <ApprovalModal />}
    </div>
  );
};

export default LeaveApprovalPanel; 