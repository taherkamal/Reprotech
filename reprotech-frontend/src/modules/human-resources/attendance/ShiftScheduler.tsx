import React, { useState, useEffect } from 'react';
import {
  Clock,
  Users,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Calendar,
  Settings,
  CheckCircle,
  AlertTriangle,
  Eye,
  UserCheck,
  Copy,
  Filter,
  Download
} from 'lucide-react';
import {
  ShiftRule,
  EmployeeShiftAssignment,
  ShiftType,
  PenaltyType,
  WorkingDay,
  DEFAULT_WORKING_DAYS
} from '../types/attendanceTypes';
import { attendanceService } from '../services/attendanceService';

interface ShiftSchedulerProps {
  onShiftAssigned?: (assignment: EmployeeShiftAssignment) => void;
}

const ShiftScheduler: React.FC<ShiftSchedulerProps> = ({ onShiftAssigned }) => {
  const [activeTab, setActiveTab] = useState<'shifts' | 'assignments'>('shifts');
  const [shiftRules, setShiftRules] = useState<ShiftRule[]>([]);
  const [assignments, setAssignments] = useState<EmployeeShiftAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showShiftForm, setShowShiftForm] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftRule | null>(null);
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);

  // Form states
  const [shiftForm, setShiftForm] = useState<Partial<ShiftRule>>({
    name: '',
    description: '',
    shiftType: 'Regular',
    startTime: '08:00',
    endTime: '17:00',
    breakDuration: 60,
    gracePeriodMins: 15,
    latePenaltyMins: 16,
    latePenaltyType: 'Warning',
    latePenaltyAmount: 0,
    overtimeThresholdMins: 30,
    overtimeRate: 1.5,
    workingDays: DEFAULT_WORKING_DAYS,
    isActive: true,
    requiresApproval: false,
    allowFlexTime: false,
    minWorkingHours: 8,
    maxWorkingHours: 10
  });

  const [assignmentForm, setAssignmentForm] = useState({
    employeeId: '',
    employeeName: '',
    shiftId: '',
    department: '',
    position: '',
    effectiveFrom: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const shifts = await attendanceService.getShiftRules();
      setShiftRules(shifts);
      // Load assignments would come from API
      setAssignments([]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveShift = async () => {
    try {
      if (editingShift) {
        await attendanceService.updateShiftRule(editingShift.id, shiftForm);
      } else {
        await attendanceService.createShiftRule(shiftForm as Omit<ShiftRule, 'id' | 'createdAt' | 'updatedAt'>);
      }
      
      await loadData();
      setShowShiftForm(false);
      setEditingShift(null);
      resetShiftForm();
    } catch (error) {
      console.error('Error saving shift:', error);
    }
  };

  const handleDeleteShift = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this shift rule?')) {
      await attendanceService.deleteShiftRule(id);
      await loadData();
    }
  };

  const handleAssignShift = async () => {
    try {
      const assignment = {
        ...assignmentForm,
        shiftName: shiftRules.find(s => s.id === assignmentForm.shiftId)?.name || '',
        isActive: true,
        assignedBy: 'HR-001'
      };
      
      await attendanceService.assignShiftToEmployee(assignment);
      
      if (onShiftAssigned) {
        onShiftAssigned(assignment as EmployeeShiftAssignment);
      }
      
      setShowAssignmentForm(false);
      resetAssignmentForm();
    } catch (error) {
      console.error('Error assigning shift:', error);
    }
  };

  const resetShiftForm = () => {
    setShiftForm({
      name: '',
      description: '',
      shiftType: 'Regular',
      startTime: '08:00',
      endTime: '17:00',
      breakDuration: 60,
      gracePeriodMins: 15,
      latePenaltyMins: 16,
      latePenaltyType: 'Warning',
      latePenaltyAmount: 0,
      overtimeThresholdMins: 30,
      overtimeRate: 1.5,
      workingDays: DEFAULT_WORKING_DAYS,
      isActive: true,
      requiresApproval: false,
      allowFlexTime: false,
      minWorkingHours: 8,
      maxWorkingHours: 10
    });
  };

  const resetAssignmentForm = () => {
    setAssignmentForm({
      employeeId: '',
      employeeName: '',
      shiftId: '',
      department: '',
      position: '',
      effectiveFrom: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  const editShift = (shift: ShiftRule) => {
    setEditingShift(shift);
    setShiftForm(shift);
    setShowShiftForm(true);
  };

  const getShiftTypeColor = (type: ShiftType) => {
    const colors = {
      Regular: 'bg-blue-100 text-blue-800',
      Night: 'bg-purple-100 text-purple-800',
      Weekend: 'bg-orange-100 text-orange-800',
      Holiday: 'bg-green-100 text-green-800',
      Flexible: 'bg-indigo-100 text-indigo-800',
      'Part-time': 'bg-yellow-100 text-yellow-800',
      'On-call': 'bg-red-100 text-red-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const calculateShiftDuration = (startTime: string, endTime: string, breakDuration: number) => {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    
    if (end < start) {
      end.setDate(end.getDate() + 1);
    }
    
    const totalMs = end.getTime() - start.getTime();
    const totalHours = totalMs / (1000 * 60 * 60);
    return totalHours - (breakDuration / 60);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Shift Scheduler</h2>
            <p className="text-gray-600">Create shift templates and assign to staff</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('shifts')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'shifts'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Clock className="w-4 h-4 inline mr-2" />
              Shift Rules
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'assignments'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Assignments
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'shifts' && (
          <div className="space-y-6">
            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowShiftForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Shift Rule</span>
                </button>
              </div>
              
              <div className="text-sm text-gray-600">
                {shiftRules.length} shift rules configured
              </div>
            </div>

            {/* Shift Rules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shiftRules.map((shift) => (
                <div key={shift.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{shift.name}</h3>
                      <p className="text-sm text-gray-600">{shift.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getShiftTypeColor(shift.shiftType)}`}>
                      {shift.shiftType}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Hours:</span>
                      <span className="font-medium">
                        {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">
                        {calculateShiftDuration(shift.startTime, shift.endTime, shift.breakDuration).toFixed(1)}h
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Grace Period:</span>
                      <span className="font-medium">{shift.gracePeriodMins} min</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Working Days:</span>
                      <span className="font-medium">{shift.workingDays.length} days</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 mt-4">
                    <div className={`flex-1 h-2 rounded-full ${shift.isActive ? 'bg-green-200' : 'bg-red-200'}`}>
                      <div className={`h-full rounded-full ${shift.isActive ? 'bg-green-500' : 'bg-red-500'} w-full`}></div>
                    </div>
                    <span className={`text-xs font-medium ${shift.isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {shift.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => editShift(shift)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit shift"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteShift(shift.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete shift"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      {shift.overtimeRate}x OT Rate
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="space-y-6">
            {/* Actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowAssignmentForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Assign Shift</span>
              </button>
              
              <div className="text-sm text-gray-600">
                {assignments.length} active assignments
              </div>
            </div>

            {/* Assignment Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Employee</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Shift</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Department</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Effective From</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {assignments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No shift assignments yet</p>
                        <p className="text-sm">Create your first assignment to get started</p>
                      </td>
                    </tr>
                  ) : (
                    assignments.map((assignment) => (
                      <tr key={assignment.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium text-gray-900">{assignment.employeeName}</div>
                            <div className="text-sm text-gray-500">{assignment.position}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-gray-900">{assignment.shiftName}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-gray-600">{assignment.department}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-gray-600">{assignment.effectiveFrom}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            assignment.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {assignment.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button className="text-gray-400 hover:text-gray-600">
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Shift Form Modal */}
      {showShiftForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingShift ? 'Edit Shift Rule' : 'Create New Shift Rule'}
              </h3>
              <button
                onClick={() => {
                  setShowShiftForm(false);
                  setEditingShift(null);
                  resetShiftForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Shift Name *
                  </label>
                  <input
                    type="text"
                    value={shiftForm.name || ''}
                    onChange={(e) => setShiftForm({ ...shiftForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Morning Shift"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Shift Type *
                  </label>
                  <select
                    value={shiftForm.shiftType || 'Regular'}
                    onChange={(e) => setShiftForm({ ...shiftForm, shiftType: e.target.value as ShiftType })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Night">Night Shift</option>
                    <option value="Weekend">Weekend</option>
                    <option value="Holiday">Holiday</option>
                    <option value="Flexible">Flexible</option>
                    <option value="Part-time">Part-time</option>
                    <option value="On-call">On-call</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={shiftForm.description || ''}
                  onChange={(e) => setShiftForm({ ...shiftForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe this shift..."
                />
              </div>

              {/* Time Settings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    value={shiftForm.startTime || ''}
                    onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Time *
                  </label>
                  <input
                    type="time"
                    value={shiftForm.endTime || ''}
                    onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Break Duration (min)
                  </label>
                  <input
                    type="number"
                    value={shiftForm.breakDuration || 0}
                    onChange={(e) => setShiftForm({ ...shiftForm, breakDuration: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                  />
                </div>
              </div>

              {/* Policy Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grace Period (min)
                  </label>
                  <input
                    type="number"
                    value={shiftForm.gracePeriodMins || 0}
                    onChange={(e) => setShiftForm({ ...shiftForm, gracePeriodMins: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Late Penalty After (min)
                  </label>
                  <input
                    type="number"
                    value={shiftForm.latePenaltyMins || 0}
                    onChange={(e) => setShiftForm({ ...shiftForm, latePenaltyMins: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Penalty Type
                  </label>
                  <select
                    value={shiftForm.latePenaltyType || 'Warning'}
                    onChange={(e) => setShiftForm({ ...shiftForm, latePenaltyType: e.target.value as PenaltyType })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="None">No Penalty</option>
                    <option value="Warning">Warning</option>
                    <option value="Deduction">Salary Deduction</option>
                    <option value="LeaveCut">Leave Cut</option>
                    <option value="Fine">Fine</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Overtime Rate (multiplier)
                  </label>
                  <input
                    type="number"
                    value={shiftForm.overtimeRate || 1.5}
                    onChange={(e) => setShiftForm({ ...shiftForm, overtimeRate: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                    step="0.1"
                  />
                </div>
              </div>

              {/* Working Days */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Working Days
                </label>
                <div className="grid grid-cols-7 gap-2">
                  {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                    <label key={day} className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shiftForm.workingDays?.includes(day as WorkingDay) || false}
                        onChange={(e) => {
                          const currentDays = shiftForm.workingDays || [];
                          if (e.target.checked) {
                            setShiftForm({ ...shiftForm, workingDays: [...currentDays, day as WorkingDay] });
                          } else {
                            setShiftForm({ ...shiftForm, workingDays: currentDays.filter(d => d !== day) });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{day.slice(0, 3)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div className="space-y-3">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={shiftForm.isActive || false}
                    onChange={(e) => setShiftForm({ ...shiftForm, isActive: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Active</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={shiftForm.allowFlexTime || false}
                    onChange={(e) => setShiftForm({ ...shiftForm, allowFlexTime: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Allow Flexible Time</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={shiftForm.requiresApproval || false}
                    onChange={(e) => setShiftForm({ ...shiftForm, requiresApproval: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Requires Manager Approval</span>
                </label>
              </div>
            </div>

            {/* Form Actions */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowShiftForm(false);
                  setEditingShift(null);
                  resetShiftForm();
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveShift}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{editingShift ? 'Update' : 'Create'} Shift</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assignment Form Modal */}
      {showAssignmentForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Assign Shift to Employee</h3>
              <button
                onClick={() => {
                  setShowAssignmentForm(false);
                  resetAssignmentForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Name *
                </label>
                <input
                  type="text"
                  value={assignmentForm.employeeName}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, employeeName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter employee name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID *
                </label>
                <input
                  type="text"
                  value={assignmentForm.employeeId}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, employeeId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., EMP-001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Shift *
                </label>
                <select
                  value={assignmentForm.shiftId}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, shiftId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a shift...</option>
                  {shiftRules.filter(s => s.isActive).map((shift) => (
                    <option key={shift.id} value={shift.id}>
                      {shift.name} ({formatTime(shift.startTime)} - {formatTime(shift.endTime)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={assignmentForm.department}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Veterinary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Position
                  </label>
                  <input
                    type="text"
                    value={assignmentForm.position}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Senior Veterinarian"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Effective From
                </label>
                <input
                  type="date"
                  value={assignmentForm.effectiveFrom}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, effectiveFrom: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={assignmentForm.notes}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Additional notes..."
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAssignmentForm(false);
                  resetAssignmentForm();
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignShift}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Assign Shift</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShiftScheduler; 