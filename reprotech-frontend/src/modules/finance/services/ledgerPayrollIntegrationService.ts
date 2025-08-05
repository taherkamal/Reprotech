import { 
  PayrollLedgerEntry, 
  PayrollLedgerSyncRequest, 
  PayrollLedgerSyncResult, 
  PayrollSyncError, 
  PayrollLedgerConfiguration, 
  PayrollLedgerFilter, 
  PayrollLedgerStats,
  PayrollLedgerAuditLog,
  MonthlyPayrollSummary,
  PayrollToLedgerMapping,
  PayrollSyncStatus,
  DepartmentPayrollSummary,
  DepartmentPayrollConfig
} from '../types/payrollLedgerTypes';
import { LedgerEntry } from '../types/ledgerTypes';
import { ledgerService } from './ledgerService';

class LedgerPayrollIntegrationService {
  private configuration: PayrollLedgerConfiguration = {
    autoSync: false,
    requireCostCenterAssignment: true,
    excludeFromAging: true,
    defaultAccountCode: 'PAYROLL_EXPENSE',
    approvalRequired: false,
    notificationSettings: {
      emailOnSync: true,
      alertOnLargeAmounts: true,
      thresholdAmount: 50000
    }
  };

  private auditLog: PayrollLedgerAuditLog[] = [];
  private departmentConfigs: DepartmentPayrollConfig[] = [
    {
      department: 'REPRODUCTION',
      defaultCostCenter: 'CC-REPRO-001',
      requiresApproval: false,
      autoSync: true,
      accountCode: 'REPRO_PAYROLL',
      managerApproval: false,
      budgetLimit: 150000
    },
    {
      department: 'LABORATORY',
      defaultCostCenter: 'CC-LAB-001',
      requiresApproval: false,
      autoSync: true,
      accountCode: 'LAB_PAYROLL',
      managerApproval: false,
      budgetLimit: 120000
    },
    {
      department: 'CLINICAL',
      defaultCostCenter: 'CC-CLINICAL-001',
      requiresApproval: false,
      autoSync: true,
      accountCode: 'CLINICAL_PAYROLL',
      managerApproval: false,
      budgetLimit: 100000
    },
    {
      department: 'ADMINISTRATION',
      defaultCostCenter: 'CC-ADMIN-001',
      requiresApproval: true,
      autoSync: false,
      accountCode: 'ADMIN_PAYROLL',
      managerApproval: true,
      budgetLimit: 80000
    }
  ];

  // Main sync function - transforms payroll to ledger entries
  syncPayrollToLedger(payrollEntries: PayrollLedgerEntry[], userId: string = 'system'): PayrollLedgerSyncResult {
    const batchId = this.generateBatchId();
    const syncDate = new Date().toISOString();
    
    const createdLedgerEntries: LedgerEntry[] = [];
    const errors: PayrollSyncError[] = [];
    let syncedCount = 0;
    let skippedCount = 0;
    let totalAmount = 0;

    // Filter out already posted entries
    const unpostedEntries = payrollEntries.filter(entry => !entry.postedToLedger);
    
    for (const payrollEntry of unpostedEntries) {
      try {
        // Validate entry
        const validationErrors = this.validatePayrollEntry(payrollEntry);
        if (validationErrors.length > 0) {
          errors.push({
            employeeId: payrollEntry.employeeId,
            employeeName: payrollEntry.employeeName,
            error: validationErrors.join(', '),
            errorCode: 'VALIDATION_ERROR'
          });
          continue;
        }

        // Check for duplicates
        if (this.isDuplicateEntry(payrollEntry)) {
          errors.push({
            employeeId: payrollEntry.employeeId,
            employeeName: payrollEntry.employeeName,
            error: 'Entry already exists in ledger',
            errorCode: 'DUPLICATE_ENTRY'
          });
          skippedCount++;
          continue;
        }

        // Create ledger entry
        const ledgerEntry = this.transformPayrollToLedgerEntry(payrollEntry);
        createdLedgerEntries.push(ledgerEntry);
        
        // Add to audit log
        this.addToAuditLog({
          id: `AL-${Date.now()}-${payrollEntry.employeeId}`,
          action: 'SYNC',
          payrollId: payrollEntry.payrollId,
          employeeId: payrollEntry.employeeId,
          employeeName: payrollEntry.employeeName,
          amount: payrollEntry.amount,
          timestamp: syncDate,
          userId,
          details: `Synced payroll for ${payrollEntry.payPeriod}`,
          batchId
        });

        syncedCount++;
        totalAmount += payrollEntry.amount;

      } catch (error) {
        errors.push({
          employeeId: payrollEntry.employeeId,
          employeeName: payrollEntry.employeeName,
          error: error instanceof Error ? error.message : 'Unknown error',
          errorCode: 'VALIDATION_ERROR'
        });
      }
    }

    // Add ledger entries to storage
    if (createdLedgerEntries.length > 0) {
      this.addLedgerEntriesToStorage(createdLedgerEntries);
    }

    return {
      success: errors.length === 0,
      syncedCount,
      skippedCount,
      totalAmount,
      createdLedgerEntries,
      errors,
      syncBatchId: batchId,
      syncDate
    };
  }

  // Transform payroll entry to ledger entry
  private transformPayrollToLedgerEntry(payrollEntry: PayrollLedgerEntry): LedgerEntry {
    const departmentConfig = this.getDepartmentConfig(payrollEntry.department);
    
    return {
      id: `L-PAYROLL-${payrollEntry.payrollId}`,
      date: new Date().toISOString(),
      entityType: 'Supplier', // HR Expense (like a vendor payout)
      entityName: payrollEntry.employeeName,
      reference: payrollEntry.payrollId,
      service: 'Payroll',
      description: `Salary for ${payrollEntry.payPeriod} - ${payrollEntry.department} (${payrollEntry.jobTitle || 'Employee'})`,
      debit: payrollEntry.amount,
      credit: 0,
      balance: -payrollEntry.amount,
      status: 'Paid',
      costCenterId: payrollEntry.costCenterId || departmentConfig?.defaultCostCenter,
      category: 'Payroll Expense',
      tags: ['payroll', payrollEntry.department.toLowerCase(), payrollEntry.payPeriod.toLowerCase()],
      source: 'HR_PAYROLL',
      excludeFromAging: true // Payroll is expense, not receivable
    };
  }

  // Validate payroll entry before syncing
  private validatePayrollEntry(entry: PayrollLedgerEntry): string[] {
    const errors: string[] = [];
    
    if (!entry.employeeId) errors.push('Employee ID is required');
    if (!entry.employeeName) errors.push('Employee name is required');
    if (!entry.department) errors.push('Department is required');
    if (!entry.payPeriod) errors.push('Pay period is required');
    if (!entry.amount || entry.amount <= 0) errors.push('Amount must be greater than 0');
    if (!entry.payrollId) errors.push('Payroll ID is required');
    
    // Check cost center requirement
    if (this.configuration.requireCostCenterAssignment && !entry.costCenterId) {
      const departmentConfig = this.getDepartmentConfig(entry.department);
      if (!departmentConfig?.defaultCostCenter) {
        errors.push('Cost center is required for this department');
      }
    }
    
    return errors;
  }

  // Check if entry already exists in ledger
  private isDuplicateEntry(entry: PayrollLedgerEntry): boolean {
    const existingEntries = this.getStoredLedgerEntries();
    return existingEntries.some(ledgerEntry => 
      ledgerEntry.reference === entry.payrollId && 
      ledgerEntry.service === 'Payroll'
    );
  }

  // Get department configuration
  private getDepartmentConfig(department: string): DepartmentPayrollConfig | undefined {
    return this.departmentConfigs.find(config => config.department === department);
  }

  // Generate unique batch ID
  private generateBatchId(): string {
    return `PL-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  }

  // Add to audit log
  private addToAuditLog(entry: PayrollLedgerAuditLog): void {
    this.auditLog.push(entry);
    // Keep only last 1000 entries
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-1000);
    }
  }

  // Get stored ledger entries
  private getStoredLedgerEntries(): LedgerEntry[] {
    try {
      const stored = localStorage.getItem('ledgerEntries');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading ledger entries:', error);
      return [];
    }
  }

  // Add ledger entries to storage
  private addLedgerEntriesToStorage(entries: LedgerEntry[]): void {
    try {
      const existing = this.getStoredLedgerEntries();
      const updated = [...existing, ...entries];
      localStorage.setItem('ledgerEntries', JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving ledger entries:', error);
    }
  }

  // Get payroll ledger statistics
  getPayrollLedgerStats(): PayrollLedgerStats {
    const payrollEntries = this.getMockPayrollEntries();
    const ledgerEntries = this.getStoredLedgerEntries().filter(entry => entry.service === 'Payroll');
    
    const departmentStats = this.departmentConfigs.map(config => {
      const deptEntries = payrollEntries.filter(entry => entry.department === config.department);
      const deptSynced = deptEntries.filter(entry => entry.postedToLedger);
      
      return {
        department: config.department,
        entryCount: deptEntries.length,
        totalAmount: deptEntries.reduce((sum, entry) => sum + entry.amount, 0),
        syncedCount: deptSynced.length,
        pendingCount: deptEntries.length - deptSynced.length
      };
    });

    return {
      totalPayrollEntries: payrollEntries.length,
      totalSyncedEntries: ledgerEntries.length,
      totalPendingSync: payrollEntries.filter(entry => !entry.postedToLedger).length,
      totalPayrollAmount: payrollEntries.reduce((sum, entry) => sum + entry.amount, 0),
      averagePayrollAmount: payrollEntries.length > 0 ? 
        payrollEntries.reduce((sum, entry) => sum + entry.amount, 0) / payrollEntries.length : 0,
      lastSyncDate: ledgerEntries.length > 0 ? ledgerEntries[ledgerEntries.length - 1].date : undefined,
      departmentStats
    };
  }

  // Get filtered payroll entries
  getFilteredPayrollEntries(filter: PayrollLedgerFilter): PayrollLedgerEntry[] {
    let entries = this.getMockPayrollEntries();
    
    if (filter.dateFrom) {
      entries = entries.filter(entry => entry.postingDate && entry.postingDate >= filter.dateFrom!);
    }
    
    if (filter.dateTo) {
      entries = entries.filter(entry => entry.postingDate && entry.postingDate <= filter.dateTo!);
    }
    
    if (filter.department) {
      entries = entries.filter(entry => entry.department === filter.department);
    }
    
    if (filter.employeeId) {
      entries = entries.filter(entry => entry.employeeId === filter.employeeId);
    }
    
    if (filter.payPeriod) {
      entries = entries.filter(entry => entry.payPeriod === filter.payPeriod);
    }
    
    if (filter.postedToLedger !== undefined) {
      entries = entries.filter(entry => entry.postedToLedger === filter.postedToLedger);
    }
    
    if (filter.costCenterId) {
      entries = entries.filter(entry => entry.costCenterId === filter.costCenterId);
    }
    
    if (filter.amountRange) {
      entries = entries.filter(entry => 
        entry.amount >= filter.amountRange!.min && 
        entry.amount <= filter.amountRange!.max
      );
    }
    
    return entries;
  }

  // Get audit log
  getAuditLog(): PayrollLedgerAuditLog[] {
    return [...this.auditLog].reverse(); // Most recent first
  }

  // Get configuration
  getConfiguration(): PayrollLedgerConfiguration {
    return { ...this.configuration };
  }

  // Update configuration
  updateConfiguration(config: Partial<PayrollLedgerConfiguration>): void {
    this.configuration = { ...this.configuration, ...config };
  }

  // Get mock payroll entries for testing
  getMockPayrollEntries(): PayrollLedgerEntry[] {
    const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    
    return [
      {
        employeeId: 'EMP-001',
        employeeName: 'Dr. Sarah Johnson',
        department: 'REPRODUCTION',
        payPeriod: currentMonth,
        amount: 45000,
        payrollId: 'PAY-2025-001',
        postedToLedger: false,
        costCenterId: 'CC-REPRO-001',
        jobTitle: 'Reproductive Specialist',
        employeeNumber: 'RT-EMP-001'
      },
      {
        employeeId: 'EMP-002',
        employeeName: 'Dr. Ahmed Al-Rashid',
        department: 'LABORATORY',
        payPeriod: currentMonth,
        amount: 38000,
        payrollId: 'PAY-2025-002',
        postedToLedger: false,
        costCenterId: 'CC-LAB-001',
        jobTitle: 'Laboratory Director',
        employeeNumber: 'RT-EMP-002'
      },
      {
        employeeId: 'EMP-003',
        employeeName: 'Dr. Fatima Hassan',
        department: 'CLINICAL',
        payPeriod: currentMonth,
        amount: 42000,
        payrollId: 'PAY-2025-003',
        postedToLedger: false,
        costCenterId: 'CC-CLINICAL-001',
        jobTitle: 'Clinical Veterinarian',
        employeeNumber: 'RT-EMP-003'
      },
      {
        employeeId: 'EMP-004',
        employeeName: 'Mohammad Ali',
        department: 'ADMINISTRATION',
        payPeriod: currentMonth,
        amount: 25000,
        payrollId: 'PAY-2025-004',
        postedToLedger: false,
        costCenterId: 'CC-ADMIN-001',
        jobTitle: 'Administrative Manager',
        employeeNumber: 'RT-EMP-004'
      },
      {
        employeeId: 'EMP-005',
        employeeName: 'Aisha Al-Mahmoud',
        department: 'LABORATORY',
        payPeriod: currentMonth,
        amount: 28000,
        payrollId: 'PAY-2025-005',
        postedToLedger: false,
        costCenterId: 'CC-LAB-001',
        jobTitle: 'Lab Technician',
        employeeNumber: 'RT-EMP-005'
      },
      {
        employeeId: 'EMP-006',
        employeeName: 'Dr. Omar Khalil',
        department: 'REPRODUCTION',
        payPeriod: currentMonth,
        amount: 40000,
        payrollId: 'PAY-2025-006',
        postedToLedger: false,
        costCenterId: 'CC-REPRO-001',
        jobTitle: 'Embryologist',
        employeeNumber: 'RT-EMP-006'
      }
    ];
  }

  // Get monthly payroll summary
  getMonthlyPayrollSummary(month: string, year: number): MonthlyPayrollSummary {
    const payrollEntries = this.getMockPayrollEntries();
    const totalAmount = payrollEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const syncedEntries = payrollEntries.filter(entry => entry.postedToLedger);
    const syncedAmount = syncedEntries.reduce((sum, entry) => sum + entry.amount, 0);
    
    const departmentBreakdown: DepartmentPayrollSummary[] = this.departmentConfigs.map(config => {
      const deptEntries = payrollEntries.filter(entry => entry.department === config.department);
      return {
        department: config.department,
        employeeCount: deptEntries.length,
        totalAmount: deptEntries.reduce((sum, entry) => sum + entry.amount, 0),
        costCenterId: config.defaultCostCenter,
        averageSalary: deptEntries.length > 0 ? 
          deptEntries.reduce((sum, entry) => sum + entry.amount, 0) / deptEntries.length : 0
      };
    });

    return {
      month,
      year,
      totalEmployees: payrollEntries.length,
      totalAmount,
      syncedAmount,
      pendingAmount: totalAmount - syncedAmount,
      departmentBreakdown,
      syncStatus: syncedEntries.length === payrollEntries.length ? 'COMPLETED' : 
                  syncedEntries.length > 0 ? 'PARTIAL' : 'PENDING',
      lastUpdated: new Date().toISOString()
    };
  }

  // Reverse payroll sync (for corrections)
  reversePayrollSync(payrollId: string, userId: string = 'system'): boolean {
    try {
      const ledgerEntries = this.getStoredLedgerEntries();
      const updatedEntries = ledgerEntries.filter(entry => entry.reference !== payrollId);
      
      if (updatedEntries.length < ledgerEntries.length) {
        localStorage.setItem('ledgerEntries', JSON.stringify(updatedEntries));
        
        // Add to audit log
        this.addToAuditLog({
          id: `AL-${Date.now()}-REVERSE`,
          action: 'REVERSE',
          payrollId,
          employeeId: 'SYSTEM',
          employeeName: 'System Reversal',
          amount: 0,
          timestamp: new Date().toISOString(),
          userId,
          details: `Reversed payroll sync for ${payrollId}`
        });
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error reversing payroll sync:', error);
      return false;
    }
  }
}

export const ledgerPayrollIntegrationService = new LedgerPayrollIntegrationService(); 