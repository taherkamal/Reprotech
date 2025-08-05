// Smart Attendance Service
// Core service for attendance tracking, shift management, and automation

import {
  AttendanceRecord,
  ShiftRule,
  EmployeeShiftAssignment,
  AttendanceFilter,
  AttendanceResponse,
  AttendanceDashboardStats,
  AttendanceException,
  AttendancePenalty,
  MonthlyAttendanceSummary,
  BulkAttendanceRequest,
  AttendanceStatus,
  PenaltyType,
  WorkingDay,
  BiometricType,
  DEFAULT_WORKING_DAYS,
  ATTENDANCE_STATUS_COLORS
} from '../types/attendanceTypes';
import { notificationService } from './notificationService';
import { smartTriggerService } from './smartTriggerService';

export class AttendanceService {
  private static instance: AttendanceService;
  private attendanceRecords: Map<string, AttendanceRecord> = new Map();
  private shiftRules: Map<string, ShiftRule> = new Map();
  private employeeShifts: Map<string, EmployeeShiftAssignment> = new Map();
  private exceptions: Map<string, AttendanceException> = new Map();
  private penalties: Map<string, AttendancePenalty> = new Map();
  private subscribers: Set<(data: any) => void> = new Set();

  private constructor() {
    this.initializeMockData();
  }

  public static getInstance(): AttendanceService {
    if (!AttendanceService.instance) {
      AttendanceService.instance = new AttendanceService();
    }
    return AttendanceService.instance;
  }

  // Initialize mock data
  private initializeMockData(): void {
    this.initializeShiftRules();
    this.initializeEmployeeShifts();
    this.initializeAttendanceRecords();
    this.initializeExceptions();
  }

  private initializeShiftRules(): void {
    const mockShifts: ShiftRule[] = [
      {
        id: 'shift-regular-day',
        name: 'Regular Day Shift',
        description: 'Standard working hours for office staff',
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
        workingDays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        isActive: true,
        requiresApproval: false,
        allowFlexTime: true,
        minWorkingHours: 8,
        maxWorkingHours: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'HR-001'
      },
      {
        id: 'shift-night',
        name: 'Night Shift',
        description: 'Night shift for security and maintenance',
        shiftType: 'Night',
        startTime: '22:00',
        endTime: '06:00',
        breakDuration: 45,
        gracePeriodMins: 10,
        latePenaltyMins: 11,
        latePenaltyType: 'Deduction',
        latePenaltyAmount: 5,
        overtimeThresholdMins: 30,
        overtimeRate: 2.0,
        workingDays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        isActive: true,
        requiresApproval: true,
        allowFlexTime: false,
        minWorkingHours: 8,
        maxWorkingHours: 9,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'HR-001'
      },
      {
        id: 'shift-flexible',
        name: 'Flexible Hours',
        description: 'Flexible working hours for senior staff',
        shiftType: 'Flexible',
        startTime: '07:00',
        endTime: '18:00',
        breakDuration: 60,
        gracePeriodMins: 30,
        latePenaltyMins: 31,
        latePenaltyType: 'Warning',
        latePenaltyAmount: 0,
        overtimeThresholdMins: 60,
        overtimeRate: 1.5,
        workingDays: DEFAULT_WORKING_DAYS,
        isActive: true,
        requiresApproval: false,
        allowFlexTime: true,
        minWorkingHours: 7,
        maxWorkingHours: 12,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'HR-001'
      }
    ];

    mockShifts.forEach(shift => {
      this.shiftRules.set(shift.id, shift);
    });
  }

  private initializeEmployeeShifts(): void {
    const mockAssignments: EmployeeShiftAssignment[] = [
      {
        id: 'assignment-001',
        employeeId: 'EMP-001',
        employeeName: 'Ahmed Al-Mansouri',
        shiftId: 'shift-regular-day',
        shiftName: 'Regular Day Shift',
        department: 'Veterinary',
        position: 'Senior Veterinarian',
        effectiveFrom: '2024-01-01',
        isActive: true,
        assignedBy: 'HR-001',
        assignedAt: new Date().toISOString(),
        notes: 'Primary day shift assignment'
      },
      {
        id: 'assignment-002',
        employeeId: 'EMP-002',
        employeeName: 'Sarah Johnson',
        shiftId: 'shift-flexible',
        shiftName: 'Flexible Hours',
        department: 'Research',
        position: 'Lab Manager',
        effectiveFrom: '2024-01-01',
        isActive: true,
        assignedBy: 'HR-001',
        assignedAt: new Date().toISOString(),
        notes: 'Flexible hours for research coordination'
      },
      {
        id: 'assignment-003',
        employeeId: 'EMP-003',
        employeeName: 'Mohammed Hassan',
        shiftId: 'shift-night',
        shiftName: 'Night Shift',
        department: 'Security',
        position: 'Security Officer',
        effectiveFrom: '2024-01-01',
        isActive: true,
        assignedBy: 'HR-001',
        assignedAt: new Date().toISOString(),
        notes: 'Night security coverage'
      }
    ];

    mockAssignments.forEach(assignment => {
      this.employeeShifts.set(assignment.id, assignment);
    });
  }

  private initializeAttendanceRecords(): void {
    const today = new Date();
    const mockRecords: AttendanceRecord[] = [];

    // Generate records for the last 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      // Ahmed Al-Mansouri records
      mockRecords.push({
        id: `attendance-${dateStr}-EMP-001`,
        employeeId: 'EMP-001',
        employeeName: 'Ahmed Al-Mansouri',
        date: dateStr,
        shiftId: 'shift-regular-day',
        shiftName: 'Regular Day Shift',
        scheduledStartTime: '08:00',
        scheduledEndTime: '17:00',
        actualCheckIn: i === 0 ? '08:05' : '07:55',
        actualCheckOut: i === 0 ? '17:30' : '17:10',
        checkInMethod: 'Fingerprint',
        checkOutMethod: 'Fingerprint',
        status: i === 0 ? 'Late' : 'Present',
        totalHours: i === 0 ? 9.42 : 9.25,
        workingHours: i === 0 ? 8.42 : 8.25,
        breakHours: 1,
        overtimeHours: i === 0 ? 0.5 : 0.25,
        lateMinutes: i === 0 ? 5 : 0,
        earlyLeaveMinutes: 0,
        isLateExcused: false,
        isEarlyLeaveExcused: false,
        remarks: i === 0 ? 'Traffic delay' : '',
        penalties: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // Sarah Johnson records (flexible shift)
      if (i < 5) { // Working days only
        mockRecords.push({
          id: `attendance-${dateStr}-EMP-002`,
          employeeId: 'EMP-002',
          employeeName: 'Sarah Johnson',
          date: dateStr,
          shiftId: 'shift-flexible',
          shiftName: 'Flexible Hours',
          scheduledStartTime: '07:00',
          scheduledEndTime: '18:00',
          actualCheckIn: i === 1 ? '09:00' : '08:30',
          actualCheckOut: i === 1 ? '17:00' : '16:30',
          checkInMethod: 'Face',
          checkOutMethod: 'Face',
          status: 'Present',
          totalHours: i === 1 ? 8 : 8,
          workingHours: i === 1 ? 7 : 7,
          breakHours: 1,
          overtimeHours: 0,
          lateMinutes: 0,
          earlyLeaveMinutes: 0,
          isLateExcused: false,
          isEarlyLeaveExcused: false,
          remarks: '',
          penalties: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }

      // Mohammed Hassan (night shift) - weekend coverage
      if (i === 5 || i === 6) {
        mockRecords.push({
          id: `attendance-${dateStr}-EMP-003`,
          employeeId: 'EMP-003',
          employeeName: 'Mohammed Hassan',
          date: dateStr,
          shiftId: 'shift-night',
          shiftName: 'Night Shift',
          scheduledStartTime: '22:00',
          scheduledEndTime: '06:00',
          actualCheckIn: '21:55',
          actualCheckOut: '06:05',
          checkInMethod: 'Card',
          checkOutMethod: 'Card',
          status: 'Present',
          totalHours: 8.17,
          workingHours: 7.42,
          breakHours: 0.75,
          overtimeHours: 0.17,
          lateMinutes: 0,
          earlyLeaveMinutes: 0,
          isLateExcused: false,
          isEarlyLeaveExcused: false,
          remarks: 'Weekend security coverage',
          penalties: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    }

    mockRecords.forEach(record => {
      this.attendanceRecords.set(record.id, record);
    });
  }

  private initializeExceptions(): void {
    const mockExceptions: AttendanceException[] = [
      {
        id: 'exception-001',
        employeeId: 'EMP-004',
        employeeName: 'Fatima Al-Zahra',
        date: new Date().toISOString().split('T')[0],
        exceptionType: 'Missing_CheckOut',
        description: 'Employee forgot to check out yesterday',
        severity: 'Medium',
        status: 'Open',
        reportedAt: new Date().toISOString(),
        reportedBy: 'SYSTEM'
      },
      {
        id: 'exception-002',
        employeeId: 'EMP-005',
        employeeName: 'Omar Al-Rashid',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        exceptionType: 'Location_Mismatch',
        description: 'Check-in from unusual location (5km from office)',
        severity: 'High',
        status: 'Investigating',
        reportedAt: new Date().toISOString(),
        reportedBy: 'SYSTEM',
        assignedTo: 'HR-001'
      }
    ];

    mockExceptions.forEach(exception => {
      this.exceptions.set(exception.id, exception);
    });
  }

  // Attendance Record Management
  public async getAttendanceRecords(filter?: AttendanceFilter): Promise<AttendanceResponse> {
    let records = Array.from(this.attendanceRecords.values());

    // Apply filters
    if (filter) {
      if (filter.employeeIds?.length) {
        records = records.filter(r => filter.employeeIds!.includes(r.employeeId));
      }
      if (filter.departments?.length) {
        const employeeShifts = Array.from(this.employeeShifts.values());
        const employeeIds = employeeShifts
          .filter(s => filter.departments!.includes(s.department))
          .map(s => s.employeeId);
        records = records.filter(r => employeeIds.includes(r.employeeId));
      }
      if (filter.startDate && filter.endDate) {
        records = records.filter(r => r.date >= filter.startDate! && r.date <= filter.endDate!);
      }
      if (filter.statuses?.length) {
        records = records.filter(r => filter.statuses!.includes(r.status));
      }
      if (filter.shiftIds?.length) {
        records = records.filter(r => filter.shiftIds!.includes(r.shiftId));
      }
      if (filter.isLate !== undefined) {
        records = records.filter(r => filter.isLate ? r.lateMinutes > 0 : r.lateMinutes === 0);
      }
      if (filter.isOvertime !== undefined) {
        records = records.filter(r => filter.isOvertime ? r.overtimeHours > 0 : r.overtimeHours === 0);
      }
    }

    // Sort by date and time
    records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const summary = {
      total: records.length,
      present: records.filter(r => r.status === 'Present').length,
      absent: records.filter(r => r.status === 'Absent').length,
      late: records.filter(r => r.status === 'Late').length,
      onLeave: records.filter(r => r.status === 'Leave').length
    };

    return {
      records,
      summary,
      pagination: {
        page: 1,
        limit: records.length,
        totalPages: 1,
        hasMore: false
      }
    };
  }

  public async createAttendanceRecord(record: Partial<AttendanceRecord>): Promise<AttendanceRecord> {
    const id = `attendance-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newRecord: AttendanceRecord = {
      id,
      employeeId: record.employeeId!,
      employeeName: record.employeeName!,
      date: record.date!,
      shiftId: record.shiftId!,
      shiftName: record.shiftName!,
      scheduledStartTime: record.scheduledStartTime!,
      scheduledEndTime: record.scheduledEndTime!,
      actualCheckIn: record.actualCheckIn,
      actualCheckOut: record.actualCheckOut,
      checkInMethod: record.checkInMethod || 'Manual',
      checkOutMethod: record.checkOutMethod || 'Manual',
      status: record.status || 'Present',
      totalHours: record.totalHours || 0,
      workingHours: record.workingHours || 0,
      breakHours: record.breakHours || 0,
      overtimeHours: record.overtimeHours || 0,
      lateMinutes: record.lateMinutes || 0,
      earlyLeaveMinutes: record.earlyLeaveMinutes || 0,
      isLateExcused: record.isLateExcused || false,
      isEarlyLeaveExcused: record.isEarlyLeaveExcused || false,
      remarks: record.remarks,
      penalties: record.penalties || [],
      location: record.location,
      deviceInfo: record.deviceInfo,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Evaluate attendance with rules
    await this.evaluateAttendanceRecord(newRecord);

    this.attendanceRecords.set(id, newRecord);
    this.notifySubscribers();

    return newRecord;
  }

  public async updateAttendanceRecord(id: string, updates: Partial<AttendanceRecord>): Promise<void> {
    const record = this.attendanceRecords.get(id);
    if (record) {
      const updatedRecord = { ...record, ...updates, updatedAt: new Date().toISOString() };
      
      // Re-evaluate if status or times changed
      if (updates.status || updates.actualCheckIn || updates.actualCheckOut) {
        await this.evaluateAttendanceRecord(updatedRecord);
      }

      this.attendanceRecords.set(id, updatedRecord);
      this.notifySubscribers();
    }
  }

  public async deleteAttendanceRecord(id: string): Promise<void> {
    this.attendanceRecords.delete(id);
    this.notifySubscribers();
  }

  // Shift Rule Management
  public async getShiftRules(): Promise<ShiftRule[]> {
    return Array.from(this.shiftRules.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  public async createShiftRule(rule: Omit<ShiftRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<ShiftRule> {
    const id = `shift-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newRule: ShiftRule = {
      ...rule,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.shiftRules.set(id, newRule);
    this.notifySubscribers();

    return newRule;
  }

  public async updateShiftRule(id: string, updates: Partial<ShiftRule>): Promise<void> {
    const rule = this.shiftRules.get(id);
    if (rule) {
      const updatedRule = { ...rule, ...updates, updatedAt: new Date().toISOString() };
      this.shiftRules.set(id, updatedRule);
      this.notifySubscribers();
    }
  }

  public async deleteShiftRule(id: string): Promise<void> {
    this.shiftRules.delete(id);
    this.notifySubscribers();
  }

  // Employee Shift Assignment
  public async assignShiftToEmployee(assignment: Omit<EmployeeShiftAssignment, 'id' | 'assignedAt'>): Promise<void> {
    const id = `assignment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newAssignment: EmployeeShiftAssignment = {
      ...assignment,
      id,
      assignedAt: new Date().toISOString()
    };

    this.employeeShifts.set(id, newAssignment);
    this.notifySubscribers();

    // Send notification to employee
    await notificationService.createNotification({
      title: 'Shift Assignment Updated',
      message: `You have been assigned to ${assignment.shiftName} shift effective from ${assignment.effectiveFrom}.`,
      recipientId: assignment.employeeId,
      type: 'System',
      priority: 'Medium',
      actionRequired: false,
      tags: ['shift', 'assignment']
    });
  }

  // Attendance Evaluation and Rules
  private async evaluateAttendanceRecord(record: AttendanceRecord): Promise<void> {
    const shiftRule = this.shiftRules.get(record.shiftId);
    if (!shiftRule) return;

    // Calculate working hours
    if (record.actualCheckIn && record.actualCheckOut) {
      const checkIn = new Date(`${record.date}T${record.actualCheckIn}`);
      const checkOut = new Date(`${record.date}T${record.actualCheckOut}`);
      
      if (record.actualCheckOut < record.actualCheckIn) {
        // Handle overnight shifts
        checkOut.setDate(checkOut.getDate() + 1);
      }

      const totalMs = checkOut.getTime() - checkIn.getTime();
      record.totalHours = Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100;
      record.workingHours = Math.max(0, record.totalHours - (record.breakHours || 0));
    }

    // Evaluate lateness
    if (record.actualCheckIn) {
      const scheduledStart = new Date(`${record.date}T${record.scheduledStartTime}`);
      const actualStart = new Date(`${record.date}T${record.actualCheckIn}`);
      
      if (actualStart > scheduledStart) {
        record.lateMinutes = Math.round((actualStart.getTime() - scheduledStart.getTime()) / (1000 * 60));
        
        if (record.lateMinutes > shiftRule.gracePeriodMins) {
          record.status = 'Late';
          
          // Apply penalty if beyond penalty threshold
          if (record.lateMinutes >= shiftRule.latePenaltyMins) {
            await this.applyLatePenalty(record, shiftRule);
          }
        }
      }
    }

    // Evaluate overtime
    const scheduledHours = this.calculateScheduledHours(shiftRule);
    if (record.workingHours > (scheduledHours + (shiftRule.overtimeThresholdMins / 60))) {
      record.overtimeHours = record.workingHours - scheduledHours;
      
      if (record.status === 'Present') {
        record.status = 'Overtime';
      }
    }

    // Check for missing check-in/out
    if (!record.actualCheckIn || !record.actualCheckOut) {
      await this.createException(record, 
        !record.actualCheckIn ? 'Missing_CheckIn' : 'Missing_CheckOut',
        `Missing ${!record.actualCheckIn ? 'check-in' : 'check-out'} for ${record.employeeName}`
      );
    }
  }

  private calculateScheduledHours(shiftRule: ShiftRule): number {
    const start = new Date(`2000-01-01T${shiftRule.startTime}`);
    const end = new Date(`2000-01-01T${shiftRule.endTime}`);
    
    if (end < start) {
      end.setDate(end.getDate() + 1);
    }
    
    const totalMs = end.getTime() - start.getTime();
    const totalHours = totalMs / (1000 * 60 * 60);
    return totalHours - (shiftRule.breakDuration / 60);
  }

  private async applyLatePenalty(record: AttendanceRecord, shiftRule: ShiftRule): Promise<void> {
    if (shiftRule.latePenaltyType === 'None') return;

    const penalty: AttendancePenalty = {
      id: `penalty-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      attendanceId: record.id,
      employeeId: record.employeeId,
      penaltyType: shiftRule.latePenaltyType,
      reason: `Late arrival by ${record.lateMinutes} minutes`,
      amount: shiftRule.latePenaltyAmount,
      deductFromSalary: shiftRule.latePenaltyType === 'Deduction' || shiftRule.latePenaltyType === 'Fine',
      deductFromLeaves: shiftRule.latePenaltyType === 'LeaveCut' ? 0.5 : 0,
      appliedDate: new Date().toISOString(),
      appliedBy: 'SYSTEM',
      isActive: true
    };

    record.penalties.push(penalty);
    this.penalties.set(penalty.id, penalty);

    // Send notification
    await smartTriggerService.onAttendancePenalty({
      employeeId: record.employeeId,
      employeeName: record.employeeName,
      penaltyType: shiftRule.latePenaltyType,
      reason: penalty.reason,
      amount: shiftRule.latePenaltyAmount,
      date: record.date
    });
  }

  private async createException(record: AttendanceRecord, type: AttendanceException['exceptionType'], description: string): Promise<void> {
    const exception: AttendanceException = {
      id: `exception-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      employeeId: record.employeeId,
      employeeName: record.employeeName,
      date: record.date,
      exceptionType: type,
      description,
      severity: type === 'Missing_CheckOut' ? 'Medium' : 'High',
      status: 'Open',
      reportedAt: new Date().toISOString(),
      reportedBy: 'SYSTEM'
    };

    this.exceptions.set(exception.id, exception);
  }

  // Dashboard Statistics
  public async getDashboardStats(): Promise<AttendanceDashboardStats> {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().substring(0, 7);
    
    const allRecords = Array.from(this.attendanceRecords.values());
    const todayRecords = allRecords.filter(r => r.date === today);
    const monthRecords = allRecords.filter(r => r.date.startsWith(thisMonth));

    // Calculate today's stats
    const totalEmployees = new Set(allRecords.map(r => r.employeeId)).size;
    const todayStats = {
      totalEmployees,
      present: todayRecords.filter(r => r.status === 'Present' || r.status === 'Overtime').length,
      absent: todayRecords.filter(r => r.status === 'Absent').length,
      late: todayRecords.filter(r => r.status === 'Late').length,
      onLeave: todayRecords.filter(r => r.status === 'Leave').length,
      notCheckedIn: Math.max(0, totalEmployees - todayRecords.length),
      onTime: todayRecords.filter(r => r.lateMinutes === 0 && r.status === 'Present').length,
      overtime: todayRecords.filter(r => r.overtimeHours > 0).length
    };

    // Calculate month stats
    const monthStats = {
      averageAttendance: monthRecords.length > 0 ? 
        (monthRecords.filter(r => r.status === 'Present' || r.status === 'Late').length / monthRecords.length) * 100 : 0,
      totalLateInstances: monthRecords.filter(r => r.status === 'Late').length,
      totalAbsences: monthRecords.filter(r => r.status === 'Absent').length,
      totalOvertimeHours: monthRecords.reduce((sum, r) => sum + r.overtimeHours, 0),
      perfectAttendanceEmployees: this.calculatePerfectAttendanceEmployees(monthRecords)
    };

    return {
      today: todayStats,
      thisMonth: monthStats,
      trends: {
        attendanceByDay: this.calculateAttendanceTrends(allRecords),
        departmentAttendance: this.calculateDepartmentAttendance(allRecords),
        latenessTrends: this.calculateLatenessTrends(allRecords)
      }
    };
  }

  private calculatePerfectAttendanceEmployees(records: AttendanceRecord[]): number {
    const employeeRecords = new Map<string, AttendanceRecord[]>();
    
    records.forEach(record => {
      if (!employeeRecords.has(record.employeeId)) {
        employeeRecords.set(record.employeeId, []);
      }
      employeeRecords.get(record.employeeId)!.push(record);
    });

    let perfectEmployees = 0;
    employeeRecords.forEach((empRecords) => {
      const hasPerfectAttendance = empRecords.every(r => 
        (r.status === 'Present' || r.status === 'Overtime') && 
        r.lateMinutes === 0 && 
        r.penalties.length === 0
      );
      if (hasPerfectAttendance) perfectEmployees++;
    });

    return perfectEmployees;
  }

  private calculateAttendanceTrends(records: AttendanceRecord[]): Array<{ date: string; present: number; absent: number; late: number; }> {
    const trends = new Map<string, { present: number; absent: number; late: number; }>();
    
    records.forEach(record => {
      if (!trends.has(record.date)) {
        trends.set(record.date, { present: 0, absent: 0, late: 0 });
      }
      
      const trend = trends.get(record.date)!;
      if (record.status === 'Present' || record.status === 'Overtime') trend.present++;
      else if (record.status === 'Absent') trend.absent++;
      else if (record.status === 'Late') trend.late++;
    });

    return Array.from(trends.entries())
      .map(([date, stats]) => ({ date, ...stats }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7); // Last 7 days
  }

  private calculateDepartmentAttendance(records: AttendanceRecord[]): Array<{ department: string; attendance: number; employees: number; }> {
    const deptStats = new Map<string, { total: number; present: number; employees: Set<string> }>();
    
    records.forEach(record => {
      const assignment = Array.from(this.employeeShifts.values())
        .find(s => s.employeeId === record.employeeId);
      
      if (assignment) {
        const dept = assignment.department;
        if (!deptStats.has(dept)) {
          deptStats.set(dept, { total: 0, present: 0, employees: new Set() });
        }
        
        const stats = deptStats.get(dept)!;
        stats.total++;
        stats.employees.add(record.employeeId);
        if (record.status === 'Present' || record.status === 'Late' || record.status === 'Overtime') {
          stats.present++;
        }
      }
    });

    return Array.from(deptStats.entries()).map(([department, stats]) => ({
      department,
      attendance: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0,
      employees: stats.employees.size
    }));
  }

  private calculateLatenessTrends(records: AttendanceRecord[]): Array<{ week: string; averageLateMinutes: number; lateEmployees: number; }> {
    // Simplified week calculation for demo
    const weekStats = new Map<string, { totalLateMinutes: number; lateCount: number; }>();
    
    records.filter(r => r.status === 'Late').forEach(record => {
      const week = `Week ${Math.ceil(parseInt(record.date.split('-')[2]) / 7)}`;
      if (!weekStats.has(week)) {
        weekStats.set(week, { totalLateMinutes: 0, lateCount: 0 });
      }
      
      const stats = weekStats.get(week)!;
      stats.totalLateMinutes += record.lateMinutes;
      stats.lateCount++;
    });

    return Array.from(weekStats.entries()).map(([week, stats]) => ({
      week,
      averageLateMinutes: stats.lateCount > 0 ? Math.round(stats.totalLateMinutes / stats.lateCount) : 0,
      lateEmployees: stats.lateCount
    }));
  }

  // Exceptions Management
  public async getExceptions(): Promise<AttendanceException[]> {
    return Array.from(this.exceptions.values())
      .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
  }

  public async resolveException(id: string, resolution: string, notes?: string): Promise<void> {
    const exception = this.exceptions.get(id);
    if (exception) {
      exception.status = 'Resolved';
      exception.resolvedAt = new Date().toISOString();
      exception.resolution = resolution;
      exception.resolutionNotes = notes;
      this.exceptions.set(id, exception);
      this.notifySubscribers();
    }
  }

  // Integration Methods
  public async syncWithPayroll(month: string): Promise<any> {
    const monthRecords = Array.from(this.attendanceRecords.values())
      .filter(r => r.date.startsWith(month));

    const payrollData = new Map<string, any>();
    
    monthRecords.forEach(record => {
      if (!payrollData.has(record.employeeId)) {
        payrollData.set(record.employeeId, {
          employeeId: record.employeeId,
          regularHours: 0,
          overtimeHours: 0,
          absentDays: 0,
          latePenalties: 0,
          attendanceBonus: 0
        });
      }
      
      const data = payrollData.get(record.employeeId);
      data.regularHours += record.workingHours;
      data.overtimeHours += record.overtimeHours;
      if (record.status === 'Absent') data.absentDays++;
      data.latePenalties += record.penalties.filter(p => p.deductFromSalary).length;
    });

    return Array.from(payrollData.values());
  }

  // Real-time Updates
  public subscribeToUpdates(callback: (data: any) => void): void {
    this.subscribers.add(callback);
  }

  public unsubscribeFromUpdates(callback: (data: any) => void): void {
    this.subscribers.delete(callback);
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => {
      callback({
        attendanceRecords: Array.from(this.attendanceRecords.values()),
        shiftRules: Array.from(this.shiftRules.values()),
        exceptions: Array.from(this.exceptions.values())
      });
    });
  }

  // Utility Methods
  public async bulkImportAttendance(request: BulkAttendanceRequest): Promise<void> {
    for (const recordData of request.records) {
      const employeeShift = Array.from(this.employeeShifts.values())
        .find(s => s.employeeId === recordData.employeeId && s.isActive);
      
      if (employeeShift) {
        const shiftRule = this.shiftRules.get(employeeShift.shiftId);
        if (shiftRule) {
          await this.createAttendanceRecord({
            ...recordData,
            shiftId: employeeShift.shiftId,
            shiftName: employeeShift.shiftName,
            employeeName: employeeShift.employeeName,
            scheduledStartTime: shiftRule.startTime,
            scheduledEndTime: shiftRule.endTime,
            checkInMethod: 'Manual',
            checkOutMethod: 'Manual'
          });
        }
      }
    }
  }

  public async generateMonthlyReport(month: string): Promise<MonthlyAttendanceSummary[]> {
    const records = Array.from(this.attendanceRecords.values())
      .filter(r => r.date.startsWith(month));
    
    const employeeMap = new Map<string, MonthlyAttendanceSummary>();
    
    records.forEach(record => {
      if (!employeeMap.has(record.employeeId)) {
        employeeMap.set(record.employeeId, {
          id: `summary-${month}-${record.employeeId}`,
          employeeId: record.employeeId,
          employeeName: record.employeeName,
          month,
          totalWorkingDays: 0,
          totalPresentDays: 0,
          totalAbsentDays: 0,
          totalLateDays: 0,
          totalHalfDays: 0,
          totalLeaveDays: 0,
          totalOvertimeHours: 0,
          totalWorkingHours: 0,
          attendancePercentage: 0,
          totalLateMinutes: 0,
          totalPenalties: 0,
          salaryDeductions: 0,
          leaveDeductions: 0,
          perfectAttendanceDays: 0,
          consecutiveAbsences: 0,
          averageCheckInTime: '00:00',
          averageCheckOutTime: '00:00',
          status: 'Draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      
      const summary = employeeMap.get(record.employeeId)!;
      summary.totalWorkingDays++;
      summary.totalWorkingHours += record.workingHours;
      summary.totalOvertimeHours += record.overtimeHours;
      summary.totalLateMinutes += record.lateMinutes;
      summary.totalPenalties += record.penalties.length;
      
      switch (record.status) {
        case 'Present':
        case 'Overtime':
          summary.totalPresentDays++;
          break;
        case 'Absent':
          summary.totalAbsentDays++;
          break;
        case 'Late':
          summary.totalLateDays++;
          summary.totalPresentDays++;
          break;
        case 'Leave':
          summary.totalLeaveDays++;
          break;
        case 'Half-day':
          summary.totalHalfDays++;
          break;
      }
    });

    // Calculate percentages and averages
    employeeMap.forEach(summary => {
      if (summary.totalWorkingDays > 0) {
        summary.attendancePercentage = Math.round(
          ((summary.totalPresentDays + summary.totalLateDays) / summary.totalWorkingDays) * 100
        );
      }
    });

    return Array.from(employeeMap.values());
  }
}

// Export singleton instance
export const attendanceService = AttendanceService.getInstance(); 