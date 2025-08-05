import {
  ExpenseClaim,
  ExpenseClaimFormData,
  ExpenseClaimFilter,
  ExpenseClaimSummary,
  ExpenseClaimSortField,
  ExpenseStatus,
  ExpenseCategory,
  ExpensePriority,
  PaymentMethod,
  ExpenseAttachment,
  ApprovalHistory,
  ApprovalAction,
  ExpenseValidationResult,
  ExpenseValidationError,
  ExpenseValidationWarning,
  ExpenseClaimConfig,
  ExpenseFinanceIntegration,
  ExpenseAuditLog,
  ExpenseBulkOperation,
  ExpenseBulkOperationResult,
  ExpenseClaimCreateResponse
} from '../types/expenseClaimTypes';
import { costCenterService } from '../../finance/services/costCenterService';

const STORAGE_KEY = 'reprotech_expense_claims';
const CONFIG_KEY = 'reprotech_expense_config';
const AUDIT_LOG_KEY = 'reprotech_expense_audit';
const FINANCE_INTEGRATION_KEY = 'reprotech_expense_finance';

class ExpenseClaimService {
  private defaultConfig: ExpenseClaimConfig = {
    maxClaimAmount: 50000,
    requireReceiptAmount: 100,
    autoApprovalAmount: 500,
    allowedCategories: Object.values(ExpenseCategory),
    requireCostCenter: true,
    allowMultipleCurrency: false,
    defaultCurrency: 'SAR',
    approvalLevels: [
      {
        level: 1,
        name: 'Supervisor Approval',
        description: 'Direct supervisor approval for amounts up to 5,000 SAR',
        minAmount: 0,
        maxAmount: 5000,
        approverRoles: ['supervisor', 'manager'],
        requiredApprovers: 1,
        autoEscalationDays: 3
      },
      {
        level: 2,
        name: 'Manager Approval',
        description: 'Department manager approval for amounts up to 20,000 SAR',
        minAmount: 5001,
        maxAmount: 20000,
        approverRoles: ['manager', 'director'],
        requiredApprovers: 1,
        autoEscalationDays: 5
      },
      {
        level: 3,
        name: 'Director Approval',
        description: 'Director approval for amounts above 20,000 SAR',
        minAmount: 20001,
        maxAmount: 50000,
        approverRoles: ['director', 'ceo'],
        requiredApprovers: 2,
        autoEscalationDays: 7
      }
    ],
    retentionPeriod: 84, // 7 years in months
    notificationSettings: {
      notifyOnSubmission: true,
      notifyOnApproval: true,
      notifyOnRejection: true,
      notifyOnPayment: true,
      escalationNotifications: true,
      reminderDays: [1, 3, 7, 14],
      emailTemplates: {
        submission: 'Expense claim submitted for approval',
        approval: 'Expense claim approved',
        rejection: 'Expense claim rejected',
        payment: 'Expense claim payment processed'
      }
    }
  };

  // Generate mock expense claims
  private generateMockData(): ExpenseClaim[] {
    const currentDate = new Date();
    const mockClaims: ExpenseClaim[] = [
      {
        id: 'EXP-2025-001',
        employeeId: 'EMP-001',
        employeeName: 'Dr. Sarah Johnson',
        department: 'REPRODUCTION',
        jobTitle: 'Reproductive Specialist',
        category: ExpenseCategory.TRAVEL,
        subcategory: 'Conference Travel',
        amount: 3500,
        date: '2025-01-15',
        description: 'Travel to International Veterinary Conference in Dubai',
        businessPurpose: 'Attend reproductive technology conference and training',
        receiptUrl: 'receipts/travel-001.pdf',
        receiptFileName: 'airline-ticket.pdf',
        status: ExpenseStatus.SUBMITTED,
        priority: ExpensePriority.NORMAL,
        budgetYear: 2025,
        submittedDate: '2025-01-15T08:30:00Z',
        expectedReimbursementDate: '2025-02-01',
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        taxDeductible: true,
        currencyCode: 'SAR',
        location: 'Dubai, UAE',
        projectCode: 'CONF-2025-001',
        tags: ['conference', 'training', 'travel'],
        attachments: [
          {
            id: 'ATT-001',
            fileName: 'airline-ticket.pdf',
            fileType: 'application/pdf',
            fileSize: 256000,
            uploadDate: '2025-01-15T08:30:00Z',
            uploadedBy: 'EMP-001',
            description: 'Airline ticket receipt',
            isReceipt: true,
            base64Data: 'data:application/pdf;base64,JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDMgMCBSCi9SZXNvdXJjZXMgPDwKL0ZvbnQgPDwKL0YxIDkgMCBSCj4+Cj4+Ci9NZWRpYUJveCBbMC4wMDAwIDAuMDAwMCA2MTIuMDAwMCA3OTIuMDAwMF0KL0NvbnRlbnRzIDQgMCBSCj4+CmVuZG9iago='
          }
        ],
        approvalHistory: [
          {
            id: 'AH-001',
            action: ApprovalAction.SUBMITTED,
            approverId: 'EMP-001',
            approverName: 'Dr. Sarah Johnson',
            approverRole: 'Employee',
            date: '2025-01-15T08:30:00Z',
            comments: 'Submitted expense claim for conference travel',
            previousStatus: ExpenseStatus.DRAFT,
            newStatus: ExpenseStatus.SUBMITTED
          }
        ],
        notes: 'Conference attendance will benefit team knowledge in latest reproductive techniques',
        createdAt: '2025-01-15T08:30:00Z',
        updatedAt: '2025-01-15T08:30:00Z',
        createdBy: 'EMP-001',
        updatedBy: 'EMP-001'
      },
      {
        id: 'EXP-2025-002',
        employeeId: 'EMP-002',
        employeeName: 'Dr. Ahmed Al-Rashid',
        department: 'LABORATORY',
        jobTitle: 'Laboratory Director',
        category: ExpenseCategory.SUPPLIES,
        subcategory: 'Lab Equipment',
        amount: 1200,
        date: '2025-01-18',
        description: 'Laboratory consumables and reagents',
        businessPurpose: 'Essential supplies for genetic testing procedures',
        receiptUrl: 'receipts/supplies-002.pdf',
        receiptFileName: 'lab-supplies-invoice.pdf',
        status: ExpenseStatus.APPROVED,
        priority: ExpensePriority.HIGH,
        approverId: 'EMP-MGR-001',
        approverName: 'Dr. Hassan Ali',
        approvedDate: '2025-01-19T10:15:00Z',
        budgetYear: 2025,
        submittedDate: '2025-01-18T09:00:00Z',
        expectedReimbursementDate: '2025-01-25',
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        taxDeductible: false,
        vatAmount: 180,
        currencyCode: 'SAR',
        location: 'Riyadh, Saudi Arabia',
        costCenterId: 'CC-LAB-001',
        costCenterName: 'Laboratory Operations',
        tags: ['laboratory', 'supplies', 'urgent'],
        attachments: [
          {
            id: 'ATT-002',
            fileName: 'lab-supplies-invoice.pdf',
            fileType: 'application/pdf',
            fileSize: 324000,
            uploadDate: '2025-01-18T09:00:00Z',
            uploadedBy: 'EMP-002',
            description: 'Lab supplies purchase invoice',
            isReceipt: true
          }
        ],
        approvalHistory: [
          {
            id: 'AH-002',
            action: ApprovalAction.SUBMITTED,
            approverId: 'EMP-002',
            approverName: 'Dr. Ahmed Al-Rashid',
            approverRole: 'Employee',
            date: '2025-01-18T09:00:00Z',
            previousStatus: ExpenseStatus.DRAFT,
            newStatus: ExpenseStatus.SUBMITTED
          },
          {
            id: 'AH-003',
            action: ApprovalAction.APPROVED,
            approverId: 'EMP-MGR-001',
            approverName: 'Dr. Hassan Ali',
            approverRole: 'Manager',
            date: '2025-01-19T10:15:00Z',
            comments: 'Approved. Essential for ongoing research projects.',
            previousStatus: ExpenseStatus.SUBMITTED,
            newStatus: ExpenseStatus.APPROVED
          }
        ],
        notes: 'Urgent requirement for genetic testing project',
        createdAt: '2025-01-18T09:00:00Z',
        updatedAt: '2025-01-19T10:15:00Z',
        createdBy: 'EMP-002',
        updatedBy: 'EMP-MGR-001'
      },
      {
        id: 'EXP-2025-003',
        employeeId: 'EMP-003',
        employeeName: 'Dr. Fatima Hassan',
        department: 'CLINICAL',
        jobTitle: 'Clinical Veterinarian',
        category: ExpenseCategory.TRAINING,
        subcategory: 'Professional Development',
        amount: 2400,
        date: '2025-01-20',
        description: 'Online veterinary training course certification',
        businessPurpose: 'Update clinical skills and obtain certification',
        receiptUrl: 'receipts/training-003.pdf',
        receiptFileName: 'training-certificate.pdf',
        status: ExpenseStatus.PAID,
        priority: ExpensePriority.NORMAL,
        approverId: 'EMP-MGR-002',
        approverName: 'Dr. Omar Khalil',
        approvedDate: '2025-01-21T14:30:00Z',
        financeProcessed: true,
        financeProcessedDate: '2025-01-22T11:00:00Z',
        budgetYear: 2025,
        submittedDate: '2025-01-20T11:30:00Z',
        expectedReimbursementDate: '2025-01-28',
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        taxDeductible: true,
        currencyCode: 'SAR',
        location: 'Online',
        costCenterId: 'CC-CLINICAL-001',
        costCenterName: 'Clinical Services',
        tags: ['training', 'certification', 'professional-development'],
        attachments: [
          {
            id: 'ATT-003',
            fileName: 'training-certificate.pdf',
            fileType: 'application/pdf',
            fileSize: 180000,
            uploadDate: '2025-01-20T11:30:00Z',
            uploadedBy: 'EMP-003',
            description: 'Training enrollment confirmation',
            isReceipt: true
          }
        ],
        approvalHistory: [
          {
            id: 'AH-004',
            action: ApprovalAction.SUBMITTED,
            approverId: 'EMP-003',
            approverName: 'Dr. Fatima Hassan',
            approverRole: 'Employee',
            date: '2025-01-20T11:30:00Z',
            previousStatus: ExpenseStatus.DRAFT,
            newStatus: ExpenseStatus.SUBMITTED
          },
          {
            id: 'AH-005',
            action: ApprovalAction.APPROVED,
            approverId: 'EMP-MGR-002',
            approverName: 'Dr. Omar Khalil',
            approverRole: 'Manager',
            date: '2025-01-21T14:30:00Z',
            comments: 'Approved for professional development',
            previousStatus: ExpenseStatus.SUBMITTED,
            newStatus: ExpenseStatus.APPROVED
          },
          {
            id: 'AH-006',
            action: ApprovalAction.PAID,
            approverId: 'FIN-001',
            approverName: 'Finance Team',
            approverRole: 'Finance',
            date: '2025-01-22T11:00:00Z',
            comments: 'Payment processed via bank transfer',
            previousStatus: ExpenseStatus.APPROVED,
            newStatus: ExpenseStatus.PAID
          }
        ],
        notes: 'Certification will enhance patient care quality',
        createdAt: '2025-01-20T11:30:00Z',
        updatedAt: '2025-01-22T11:00:00Z',
        createdBy: 'EMP-003',
        updatedBy: 'FIN-001'
      }
    ];

    return mockClaims;
  }

  // Load expense claims from localStorage
  private loadFromStorage(): ExpenseClaim[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const mockData = this.generateMockData();
        this.saveToStorage(mockData);
        return mockData;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading expense claims:', error);
      return this.generateMockData();
    }
  }

  // Save expense claims to localStorage
  private saveToStorage(claims: ExpenseClaim[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(claims));
    } catch (error) {
      console.error('Error saving expense claims:', error);
    }
  }

  // Load configuration
  private loadConfig(): ExpenseClaimConfig {
    try {
      const stored = localStorage.getItem(CONFIG_KEY);
      if (!stored) {
        localStorage.setItem(CONFIG_KEY, JSON.stringify(this.defaultConfig));
        return this.defaultConfig;
      }
      return { ...this.defaultConfig, ...JSON.parse(stored) };
    } catch (error) {
      console.error('Error loading expense config:', error);
      return this.defaultConfig;
    }
  }

  // Add audit log entry
  private addAuditLog(entry: Omit<ExpenseAuditLog, 'id' | 'timestamp'>): void {
    try {
      const auditLogs = this.getAuditLogs();
      const newEntry: ExpenseAuditLog = {
        ...entry,
        id: `AUDIT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString()
      };
      auditLogs.push(newEntry);
      
      // Keep only last 1000 entries
      if (auditLogs.length > 1000) {
        auditLogs.splice(0, auditLogs.length - 1000);
      }
      
      localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(auditLogs));
    } catch (error) {
      console.error('Error adding audit log:', error);
    }
  }

  // Generate unique expense claim ID
  private generateExpenseId(): string {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    return `EXP-${year}-${timestamp}`;
  }

  // Validate expense claim data
  private validateExpenseClaim(data: ExpenseClaimFormData): ExpenseValidationResult {
    const errors: ExpenseValidationError[] = [];
    const warnings: ExpenseValidationWarning[] = [];
    const config = this.loadConfig();

    // Required field validation
    if (!data.category) {
      errors.push({ field: 'category', message: 'Category is required', code: 'REQUIRED' });
    }

    if (!data.amount || data.amount <= 0) {
      errors.push({ field: 'amount', message: 'Amount must be greater than 0', code: 'INVALID_AMOUNT' });
    }

    if (!data.date) {
      errors.push({ field: 'date', message: 'Date is required', code: 'REQUIRED' });
    }

    if (!data.description || data.description.trim().length < 5) {
      errors.push({ field: 'description', message: 'Description must be at least 5 characters', code: 'MIN_LENGTH' });
    }

    if (!data.businessPurpose || data.businessPurpose.trim().length < 10) {
      errors.push({ field: 'businessPurpose', message: 'Business purpose must be at least 10 characters', code: 'MIN_LENGTH' });
    }

    // Business logic validation
    if (data.amount > config.maxClaimAmount) {
      errors.push({ 
        field: 'amount', 
        message: `Amount cannot exceed ${config.maxClaimAmount} ${config.defaultCurrency}`, 
        code: 'AMOUNT_LIMIT' 
      });
    }

    if (data.amount >= config.requireReceiptAmount && (!data.attachments || data.attachments.length === 0)) {
      errors.push({ 
        field: 'attachments', 
        message: `Receipt required for amounts ${config.requireReceiptAmount} ${config.defaultCurrency} and above`, 
        code: 'RECEIPT_REQUIRED' 
      });
    }

    if (config.requireCostCenter && !data.costCenterId) {
      errors.push({ field: 'costCenterId', message: 'Cost center is required', code: 'REQUIRED' });
    }

    if (!config.allowedCategories.includes(data.category)) {
      errors.push({ field: 'category', message: 'Category not allowed', code: 'INVALID_CATEGORY' });
    }

    // Warnings
    if (data.amount > config.autoApprovalAmount) {
      warnings.push({ 
        field: 'amount', 
        message: 'Amount requires manual approval', 
        code: 'MANUAL_APPROVAL',
        suggestion: 'Consider splitting into smaller amounts for faster approval'
      });
    }

    if (data.date) {
      const expenseDate = new Date(data.date);
      const daysDiff = Math.floor((Date.now() - expenseDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff > 30) {
        warnings.push({ 
          field: 'date', 
          message: 'Expense is older than 30 days', 
          code: 'OLD_EXPENSE',
          suggestion: 'Provide explanation for delayed submission'
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Public methods

  // Get all expense claims
  async getAllClaims(): Promise<ExpenseClaim[]> {
    return this.loadFromStorage();
  }

  // Get expense claims by filter
  async getFilteredClaims(filter: ExpenseClaimFilter): Promise<ExpenseClaim[]> {
    let claims = await this.getAllClaims();

    // Apply filters
    if (filter.employeeId) {
      claims = claims.filter(claim => claim.employeeId === filter.employeeId);
    }

    if (filter.department) {
      claims = claims.filter(claim => claim.department === filter.department);
    }

    if (filter.status && filter.status.length > 0) {
      claims = claims.filter(claim => filter.status!.includes(claim.status));
    }

    if (filter.category && filter.category.length > 0) {
      claims = claims.filter(claim => filter.category!.includes(claim.category));
    }

    if (filter.dateFrom) {
      claims = claims.filter(claim => claim.date >= filter.dateFrom!);
    }

    if (filter.dateTo) {
      claims = claims.filter(claim => claim.date <= filter.dateTo!);
    }

    if (filter.amountMin !== undefined) {
      claims = claims.filter(claim => claim.amount >= filter.amountMin!);
    }

    if (filter.amountMax !== undefined) {
      claims = claims.filter(claim => claim.amount <= filter.amountMax!);
    }

    if (filter.costCenterId) {
      claims = claims.filter(claim => claim.costCenterId === filter.costCenterId);
    }

    if (filter.approverId) {
      claims = claims.filter(claim => claim.approverId === filter.approverId);
    }

    if (filter.priority && filter.priority.length > 0) {
      claims = claims.filter(claim => filter.priority!.includes(claim.priority));
    }

    if (filter.financeProcessed !== undefined) {
      claims = claims.filter(claim => claim.financeProcessed === filter.financeProcessed);
    }

    if (filter.searchTerm) {
      const searchLower = filter.searchTerm.toLowerCase();
      claims = claims.filter(claim => 
        claim.employeeName.toLowerCase().includes(searchLower) ||
        claim.description.toLowerCase().includes(searchLower) ||
        claim.businessPurpose.toLowerCase().includes(searchLower) ||
        claim.category.toLowerCase().includes(searchLower) ||
        claim.id.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (filter.sortBy) {
      claims.sort((a, b) => {
        let aValue: any, bValue: any;
        
        switch (filter.sortBy!) {
          case ExpenseClaimSortField.DATE:
            aValue = new Date(a.date).getTime();
            bValue = new Date(b.date).getTime();
            break;
          case ExpenseClaimSortField.AMOUNT:
            aValue = a.amount;
            bValue = b.amount;
            break;
          case ExpenseClaimSortField.EMPLOYEE:
            aValue = a.employeeName;
            bValue = b.employeeName;
            break;
          case ExpenseClaimSortField.SUBMITTED_DATE:
            aValue = new Date(a.submittedDate).getTime();
            bValue = new Date(b.submittedDate).getTime();
            break;
          default:
            aValue = a[filter.sortBy! as keyof ExpenseClaim];
            bValue = b[filter.sortBy! as keyof ExpenseClaim];
        }

        if (aValue < bValue) return filter.sortOrder === 'desc' ? 1 : -1;
        if (aValue > bValue) return filter.sortOrder === 'desc' ? -1 : 1;
        return 0;
      });
    }

    return claims;
  }

  // Submit new expense claim
  async submitClaim(formData: ExpenseClaimFormData, userId: string): Promise<ExpenseClaimCreateResponse> {
    try {
      // Validate form data
      const validation = this.validateExpenseClaim(formData);
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors,
          warnings: validation.warnings,
          message: 'Validation failed'
        };
      }

      // Process attachments
      const attachments: ExpenseAttachment[] = [];
      if (formData.attachments) {
        for (let i = 0; i < formData.attachments.length; i++) {
          const file = formData.attachments[i];
          const attachment: ExpenseAttachment = {
            id: `ATT-${Date.now()}-${i}`,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            uploadDate: new Date().toISOString(),
            uploadedBy: userId,
            description: `Uploaded file: ${file.name}`,
            isReceipt: file.name.toLowerCase().includes('receipt') || file.name.toLowerCase().includes('invoice'),
            base64Data: `data:${file.type};base64,${btoa('mock-file-content')}`
          };
          attachments.push(attachment);
        }
      }

      // Create expense claim
      const newClaim: ExpenseClaim = {
        id: this.generateExpenseId(),
        employeeId: userId,
        employeeName: 'Current User', // In real app, get from user context
        department: 'UNKNOWN', // In real app, get from user context
        jobTitle: 'Employee',
        category: formData.category,
        subcategory: formData.subcategory,
        amount: formData.amount,
        date: formData.date,
        description: formData.description,
        businessPurpose: formData.businessPurpose,
        receiptUrl: attachments.length > 0 ? attachments[0].url : undefined,
        receiptFileName: attachments.length > 0 ? attachments[0].fileName : undefined,
        status: ExpenseStatus.SUBMITTED,
        priority: formData.priority,
        budgetYear: new Date().getFullYear(),
        submittedDate: new Date().toISOString(),
        paymentMethod: formData.paymentMethod,
        bankAccountId: formData.bankAccountId,
        taxDeductible: formData.taxDeductible,
        currencyCode: formData.currencyCode,
        originalAmount: formData.originalAmount,
        originalCurrency: formData.originalCurrency,
        exchangeRate: formData.exchangeRate,
        location: formData.location,
        projectCode: formData.projectCode,
        clientCode: formData.clientCode,
        costCenterId: formData.costCenterId,
        tags: formData.tags,
        attachments,
        approvalHistory: [
          {
            id: `AH-${Date.now()}`,
            action: ApprovalAction.SUBMITTED,
            approverId: userId,
            approverName: 'Current User',
            approverRole: 'Employee',
            date: new Date().toISOString(),
            comments: 'Expense claim submitted for approval',
            previousStatus: ExpenseStatus.DRAFT,
            newStatus: ExpenseStatus.SUBMITTED
          }
        ],
        notes: formData.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId
      };

      // Save to storage
      const claims = await this.getAllClaims();
      claims.push(newClaim);
      this.saveToStorage(claims);

      // Add audit log
      this.addAuditLog({
        expenseClaimId: newClaim.id,
        action: 'SUBMITTED',
        performedBy: userId,
        performedByRole: 'Employee',
        notes: 'Expense claim submitted'
      });

      return {
        success: true,
        expenseClaim: newClaim,
        warnings: validation.warnings,
        message: 'Expense claim submitted successfully'
      };

    } catch (error) {
      console.error('Error submitting expense claim:', error);
      return {
        success: false,
        errors: [{ field: 'general', message: 'Failed to submit expense claim', code: 'SUBMISSION_ERROR' }],
        message: 'Failed to submit expense claim'
      };
    }
  }

  // Approve expense claim
  async approveClaim(claimId: string, approverId: string, comments?: string): Promise<boolean> {
    try {
      const claims = await this.getAllClaims();
      const claimIndex = claims.findIndex(claim => claim.id === claimId);
      
      if (claimIndex === -1) {
        throw new Error('Expense claim not found');
      }

      const claim = claims[claimIndex];
      
      if (claim.status !== ExpenseStatus.SUBMITTED && claim.status !== ExpenseStatus.UNDER_REVIEW) {
        throw new Error('Expense claim cannot be approved in current status');
      }

      // Update claim
      claim.status = ExpenseStatus.APPROVED;
      claim.approverId = approverId;
      claim.approverName = 'Manager'; // In real app, get from user context
      claim.approvedDate = new Date().toISOString();
      claim.updatedAt = new Date().toISOString();
      claim.updatedBy = approverId;

      // Add approval history
      claim.approvalHistory.push({
        id: `AH-${Date.now()}`,
        action: ApprovalAction.APPROVED,
        approverId,
        approverName: 'Manager',
        approverRole: 'Manager',
        date: new Date().toISOString(),
        comments,
        previousStatus: claim.status === ExpenseStatus.SUBMITTED ? ExpenseStatus.SUBMITTED : ExpenseStatus.UNDER_REVIEW,
        newStatus: ExpenseStatus.APPROVED
      });

      // Save changes
      this.saveToStorage(claims);

      // Add audit log
      this.addAuditLog({
        expenseClaimId: claimId,
        action: 'APPROVED',
        performedBy: approverId,
        performedByRole: 'Manager',
        notes: `Expense claim approved. Comments: ${comments || 'None'}`
      });

      return true;
    } catch (error) {
      console.error('Error approving expense claim:', error);
      return false;
    }
  }

  // Reject expense claim
  async rejectClaim(claimId: string, approverId: string, reason: string): Promise<boolean> {
    try {
      const claims = await this.getAllClaims();
      const claimIndex = claims.findIndex(claim => claim.id === claimId);
      
      if (claimIndex === -1) {
        throw new Error('Expense claim not found');
      }

      const claim = claims[claimIndex];
      
      if (claim.status !== ExpenseStatus.SUBMITTED && claim.status !== ExpenseStatus.UNDER_REVIEW) {
        throw new Error('Expense claim cannot be rejected in current status');
      }

      // Update claim
      claim.status = ExpenseStatus.REJECTED;
      claim.approverId = approverId;
      claim.approverName = 'Manager';
      claim.rejectionReason = reason;
      claim.updatedAt = new Date().toISOString();
      claim.updatedBy = approverId;

      // Add approval history
      claim.approvalHistory.push({
        id: `AH-${Date.now()}`,
        action: ApprovalAction.REJECTED,
        approverId,
        approverName: 'Manager',
        approverRole: 'Manager',
        date: new Date().toISOString(),
        comments: reason,
        previousStatus: claim.status === ExpenseStatus.SUBMITTED ? ExpenseStatus.SUBMITTED : ExpenseStatus.UNDER_REVIEW,
        newStatus: ExpenseStatus.REJECTED
      });

      // Save changes
      this.saveToStorage(claims);

      // Add audit log
      this.addAuditLog({
        expenseClaimId: claimId,
        action: 'REJECTED',
        performedBy: approverId,
        performedByRole: 'Manager',
        notes: `Expense claim rejected. Reason: ${reason}`
      });

      return true;
    } catch (error) {
      console.error('Error rejecting expense claim:', error);
      return false;
    }
  }

  // Mark expense claim as paid
  async markAsPaid(claimId: string, userId: string): Promise<boolean> {
    try {
      const claims = await this.getAllClaims();
      const claimIndex = claims.findIndex(claim => claim.id === claimId);
      
      if (claimIndex === -1) {
        throw new Error('Expense claim not found');
      }

      const claim = claims[claimIndex];
      
      if (claim.status !== ExpenseStatus.APPROVED) {
        throw new Error('Only approved claims can be marked as paid');
      }

      // Update claim
      claim.status = ExpenseStatus.PAID;
      claim.financeProcessed = true;
      claim.financeProcessedDate = new Date().toISOString();
      claim.updatedAt = new Date().toISOString();
      claim.updatedBy = userId;

      // Add approval history
      claim.approvalHistory.push({
        id: `AH-${Date.now()}`,
        action: ApprovalAction.PAID,
        approverId: userId,
        approverName: 'Finance Team',
        approverRole: 'Finance',
        date: new Date().toISOString(),
        comments: 'Payment processed',
        previousStatus: ExpenseStatus.APPROVED,
        newStatus: ExpenseStatus.PAID
      });

      // Save changes
      this.saveToStorage(claims);

      // Add audit log
      this.addAuditLog({
        expenseClaimId: claimId,
        action: 'PAID',
        performedBy: userId,
        performedByRole: 'Finance',
        notes: 'Expense claim marked as paid'
      });

      return true;
    } catch (error) {
      console.error('Error marking expense claim as paid:', error);
      return false;
    }
  }

  // Get expense claims by status
  async getClaimsByStatus(status: ExpenseStatus): Promise<ExpenseClaim[]> {
    const claims = await this.getAllClaims();
    return claims.filter(claim => claim.status === status);
  }

  // Get expense claim summary
  async getClaimsSummary(filter?: ExpenseClaimFilter): Promise<ExpenseClaimSummary> {
    const claims = filter ? await this.getFilteredClaims(filter) : await this.getAllClaims();
    
    const totalClaims = claims.length;
    const totalAmount = claims.reduce((sum, claim) => sum + claim.amount, 0);
    
    const pendingClaims = claims.filter(claim => claim.status === ExpenseStatus.SUBMITTED);
    const approvedClaims = claims.filter(claim => claim.status === ExpenseStatus.APPROVED);
    const rejectedClaims = claims.filter(claim => claim.status === ExpenseStatus.REJECTED);
    const paidClaims = claims.filter(claim => claim.status === ExpenseStatus.PAID);

    // Calculate average processing time
    const processedClaims = claims.filter(claim => claim.status === ExpenseStatus.PAID && claim.financeProcessedDate);
    const avgProcessingTime = processedClaims.length > 0 
      ? processedClaims.reduce((sum, claim) => {
          const submitted = new Date(claim.submittedDate).getTime();
          const processed = new Date(claim.financeProcessedDate!).getTime();
          return sum + (processed - submitted) / (1000 * 60 * 60 * 24);
        }, 0) / processedClaims.length
      : 0;

    return {
      totalClaims,
      totalAmount,
      pendingApproval: pendingClaims.length,
      pendingApprovalAmount: pendingClaims.reduce((sum, claim) => sum + claim.amount, 0),
      approved: approvedClaims.length,
      approvedAmount: approvedClaims.reduce((sum, claim) => sum + claim.amount, 0),
      rejected: rejectedClaims.length,
      rejectedAmount: rejectedClaims.reduce((sum, claim) => sum + claim.amount, 0),
      paid: paidClaims.length,
      paidAmount: paidClaims.reduce((sum, claim) => sum + claim.amount, 0),
      avgProcessingTime,
      avgClaimAmount: totalClaims > 0 ? totalAmount / totalClaims : 0,
      monthlyTrend: [],
      categoryBreakdown: [],
      departmentBreakdown: [],
      costCenterBreakdown: []
    };
  }

  // Get audit logs
  getAuditLogs(): ExpenseAuditLog[] {
    try {
      const stored = localStorage.getItem(AUDIT_LOG_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading audit logs:', error);
      return [];
    }
  }

  // Get configuration
  getConfiguration(): ExpenseClaimConfig {
    return this.loadConfig();
  }

  // Update configuration
  updateConfiguration(config: Partial<ExpenseClaimConfig>): void {
    try {
      const currentConfig = this.loadConfig();
      const updatedConfig = { ...currentConfig, ...config };
      localStorage.setItem(CONFIG_KEY, JSON.stringify(updatedConfig));
    } catch (error) {
      console.error('Error updating configuration:', error);
    }
  }

  // Clear all data (for testing)
  async clearAllData(): Promise<void> {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CONFIG_KEY);
    localStorage.removeItem(AUDIT_LOG_KEY);
    localStorage.removeItem(FINANCE_INTEGRATION_KEY);
  }

  // Reset to mock data
  async resetToMockData(): Promise<void> {
    const mockData = this.generateMockData();
    this.saveToStorage(mockData);
  }
}

export const expenseClaimService = new ExpenseClaimService(); 