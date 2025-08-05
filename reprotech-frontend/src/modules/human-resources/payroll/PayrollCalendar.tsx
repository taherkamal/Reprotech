import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Bell, 
  Plus, 
  Edit3, 
  Trash2, 
  AlertTriangle, 
  CheckCircle, 
  X,
  Save,
  CalendarDays,
  Timer,
  DollarSign,
  Users,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { payrollService } from '../services/payrollService';
import { PayrollSchedule, PayrollNotification } from '../types/payrollTypes';

interface PayrollCalendarProps {
  onScheduleSelect?: (schedule: PayrollSchedule) => void;
  onRunPayroll?: (scheduleId: string) => void;
}

export const PayrollCalendar: React.FC<PayrollCalendarProps> = ({
  onScheduleSelect,
  onRunPayroll
}) => {
  const [schedules, setSchedules] = useState<PayrollSchedule[]>([]);
  const [notifications, setNotifications] = useState<PayrollNotification[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<PayrollSchedule | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<PayrollSchedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate] = useState(new Date());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [schedulesData] = await Promise.all([
        payrollService.getSchedules()
      ]);
      setSchedules(schedulesData);
      generateNotifications(schedulesData);
    } catch (error) {
      console.error('Error loading calendar data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateNotifications = (schedules: PayrollSchedule[]) => {
    const notifications: PayrollNotification[] = [];
    const today = new Date();
    
    schedules.forEach(schedule => {
      if (!schedule.isActive) return;

      const cutoffDate = new Date(schedule.cutoffDate);
      const paymentDate = new Date(schedule.paymentDate);
      const cutoffDiff = Math.ceil((cutoffDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const paymentDiff = Math.ceil((paymentDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // Cutoff reminder
      if (cutoffDiff <= schedule.cutoffReminderDays && cutoffDiff >= 0) {
        notifications.push({
          id: `cutoff-${schedule.id}`,
          type: 'CutoffReminder',
          title: 'Payroll Cutoff Approaching',
          message: `Payroll cutoff for "${schedule.name}" is in ${cutoffDiff} day(s) on ${cutoffDate.toLocaleDateString()}`,
          recipients: ['hr@reprotech.com', 'payroll@reprotech.com'],
          scheduledAt: today.toISOString(),
          status: 'Pending',
          priority: cutoffDiff <= 1 ? 'High' : 'Medium',
          scheduleId: schedule.id,
          actions: [
            { label: 'Run Payroll', type: 'Button', action: 'runPayroll' },
            { label: 'View Schedule', type: 'Link', url: `/payroll/schedules/${schedule.id}` }
          ]
        });
      }

      // Payment reminder
      if (paymentDiff <= schedule.paymentReminderDays && paymentDiff >= 0) {
        notifications.push({
          id: `payment-${schedule.id}`,
          type: 'PaymentReminder',
          title: 'Payroll Payment Due',
          message: `Payroll payment for "${schedule.name}" is due in ${paymentDiff} day(s) on ${paymentDate.toLocaleDateString()}`,
          recipients: ['finance@reprotech.com', 'payroll@reprotech.com'],
          scheduledAt: today.toISOString(),
          status: 'Pending',
          priority: paymentDiff <= 1 ? 'Critical' : 'High',
          scheduleId: schedule.id,
          actions: [
            { label: 'Process Payments', type: 'Button', action: 'processPayments' },
            { label: 'View Payroll', type: 'Link', url: `/payroll/entries` }
          ]
        });
      }
    });

    setNotifications(notifications);
  };

  const handleCreateSchedule = () => {
    setEditingSchedule(null);
    setIsFormOpen(true);
  };

  const handleEditSchedule = (schedule: PayrollSchedule) => {
    setEditingSchedule(schedule);
    setIsFormOpen(true);
  };

  const handleSaveSchedule = (scheduleData: Partial<PayrollSchedule>) => {
    // In a real implementation, this would call the API
    if (editingSchedule) {
      const updatedSchedules = schedules.map(schedule =>
        schedule.id === editingSchedule.id
          ? { ...schedule, ...scheduleData, updatedAt: new Date().toISOString() }
          : schedule
      );
      setSchedules(updatedSchedules);
    } else {
      const newSchedule: PayrollSchedule = {
        id: `SCH-${Date.now()}`,
        name: scheduleData.name || '',
        period: scheduleData.period || 'Monthly',
        startDate: scheduleData.startDate || '',
        endDate: scheduleData.endDate || '',
        cutoffDate: scheduleData.cutoffDate || '',
        paymentDate: scheduleData.paymentDate || '',
        isActive: scheduleData.isActive ?? true,
        cutoffReminderDays: scheduleData.cutoffReminderDays || 3,
        paymentReminderDays: scheduleData.paymentReminderDays || 1,
        includeWeekends: scheduleData.includeWeekends || false,
        includeHolidays: scheduleData.includeHolidays || false,
        autoGenerate: scheduleData.autoGenerate || false,
        autoApprove: scheduleData.autoApprove || false,
        createdAt: new Date().toISOString(),
        createdBy: 'current-user'
      };
      setSchedules([...schedules, newSchedule]);
    }
    setIsFormOpen(false);
    setEditingSchedule(null);
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    if (confirm('Are you sure you want to delete this schedule?')) {
      setSchedules(schedules.filter(schedule => schedule.id !== scheduleId));
    }
  };

  const handleScheduleSelect = (schedule: PayrollSchedule) => {
    setSelectedSchedule(schedule);
    onScheduleSelect?.(schedule);
  };

  const handleRunPayroll = (scheduleId: string) => {
    onRunPayroll?.(scheduleId);
  };

  const getDaysDifference = (date: string): number => {
    const targetDate = new Date(date);
    const today = new Date();
    return Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getStatusColor = (schedule: PayrollSchedule): string => {
    if (!schedule.isActive) return 'bg-gray-100 border-gray-300';
    
    const cutoffDays = getDaysDifference(schedule.cutoffDate);
    const paymentDays = getDaysDifference(schedule.paymentDate);
    
    if (cutoffDays <= 1 && cutoffDays >= 0) return 'bg-red-50 border-red-300';
    if (cutoffDays <= 3 && cutoffDays >= 0) return 'bg-yellow-50 border-yellow-300';
    if (paymentDays <= 1 && paymentDays >= 0) return 'bg-blue-50 border-blue-300';
    
    return 'bg-green-50 border-green-300';
  };

  const getStatusText = (schedule: PayrollSchedule): { text: string; color: string } => {
    if (!schedule.isActive) return { text: 'Inactive', color: 'text-gray-600' };
    
    const cutoffDays = getDaysDifference(schedule.cutoffDate);
    const paymentDays = getDaysDifference(schedule.paymentDate);
    
    if (cutoffDays <= 0) return { text: 'Cutoff Passed', color: 'text-red-600' };
    if (cutoffDays <= 1) return { text: 'Cutoff Tomorrow', color: 'text-red-600' };
    if (cutoffDays <= 3) return { text: `Cutoff in ${cutoffDays} days`, color: 'text-yellow-600' };
    if (paymentDays <= 1 && paymentDays >= 0) return { text: 'Payment Due', color: 'text-blue-600' };
    
    return { text: 'On Track', color: 'text-green-600' };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading payroll calendar...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payroll Calendar</h2>
          <p className="text-gray-600">Manage payroll schedules, cutoff dates, and payment deadlines</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={loadData} variant="secondary">
            <Clock className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button
            onClick={handleCreateSchedule}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Schedule
          </Button>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-5 w-5 text-orange-600" />
            <h3 className="font-medium text-gray-900">Upcoming Deadlines</h3>
            <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {notifications.length}
            </span>
          </div>
          
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div 
                key={notification.id} 
                className={`p-3 border rounded-lg ${
                  notification.priority === 'Critical' ? 'border-red-200 bg-red-50' :
                  notification.priority === 'High' ? 'border-orange-200 bg-orange-50' :
                  'border-yellow-200 bg-yellow-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {notification.type === 'CutoffReminder' ? (
                      <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <DollarSign className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-medium text-gray-900">{notification.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {notification.actions.map((action, index) => (
                      <Button
                        key={index}
                        size="sm"
                        variant={action.type === 'Button' ? 'primary' : 'secondary'}
                        onClick={() => {
                          if (action.action === 'runPayroll' && notification.scheduleId) {
                            handleRunPayroll(notification.scheduleId);
                          }
                        }}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Schedules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schedules.map((schedule) => {
          const status = getStatusText(schedule);
          return (
            <div 
              key={schedule.id} 
              className={`border-2 rounded-lg p-6 cursor-pointer transition-all hover:shadow-md ${getStatusColor(schedule)} ${
                selectedSchedule?.id === schedule.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => handleScheduleSelect(schedule)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    schedule.isActive ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    <Calendar className={`h-5 w-5 ${
                      schedule.isActive ? 'text-blue-600' : 'text-gray-400'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{schedule.name}</h3>
                    <p className="text-sm text-gray-600">{schedule.period}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditSchedule(schedule);
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSchedule(schedule.id);
                    }}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium ${status.color}`}>{status.text}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Cutoff Date:</span>
                  <span className="font-medium">{new Date(schedule.cutoffDate).toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Payment Date:</span>
                  <span className="font-medium">{new Date(schedule.paymentDate).toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Auto Generate:</span>
                  <span className={`font-medium ${schedule.autoGenerate ? 'text-green-600' : 'text-gray-600'}`}>
                    {schedule.autoGenerate ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>

              {schedule.isActive && getDaysDifference(schedule.cutoffDate) <= 3 && getDaysDifference(schedule.cutoffDate) >= 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRunPayroll(schedule.id);
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    size="sm"
                  >
                    <Timer className="h-4 w-4 mr-2" />
                    Run Payroll
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {schedules.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Payroll Schedules</h3>
          <p className="text-gray-600 mb-4">Create your first payroll schedule to get started.</p>
          <Button
            onClick={handleCreateSchedule}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Schedule
          </Button>
        </div>
      )}

      {/* Schedule Form Modal */}
      {isFormOpen && (
        <ScheduleFormModal
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveSchedule}
          editingSchedule={editingSchedule}
        />
      )}
    </div>
  );
};

// Schedule Form Modal Component
interface ScheduleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (schedule: Partial<PayrollSchedule>) => void;
  editingSchedule?: PayrollSchedule | null;
}

const ScheduleFormModal: React.FC<ScheduleFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSchedule
}) => {
  const [formData, setFormData] = useState({
    name: '',
    period: 'Monthly' as 'Monthly' | 'Biweekly' | 'Weekly',
    startDate: '',
    endDate: '',
    cutoffDate: '',
    paymentDate: '',
    isActive: true,
    cutoffReminderDays: 3,
    paymentReminderDays: 1,
    includeWeekends: false,
    includeHolidays: false,
    autoGenerate: false,
    autoApprove: false
  });

  useEffect(() => {
    if (editingSchedule) {
      setFormData({
        name: editingSchedule.name,
        period: editingSchedule.period,
        startDate: editingSchedule.startDate,
        endDate: editingSchedule.endDate,
        cutoffDate: editingSchedule.cutoffDate,
        paymentDate: editingSchedule.paymentDate,
        isActive: editingSchedule.isActive,
        cutoffReminderDays: editingSchedule.cutoffReminderDays,
        paymentReminderDays: editingSchedule.paymentReminderDays,
        includeWeekends: editingSchedule.includeWeekends,
        includeHolidays: editingSchedule.includeHolidays,
        autoGenerate: editingSchedule.autoGenerate,
        autoApprove: editingSchedule.autoApprove
      });
    } else {
      const today = new Date();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      const cutoff = new Date(today.getFullYear(), today.getMonth(), 25);
      const payment = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      setFormData({
        name: 'Monthly Payroll',
        period: 'Monthly',
        startDate: firstDay.toISOString().split('T')[0],
        endDate: lastDay.toISOString().split('T')[0],
        cutoffDate: cutoff.toISOString().split('T')[0],
        paymentDate: payment.toISOString().split('T')[0],
        isActive: true,
        cutoffReminderDays: 3,
        paymentReminderDays: 1,
        includeWeekends: false,
        includeHolidays: false,
        autoGenerate: false,
        autoApprove: false
      });
    }
  }, [editingSchedule]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {editingSchedule ? 'Edit Payroll Schedule' : 'Create Payroll Schedule'}
              </h2>
              <p className="text-sm text-gray-600">
                Configure payroll timing and automation settings
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schedule Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period
              </label>
              <select
                value={formData.period}
                onChange={(e) => setFormData(prev => ({ ...prev, period: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Monthly">Monthly</option>
                <option value="Biweekly">Biweekly</option>
                <option value="Weekly">Weekly</option>
              </select>
            </div>
          </div>

          {/* Date Configuration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period Start Date
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period End Date
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cutoff Date
              </label>
              <input
                type="date"
                value={formData.cutoffDate}
                onChange={(e) => setFormData(prev => ({ ...prev, cutoffDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Date
              </label>
              <input
                type="date"
                value={formData.paymentDate}
                onChange={(e) => setFormData(prev => ({ ...prev, paymentDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          {/* Reminder Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cutoff Reminder (Days)
              </label>
              <input
                type="number"
                value={formData.cutoffReminderDays}
                onChange={(e) => setFormData(prev => ({ ...prev, cutoffReminderDays: parseInt(e.target.value) }))}
                min="0"
                max="30"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Reminder (Days)
              </label>
              <input
                type="number"
                value={formData.paymentReminderDays}
                onChange={(e) => setFormData(prev => ({ ...prev, paymentReminderDays: parseInt(e.target.value) }))}
                min="0"
                max="30"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Configuration Options */}
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                Active Schedule
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoGenerate"
                checked={formData.autoGenerate}
                onChange={(e) => setFormData(prev => ({ ...prev, autoGenerate: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="autoGenerate" className="ml-2 text-sm text-gray-700">
                Auto-generate payroll on cutoff date
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoApprove"
                checked={formData.autoApprove}
                onChange={(e) => setFormData(prev => ({ ...prev, autoApprove: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="autoApprove" className="ml-2 text-sm text-gray-700">
                Auto-approve generated payroll
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="includeWeekends"
                checked={formData.includeWeekends}
                onChange={(e) => setFormData(prev => ({ ...prev, includeWeekends: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="includeWeekends" className="ml-2 text-sm text-gray-700">
                Include weekends in working days calculation
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="includeHolidays"
                checked={formData.includeHolidays}
                onChange={(e) => setFormData(prev => ({ ...prev, includeHolidays: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="includeHolidays" className="ml-2 text-sm text-gray-700">
                Include holidays in working days calculation
              </label>
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Save className="h-4 w-4 mr-2" />
            {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PayrollCalendar; 