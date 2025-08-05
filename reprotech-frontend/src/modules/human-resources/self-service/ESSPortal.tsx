import React, { useState, useEffect } from 'react';
import {
  User,
  Calendar,
  FileText,
  Download,
  Bell,
  Plus,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Receipt,
  Users,
  TrendingUp,
  BarChart3,
  AlertTriangle,
  RefreshCw,
  Settings,
  Mail,
  Phone,
  MapPin,
  Building,
  CreditCard,
  Shield,
  Award,
  Activity,
  Filter,
  Edit,
  Trash2,
  Send,
  MessageSquare,
  UserCheck,
  ArrowRight,
  PieChart,
  ExternalLink,
  Zap
} from 'lucide-react';
// NotificationCenter is now globally available via the main layout
import { 
  ESSDashboardStats, 
  MSSDashboardStats,
  EmployeeRequest, 
  EmployeeDocument,
  LeaveRequest,
  LeaveBalance,
  TeamMemberSummary,
  ExpenseClaim,
  ExpenseClaimSummary
} from '../types/hrTypes';
import { 
  HRNotification,
  NotificationStats 
} from '../types/notificationTypes';
import { notificationService } from '../services/notificationService';
import { hrWorkflowEngine } from '../services/HRWorkflowEngine';

// Role-based interface
interface ESSPortalProps {
  userRole?: 'Employee' | 'Manager';
  currentUserId?: string;
}

const ESSPortal: React.FC<ESSPortalProps> = ({ 
  userRole = 'Employee', 
  currentUserId = 'EMP-001' 
}) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [dashboardStats, setDashboardStats] = useState<ESSDashboardStats | null>(null);
  const [managerStats, setManagerStats] = useState<MSSDashboardStats | null>(null);
  const [myRequests, setMyRequests] = useState<EmployeeRequest[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [expenseClaims, setExpenseClaims] = useState<ExpenseClaim[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<HRNotification[]>([]);
  const [notificationStats, setNotificationStats] = useState<NotificationStats | null>(null);

  useEffect(() => {
    loadPortalData();
  }, [userRole, currentUserId]);

  const loadPortalData = async () => {
    setLoading(true);
    try {
      // Load employee dashboard stats
      const mockESSStats: ESSDashboardStats = {
        personalInfo: {
          name: 'Ahmed Al-Mansouri',
          employeeId: currentUserId,
          department: 'Information Technology',
          position: 'Senior Developer',
          profileCompleteness: 95,
          photo: undefined
        },
        quickStats: {
          pendingRequests: 2,
          approvedRequests: 8,
          rejectedRequests: 1,
          documentsReady: 3,
          upcomingRenewals: 2
        },
        leaveBalance: {
          annual: 18,
          sick: 5,
          emergency: 2,
          used: 7,
          pending: 3
        },
        upcomingEvents: {
          contractExpiry: '2025-12-31',
          visaExpiry: '2025-08-15',
          idExpiry: '2026-05-20',
          appraisalDue: '2025-03-15'
        },
        recentActivity: [
          {
            type: 'Request Approved',
            description: 'Salary Certificate request approved',
            date: '2025-01-02',
            status: 'approved'
          },
          {
            type: 'Document Ready',
            description: 'Annual leave certificate generated',
            date: '2025-01-01',
            status: 'completed'
          }
        ]
      };

      setDashboardStats(mockESSStats);

      // Load manager stats if user is manager
      if (userRole === 'Manager') {
        const mockManagerStats: MSSDashboardStats = {
          teamOverview: {
            totalSubordinates: 12,
            presentToday: 10,
            onLeave: 2,
            pendingApprovals: 5,
            overdueApprovals: 1
          },
          approvalQueue: {
            urgent: 2,
            normal: 3,
            low: 1,
            delegated: 0
          },
          teamPerformance: {
            attendanceRate: 94.5,
            leaveUtilization: 65.2,
            requestResponseTime: 18.5,
            complianceScore: 98.2
          },
          upcomingDeadlines: {
            contractExpiries: 3,
            visaRenewals: 5,
            appraisalsDue: 4,
            trainingRequired: 2
          }
        };
        setManagerStats(mockManagerStats);
      }

      // Load requests, leaves, expenses, etc.
      const requests = hrWorkflowEngine.getEmployeeRequests(currentUserId);
      setMyRequests(requests);

      // Load notifications
      const [notificationResponse, notificationStatsData] = await Promise.all([
        notificationService.getNotificationsForUser(currentUserId),
        notificationService.getNotificationStats(currentUserId)
      ]);
      setNotifications(notificationResponse.notifications);
      setNotificationStats(notificationStatsData);

    } catch (error) {
      console.error('Error loading portal data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Tab configuration based on role
  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User, roles: ['Employee', 'Manager'] },
    { id: 'leave', label: 'Leave Requests', icon: Calendar, roles: ['Employee', 'Manager'] },
    { id: 'expenses', label: 'Expense Claims', icon: Receipt, roles: ['Employee', 'Manager'] },
    { id: 'payslips', label: 'Payslips & Payroll', icon: FileText, roles: ['Employee', 'Manager'] },
    { id: 'notifications', label: 'Notifications', icon: Bell, roles: ['Employee', 'Manager'] },
    { id: 'team', label: 'Team Overview', icon: Users, roles: ['Manager'] },
  ].filter(tab => tab.roles.includes(userRole));

  const renderProfileTab = () => (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {dashboardStats?.personalInfo.name}
              </h2>
              <p className="text-gray-600">
                {dashboardStats?.personalInfo.position} • {dashboardStats?.personalInfo.department}
              </p>
              <p className="text-sm text-blue-600">
                Employee ID: {dashboardStats?.personalInfo.employeeId}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {dashboardStats?.personalInfo.profileCompleteness}%
            </div>
            <div className="text-sm text-gray-500">Profile Complete</div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-yellow-200">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-600" />
            <div className="ml-4">
              <div className="text-2xl font-bold text-yellow-600">
                {dashboardStats?.quickStats.pendingRequests}
              </div>
              <div className="text-sm text-gray-600">Pending Requests</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-green-200">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <div className="text-2xl font-bold text-green-600">
                {dashboardStats?.quickStats.approvedRequests}
              </div>
              <div className="text-sm text-gray-600">Approved</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-blue-200">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <div className="text-2xl font-bold text-blue-600">
                {dashboardStats?.quickStats.documentsReady}
              </div>
              <div className="text-sm text-gray-600">Documents Ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Balance & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" />
            Leave Balance
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Annual Leave</span>
              <span className="font-semibold text-blue-600">
                {dashboardStats?.leaveBalance.annual} days
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Sick Leave</span>
              <span className="font-semibold text-green-600">
                {dashboardStats?.leaveBalance.sick} days
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Emergency Leave</span>
              <span className="font-semibold text-orange-600">
                {dashboardStats?.leaveBalance.emergency} days
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Bell className="w-5 h-5 mr-2 text-orange-600" />
            Upcoming Events
          </h3>
          <div className="space-y-3">
            {dashboardStats?.upcomingEvents.contractExpiry && (
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <div className="font-medium text-red-800">Contract Expiry</div>
                  <div className="text-sm text-red-600">{dashboardStats.upcomingEvents.contractExpiry}</div>
                </div>
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            )}
            {dashboardStats?.upcomingEvents.visaExpiry && (
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <div className="font-medium text-yellow-800">Visa Expiry</div>
                  <div className="text-sm text-yellow-600">{dashboardStats.upcomingEvents.visaExpiry}</div>
                </div>
                <Shield className="w-5 h-5 text-yellow-600" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderLeaveTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Requests</h2>
          <p className="text-gray-600">Request and manage your leave applications</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>New Leave Request</span>
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Annual Leave</p>
              <p className="text-2xl font-bold text-blue-600">{dashboardStats?.leaveBalance.annual}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sick Leave</p>
              <p className="text-2xl font-bold text-green-600">{dashboardStats?.leaveBalance.sick}</p>
            </div>
            <Shield className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div>
            <p className="text-sm text-gray-600">Emergency Leave</p>
            <p className="text-2xl font-bold text-orange-600">{dashboardStats?.leaveBalance.emergency}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div>
            <p className="text-sm text-gray-600">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">{dashboardStats?.leaveBalance.pending}</p>
          </div>
        </div>
      </div>

      {/* Leave Requests List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Recent Leave Requests</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {myRequests.filter(req => req.requestType === 'Leave').map((request) => (
            <div key={request.requestId} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-medium text-gray-900">{request.subType || request.requestType}</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.approvalStatus)}`}>
                      {getStatusIcon(request.approvalStatus)}
                      <span className="ml-1">{request.approvalStatus}</span>
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">{request.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Submitted: {new Date(request.dateSubmitted).toLocaleDateString()}</span>
                    {request.requestedDates && (
                      <span>{request.requestedDates.startDate} to {request.requestedDates.endDate}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderExpensesTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Expense Claims</h2>
          <p className="text-gray-600">Submit and track your expense reimbursements</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>New Expense Claim</span>
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Claims</p>
              <p className="text-2xl font-bold text-blue-600">12</p>
            </div>
            <Receipt className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">3</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">8</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-purple-600">$4,250</p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Expense Claims List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Recent Expense Claims</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {myRequests.filter(req => req.requestType === 'Medical Reimbursement').map((request) => (
            <div key={request.requestId} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-medium text-gray-900">{request.requestType}</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.approvalStatus)}`}>
                      {getStatusIcon(request.approvalStatus)}
                      <span className="ml-1">{request.approvalStatus}</span>
                    </span>
                    {request.requestedAmount && (
                      <span className="text-sm font-medium text-gray-900">${request.requestedAmount}</span>
                    )}
                  </div>
                  <p className="text-gray-600 mb-2">{request.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Submitted: {new Date(request.dateSubmitted).toLocaleDateString()}</span>
                    <span>Stage: {request.workflowStage}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPayslipsTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payslips & Payroll History</h2>
          <p className="text-gray-600">Access your payslips and payroll information</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
          <Download className="w-4 h-4" />
          <span>Download Latest</span>
        </button>
      </div>

      {/* Current Payslip Summary */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Month Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">$5,250</div>
            <div className="text-sm text-blue-700">Gross Pay</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">$750</div>
            <div className="text-sm text-red-700">Deductions</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">$4,500</div>
            <div className="text-sm text-green-700">Net Pay</div>
          </div>
        </div>
      </div>

      {/* Payslip History */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Payslip History</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {['Dec 2024', 'Nov 2024', 'Oct 2024', 'Sep 2024'].map((month) => (
            <div key={month} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{month} Payslip</h4>
                  <p className="text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                  <button className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-1">
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      {/* Notification Message */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center space-x-4">
          <Bell className="w-8 h-8 text-blue-600" />
          <div>
            <h3 className="text-lg font-medium text-blue-900">Notifications Available Globally</h3>
            <p className="text-blue-700 mt-1">
              All your notifications are now available in the top navigation bar. 
              Click the bell icon in the header to view and manage your notifications.
            </p>
          </div>
        </div>
      </div>

      {/* Future Integration Info */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <Zap className="w-8 h-8 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-medium text-blue-900">Smart Notification Engine</h3>
            <p className="text-blue-700 mt-1">
              Automatic notifications for leave approvals, expense claims, contract renewals, 
              payroll updates, and compliance alerts. Ready for WebSocket/Firebase integration.
            </p>
            <div className="mt-3 flex items-center space-x-4 text-sm text-blue-600">
              <span className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4" />
                <span>Real-time updates</span>
              </span>
              <span className="flex items-center space-x-1">
                <Bell className="w-4 h-4" />
                <span>Smart triggers</span>
              </span>
              <span className="flex items-center space-x-1">
                <Activity className="w-4 h-4" />
                <span>Cross-module alerts</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTeamTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Team Overview</h2>
          <p className="text-gray-600">Monitor your team's activities and approvals</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
          <Users className="w-4 h-4" />
          <span>View All Team</span>
        </button>
      </div>

      {/* Manager Quick Stats */}
      {managerStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-green-200">
            <div className="flex items-center">
              <UserCheck className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-green-600">
                  {managerStats.teamOverview.presentToday}
                </div>
                <div className="text-sm text-gray-600">Present Today</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-yellow-200">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-yellow-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-yellow-600">
                  {managerStats.teamOverview.onLeave}
                </div>
                <div className="text-sm text-gray-600">On Leave</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-orange-200">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-orange-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-orange-600">
                  {managerStats.teamOverview.pendingApprovals}
                </div>
                <div className="text-sm text-gray-600">Pending Approvals</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-red-200">
            <div className="flex items-center">
              <AlertTriangle className="w-8 h-8 text-red-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-red-600">
                  {managerStats.teamOverview.overdueApprovals}
                </div>
                <div className="text-sm text-gray-600">Overdue</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team Performance */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
          Team Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Attendance Rate</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${managerStats?.teamPerformance.attendanceRate}%` }}
                  ></div>
                </div>
                <span className="font-semibold text-green-600">
                  {managerStats?.teamPerformance.attendanceRate}%
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Leave Utilization</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${managerStats?.teamPerformance.leaveUtilization}%` }}
                  ></div>
                </div>
                <span className="font-semibold text-blue-600">
                  {managerStats?.teamPerformance.leaveUtilization}%
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avg Response Time</span>
              <span className="font-semibold text-orange-600">
                {managerStats?.teamPerformance.requestResponseTime}h
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Compliance Score</span>
              <span className="font-semibold text-green-600">
                {managerStats?.teamPerformance.complianceScore}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Approvals */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Pending Approvals</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {myRequests.filter(req => req.approvalStatus === 'Pending').map((request) => (
            <div key={request.requestId} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-medium text-gray-900">{request.employeeName}</h4>
                    <span className="text-sm text-gray-600">{request.requestType}</span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.urgency)}`}>
                      {request.urgency}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">{request.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Submitted: {new Date(request.dateSubmitted).toLocaleDateString()}</span>
                    <span>Stage: {request.workflowStage}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                  <button className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-1">
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileTab();
      case 'leave':
        return renderLeaveTab();
      case 'expenses':
        return renderExpensesTab();
      case 'payslips':
        return renderPayslipsTab();
      case 'notifications':
        return renderNotificationsTab();
      case 'team':
        return renderTeamTab();
      default:
        return renderProfileTab();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Employee Self-Service Portal</h1>
              <p className="text-gray-600">
                {userRole === 'Manager' ? 'Manager Dashboard' : 'Employee Dashboard'} - {dashboardStats?.personalInfo.name}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                className="p-2 text-gray-400 hover:text-gray-600 relative"
                onClick={() => setActiveTab('notifications')}
              >
                <Bell className="w-5 h-5" />
                {notificationStats && notificationStats.unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notificationStats.unreadCount > 9 ? '9+' : notificationStats.unreadCount}
                  </span>
                )}
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default ESSPortal; 