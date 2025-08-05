import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  UserCheck, 
  UserX, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Filter,
  Download,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Send,
  Clock3
} from 'lucide-react';

interface LeaveBalance {
  employeeId: string;
  employeeName: string;
  annualLeave: { total: number; used: number; remaining: number };
  sickLeave: { total: number; used: number; remaining: number };
  personalLeave: { total: number; used: number; remaining: number };
  maternityLeave: { total: number; used: number; remaining: number };
  emergencyLeave: { total: number; used: number; remaining: number };
}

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
}

interface LeaveRequestFormProps {
  onSubmit?: (request: Omit<LeaveRequest, 'id'>) => void;
  onCancel?: () => void;
  initialData?: Partial<LeaveRequest>;
  readonly?: boolean;
}

const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  readonly = false
}) => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [formData, setFormData] = useState({
    employeeId: initialData?.employeeId || '',
    employeeName: initialData?.employeeName || '',
    department: initialData?.department || '',
    leaveType: initialData?.leaveType || 'annual',
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    reason: initialData?.reason || '',
    notes: initialData?.notes || ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedRequests, setSelectedRequests] = useState<Set<string>>(new Set());
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'balances' | 'new'>('requests');

  // Load mock data
  useEffect(() => {
    const mockRequests: LeaveRequest[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Johnson',
        department: 'Veterinary Services',
        leaveType: 'annual',
        startDate: '2024-02-15',
        endDate: '2024-02-20',
        days: 6,
        reason: 'Family vacation',
        status: 'pending',
        submittedDate: '2024-01-10',
        approvedBy: null,
        approvedDate: null,
        notes: 'Requesting annual leave for family trip'
      },
      {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Ahmed Al-Mansouri',
        department: 'Laboratory',
        leaveType: 'sick',
        startDate: '2024-01-15',
        endDate: '2024-01-17',
        days: 3,
        reason: 'Medical appointment',
        status: 'approved',
        submittedDate: '2024-01-12',
        approvedBy: 'HR Manager',
        approvedDate: '2024-01-13',
        notes: 'Approved for medical leave'
      },
      {
        id: '3',
        employeeId: 'EMP003',
        employeeName: 'Maria Rodriguez',
        department: 'Administration',
        leaveType: 'maternity',
        startDate: '2024-03-01',
        endDate: '2024-08-31',
        days: 180,
        reason: 'Maternity leave',
        status: 'approved',
        submittedDate: '2024-01-05',
        approvedBy: 'HR Manager',
        approvedDate: '2024-01-06',
        notes: 'Standard maternity leave period'
      }
    ];

    const mockBalances: LeaveBalance[] = [
      {
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Johnson',
        annualLeave: { total: 25, used: 8, remaining: 17 },
        sickLeave: { total: 15, used: 2, remaining: 13 },
        personalLeave: { total: 5, used: 1, remaining: 4 },
        maternityLeave: { total: 180, used: 0, remaining: 180 },
        emergencyLeave: { total: 10, used: 0, remaining: 10 }
      },
      {
        employeeId: 'EMP002',
        employeeName: 'Ahmed Al-Mansouri',
        annualLeave: { total: 25, used: 12, remaining: 13 },
        sickLeave: { total: 15, used: 5, remaining: 10 },
        personalLeave: { total: 5, used: 2, remaining: 3 },
        maternityLeave: { total: 180, used: 0, remaining: 180 },
        emergencyLeave: { total: 10, used: 1, remaining: 9 }
      }
    ];

    setLeaveRequests(mockRequests);
    setLeaveBalances(mockBalances);
  }, []);

  const calculateDays = (startDate: string, endDate: string): number => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readonly) return;

    const newErrors: Record<string, string> = {};
    
    if (!formData.employeeName.trim()) newErrors.employeeName = 'Employee name is required';
    if (!formData.department.trim()) newErrors.department = 'Department is required';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason is required';
    
    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      if (endDate < startDate) {
        newErrors.endDate = 'End date must be after start date';
      }
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      const days = calculateDays(formData.startDate, formData.endDate);
      const request: Omit<LeaveRequest, 'id'> = {
        ...formData,
        days,
        status: 'pending',
        submittedDate: new Date().toISOString().split('T')[0],
        approvedBy: null,
        approvedDate: null
      };
      
      if (onSubmit) {
        onSubmit(request);
      }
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'pending': return <Clock3 className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'annual': return 'text-blue-600 bg-blue-100';
      case 'sick': return 'text-red-600 bg-red-100';
      case 'maternity': return 'text-pink-600 bg-pink-100';
      case 'personal': return 'text-purple-600 bg-purple-100';
      case 'emergency': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderNewRequestForm = () => (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {readonly ? 'Leave Request Details' : 'Submit New Leave Request'}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Employee Name</label>
            <input
              type="text"
              value={formData.employeeName}
              onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.employeeName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter employee name"
              disabled={readonly}
            />
            {errors.employeeName && <p className="mt-1 text-sm text-red-600">{errors.employeeName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <select
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.department ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={readonly}
            >
              <option value="">Select department</option>
              <option value="Veterinary Services">Veterinary Services</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Administration">Administration</option>
              <option value="Security">Security</option>
            </select>
            {errors.department && <p className="mt-1 text-sm text-red-600">{errors.department}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Leave Type</label>
            <select
              value={formData.leaveType}
              onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={readonly}
            >
              <option value="annual">Annual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="personal">Personal Leave</option>
              <option value="emergency">Emergency Leave</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration: {calculateDays(formData.startDate, formData.endDate)} days
            </label>
            <div className="text-sm text-gray-500">
              Calculated based on selected dates
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.startDate ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={readonly}
            />
            {errors.startDate && <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.endDate ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={readonly}
            />
            {errors.endDate && <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
          <textarea
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            rows={3}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.reason ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter reason for leave"
            disabled={readonly}
          />
          {errors.reason && <p className="mt-1 text-sm text-red-600">{errors.reason}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Any additional information"
            disabled={readonly}
          />
        </div>

        {!readonly && (
          <div className="flex gap-4">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Send className="w-4 h-4" />
              Submit Request
            </button>
            
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );

  const renderRequestsList = () => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Leave Requests</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
            </button>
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
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {leaveRequests.map((request) => (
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
                <td className="px-6 py-4 text-sm text-gray-700">{request.days} days</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                    {getStatusIcon(request.status)}
                    {request.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button className="p-1 text-gray-400 hover:text-blue-600">
                      <Eye className="w-4 h-4" />
                    </button>
                    {request.status === 'pending' && (
                      <>
                        <button className="p-1 text-gray-400 hover:text-green-600">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-red-600">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button className="p-1 text-gray-400 hover:text-gray-600">
                      <Edit className="w-4 h-4" />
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

  const renderLeaveBalances = () => (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <h3 className="text-lg font-semibold text-gray-900">Leave Balances</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Employee</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Annual Leave</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Sick Leave</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Personal Leave</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Emergency Leave</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {leaveBalances.map((balance) => (
              <tr key={balance.employeeId} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <div className="font-medium text-gray-900">{balance.employeeName}</div>
                    <div className="text-sm text-gray-500">{balance.employeeId}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">
                    <div className="text-gray-900">{balance.annualLeave.remaining} / {balance.annualLeave.total}</div>
                    <div className="text-gray-500">Used: {balance.annualLeave.used}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">
                    <div className="text-gray-900">{balance.sickLeave.remaining} / {balance.sickLeave.total}</div>
                    <div className="text-gray-500">Used: {balance.sickLeave.used}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">
                    <div className="text-gray-900">{balance.personalLeave.remaining} / {balance.personalLeave.total}</div>
                    <div className="text-gray-500">Used: {balance.personalLeave.used}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">
                    <div className="text-gray-900">{balance.emergencyLeave.remaining} / {balance.emergencyLeave.total}</div>
                    <div className="text-gray-500">Used: {balance.emergencyLeave.used}</div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
          <p className="text-gray-600">Manage employee leave requests and balances</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab('new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            New Request
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('requests')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'requests'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🧾 Leave Requests
          </button>
          <button
            onClick={() => setActiveTab('balances')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'balances'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📊 Leave Balances
          </button>
          <button
            onClick={() => setActiveTab('new')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'new'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📝 New Request
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'requests' && renderRequestsList()}
      {activeTab === 'balances' && renderLeaveBalances()}
      {activeTab === 'new' && renderNewRequestForm()}
    </div>
  );
};

export default LeaveRequestForm; 