import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  Download,
  Search,
  Edit,
  Eye,
  MoreHorizontal,
  UserCheck,
  UserX,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MapPin,
  Wifi,
  Shield
} from 'lucide-react';

interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  workingHours: number;
  totalHours: number;
  overtimeHours: number;
  status: 'Present' | 'Late' | 'Absent' | 'Leave' | 'Half-day' | 'Overtime' | 'Weekend' | 'Holiday' | 'Sick' | 'Emergency';
  lateMinutes: number;
  location?: string;
  biometricVerified?: boolean;
  gpsVerified?: boolean;
  notes?: string;
  leaveType?: string;
  leaveReason?: string;
}

interface AttendanceTableProps {
  records: AttendanceRecord[];
  loading?: boolean;
  onEdit?: (record: AttendanceRecord) => void;
  onDelete?: (recordId: string) => void;
  onView?: (record: AttendanceRecord) => void;
  showActions?: boolean;
  showFilters?: boolean;
  showBulkActions?: boolean;
  compactView?: boolean;
}

const AttendanceTable: React.FC<AttendanceTableProps> = ({
  records = [],
  loading = false,
  onEdit,
  onDelete,
  onView,
  showActions = true,
  showFilters = true,
  showBulkActions = false,
  compactView = false
}) => {
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>(records);
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [sortField, setSortField] = useState<keyof AttendanceRecord>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Sample data for demonstration
  const [mockRecords] = useState<AttendanceRecord[]>([
    {
      id: '1',
      employeeId: 'EMP001',
      employeeName: 'Dr. Sarah Johnson',
      department: 'Veterinary Services',
      date: '2025-01-15',
      scheduledStartTime: '08:00',
      scheduledEndTime: '17:00',
      actualCheckIn: '08:00',
      actualCheckOut: '17:30',
      workingHours: 8.5,
      totalHours: 9.5,
      overtimeHours: 1.5,
      status: 'Present',
      lateMinutes: 0,
      location: 'Main Office',
      biometricVerified: true,
      gpsVerified: true,
      notes: 'Regular attendance with overtime'
    },
    {
      id: '2',
      employeeId: 'EMP002',
      employeeName: 'Ahmed Al-Mansouri',
      department: 'Laboratory',
      date: '2025-01-15',
      scheduledStartTime: '08:00',
      scheduledEndTime: '17:00',
      actualCheckIn: '08:15',
      actualCheckOut: '17:00',
      workingHours: 8.75,
      totalHours: 8.75,
      overtimeHours: 0,
      status: 'Late',
      lateMinutes: 15,
      location: 'Lab Building',
      biometricVerified: true,
      gpsVerified: false,
      notes: '15 minutes late arrival'
    },
    {
      id: '3',
      employeeId: 'EMP003',
      employeeName: 'Maria Rodriguez',
      department: 'Administration',
      date: '2025-01-15',
      scheduledStartTime: '08:00',
      scheduledEndTime: '17:00',
      workingHours: 0,
      totalHours: 0,
      overtimeHours: 0,
      status: 'Absent',
      lateMinutes: 0,
      notes: 'Unexcused absence'
    },
    {
      id: '4',
      employeeId: 'EMP004',
      employeeName: 'Dr. James Wilson',
      department: 'Veterinary Services',
      date: '2025-01-15',
      scheduledStartTime: '08:00',
      scheduledEndTime: '17:00',
      workingHours: 0,
      totalHours: 0,
      overtimeHours: 0,
      status: 'Leave',
      lateMinutes: 0,
      leaveType: 'Annual Leave',
      leaveReason: 'Family vacation',
      notes: 'Approved annual leave'
    },
    {
      id: '5',
      employeeId: 'EMP005',
      employeeName: 'Fatima Hassan',
      department: 'Laboratory',
      date: '2025-01-15',
      scheduledStartTime: '08:00',
      scheduledEndTime: '13:00',
      actualCheckIn: '08:00',
      actualCheckOut: '13:00',
      workingHours: 5,
      totalHours: 5,
      overtimeHours: 0,
      status: 'Half-day',
      lateMinutes: 0,
      location: 'Lab Building',
      biometricVerified: true,
      gpsVerified: true,
      notes: 'Approved half-day leave'
    }
  ]);

  useEffect(() => {
    // Use provided records or fallback to mock data
    const dataToUse = records.length > 0 ? records : mockRecords;
    applyFilters(dataToUse);
  }, [records, searchTerm, statusFilter, departmentFilter, dateFilter, sortField, sortDirection]);

  const applyFilters = (data: AttendanceRecord[]) => {
    let filtered = [...data];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(record =>
        record.employeeName.toLowerCase().includes(searchLower) ||
        record.employeeId.toLowerCase().includes(searchLower) ||
        record.department.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    // Apply department filter
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(record => record.department === departmentFilter);
    }

    // Apply date filter
    if (dateFilter !== 'all') {
      const today = new Date();
      const recordDate = new Date();
      
      switch (dateFilter) {
        case 'today':
          filtered = filtered.filter(record => 
            new Date(record.date).toDateString() === today.toDateString()
          );
          break;
        case 'week':
          const weekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          filtered = filtered.filter(record => 
            new Date(record.date) >= weekStart
          );
          break;
        case 'month':
          const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
          filtered = filtered.filter(record => 
            new Date(record.date) >= monthStart
          );
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (aValue === bValue) return 0;
      
      const comparison = aValue < bValue ? -1 : 1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    setFilteredRecords(filtered);
  };

  const handleSort = (field: keyof AttendanceRecord) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectRecord = (recordId: string) => {
    const newSelection = new Set(selectedRecords);
    if (newSelection.has(recordId)) {
      newSelection.delete(recordId);
    } else {
      newSelection.add(recordId);
    }
    setSelectedRecords(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedRecords.size === filteredRecords.length) {
      setSelectedRecords(new Set());
    } else {
      setSelectedRecords(new Set(filteredRecords.map(r => r.id)));
    }
  };

  const getStatusColor = (status: AttendanceRecord['status']) => {
    const colors = {
      Present: 'bg-green-100 text-green-800',
      Late: 'bg-yellow-100 text-yellow-800',
      Absent: 'bg-red-100 text-red-800',
      Leave: 'bg-blue-100 text-blue-800',
      'Half-day': 'bg-orange-100 text-orange-800',
      Overtime: 'bg-purple-100 text-purple-800',
      Weekend: 'bg-gray-100 text-gray-800',
      Holiday: 'bg-cyan-100 text-cyan-800',
      Sick: 'bg-pink-100 text-pink-800',
      Emergency: 'bg-indigo-100 text-indigo-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'Present':
      case 'Overtime':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'Late':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'Absent':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'Leave':
        return <Calendar className="w-4 h-4 text-blue-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatTime = (time?: string) => {
    if (!time) return '-';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDuration = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const getDepartments = () => {
    const departments = new Set(filteredRecords.map(r => r.department));
    return Array.from(departments);
  };

  const SortButton = ({ field, children }: { field: keyof AttendanceRecord; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center space-x-1 text-left hover:bg-gray-100 p-1 rounded"
    >
      <span>{children}</span>
      {sortField === field && (
        sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
      )}
    </button>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Attendance Records
            </h3>
            {selectedRecords.size > 0 && (
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {selectedRecords.size} selected
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            {showFilters && (
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
            
            {showFilters && (
              <button
                onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                className={`p-2 rounded-lg border transition-colors ${
                  showFiltersPanel ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
              </button>
            )}
            
            <button className="p-2 rounded-lg border hover:bg-gray-50">
              <RefreshCw className="w-4 h-4" />
            </button>
            
            <button className="p-2 rounded-lg border hover:bg-gray-50">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFiltersPanel && (
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
                <option value="Leave">Leave</option>
                <option value="Half-day">Half-day</option>
                <option value="Overtime">Overtime</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">All Departments</option>
                {getDepartments().map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setDepartmentFilter('all');
                  setDateFilter('all');
                }}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {showBulkActions && (
                <th className="text-left py-3 px-6">
                  <input
                    type="checkbox"
                    checked={selectedRecords.size === filteredRecords.length && filteredRecords.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </th>
              )}
              <th className="text-left py-3 px-6 font-medium text-gray-900">
                <SortButton field="employeeName">Employee</SortButton>
              </th>
              <th className="text-left py-3 px-6 font-medium text-gray-900">
                <SortButton field="date">Date</SortButton>
              </th>
              <th className="text-left py-3 px-6 font-medium text-gray-900">Check In</th>
              <th className="text-left py-3 px-6 font-medium text-gray-900">Check Out</th>
              <th className="text-left py-3 px-6 font-medium text-gray-900">Hours</th>
              <th className="text-left py-3 px-6 font-medium text-gray-900">
                <SortButton field="status">Status</SortButton>
              </th>
              <th className="text-left py-3 px-6 font-medium text-gray-900">Verification</th>
              {showActions && (
                <th className="text-right py-3 px-6 font-medium text-gray-900">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={showBulkActions ? 9 : 8} className="text-center py-12">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading attendance records...</span>
                  </div>
                </td>
              </tr>
            ) : filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={showBulkActions ? 9 : 8} className="text-center py-12">
                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No attendance records found</p>
                  <p className="text-sm text-gray-400">Try adjusting your filters or date range</p>
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  {showBulkActions && (
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedRecords.has(record.id)}
                        onChange={() => handleSelectRecord(record.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                  )}
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-blue-600">
                          {record.employeeName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{record.employeeName}</div>
                        <div className="text-sm text-gray-500">{record.department}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </div>
                      <div className="text-gray-500">
                        {new Date(record.date).toLocaleDateString('default', { weekday: 'short' })}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">
                        {formatTime(record.actualCheckIn)}
                      </div>
                      <div className="text-gray-500">
                        Exp: {formatTime(record.scheduledStartTime)}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">
                        {formatTime(record.actualCheckOut)}
                      </div>
                      <div className="text-gray-500">
                        Exp: {formatTime(record.scheduledEndTime)}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">
                        {formatDuration(record.workingHours)}
                      </div>
                      {record.overtimeHours > 0 && (
                        <div className="text-purple-600">
                          +{formatDuration(record.overtimeHours)} OT
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(record.status)}
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                        {record.status}
                      </span>
                    </div>
                    {record.lateMinutes > 0 && (
                      <div className="text-xs text-red-600 mt-1">
                        Late by {record.lateMinutes}m
                      </div>
                    )}
                    {record.leaveType && (
                      <div className="text-xs text-blue-600 mt-1">
                        {record.leaveType}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      {record.biometricVerified && (
                        <div className="flex items-center text-green-600" title="Biometric Verified">
                          <Shield className="w-4 h-4" />
                        </div>
                      )}
                      {record.gpsVerified && (
                        <div className="flex items-center text-blue-600" title="GPS Verified">
                          <MapPin className="w-4 h-4" />
                        </div>
                      )}
                      {record.location && (
                        <div className="text-xs text-gray-500">
                          {record.location}
                        </div>
                      )}
                    </div>
                  </td>
                  {showActions && (
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        {onView && (
                          <button
                            onClick={() => onView(record)}
                            className="p-1 text-gray-400 hover:text-blue-600"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            onClick={() => onEdit(record)}
                            className="p-1 text-gray-400 hover:text-green-600"
                            title="Edit Record"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        <button className="p-1 text-gray-400 hover:text-gray-600">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {filteredRecords.length > 0 && (
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {filteredRecords.length} of {records.length > 0 ? records.length : mockRecords.length} records
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Present: {filteredRecords.filter(r => r.status === 'Present').length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>Late: {filteredRecords.filter(r => r.status === 'Late').length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Absent: {filteredRecords.filter(r => r.status === 'Absent').length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Leave: {filteredRecords.filter(r => r.status === 'Leave').length}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTable; 