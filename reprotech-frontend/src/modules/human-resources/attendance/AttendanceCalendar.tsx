import React, { useState, useEffect } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter,
  Download,
  Printer,
  Eye,
  Edit,
  Flag,
  Star,
  MapPin,
  XCircle,
  UserCheck,
  UserX
} from 'lucide-react';

interface AttendanceEvent {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  type: 'attendance' | 'leave' | 'holiday';
  status: 'present' | 'absent' | 'late' | 'leave' | 'holiday';
  checkIn?: string;
  checkOut?: string;
  leaveType?: string;
  reason?: string;
  department: string;
}

interface PublicHoliday {
  id: string;
  name: {
    arabic: string;
    english: string;
  };
  date: string;
  isNational: boolean;
  isReligious: boolean;
}

interface AttendanceCalendarProps {
  viewMode?: 'personal' | 'team' | 'manager';
  employeeId?: string;
  teamMembers?: string[];
  showAttendance?: boolean;
  showLeave?: boolean;
  showHolidays?: boolean;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  viewMode = 'manager',
  employeeId,
  teamMembers = [],
  showAttendance = true,
  showLeave = true,
  showHolidays = true
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'agenda'>('month');
  const [attendanceEvents, setAttendanceEvents] = useState<AttendanceEvent[]>([]);
  const [publicHolidays, setPublicHolidays] = useState<PublicHoliday[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<AttendanceEvent | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCalendarData();
  }, [currentDate, viewMode, employeeId]);

  const loadCalendarData = async () => {
    setLoading(true);
    try {
      // Mock attendance and leave events
      const mockEvents: AttendanceEvent[] = [
        {
          id: 'ATT-001',
          employeeId: 'EMP-001',
          employeeName: 'Dr. Sarah Johnson',
          date: '2025-01-15',
          type: 'attendance',
          status: 'present',
          checkIn: '08:00',
          checkOut: '17:00',
          department: 'Veterinary Services'
        },
        {
          id: 'ATT-002',
          employeeId: 'EMP-002',
          employeeName: 'Ahmed Al-Mansouri',
          date: '2025-01-15',
          type: 'attendance',
          status: 'late',
          checkIn: '08:30',
          checkOut: '17:30',
          department: 'Laboratory'
        },
        {
          id: 'ATT-003',
          employeeId: 'EMP-003',
          employeeName: 'Maria Rodriguez',
          date: '2025-01-15',
          type: 'attendance',
          status: 'absent',
          department: 'Administration'
        },
        {
          id: 'LEAVE-001',
          employeeId: 'EMP-001',
          employeeName: 'Dr. Sarah Johnson',
          date: '2025-02-15',
          type: 'leave',
          status: 'leave',
          leaveType: 'Annual Leave',
          reason: 'Family vacation',
          department: 'Veterinary Services'
        },
        {
          id: 'LEAVE-002',
          employeeId: 'EMP-002',
          employeeName: 'Ahmed Al-Mansouri',
          date: '2025-01-20',
          type: 'leave',
          status: 'leave',
          leaveType: 'Sick Leave',
          reason: 'Medical appointment',
          department: 'Laboratory'
        },
        {
          id: 'LEAVE-003',
          employeeId: 'EMP-003',
          employeeName: 'Maria Rodriguez',
          date: '2025-03-01',
          type: 'leave',
          status: 'leave',
          leaveType: 'Maternity Leave',
          reason: 'Maternity leave',
          department: 'Administration'
        }
      ];

      // Mock public holidays
      const mockPublicHolidays: PublicHoliday[] = [
        {
          id: 'HOLIDAY-001',
          name: {
            arabic: 'يوم التأسيس',
            english: 'Founding Day'
          },
          date: '2025-02-22',
          isNational: true,
          isReligious: false
        },
        {
          id: 'HOLIDAY-002',
          name: {
            arabic: 'اليوم الوطني',
            english: 'National Day'
          },
          date: '2025-09-23',
          isNational: true,
          isReligious: false
        },
        {
          id: 'HOLIDAY-003',
          name: {
            arabic: 'عيد الفطر',
            english: 'Eid Al-Fitr'
          },
          date: '2025-03-30',
          isNational: false,
          isReligious: true
        }
      ];

      setAttendanceEvents(mockEvents);
      setPublicHolidays(mockPublicHolidays);
    } catch (error) {
      console.error('Error loading calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: Date[] = [];
    
    // Add empty days for previous month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(new Date(year, month, -startingDayOfWeek + i + 1));
    }
    
    // Add days of current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    // Add empty days for next month to complete the grid
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push(new Date(year, month + 1, i));
    }
    
    return days;
  };

  const getEventsForDate = (date: Date): (AttendanceEvent | PublicHoliday)[] => {
    const dateStr = date.toISOString().split('T')[0];
    const events: (AttendanceEvent | PublicHoliday)[] = [];

    // Add attendance events
    if (showAttendance || showLeave) {
      attendanceEvents.forEach(event => {
        if (event.date === dateStr) {
          if ((showAttendance && event.type === 'attendance') || (showLeave && event.type === 'leave')) {
            events.push(event);
          }
        }
      });
    }

    // Add public holidays
    if (showHolidays) {
      publicHolidays.forEach(holiday => {
        if (holiday.date === dateStr) {
          events.push(holiday);
        }
      });
    }

    return events;
  };

  const getEventColor = (event: AttendanceEvent | PublicHoliday): string => {
    if ('name' in event) {
      // Public holiday
      if (event.isNational) return 'bg-green-100 text-green-800 border-green-200';
      if (event.isReligious) return 'bg-purple-100 text-purple-800 border-purple-200';
      return 'bg-blue-100 text-blue-800 border-blue-200';
    } else {
      // Attendance/Leave event
      switch (event.status) {
        case 'present':
          return 'bg-green-100 text-green-800 border-green-200';
        case 'late':
          return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'absent':
          return 'bg-red-100 text-red-800 border-red-200';
        case 'leave':
          return 'bg-blue-100 text-blue-800 border-blue-200';
        default:
          return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    }
  };

  const getEventIcon = (event: AttendanceEvent | PublicHoliday) => {
    if ('name' in event) {
      return <Flag className="w-3 h-3" />;
    } else {
      switch (event.status) {
        case 'present':
          return <CheckCircle className="w-3 h-3" />;
        case 'late':
          return <Clock className="w-3 h-3" />;
        case 'absent':
          return <XCircle className="w-3 h-3" />;
        case 'leave':
          return <Calendar className="w-3 h-3" />;
        default:
          return <Calendar className="w-3 h-3" />;
      }
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const filteredEvents = attendanceEvents.filter(event => {
    const matchesStatus = filterStatus === 'all' || event.status === filterStatus;
    const matchesEmployee = filterEmployee === 'all' || event.employeeId === filterEmployee;
    return matchesStatus && matchesEmployee;
  });

  const renderCalendarHeader = () => (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center space-x-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showAttendance}
              onChange={(e) => setShowAttendance(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Attendance</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showLeave}
              onChange={(e) => setShowLeave(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Leave</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showHolidays}
              onChange={(e) => setShowHolidays(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Holidays</span>
          </label>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCalendarView('month')}
            className={`px-3 py-1 rounded-lg text-sm ${
              calendarView === 'month' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Month
          </button>
          <button
            onClick={() => setCalendarView('week')}
            className={`px-3 py-1 rounded-lg text-sm ${
              calendarView === 'week' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setCalendarView('agenda')}
            className={`px-3 py-1 rounded-lg text-sm ${
              calendarView === 'agenda' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Agenda
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <button className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50">
            <Printer className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderMonthView = () => {
    const days = getDaysInMonth(currentDate);
    const today = new Date();
    const currentMonth = currentDate.getMonth();

    return (
      <div className="bg-white rounded-lg shadow-sm border">
        {/* Calendar Header */}
        <div className="grid grid-cols-7 border-b">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center font-semibold text-gray-700 bg-gray-50">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const isCurrentMonth = day.getMonth() === currentMonth;
            const isToday = day.toDateString() === today.toDateString();
            const events = getEventsForDate(day);

            return (
              <div
                key={index}
                className={`min-h-[120px] p-2 border-r border-b ${
                  !isCurrentMonth ? 'bg-gray-50 text-gray-400' : ''
                } ${isToday ? 'bg-blue-50' : ''}`}
              >
                <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : ''}`}>
                  {day.getDate()}
                </div>
                
                <div className="space-y-1">
                  {events.slice(0, 3).map((event, eventIndex) => (
                    <div
                      key={eventIndex}
                      onClick={() => {
                        if ('employeeId' in event) {
                          setSelectedEvent(event);
                          setShowEventModal(true);
                        }
                      }}
                      className={`text-xs p-1 rounded cursor-pointer border ${getEventColor(event)}`}
                    >
                      {'name' in event ? (
                        <div className="flex items-center space-x-1">
                          <Flag className="w-3 h-3" />
                          <span className="truncate">{event.name.english}</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1">
                          {getEventIcon(event)}
                          <span className="truncate">
                            {event.type === 'attendance' ? event.status : event.leaveType}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                  {events.length > 3 && (
                    <div className="text-xs text-gray-500 text-center">
                      +{events.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAgendaView = () => (
    <div className="space-y-4">
      {filteredEvents.length > 0 ? (
        filteredEvents.map((event) => (
          <div
            key={event.id}
            onClick={() => {
              setSelectedEvent(event);
              setShowEventModal(true);
            }}
            className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${getEventColor(event)}`}>
                  {getEventIcon(event)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {event.type === 'attendance' ? event.status : event.leaveType}
                  </h4>
                  <p className="text-sm text-gray-600">{event.employeeName} - {event.department}</p>
                </div>
              </div>
              <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEventColor(event)}`}>
                {event.status}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Date:</span> {new Date(event.date).toLocaleDateString()}
              </div>
              {event.checkIn && (
                <div>
                  <span className="font-medium">Check In:</span> {event.checkIn}
                </div>
              )}
              {event.checkOut && (
                <div>
                  <span className="font-medium">Check Out:</span> {event.checkOut}
                </div>
              )}
              {event.reason && (
                <div className="md:col-span-3">
                  <span className="font-medium">Reason:</span> {event.reason}
                </div>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No Events Found</h3>
          <p className="text-gray-500">No attendance or leave events found for the selected filters.</p>
        </div>
      )}
    </div>
  );

  const EventModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">
              {selectedEvent?.type === 'attendance' ? 'Attendance' : 'Leave'} Details
            </h3>
            <button
              onClick={() => setShowEventModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>
        
        {selectedEvent && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Employee</label>
                <div className="mt-1 text-gray-900">{selectedEvent.employeeName}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Department</label>
                <div className="mt-1 text-gray-900">{selectedEvent.department}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <div className="mt-1 text-gray-900">{new Date(selectedEvent.date).toLocaleDateString()}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <div className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEventColor(selectedEvent)}`}>
                  {selectedEvent.status}
                </div>
              </div>
              {selectedEvent.checkIn && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check In</label>
                  <div className="mt-1 text-gray-900">{selectedEvent.checkIn}</div>
                </div>
              )}
              {selectedEvent.checkOut && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check Out</label>
                  <div className="mt-1 text-gray-900">{selectedEvent.checkOut}</div>
                </div>
              )}
              {selectedEvent.leaveType && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Leave Type</label>
                  <div className="mt-1 text-gray-900">{selectedEvent.leaveType}</div>
                </div>
              )}
            </div>
            
            {selectedEvent.reason && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Reason</label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg text-gray-900">{selectedEvent.reason}</div>
              </div>
            )}
          </div>
        )}
        
        <div className="p-6 border-t bg-gray-50">
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowEventModal(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Close
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Edit className="w-4 h-4 inline mr-2" />
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading calendar...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {renderCalendarHeader()}
      
      {calendarView === 'month' && renderMonthView()}
      {calendarView === 'agenda' && renderAgendaView()}
      
      {showEventModal && <EventModal />}
    </div>
  );
};

export default AttendanceCalendar; 