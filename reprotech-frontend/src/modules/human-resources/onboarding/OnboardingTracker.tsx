import React, { useState } from 'react';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  User,
  Calendar,
  MessageSquare,
  Send
} from 'lucide-react';

interface OnboardingEmployee {
  id: string;
  name: string;
  position: string;
  department: string;
  startDate: string;
  progress: number;
  completedTasks: number;
  totalTasks: number;
  status: 'First Week' | 'Second Week' | 'Final Week' | 'Overdue';
  supervisor: string;
  recentActivity: string;
}

const OnboardingTracker: React.FC = () => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [reminderMessage, setReminderMessage] = useState('');

  const employees: OnboardingEmployee[] = [
    {
      id: '1',
      name: 'Layla Al-Saud',
      position: 'Laboratory Technician',
      department: 'Laboratory Operations',
      startDate: '2025-01-15',
      progress: 37.5,
      completedTasks: 3,
      totalTasks: 8,
      status: 'First Week',
      supervisor: 'Dr. Mohammed Al-Rashid',
      recentActivity: 'Completed employment contract and IT setup'
    },
    {
      id: '2',
      name: 'Ahmed Al-Rashid',
      position: 'Clinical Veterinarian',
      department: 'Clinical Services',
      startDate: '2025-01-08',
      progress: 85,
      completedTasks: 7,
      totalTasks: 8,
      status: 'Final Week',
      supervisor: 'Dr. Aisha Al-Qasimi',
      recentActivity: 'Attending final safety training session'
    },
    {
      id: '3',
      name: 'Fatima Al-Zahra',
      position: 'Research Assistant',
      department: 'Research & Development',
      startDate: '2025-01-10',
      progress: 25,
      completedTasks: 2,
      totalTasks: 8,
      status: 'Overdue',
      supervisor: 'Prof. Fatima Al-Mansouri',
      recentActivity: 'Missed lab equipment training - requires follow-up'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'First Week': return 'bg-blue-100 text-blue-800';
      case 'Second Week': return 'bg-yellow-100 text-yellow-800';
      case 'Final Week': return 'bg-green-100 text-green-800';
      case 'Overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-600';
    if (progress >= 50) return 'bg-yellow-600';
    return 'bg-blue-600';
  };

  const sendReminder = (employeeId: string) => {
    console.log(`Sending reminder to ${employeeId}: ${reminderMessage}`);
    setReminderMessage('');
    // Handle reminder sending logic here
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Onboarding Progress Tracker</h2>
        <p className="text-gray-600">Monitor progress and send automated reminders to employees and supervisors</p>
      </div>

      <div className="space-y-6">
        {employees.map((employee) => (
          <div key={employee.id} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{employee.name}</h3>
                  <p className="text-gray-600">{employee.position} • {employee.department}</p>
                  <p className="text-sm text-gray-500 flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Started {employee.startDate}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(employee.status)}`}>
                  {employee.status}
                </span>
                <button
                  onClick={() => setSelectedEmployee(selectedEmployee === employee.id ? null : employee.id)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{employee.completedTasks} of {employee.totalTasks} tasks completed ({employee.progress}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(employee.progress)}`}
                  style={{ width: `${employee.progress}%` }}
                ></div>
              </div>
            </div>

            {/* Task Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-700">Employment Contract</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-700">IT Equipment Setup</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-500" />
                <span className="text-sm text-gray-700">Safety Training</span>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <h4 className="text-sm font-medium text-gray-900 mb-1">Recent Activity</h4>
              <p className="text-sm text-gray-600">{employee.recentActivity}</p>
            </div>

            {/* Supervisor Info */}
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Supervisor: {employee.supervisor}</span>
              <div className="flex items-center space-x-2">
                {employee.status === 'Overdue' && (
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                )}
                <span>Last updated: 2 hours ago</span>
              </div>
            </div>

            {/* Reminder Section */}
            {selectedEmployee === employee.id && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Send Reminder</h4>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={reminderMessage}
                    onChange={(e) => setReminderMessage(e.target.value)}
                    placeholder="Enter reminder message..."
                    className="flex-1 px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={() => sendReminder(employee.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </div>
                <div className="mt-2 flex space-x-2">
                  <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">
                    Send to Employee
                  </button>
                  <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">
                    Send to Supervisor
                  </button>
                  <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">
                    Send to Both
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary Statistics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">3</div>
            <div className="text-sm text-gray-600">Active Employees</div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">49%</div>
            <div className="text-sm text-gray-600">Avg. Progress</div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">1</div>
            <div className="text-sm text-gray-600">Overdue</div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">12</div>
            <div className="text-sm text-gray-600">Days Avg.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTracker; 