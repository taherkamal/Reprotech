// Smart Trigger Service for HR Notifications
// Automatically creates notifications when HR workflow events occur

import { notificationService } from './notificationService';
import { 
  CreateNotificationRequest,
  NotificationType,
  NotificationPriority 
} from '../types/notificationTypes';

export class SmartTriggerService {
  private static instance: SmartTriggerService;

  private constructor() {}

  public static getInstance(): SmartTriggerService {
    if (!SmartTriggerService.instance) {
      SmartTriggerService.instance = new SmartTriggerService();
    }
    return SmartTriggerService.instance;
  }

  // Leave Request Triggers
  public async onLeaveRequestSubmitted(data: {
    requestId: string;
    employeeId: string;
    employeeName: string;
    managerId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
  }): Promise<void> {
    // Notify manager about new leave request
    await notificationService.createNotification({
      title: 'New Leave Request Requires Approval',
      message: `${data.employeeName} has submitted a ${data.leaveType} request from ${data.startDate} to ${data.endDate}.`,
      recipientId: data.managerId,
      type: 'Leave',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/leave/requests/${data.requestId}`,
      actionLabel: 'Review Request',
      relatedEntityId: data.requestId,
      relatedEntityType: 'leave_request',
      tags: ['leave', 'approval_required']
    });

    // Notify employee about submission confirmation
    await notificationService.createNotification({
      title: 'Leave Request Submitted',
      message: `Your ${data.leaveType} request has been submitted successfully and is pending manager approval.`,
      recipientId: data.employeeId,
      type: 'Leave',
      priority: 'Low',
      actionRequired: false,
      relatedEntityId: data.requestId,
      relatedEntityType: 'leave_request',
      tags: ['leave', 'confirmation']
    });
  }

  public async onLeaveRequestApproved(data: {
    requestId: string;
    employeeId: string;
    employeeName: string;
    managerId: string;
    managerName: string;
    leaveType: string;
    startDate: string;
    endDate: string;
  }): Promise<void> {
    // Notify employee about approval
    await notificationService.createNotification({
      title: 'Leave Request Approved ✅',
      message: `Your ${data.leaveType} request from ${data.startDate} to ${data.endDate} has been approved by ${data.managerName}.`,
      recipientId: data.employeeId,
      type: 'Leave',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/leave/requests/${data.requestId}`,
      actionLabel: 'View Details',
      relatedEntityId: data.requestId,
      relatedEntityType: 'leave_request',
      tags: ['leave', 'approved']
    });

    // Notify HR about approved leave
    await notificationService.createNotification({
      title: 'Leave Request Approved - Calendar Update',
      message: `${data.employeeName}'s ${data.leaveType} request has been approved and should be added to the leave calendar.`,
      recipientId: 'HR-001', // Default HR user
      type: 'Leave',
      priority: 'Low',
      actionRequired: true,
      actionUrl: `/hr/leave/calendar`,
      actionLabel: 'Update Calendar',
      relatedEntityId: data.requestId,
      relatedEntityType: 'leave_request',
      tags: ['leave', 'calendar_update']
    });
  }

  public async onLeaveRequestRejected(data: {
    requestId: string;
    employeeId: string;
    employeeName: string;
    managerId: string;
    managerName: string;
    leaveType: string;
    rejectionReason: string;
  }): Promise<void> {
    // Notify employee about rejection
    await notificationService.createNotification({
      title: 'Leave Request Rejected',
      message: `Your ${data.leaveType} request has been rejected by ${data.managerName}. Reason: ${data.rejectionReason}`,
      recipientId: data.employeeId,
      type: 'Leave',
      priority: 'High',
      actionRequired: true,
      actionUrl: `/hr/leave/requests/${data.requestId}`,
      actionLabel: 'View Details',
      relatedEntityId: data.requestId,
      relatedEntityType: 'leave_request',
      tags: ['leave', 'rejected']
    });
  }

  // Expense Claim Triggers
  public async onExpenseClaimSubmitted(data: {
    claimId: string;
    employeeId: string;
    employeeName: string;
    managerId: string;
    amount: number;
    category: string;
    description: string;
  }): Promise<void> {
    // Notify manager for approval
    await notificationService.createNotification({
      title: 'New Expense Claim Requires Review',
      message: `${data.employeeName} has submitted a ${data.category} expense claim for $${data.amount}.`,
      recipientId: data.managerId,
      type: 'Claim',
      priority: data.amount > 1000 ? 'High' : 'Medium',
      actionRequired: true,
      actionUrl: `/hr/claims/review/${data.claimId}`,
      actionLabel: 'Review Claim',
      relatedEntityId: data.claimId,
      relatedEntityType: 'expense_claim',
      tags: ['expense', 'approval_required', data.amount > 1000 ? 'high_value' : 'standard']
    });

    // Notify Finance if high value
    if (data.amount > 5000) {
      await notificationService.createNotification({
        title: 'High-Value Expense Claim Submitted',
        message: `A high-value expense claim ($${data.amount}) has been submitted by ${data.employeeName} and requires finance review.`,
        recipientId: 'FINANCE-001', // Default Finance user
        type: 'Claim',
        priority: 'High',
        actionRequired: true,
        actionUrl: `/hr/claims/review/${data.claimId}`,
        actionLabel: 'Finance Review',
        relatedEntityId: data.claimId,
        relatedEntityType: 'expense_claim',
        tags: ['expense', 'high_value', 'finance_review']
      });
    }

    // Confirmation to employee
    await notificationService.createNotification({
      title: 'Expense Claim Submitted',
      message: `Your ${data.category} expense claim for $${data.amount} has been submitted and is pending approval.`,
      recipientId: data.employeeId,
      type: 'Claim',
      priority: 'Low',
      actionRequired: false,
      relatedEntityId: data.claimId,
      relatedEntityType: 'expense_claim',
      tags: ['expense', 'confirmation']
    });
  }

  public async onExpenseClaimApproved(data: {
    claimId: string;
    employeeId: string;
    employeeName: string;
    amount: number;
    approverName: string;
  }): Promise<void> {
    // Notify employee
    await notificationService.createNotification({
      title: 'Expense Claim Approved ✅',
      message: `Your expense claim for $${data.amount} has been approved by ${data.approverName} and will be processed for payment.`,
      recipientId: data.employeeId,
      type: 'Claim',
      priority: 'Medium',
      actionRequired: false,
      relatedEntityId: data.claimId,
      relatedEntityType: 'expense_claim',
      tags: ['expense', 'approved']
    });

    // Notify Finance for payment processing
    await notificationService.createNotification({
      title: 'Process Approved Expense Claim Payment',
      message: `Expense claim for ${data.employeeName} ($${data.amount}) has been approved and is ready for payment processing.`,
      recipientId: 'FINANCE-001',
      type: 'Claim',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/finance/payments/process/${data.claimId}`,
      actionLabel: 'Process Payment',
      relatedEntityId: data.claimId,
      relatedEntityType: 'expense_claim',
      tags: ['expense', 'payment_required']
    });
  }

  // Contract Triggers
  public async onContractExpiryWarning(data: {
    contractId: string;
    employeeId: string;
    employeeName: string;
    managerId: string;
    expiryDate: string;
    daysUntilExpiry: number;
  }): Promise<void> {
    const priority: NotificationPriority = data.daysUntilExpiry <= 15 ? 'Critical' : 
                                          data.daysUntilExpiry <= 30 ? 'High' : 'Medium';

    // Notify employee
    await notificationService.createNotification({
      title: 'Contract Expiry Warning ⚠️',
      message: `Your employment contract expires in ${data.daysUntilExpiry} days (${data.expiryDate}). Please contact HR for renewal.`,
      recipientId: data.employeeId,
      type: 'Contract',
      priority,
      actionRequired: true,
      actionUrl: `/hr/contracts/renew/${data.contractId}`,
      actionLabel: 'Contact HR',
      relatedEntityId: data.contractId,
      relatedEntityType: 'contract',
      tags: ['contract', 'expiry', 'urgent'],
      expiresAt: data.expiryDate
    });

    // Notify HR
    await notificationService.createNotification({
      title: 'Employee Contract Expiring Soon',
      message: `${data.employeeName}'s contract expires in ${data.daysUntilExpiry} days. Please initiate renewal process.`,
      recipientId: 'HR-001',
      type: 'Contract',
      priority,
      actionRequired: true,
      actionUrl: `/hr/contracts/manage/${data.contractId}`,
      actionLabel: 'Manage Contract',
      relatedEntityId: data.contractId,
      relatedEntityType: 'contract',
      tags: ['contract', 'expiry', 'hr_action']
    });

    // Notify manager if critical
    if (data.daysUntilExpiry <= 15) {
      await notificationService.createNotification({
        title: 'Critical: Team Member Contract Expiring',
        message: `${data.employeeName}'s contract expires in ${data.daysUntilExpiry} days. Please coordinate with HR for renewal.`,
        recipientId: data.managerId,
        type: 'Contract',
        priority: 'Critical',
        actionRequired: true,
        actionUrl: `/hr/contracts/${data.contractId}`,
        actionLabel: 'Review Contract',
        relatedEntityId: data.contractId,
        relatedEntityType: 'contract',
        tags: ['contract', 'critical', 'team_member']
      });
    }
  }

  public async onContractRenewed(data: {
    contractId: string;
    employeeId: string;
    employeeName: string;
    newExpiryDate: string;
    renewedBy: string;
  }): Promise<void> {
    // Notify employee
    await notificationService.createNotification({
      title: 'Contract Renewed Successfully ✅',
      message: `Your employment contract has been renewed until ${data.newExpiryDate}. Thank you for your continued service.`,
      recipientId: data.employeeId,
      type: 'Contract',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/contracts/view/${data.contractId}`,
      actionLabel: 'View Contract',
      relatedEntityId: data.contractId,
      relatedEntityType: 'contract',
      tags: ['contract', 'renewed']
    });
  }

  // Payroll Triggers
  public async onPayslipGenerated(employeeId: string, month: string, netPay: number): Promise<void> {
    // Notify employee
    await notificationService.createNotification({
      title: 'Payslip Available for Download 💰',
      message: `Your ${month} payslip is now available. Net pay: ${netPay.toLocaleString()} SAR`,
      recipientId: employeeId,
      type: 'Payroll',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/payroll/payslips?month=${month}&employee=${employeeId}`,
      actionLabel: 'Download Payslip',
      relatedEntityId: `${employeeId}-${month}`,
      relatedEntityType: 'payslip',
      tags: ['payslip', 'download']
    });
  }

  public async onPayrollCalculationComplete(data: {
    batchId: string;
    month: string;
    totalEmployees: number;
    totalPayroll: number;
    calculatedBy: string;
  }): Promise<void> {
    // Notify HR team
    await notificationService.createNotification({
      title: 'Payroll Calculation Complete',
      message: `${data.month} payroll calculations are complete for ${data.totalEmployees} employees (Total: ${data.totalPayroll.toLocaleString()} SAR).`,
      recipientId: 'HR-001',
      type: 'Payroll',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/payroll/batches/${data.batchId}`,
      actionLabel: 'Review Batch',
      relatedEntityId: data.batchId,
      relatedEntityType: 'payroll_batch',
      tags: ['payroll', 'calculated']
    });

    // Notify Finance for review
    await notificationService.createNotification({
      title: 'Payroll Ready for Review',
      message: `${data.month} payroll batch is ready for finance review (${data.totalPayroll.toLocaleString()} SAR).`,
      recipientId: 'FINANCE-001',
      type: 'Payroll',
      priority: 'High',
      actionRequired: true,
      actionUrl: `/finance/payroll/review/${data.batchId}`,
      actionLabel: 'Review Payroll',
      relatedEntityId: data.batchId,
      relatedEntityType: 'payroll_batch',
      tags: ['payroll', 'review_required']
    });
  }

  public async onPayrollApprovalRequired(data: {
    batchId: string;
    month: string;
    totalAmount: number;
    approverRole: string;
    approverUserId: string;
  }): Promise<void> {
    // Notify approver
    await notificationService.createNotification({
      title: 'Payroll Approval Required',
      message: `${data.month} payroll batch requires your approval (${data.totalAmount.toLocaleString()} SAR).`,
      recipientId: data.approverUserId,
      type: 'Payroll',
      priority: 'High',
      actionRequired: true,
      actionUrl: `/hr/payroll/approve/${data.batchId}`,
      actionLabel: 'Review & Approve',
      relatedEntityId: data.batchId,
      relatedEntityType: 'payroll_batch',
      tags: ['payroll', 'approval_required']
    });
  }

  public async onPayrollBatchApproved(data: {
    batchId: string;
    month: string;
    totalAmount: number;
    approvedBy: string;
    approverName: string;
  }): Promise<void> {
    // Notify Finance for processing
    await notificationService.createNotification({
      title: 'Payroll Batch Approved - Ready for Payment',
      message: `${data.month} payroll batch has been approved by ${data.approverName} and is ready for payment processing (${data.totalAmount.toLocaleString()} SAR).`,
      recipientId: 'FINANCE-001',
      type: 'Payroll',
      priority: 'High',
      actionRequired: true,
      actionUrl: `/finance/payroll/process/${data.batchId}`,
      actionLabel: 'Process Payment',
      relatedEntityId: data.batchId,
      relatedEntityType: 'payroll_batch',
      tags: ['payroll', 'payment_ready']
    });

    // Notify HR team
    await notificationService.createNotification({
      title: 'Payroll Batch Approved',
      message: `${data.month} payroll batch has been approved and is being processed for payment.`,
      recipientId: 'HR-001',
      type: 'Payroll',
      priority: 'Medium',
      actionRequired: false,
      relatedEntityId: data.batchId,
      relatedEntityType: 'payroll_batch',
      tags: ['payroll', 'approved']
    });
  }

  public async onPayrollError(data: {
    batchId: string;
    month: string;
    errorType: string;
    errorMessage: string;
    affectedEmployees: string[];
  }): Promise<void> {
    // Notify HR team
    await notificationService.createNotification({
      title: 'Payroll Processing Error',
      message: `Error in ${data.month} payroll batch: ${data.errorMessage}. ${data.affectedEmployees.length} employees affected.`,
      recipientId: 'HR-001',
      type: 'Payroll',
      priority: 'Critical',
      actionRequired: true,
      actionUrl: `/hr/payroll/errors/${data.batchId}`,
      actionLabel: 'Fix Errors',
      relatedEntityId: data.batchId,
      relatedEntityType: 'payroll_batch',
      tags: ['payroll', 'error', 'critical']
    });

    // Notify System Admin
    await notificationService.createNotification({
      title: 'System Error: Payroll Processing',
      message: `Technical error in payroll processing: ${data.errorType}. Immediate attention required.`,
      recipientId: 'ADMIN-001',
      type: 'System',
      priority: 'Critical',
      actionRequired: true,
      actionUrl: `/admin/system/errors`,
      actionLabel: 'System Check',
      relatedEntityId: data.batchId,
      relatedEntityType: 'system_error',
      tags: ['system', 'payroll', 'error']
    });
  }

  public async onSalaryStructureUpdate(data: {
    employeeId: string;
    employeeName: string;
    managerId: string;
    oldSalary: number;
    newSalary: number;
    effectiveDate: string;
    reason: string;
  }): Promise<void> {
    // Notify employee
    await notificationService.createNotification({
      title: 'Salary Structure Updated',
      message: `Your salary structure has been updated effective ${data.effectiveDate}. New monthly salary: ${data.newSalary.toLocaleString()} SAR.`,
      recipientId: data.employeeId,
      type: 'Payroll',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/payroll/salary-structure/${data.employeeId}`,
      actionLabel: 'View Details',
      relatedEntityId: data.employeeId,
      relatedEntityType: 'salary_structure',
      tags: ['salary', 'update']
    });

    // Notify manager
    await notificationService.createNotification({
      title: 'Team Member Salary Updated',
      message: `${data.employeeName}'s salary has been updated from ${data.oldSalary.toLocaleString()} to ${data.newSalary.toLocaleString()} SAR.`,
      recipientId: data.managerId,
      type: 'Payroll',
      priority: 'Low',
      actionRequired: false,
      relatedEntityId: data.employeeId,
      relatedEntityType: 'salary_structure',
      tags: ['salary', 'team_update']
    });
  }

  public async onOvertimeAlert(data: {
    employeeId: string;
    employeeName: string;
    managerId: string;
    overtimeHours: number;
    month: string;
    threshold: number;
  }): Promise<void> {
    // Notify manager
    await notificationService.createNotification({
      title: 'High Overtime Alert',
      message: `${data.employeeName} has worked ${data.overtimeHours} overtime hours in ${data.month} (threshold: ${data.threshold} hours).`,
      recipientId: data.managerId,
      type: 'Payroll',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/attendance/overtime/${data.employeeId}`,
      actionLabel: 'Review Overtime',
      relatedEntityId: data.employeeId,
      relatedEntityType: 'overtime_record',
      tags: ['overtime', 'alert']
    });

    // Notify HR if excessive
    if (data.overtimeHours > data.threshold * 1.5) {
      await notificationService.createNotification({
        title: 'Excessive Overtime Alert',
        message: `${data.employeeName} has excessive overtime (${data.overtimeHours} hours) in ${data.month}. Please review workload.`,
        recipientId: 'HR-001',
        type: 'Payroll',
        priority: 'High',
        actionRequired: true,
        actionUrl: `/hr/employees/${data.employeeId}/workload`,
        actionLabel: 'Review Workload',
        relatedEntityId: data.employeeId,
        relatedEntityType: 'workload_review',
        tags: ['overtime', 'excessive', 'workload']
      });
    }
  }

  public async onPayrollProcessed(data: {
    period: string;
    totalEmployees: number;
    totalAmount: number;
    processedBy: string;
  }): Promise<void> {
    // Notify HR team
    await notificationService.createNotification({
      title: 'Payroll Processing Complete',
      message: `${data.period} payroll has been processed for ${data.totalEmployees} employees (Total: $${data.totalAmount}).`,
      recipientId: 'HR-001',
      type: 'Payroll',
      priority: 'Low',
      actionRequired: false,
      tags: ['payroll', 'processed']
    });

    // Notify Finance
    await notificationService.createNotification({
      title: 'Payroll Ready for Bank Transfer',
      message: `${data.period} payroll ($${data.totalAmount}) is ready for bank transfer processing.`,
      recipientId: 'FINANCE-001',
      type: 'Payroll',
      priority: 'High',
      actionRequired: true,
      actionUrl: '/finance/payroll/transfer',
      actionLabel: 'Process Transfer',
      tags: ['payroll', 'bank_transfer']
    });
  }

  // Document Triggers
  public async onDocumentExpiryWarning(data: {
    documentId: string;
    employeeId: string;
    employeeName: string;
    documentType: string;
    expiryDate: string;
    daysUntilExpiry: number;
  }): Promise<void> {
    const priority: NotificationPriority = data.daysUntilExpiry <= 7 ? 'Critical' : 
                                          data.daysUntilExpiry <= 15 ? 'High' : 'Medium';

    // Notify employee
    await notificationService.createNotification({
      title: `${data.documentType} Expiry Warning`,
      message: `Your ${data.documentType} expires in ${data.daysUntilExpiry} days (${data.expiryDate}). Please upload the renewed document.`,
      recipientId: data.employeeId,
      type: 'Document',
      priority,
      actionRequired: true,
      actionUrl: `/hr/documents/upload?type=${data.documentType}`,
      actionLabel: 'Upload Document',
      relatedEntityId: data.documentId,
      relatedEntityType: 'document',
      tags: ['document', 'expiry', data.documentType.toLowerCase()],
      expiresAt: data.expiryDate
    });

    // Notify HR if critical
    if (data.daysUntilExpiry <= 7) {
      await notificationService.createNotification({
        title: 'Critical: Employee Document Expiring',
        message: `${data.employeeName}'s ${data.documentType} expires in ${data.daysUntilExpiry} days. Please follow up.`,
        recipientId: 'HR-001',
        type: 'Document',
        priority: 'Critical',
        actionRequired: true,
        actionUrl: `/hr/employees/${data.employeeId}/documents`,
        actionLabel: 'Follow Up',
        relatedEntityId: data.documentId,
        relatedEntityType: 'document',
        tags: ['document', 'critical', 'follow_up']
      });
    }
  }

  // Onboarding Triggers
  public async onNewEmployeeOnboarding(data: {
    employeeId: string;
    employeeName: string;
    managerId: string;
    startDate: string;
    position: string;
  }): Promise<void> {
    // Welcome notification to new employee
    await notificationService.createNotification({
      title: 'Welcome to the Team! 🎉',
      message: `Welcome ${data.employeeName}! We're excited to have you join us as ${data.position}. Please complete your onboarding checklist.`,
      recipientId: data.employeeId,
      type: 'Onboarding',
      priority: 'High',
      actionRequired: true,
      actionUrl: '/hr/onboarding/checklist',
      actionLabel: 'Start Onboarding',
      tags: ['onboarding', 'welcome']
    });

    // Notify manager about new team member
    await notificationService.createNotification({
      title: 'New Team Member Starting',
      message: `${data.employeeName} is starting as ${data.position} on ${data.startDate}. Please prepare for their onboarding.`,
      recipientId: data.managerId,
      type: 'Onboarding',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/onboarding/manager/${data.employeeId}`,
      actionLabel: 'Prepare Onboarding',
      tags: ['onboarding', 'manager']
    });

    // Notify HR about onboarding tasks
    await notificationService.createNotification({
      title: 'New Employee Onboarding Required',
      message: `${data.employeeName} starts on ${data.startDate}. Please ensure all onboarding materials are ready.`,
      recipientId: 'HR-001',
      type: 'Onboarding',
      priority: 'Medium',
      actionRequired: true,
      actionUrl: `/hr/onboarding/prepare/${data.employeeId}`,
      actionLabel: 'Prepare Materials',
      tags: ['onboarding', 'preparation']
    });
  }

  // Training Triggers
  public async onTrainingReminder(data: {
    trainingId: string;
    employeeId: string;
    trainingTitle: string;
    scheduledDate: string;
    location: string;
    isManadatory: boolean;
  }): Promise<void> {
    const priority: NotificationPriority = data.isManadatory ? 'High' : 'Medium';

    await notificationService.createNotification({
      title: `Training Reminder: ${data.trainingTitle}`,
      message: `${data.isManadatory ? 'Mandatory' : 'Optional'} training "${data.trainingTitle}" is scheduled for ${data.scheduledDate} at ${data.location}.`,
      recipientId: data.employeeId,
      type: 'Training',
      priority,
      actionRequired: true,
      actionUrl: `/hr/training/sessions/${data.trainingId}`,
      actionLabel: 'View Details',
      relatedEntityId: data.trainingId,
      relatedEntityType: 'training_session',
      tags: ['training', data.isManadatory ? 'mandatory' : 'optional']
    });
  }

  // Compliance Triggers
  public async onComplianceViolation(data: {
    violationId: string;
    employeeId: string;
    managerId: string;
    violationType: string;
    description: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
  }): Promise<void> {
    const priority: NotificationPriority = data.severity as NotificationPriority;

    // Notify manager
    await notificationService.createNotification({
      title: `Compliance Violation: ${data.violationType}`,
      message: `A ${data.severity.toLowerCase()} compliance violation has been detected: ${data.description}`,
      recipientId: data.managerId,
      type: 'Compliance',
      priority,
      actionRequired: true,
      actionUrl: `/hr/compliance/violations/${data.violationId}`,
      actionLabel: 'Review Violation',
      relatedEntityId: data.violationId,
      relatedEntityType: 'compliance_violation',
      tags: ['compliance', 'violation', data.severity.toLowerCase()]
    });

    // Notify HR if medium or higher
    if (['Medium', 'High', 'Critical'].includes(data.severity)) {
      await notificationService.createNotification({
        title: `${data.severity} Compliance Issue Detected`,
        message: `${data.violationType} violation requires HR attention: ${data.description}`,
        recipientId: 'HR-001',
        type: 'Compliance',
        priority,
        actionRequired: true,
        actionUrl: `/hr/compliance/violations/${data.violationId}`,
        actionLabel: 'Take Action',
        relatedEntityId: data.violationId,
        relatedEntityType: 'compliance_violation',
        tags: ['compliance', 'hr_action']
      });
    }
  }

  // Attendance Triggers
  public async onAttendancePenalty(data: {
    employeeId: string;
    employeeName: string;
    penaltyType: string;
    reason: string;
    amount: number;
    date: string;
  }): Promise<void> {
    // Notify employee about penalty
    await notificationService.createNotification({
      title: 'Attendance Penalty Applied',
      message: `A ${data.penaltyType.toLowerCase()} penalty has been applied for ${data.reason} on ${data.date}.`,
      recipientId: data.employeeId,
      type: 'System',
      priority: 'High',
      actionRequired: true,
      actionUrl: `/hr/attendance/my-records?date=${data.date}`,
      actionLabel: 'View Attendance',
      relatedEntityId: `penalty-${data.date}-${data.employeeId}`,
      relatedEntityType: 'attendance_penalty',
      tags: ['attendance', 'penalty']
    });

    // Notify manager if significant penalty
    if (data.penaltyType === 'Deduction' || data.penaltyType === 'Fine') {
      await notificationService.createNotification({
        title: 'Employee Attendance Penalty',
        message: `${data.employeeName} received a ${data.penaltyType.toLowerCase()} penalty: ${data.reason}`,
        recipientId: 'MGR-001', // Default manager
        type: 'System',
        priority: 'Medium',
        actionRequired: true,
        actionUrl: `/hr/attendance/employee/${data.employeeId}`,
        actionLabel: 'Review Record',
        relatedEntityId: `penalty-${data.date}-${data.employeeId}`,
        relatedEntityType: 'attendance_penalty',
        tags: ['attendance', 'penalty', 'team_member']
      });
    }
  }

  public async onAttendanceException(data: {
    employeeId: string;
    employeeName: string;
    exceptionType: string;
    date: string;
    description: string;
    severity: string;
  }): Promise<void> {
    // Notify HR about attendance exception
    await notificationService.createNotification({
      title: `Attendance Exception: ${data.exceptionType.replace('_', ' ')}`,
      message: `${data.employeeName} has an attendance exception on ${data.date}: ${data.description}`,
      recipientId: 'HR-001',
      type: 'System',
      priority: data.severity === 'Critical' ? 'Critical' : 'High',
      actionRequired: true,
      actionUrl: `/hr/attendance/exceptions`,
      actionLabel: 'Review Exception',
      relatedEntityId: `exception-${data.date}-${data.employeeId}`,
      relatedEntityType: 'attendance_exception',
      tags: ['attendance', 'exception', data.severity.toLowerCase()]
    });

    // Notify employee if missing check-in/out
    if (data.exceptionType.includes('Missing')) {
      await notificationService.createNotification({
        title: 'Missing Attendance Record',
        message: `You have a missing ${data.exceptionType.includes('CheckIn') ? 'check-in' : 'check-out'} record for ${data.date}. Please contact HR to resolve.`,
        recipientId: data.employeeId,
        type: 'System',
        priority: 'Medium',
        actionRequired: true,
        actionUrl: '/hr/attendance/my-records',
        actionLabel: 'Contact HR',
        relatedEntityId: `exception-${data.date}-${data.employeeId}`,
        relatedEntityType: 'attendance_exception',
        tags: ['attendance', 'missing_record']
      });
    }
  }

  public async onPerfectAttendanceAchievement(data: {
    employeeId: string;
    employeeName: string;
    month: string;
    consecutiveDays: number;
  }): Promise<void> {
    // Congratulate employee
    await notificationService.createNotification({
      title: 'Perfect Attendance Achievement! 🏆',
      message: `Congratulations! You achieved perfect attendance for ${data.month} with ${data.consecutiveDays} consecutive days on time.`,
      recipientId: data.employeeId,
      type: 'System',
      priority: 'Low',
      actionRequired: false,
      tags: ['attendance', 'achievement', 'perfect']
    });

    // Notify HR for recognition
    await notificationService.createNotification({
      title: 'Perfect Attendance Recognition',
      message: `${data.employeeName} achieved perfect attendance for ${data.month}. Consider recognition or bonus.`,
      recipientId: 'HR-001',
      type: 'System',
      priority: 'Low',
      actionRequired: true,
      actionUrl: `/hr/employees/${data.employeeId}/recognition`,
      actionLabel: 'Process Recognition',
      tags: ['attendance', 'recognition', 'perfect']
    });
  }

  // System Triggers
  public async onSystemMaintenance(data: {
    maintenanceId: string;
    scheduledDate: string;
    duration: string;
    affectedSystems: string[];
    description: string;
  }): Promise<void> {
    // Notify all users
    const allUserIds = ['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004', 'HR-001', 'MGR-001', 'FINANCE-001'];
    
    const notifications = allUserIds.map(userId => ({
      title: 'Scheduled System Maintenance',
      message: `System maintenance is scheduled for ${data.scheduledDate} (${data.duration}). Affected systems: ${data.affectedSystems.join(', ')}`,
      recipientId: userId,
      type: 'System' as NotificationType,
      priority: 'Medium' as NotificationPriority,
      actionRequired: false,
      relatedEntityId: data.maintenanceId,
      relatedEntityType: 'system_maintenance',
      tags: ['system', 'maintenance']
    }));

    await notificationService.createBulkNotifications({
      notifications,
      sendImmediately: true
    });
  }
}

// Export singleton instance
export const smartTriggerService = SmartTriggerService.getInstance(); 