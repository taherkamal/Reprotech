import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  Filter,
  Download,
  Search,
  Eye,
  Edit,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Grid,
  List,
  BarChart3,
  RefreshCw,
  MapPin,
  Timer,
  Award,
  Target,
  FileText,
  ClipboardList,
  PieChart,
  Moon,
  Sun
} from 'lucide-react';
import AttendanceTable from './AttendanceTable';
import AttendanceCalendar from './AttendanceCalendar';
import LeaveRequestForm from './LeaveRequestForm';
import LeaveApprovalPanel from './LeaveApprovalPanel';

interface AttendanceDashboardStats {
  totalPresent: number;
  totalLeave: number;
  pendingLeaveRequests: number;
  totalEmployees: number;
  averageAttendance: number;
  lateArrivals: number;
  overtimeHours: number;
  perfectAttendance: number;
  absentToday: number;
  morningShift: number;
  nightShift: number;
}

interface AttendanceDashboardProps {
  employeeId?: string;
  department?: string;
}

const AttendanceDashboard: React.FC<AttendanceDashboardProps> = ({
  employeeId,
  department
}) => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'table' | 'requests'>('table');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dashboardStats, setDashboardStats] = useState<AttendanceDashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [currentShift, setCurrentShift] = useState<'morning' | 'night'>('morning');

  useEffect(() => {
    loadDashboardData();
  }, [selectedDate, employeeId, department]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Mock dashboard stats with enhanced data
      const mockStats: AttendanceDashboardStats = {
        totalPresent: 38,
        totalLeave: 5,
        pendingLeaveRequests: 8,
        totalEmployees: 45,
        averageAttendance: 84.4,
        lateArrivals: 3,
        overtimeHours: 12.5,
        perfectAttendance: 15,
        absentToday: 2,
        morningShift: 32,
        nightShift: 13
      };

      setDashboardStats(mockStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentTime = () => {
    const now = new Date();
    const hour = now.getHours();
    return hour >= 6 && hour < 18 ? 'morning' : 'night';
  };

  const getShiftIcon = (shift: 'morning' | 'night') => {
    return shift === 'morning' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />;
  };

  const getAttendanceChart = () => {
    // Mock chart data for attendance vs leave over the month
    const mockChartData = [
      { day: 1, present: 42, leave: 3 },
      { day: 2, present: 40, leave: 5 },
      { day: 3, present: 38, leave: 7 },
      { day: 4, present: 44, leave: 1 },
      { day: 5, present: 41, leave: 4 },
      { day: 6, present: 39, leave: 6 },
      { day: 7, present: 43, leave: 2 },
      { day: 8, present: 38, leave: 5 },
      { day: 9, present: 42, leave: 3 },
      { day: 10, present: 40, leave: 5 },
      { day: 11, present: 44, leave: 1 },
      { day: 12, present: 41, leave: 4 },
      { day: 13, present: 39, leave: 6 },
      { day: 14, present: 43, leave: 2 },
      { day: 15, present: 38, leave: 5 }
    ];
    return mockChartData;
  };

  const renderSummaryCards = () => {
    if (!dashboardStats) return null;

    const cards = [
      {
        title: 'Total Present',
        value: dashboardStats.totalPresent,
        total: dashboardStats.totalEmployees,
        icon: <CheckCircle className="w-6 h-6 text-green-600" />,
        color: 'green',
        trend: '+2.5%',
        description: 'Employees present today'
      },
      {
        title: 'Total Leave',
        value: dashboardStats.totalLeave,
        total: dashboardStats.totalEmployees,
        icon: <Calendar className="w-6 h-6 text-blue-600" />,
        color: 'blue',
        trend: '-0.5%',
        description: 'Employees on leave today'
      },
      {
        title: 'Pending Leave Requests',
        value: dashboardStats.pendingLeaveRequests,
        total: null,
        icon: <ClipboardList className="w-6 h-6 text-yellow-600" />,
        color: 'yellow',
        trend: '+12%',
        description: 'Awaiting approval'
      },
      {
        title: 'Late Arrivals',
        value: dashboardStats.lateArrivals,
        total: dashboardStats.totalEmployees,
        icon: <Clock className="w-6 h-6 text-orange-600" />,
        color: 'orange',
        trend: '-8%',
        description: 'Late arrivals today'
      },
      {
        title: 'Overtime Hours',
        value: dashboardStats.overtimeHours,
        total: null,
        icon: <Timer className="w-6 h-6 text-purple-600" />,
        color: 'purple',
        trend: '+15%',
        suffix: 'hrs',
        description: 'This month'
      },
      {
        title: 'Perfect Attendance',
        value: dashboardStats.perfectAttendance,
        total: dashboardStats.totalEmployees,
        icon: <Award className="w-6 h-6 text-indigo-600" />,
        color: 'indigo',
        trend: '+5%',
        description: 'This month'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {cards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <div className="flex items-center mt-2">
                  <p className="text-2xl font-bold text-gray-900">
                    {card.value}{card.suffix && <span className="text-lg"> {card.suffix}</span>}
                  </p>
                  {card.total && (
                    <p className="text-sm text-gray-500 ml-2">/ {card.total}</p>
                  )}
                </div>
                <div className="flex items-center mt-2">
                  <span className={`text-xs font-medium ${
                    card.trend.startsWith('+') ? 'text-green-600' : 
                    card.trend.startsWith('-') ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {card.trend}
                  </span>
                  <span className="text-xs text-gray-500 ml-1">vs yesterday</span>
                </div>
              </div>
              <div className="ml-3">
                {card.icon}
              </div>
            </div>
            
            <div className="mb-3">
              <p className="text-xs text-gray-500">{card.description}</p>
            </div>
            
            {card.total && (
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full bg-${card.color}-500`}
                    style={{ width: `${(card.value / card.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };



  const renderAttendanceChart = () => {
    const chartData = getAttendanceChart();
    
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Attendance vs Leave Trends</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Present</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Leave</span>
            </div>
          </div>
        </div>
        
        <div className="h-64 flex items-end justify-between space-x-1">
          {chartData.map((data, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="w-full flex flex-col items-center space-y-1">
                <div 
                  className="w-full bg-green-500 rounded-t"
                  style={{ height: `${(data.present / 45) * 200}px` }}
                  title={`Present: ${data.present}`}
                ></div>
                <div 
                  className="w-full bg-blue-500 rounded-t"
                  style={{ height: `${(data.leave / 45) * 200}px` }}
                  title={`Leave: ${data.leave}`}
                ></div>
              </div>
              <span className="text-xs text-gray-500 mt-2">{data.day}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderShiftInfo = () => (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Shift Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Sun className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Morning Shift</h4>
              <p className="text-sm text-gray-500">6:00 AM - 6:00 PM</p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {dashboardStats?.morningShift || 0}
          </div>
          <p className="text-sm text-gray-500">Employees on morning shift</p>
        </div>
        
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Moon className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Night Shift</h4>
              <p className="text-sm text-gray-500">6:00 PM - 6:00 AM</p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {dashboardStats?.nightShift || 0}
          </div>
          <p className="text-sm text-gray-500">Employees on night shift</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {employeeId ? 'My Attendance' : 'Attendance & Leave Dashboard'}
          </h1>
          <p className="text-gray-600">
            {employeeId 
              ? 'View your attendance records and leave requests'
              : 'Monitor employee attendance, manage leave requests, and view analytics'
            }
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={loadDashboardData}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {!employeeId && renderSummaryCards()}

      {/* Charts and Analytics */}
      {!employeeId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-1">
            {renderAttendanceChart()}
          </div>
          <div className="lg:col-span-1">
            {renderShiftInfo()}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'calendar'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📅 Calendar View
          </button>
          <button
            onClick={() => setActiveTab('table')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'table'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📄 Daily Table View
          </button>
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
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'calendar' && (
          <AttendanceCalendar 
            viewMode={employeeId ? 'personal' : 'manager'}
            employeeId={employeeId}
          />
        )}
        
        {activeTab === 'table' && (
          <AttendanceTable 
            records={[]}
            loading={loading}
            showActions={true}
            showFilters={true}
            showBulkActions={!employeeId}
          />
        )}
        
        {activeTab === 'requests' && (
          <div className="space-y-6">
            {employeeId ? (
              <LeaveRequestForm />
            ) : (
              <LeaveApprovalPanel />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceDashboard; 