// Payroll Engine Service
import {
  PayrollRun,
  PayrollStatus,
  Payslip,
  SalaryComponent,
  PayrollCalculation,
  PayrollDashboardStats,
  BulkPayrollRequest,
  EmployeeContract,
  EmployeeAttendanceRecord,
  PerformanceBonusData,
  PayrollPeriod
} from '../types/payrollTypes';

class PayrollService {
  private apiBaseUrl = '/api/hr/payroll';

  // Mock data stores
  private mockContracts: EmployeeContract[] = [
    {
      employeeId: 'EMP-001',
      contractType: 'Full-time',
      startDate: '2023-01-01',
      baseSalary: 15000,
      allowances: {
        housing: 3750,
        transport: 1500,
        mobile: 200,
        meal: 300
      },
      benefits: {
        medicalInsurance: true,
        lifeInsurance: true,
        gosiCoverage: true
      },
      workingHours: {
        dailyHours: 8,
        weeklyHours: 40,
        overtimeRate: 1.5
      }
    },
    {
      employeeId: 'EMP-002',
      contractType: 'Full-time',
      startDate: '2023-03-15',
      baseSalary: 12000,
      allowances: {
        housing: 3000,
        transport: 1200,
        mobile: 200,
        meal: 300
      },
      benefits: {
        medicalInsurance: true,
        lifeInsurance: true,
        gosiCoverage: true
      },
      workingHours: {
        dailyHours: 8,
        weeklyHours: 40,
        overtimeRate: 1.5
      }
    },
    {
      employeeId: 'EMP-003',
      contractType: 'Full-time',
      startDate: '2023-06-01',
      baseSalary: 10000,
      allowances: {
        housing: 2500,
        transport: 1000,
        mobile: 200,
        meal: 300
      },
      benefits: {
        medicalInsurance: true,
        lifeInsurance: true,
        gosiCoverage: true
      },
      workingHours: {
        dailyHours: 8,
        weeklyHours: 40,
        overtimeRate: 1.5
      }
    },
    {
      employeeId: 'EMP-004',
      contractType: 'Full-time',
      startDate: '2023-02-01',
      baseSalary: 14000,
      allowances: {
        housing: 3500,
        transport: 1400,
        mobile: 200,
        meal: 300
      },
      benefits: {
        medicalInsurance: true,
        lifeInsurance: true,
        gosiCoverage: true
      },
      workingHours: {
        dailyHours: 8,
        weeklyHours: 40,
        overtimeRate: 1.5
      }
    },
    {
      employeeId: 'EMP-005',
      contractType: 'Full-time',
      startDate: '2023-04-15',
      baseSalary: 16000,
      allowances: {
        housing: 4000,
        transport: 1600,
        mobile: 200,
        meal: 300
      },
      benefits: {
        medicalInsurance: true,
        lifeInsurance: true,
        gosiCoverage: true
      },
      workingHours: {
        dailyHours: 8,
        weeklyHours: 40,
        overtimeRate: 1.5
      }
    }
  ];

  private mockAttendanceRecords: EmployeeAttendanceRecord[] = [
    {
      employeeId: 'EMP-001',
      month: '2025-01',
      totalWorkingDays: 22,
      workedDays: 22,
      absentDays: 0,
      lateDays: 0,
      overtimeHours: 12,
      leaveBalance: {
        annual: 25,
        sick: 10,
        emergency: 5
      },
      penalties: {
        lateDeduction: 0,
        absentDeduction: 0
      }
    },
    {
      employeeId: 'EMP-002',
      month: '2025-01',
      totalWorkingDays: 22,
      workedDays: 20,
      absentDays: 2,
      lateDays: 3,
      overtimeHours: 8,
      leaveBalance: {
        annual: 20,
        sick: 8,
        emergency: 3
      },
      penalties: {
        lateDeduction: 100,
        absentDeduction: 200
      }
    },
    {
      employeeId: 'EMP-003',
      month: '2025-01',
      totalWorkingDays: 22,
      workedDays: 22,
      absentDays: 0,
      lateDays: 0,
      overtimeHours: 6,
      leaveBalance: {
        annual: 22,
        sick: 9,
        emergency: 4
      },
      penalties: {
        lateDeduction: 0,
        absentDeduction: 0
      }
    },
    {
      employeeId: 'EMP-004',
      month: '2025-01',
      totalWorkingDays: 22,
      workedDays: 22,
      absentDays: 0,
      lateDays: 1,
      overtimeHours: 15,
      leaveBalance: {
        annual: 18,
        sick: 7,
        emergency: 2
      },
      penalties: {
        lateDeduction: 0,
        absentDeduction: 0
      }
    },
    {
      employeeId: 'EMP-005',
      month: '2025-01',
      totalWorkingDays: 22,
      workedDays: 22,
      absentDays: 0,
      lateDays: 0,
      overtimeHours: 18,
      leaveBalance: {
        annual: 27,
        sick: 12,
        emergency: 6
      },
      penalties: {
        lateDeduction: 0,
        absentDeduction: 0
      }
    }
  ];

  private mockPerformanceBonuses: PerformanceBonusData[] = [
    {
      employeeId: 'EMP-001',
      month: '2025-01',
      performanceScore: 9.2,
      bonusAmount: 1500,
      bonusPercentage: 10,
      approvedBy: 'MGR-001',
      approvalDate: '2025-01-25',
      status: 'approved'
    },
    {
      employeeId: 'EMP-002',
      month: '2025-01',
      performanceScore: 7.8,
      bonusAmount: 800,
      bonusPercentage: 6.7,
      approvedBy: 'MGR-002',
      approvalDate: '2025-01-25',
      status: 'approved'
    },
    {
      employeeId: 'EMP-003',
      month: '2025-01',
      performanceScore: 8.5,
      bonusAmount: 600,
      bonusPercentage: 6,
      approvedBy: 'MGR-003',
      approvalDate: '2025-01-25',
      status: 'approved'
    },
    {
      employeeId: 'EMP-004',
      month: '2025-01',
      performanceScore: 8.8,
      bonusAmount: 1200,
      bonusPercentage: 8.6,
      approvedBy: 'MGR-001',
      approvalDate: '2025-01-25',
      status: 'approved'
    },
    {
      employeeId: 'EMP-005',
      month: '2025-01',
      performanceScore: 9.5,
      bonusAmount: 2000,
      bonusPercentage: 12.5,
      approvedBy: 'MGR-004',
      approvalDate: '2025-01-25',
      status: 'approved'
    }
  ];

  // Core service methods
  async getEmployeeContract(employeeId: string): Promise<EmployeeContract | null> {
    try {
      // In real app, make API call
      // const response = await fetch(`${this.apiBaseUrl}/contracts/${employeeId}`);
      // return await response.json();
      
      const contract = this.mockContracts.find(c => c.employeeId === employeeId);
      return contract || null;
    } catch (error) {
      console.error('Error fetching employee contract:', error);
      throw error;
    }
  }

  async getEmployeeAttendance(employeeId: string, month: string): Promise<EmployeeAttendanceRecord | null> {
    try {
      // In real app, make API call
      // const response = await fetch(`${this.apiBaseUrl}/attendance/${employeeId}/${month}`);
      // return await response.json();
      
      const attendance = this.mockAttendanceRecords.find(
        a => a.employeeId === employeeId && a.month === month
      );
      return attendance || null;
    } catch (error) {
      console.error('Error fetching employee attendance:', error);
      throw error;
    }
  }

  async getPerformanceBonus(employeeId: string, month: string): Promise<PerformanceBonusData | null> {
    try {
      // In real app, make API call
      // const response = await fetch(`${this.apiBaseUrl}/performance-bonus/${employeeId}/${month}`);
      // return await response.json();
      
      const bonus = this.mockPerformanceBonuses.find(
        b => b.employeeId === employeeId && b.month === month
      );
      return bonus || null;
    } catch (error) {
      console.error('Error fetching performance bonus:', error);
      throw error;
    }
  }

  // Payroll calculation methods
  async calculatePayroll(employeeId: string, period: string): Promise<PayrollCalculation> {
    try {
      const contract = await this.getEmployeeContract(employeeId);
      const attendance = await this.getEmployeeAttendance(employeeId, period);
      const performanceBonus = await this.getPerformanceBonus(employeeId, period);

      if (!contract) {
        throw new Error(`Contract not found for employee ${employeeId}`);
      }

      if (!attendance) {
        throw new Error(`Attendance data not found for employee ${employeeId} in period ${period}`);
      }

      // Base salary calculation
      const workingDaysRatio = attendance.workedDays / attendance.totalWorkingDays;
      const baseSalary = contract.baseSalary * workingDaysRatio;

      // Allowances calculation
      const housingAllowance = contract.allowances.housing * workingDaysRatio;
      const transportAllowance = contract.allowances.transport * workingDaysRatio;
      const mobileAllowance = contract.allowances.mobile;
      const mealAllowance = contract.allowances.meal * workingDaysRatio;

      // Overtime calculation
      const overtimePay = (contract.baseSalary / attendance.totalWorkingDays / contract.workingHours.dailyHours) * 
                         attendance.overtimeHours * contract.workingHours.overtimeRate;

      // Performance bonus
      const bonuses = performanceBonus?.bonusAmount || 0;

      // Total allowances and gross salary
      const totalAllowances = housingAllowance + transportAllowance + mobileAllowance + mealAllowance;
      const grossSalary = baseSalary + totalAllowances + overtimePay + bonuses;

      // GOSI calculations (Saudi rates)
      const gosiSalary = Math.min(grossSalary, 45000); // GOSI cap
      const gosiEmployee = gosiSalary * 0.09; // 9%
      const gosiEmployer = gosiSalary * 0.11; // 11%

      // Insurance deductions
      const medicalInsurance = contract.benefits.medicalInsurance ? 500 : 0;
      const lifeInsurance = contract.benefits.lifeInsurance ? 100 : 0;

      // Penalties and other deductions
      const latePenalties = attendance.penalties.lateDeduction;
      const absentDeductions = attendance.penalties.absentDeduction;
      const leaveDeductions = 0; // Calculate based on unpaid leave if any

      // Total deductions
      const totalDeductions = gosiEmployee + medicalInsurance + lifeInsurance + 
                             latePenalties + absentDeductions + leaveDeductions;

      // Net salary
      const netSalary = grossSalary - totalDeductions;

      const calculation: PayrollCalculation = {
        employeeId,
        period,
        baseSalary,
        housingAllowance,
        transportAllowance,
        mobileAllowance,
        mealAllowance,
        overtimePay,
        bonuses,
        totalAllowances,
        grossSalary,
        gosiEmployee,
        gosiEmployer,
        medicalInsurance,
        lifeInsurance,
        loanDeductions: 0,
        advanceDeductions: 0,
        latePenalties,
        absentDeductions,
        leaveDeductions,
        otherDeductions: 0,
        totalDeductions,
        netSalary,
        workedDays: attendance.workedDays,
        totalWorkingDays: attendance.totalWorkingDays,
        workingDaysRatio,
        taxableIncome: grossSalary,
        incomeTax: 0, // Saudi Arabia has no income tax
        zakatDeduction: 0
      };

      return calculation;
    } catch (error) {
      console.error('Error calculating payroll:', error);
      throw error;
    }
  }

  // Payslip generation
  async generatePayslip(employeeId: string, period: string): Promise<Payslip> {
    try {
      const contract = await this.getEmployeeContract(employeeId);
      const attendance = await this.getEmployeeAttendance(employeeId, period);
      const calculation = await this.calculatePayroll(employeeId, period);

      if (!contract || !attendance) {
        throw new Error('Required data not found');
      }

      // Get employee details (mock)
      const employeeData = {
        employeeName: this.getEmployeeName(employeeId),
        employeeNumber: employeeId,
        department: this.getEmployeeDepartment(employeeId),
        position: this.getEmployeePosition(employeeId)
      };

      const payslip: Payslip = {
        id: `PS-${period}-${employeeId}`,
        employeeId,
        employeeName: employeeData.employeeName,
        employeeNumber: employeeData.employeeNumber,
        department: employeeData.department,
        position: employeeData.position,
        period,
        periodLabel: this.formatPeriodLabel(period),
        payDate: this.getPayDate(period),
        
        earnings: {
          basicSalary: calculation.baseSalary,
          housingAllowance: calculation.housingAllowance,
          transportAllowance: calculation.transportAllowance,
          mobileAllowance: calculation.mobileAllowance,
          mealAllowance: calculation.mealAllowance,
          overtimePay: calculation.overtimePay,
          bonuses: calculation.bonuses,
          otherEarnings: 0,
          totalEarnings: calculation.grossSalary
        },
        
        deductions: {
          gosiEmployee: calculation.gosiEmployee,
          medicalInsurance: calculation.medicalInsurance,
          lifeInsurance: calculation.lifeInsurance,
          loanDeductions: calculation.loanDeductions,
          advanceDeductions: calculation.advanceDeductions,
          penalties: calculation.latePenalties + calculation.absentDeductions,
          leaveDeductions: calculation.leaveDeductions,
          otherDeductions: calculation.otherDeductions,
          totalDeductions: calculation.totalDeductions
        },
        
        grossPay: calculation.grossSalary,
        netPay: calculation.netSalary,
        
        totalWorkingDays: attendance.totalWorkingDays,
        workedDays: attendance.workedDays,
        absentDays: attendance.absentDays,
        
        gosiSalary: Math.min(calculation.grossSalary, 45000),
        gosiEmployeeContribution: calculation.gosiEmployee,
        gosiEmployerContribution: calculation.gosiEmployer,
        
        companyName: 'Reprotech Veterinary Services',
        companyAddress: 'Riyadh, Saudi Arabia',
        companyPhone: '+966 11 234 5678',
        
        generatedAt: new Date().toISOString(),
        generatedBy: 'Payroll System',
        isLocked: false
      };

      return payslip;
    } catch (error) {
      console.error('Error generating payslip:', error);
      throw error;
    }
  }

  // Bulk payroll processing
  async processBulkPayroll(request: BulkPayrollRequest): Promise<PayrollRun[]> {
    try {
      const payrollRuns: PayrollRun[] = [];

      for (const employeeId of request.employeeIds) {
        try {
          const calculation = await this.calculatePayroll(employeeId, request.period);
          const employeeData = {
            employeeName: this.getEmployeeName(employeeId),
            department: this.getEmployeeDepartment(employeeId)
          };

          const payrollRun: PayrollRun = {
            id: `PR-${request.period}-${employeeId}`,
            employeeId,
            employeeName: employeeData.employeeName,
            department: employeeData.department,
            period: request.period,
            periodLabel: this.formatPeriodLabel(request.period),
            calculation,
            adjustments: [],
            status: request.autoApprove ? 'Approved' : 'Draft',
            payslipId: `PS-${request.period}-${employeeId}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            version: 1,
            notes: request.notes
          };

          if (request.autoApprove) {
            payrollRun.processedAt = new Date().toISOString();
            payrollRun.processedBy = 'system';
          }

          payrollRuns.push(payrollRun);
        } catch (error) {
          console.error(`Error processing payroll for employee ${employeeId}:`, error);
          // Continue processing other employees
        }
      }

      return payrollRuns;
    } catch (error) {
      console.error('Error processing bulk payroll:', error);
      throw error;
    }
  }

  // Export methods
  async exportPayrollToCSV(period: string, employeeIds?: string[]): Promise<Blob> {
    try {
      const payrollData: PayrollRun[] = [];
      
      // Get payroll data for specified employees or all
      const targetEmployees = employeeIds || this.mockContracts.map(c => c.employeeId);
      
      for (const employeeId of targetEmployees) {
        const calculation = await this.calculatePayroll(employeeId, period);
        const employeeData = {
          employeeName: this.getEmployeeName(employeeId),
          department: this.getEmployeeDepartment(employeeId)
        };

        payrollData.push({
          id: `PR-${period}-${employeeId}`,
          employeeId,
          employeeName: employeeData.employeeName,
          department: employeeData.department,
          period,
          periodLabel: this.formatPeriodLabel(period),
          calculation,
          adjustments: [],
          status: 'Calculated',
          payslipId: `PS-${period}-${employeeId}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1
        });
      }

      // Generate CSV content
      const headers = [
        'Employee ID',
        'Employee Name',
        'Department',
        'Period',
        'Basic Salary',
        'Allowances',
        'Overtime',
        'Bonuses',
        'Gross Salary',
        'GOSI Employee',
        'Medical Insurance',
        'Total Deductions',
        'Net Salary'
      ];

      const csvRows = [
        headers.join(','),
        ...payrollData.map(payroll => [
          payroll.employeeId,
          `"${payroll.employeeName}"`,
          `"${payroll.department}"`,
          payroll.periodLabel,
          payroll.calculation.baseSalary.toFixed(2),
          payroll.calculation.totalAllowances.toFixed(2),
          payroll.calculation.overtimePay.toFixed(2),
          payroll.calculation.bonuses.toFixed(2),
          payroll.calculation.grossSalary.toFixed(2),
          payroll.calculation.gosiEmployee.toFixed(2),
          payroll.calculation.medicalInsurance.toFixed(2),
          payroll.calculation.totalDeductions.toFixed(2),
          payroll.calculation.netSalary.toFixed(2)
        ].join(','))
      ];

      const csvContent = csvRows.join('\n');
      return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    } catch (error) {
      console.error('Error exporting payroll to CSV:', error);
      throw error;
    }
  }

  // Finance integration
  async syncWithFinanceLedger(payrollRuns: PayrollRun[]): Promise<{ success: boolean; transactionIds: string[] }> {
    try {
      // Mock finance integration
      // In real app, this would sync with the finance module
      const transactionIds: string[] = [];

      for (const payroll of payrollRuns) {
        if (payroll.status === 'Paid') {
          // Create journal entries for:
          // 1. Salary expense
          // 2. GOSI expense (employer portion)
          // 3. Payable accounts
          
          const transactionId = `FT-${payroll.period}-${payroll.employeeId}-${Date.now()}`;
          transactionIds.push(transactionId);

          // Mock journal entries
          const journalEntries = [
            {
              account: 'Salary Expense',
              debit: payroll.calculation.grossSalary,
              credit: 0,
              description: `Salary for ${payroll.employeeName} - ${payroll.periodLabel}`
            },
            {
              account: 'GOSI Expense',
              debit: payroll.calculation.gosiEmployer,
              credit: 0,
              description: `GOSI Employer contribution for ${payroll.employeeName}`
            },
            {
              account: 'Salary Payable',
              debit: 0,
              credit: payroll.calculation.netSalary,
              description: `Net salary payable to ${payroll.employeeName}`
            },
            {
              account: 'GOSI Payable',
              debit: 0,
              credit: payroll.calculation.gosiEmployee + payroll.calculation.gosiEmployer,
              description: `GOSI contributions payable for ${payroll.employeeName}`
            }
          ];

          console.log(`Created journal entries for transaction ${transactionId}:`, journalEntries);
        }
      }

      return {
        success: true,
        transactionIds
      };
    } catch (error) {
      console.error('Error syncing with finance ledger:', error);
      return {
        success: false,
        transactionIds: []
      };
    }
  }

  // Utility methods
  private getEmployeeName(employeeId: string): string {
    const names: Record<string, string> = {
      'EMP-001': 'Dr. Sarah Johnson',
      'EMP-002': 'Ahmed Al-Mansouri',
      'EMP-003': 'Maria Rodriguez',
      'EMP-004': 'Omar Hassan',
      'EMP-005': 'Lisa Chen'
    };
    return names[employeeId] || 'Unknown Employee';
  }

  private getEmployeeDepartment(employeeId: string): string {
    const departments: Record<string, string> = {
      'EMP-001': 'Veterinary Services',
      'EMP-002': 'Laboratory',
      'EMP-003': 'Administration',
      'EMP-004': 'Field Operations',
      'EMP-005': 'Research & Development'
    };
    return departments[employeeId] || 'Unknown Department';
  }

  private getEmployeePosition(employeeId: string): string {
    const positions: Record<string, string> = {
      'EMP-001': 'Senior Veterinarian',
      'EMP-002': 'Lab Technician',
      'EMP-003': 'Administrative Assistant',
      'EMP-004': 'Field Supervisor',
      'EMP-005': 'Research Scientist'
    };
    return positions[employeeId] || 'Unknown Position';
  }

  private formatPeriodLabel(period: string): string {
    const [year, month] = period.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  private getPayDate(period: string): string {
    const [year, month] = period.split('-');
    // Typically salary is paid on the last working day of the month
    const lastDay = new Date(parseInt(year), parseInt(month), 0);
    return lastDay.toISOString().split('T')[0];
  }

  // Dashboard stats
  async getPayrollDashboardStats(period?: string): Promise<PayrollDashboardStats> {
    try {
      // Mock implementation - in real app, aggregate from database
      const currentPeriod: PayrollPeriod = {
        id: 'PP-2025-01',
        period: '2025-01',
        periodLabel: 'January 2025',
        startDate: '2025-01-01',
        endDate: '2025-01-31',
        payDate: '2025-01-31',
        cutoffDate: '2025-01-25',
        status: 'Processing',
        totalEmployees: 5,
        processedEmployees: 3,
        paidEmployees: 1,
        totalGross: 105050,
        totalNet: 90860,
        totalDeductions: 14190,
        createdAt: '2025-01-01T00:00:00Z',
        createdBy: 'system'
      };

      const stats: PayrollDashboardStats = {
        currentPeriod,
        totalEmployees: 5,
        processedPayrolls: 3,
        pendingPayrolls: 2,
        paidPayrolls: 1,
        totalGrossPay: 105050,
        totalNetPay: 90860,
        totalDeductions: 14190,
        totalBonuses: 6100,
        totalAllowances: 26400,
        departmentBreakdown: [
          {
            department: 'Veterinary Services',
            employeeCount: 1,
            totalGross: 23050,
            totalNet: 20830,
            averageSalary: 23050,
            processedCount: 1,
            pendingCount: 0
          },
          {
            department: 'Laboratory',
            employeeCount: 1,
            totalGross: 18100,
            totalNet: 15740,
            averageSalary: 18100,
            processedCount: 1,
            pendingCount: 0
          },
          {
            department: 'Administration',
            employeeCount: 1,
            totalGross: 15000,
            totalNet: 13230,
            averageSalary: 15000,
            processedCount: 0,
            pendingCount: 1
          },
          {
            department: 'Field Operations',
            employeeCount: 1,
            totalGross: 21600,
            totalNet: 18820,
            averageSalary: 21600,
            processedCount: 0,
            pendingCount: 1
          },
          {
            department: 'Research & Development',
            employeeCount: 1,
            totalGross: 25300,
            totalNet: 22340,
            averageSalary: 25300,
            processedCount: 1,
            pendingCount: 0
          }
        ],
        monthlyTrends: [],
        pendingApprovals: 1,
        failedPayrolls: 1,
        overduePayments: 0
      };

      return stats;
    } catch (error) {
      console.error('Error getting payroll dashboard stats:', error);
      throw error;
    }
  }
}

export const payrollService = new PayrollService();
export default payrollService; 