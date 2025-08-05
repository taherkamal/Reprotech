// Unified Payroll Types - Financial Definitions
// Consolidates HR and Finance module payroll types

import { EmployeeReference } from '../core/employee';
import { SystemMetadata } from '../core/common';

// Payroll allowances breakdown
export interface PayrollAllowances {
  basicAllowance: number;
  housingAllowance: number;
  transportationAllowance: number;
  mobileAllowance: number;
  communicationAllowance: number;
  mealAllowance: number;
  performanceAllowance: number;
  overtimeAllowance: number;
  bonusAllowance: number;
  ticketAllowance: number;
  otherAllowances: number;
  totalAllowances: number;
}

// Payroll deductions breakdown
export interface PayrollDeductions {
  gosiEmployee: number;
  gosiEmployer: number;
  medicalInsurance: number;
  lifeInsurance: number;
  loanDeductions: number;
  advanceDeductions: number;
  penalties: number;
  leaveDeductions: number;
  latePenalties: number;
  absentPenalties: number;
  otherDeductions: number;
  totalDeductions: number;
}

// GOSI calculation details
export interface GOSICalculation {
  employeeRate: number; // 9%
  employerRate: number; // 11%
  gosiSalary: number; // Base salary for GOSI calculation
  employeeContribution: number;
  employerContribution: number;
  totalContribution: number;
  exemptionReason?: string;
  isExempt: boolean;
}

// End of Service (EOS) calculation
export interface EOSCalculation {
  totalServiceYears: number;
  totalServiceMonths: number;
  basicSalaryForEOS: number;
  eosRatePerYear: number;
  accruedAmount: number;
  totalEOSBenefit: number;
  previousPayouts: number;
  netEOSBenefit: number;
  calculationMethod: 'Progressive' | 'Fixed';
  lastCalculationDate: string;
}

// Overtime calculation
export interface OvertimeCalculation {
  regularHours: number;
  overtimeHours: number;
  overtimeRate: number; // multiplier (e.g., 1.5)
  hourlyRate: number;
  overtimeAmount: number;
  nightShiftHours?: number;
  nightShiftRate?: number;
  nightShiftAmount?: number;
  weekendHours?: number;
  weekendRate?: number;
  weekendAmount?: number;
  totalOvertimeAmount: number;
}

// Attendance summary
export interface AttendanceSummary {
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  holidayDays: number;
  sickLeaveDays: number;
  vacationDays: number;
  unpaidLeaveDays: number;
  lateArrivals: number;
  earlyDepartures: number;
  attendanceRate: number;
}

// WPS (Wage Protection System) information
export interface WPSInformation {
  wpsReference: string;
  wpsFileName: string;
  wpsStatus: 'Pending' | 'Submitted' | 'Approved' | 'Rejected';
  submissionDate?: string;
  approvalDate?: string;
  bankCode: string;
  bankName: string;
  employeeAccountNumber: string;
  employeeIBAN: string;
  salaryPaymentDate: string;
  isWPSCompliant: boolean;
}

// Payroll validation results
export interface PayrollValidation {
  isValid: boolean;
  errors: PayrollValidationError[];
  warnings: PayrollValidationWarning[];
  validationDate: string;
  validatedBy: string;
}

export interface PayrollValidationError {
  code: string;
  message: string;
  field: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
}

export interface PayrollValidationWarning {
  code: string;
  message: string;
  field: string;
  canIgnore: boolean;
}

// Main unified Payslip interface
export interface Payslip {
  id: string;
  payslipNumber: string;
  
  // Employee information
  employee: EmployeeReference;
  employeeNumber: string;
  employeeName: string;
  department: string;
  position: string;
  contractType: string;
  
  // Payroll period
  payrollPeriod: string;
  periodLabel: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  payDate: string;
  
  // Salary structure
  basicSalary: number;
  allowances: PayrollAllowances;
  deductions: PayrollDeductions;
  
  // Calculations
  grossSalary: number;
  netSalary: number;
  totalEarnings: number;
  totalDeductions: number;
  
  // KSA-specific calculations
  gosiCalculation: GOSICalculation;
  eosCalculation: EOSCalculation;
  overtimeCalculation?: OvertimeCalculation;
  
  // Attendance
  attendanceSummary: AttendanceSummary;
  
  // WPS compliance
  wpsInformation: WPSInformation;
  
  // Validation
  validation: PayrollValidation;
  
  // Payment information
  paymentMethod: 'WPS' | 'Bank Transfer' | 'Cash' | 'Check';
  paymentStatus: 'Pending' | 'Processed' | 'Paid' | 'Failed' | 'Cancelled';
  paymentDate?: string;
  paymentReference?: string;
  
  // Additional information
  currency: string;
  exchangeRate?: number;
  baseCurrency?: string;
  
  // Status tracking
  status: PayslipStatus;
  isLocked: boolean;
  isOffCycle: boolean;
  offCycleReason?: string;
  
  // Approval workflow
  approvalStatus: 'Draft' | 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  approvalDate?: string;
  
  // Company information
  companyInfo: {
    companyName: string;
    companyAddress: string;
    companyPhone: string;
    companyEmail: string;
    companyLogo?: string;
    commercialRegistration: string;
    taxNumber: string;
  };
  
  // Documents and reporting
  pdfGenerated: boolean;
  pdfFilePath?: string;
  emailSent: boolean;
  emailDate?: string;
  
  // Notes and comments
  notes?: string;
  internalNotes?: string;
  
  // System metadata
  systemMetadata: SystemMetadata;
}

// Payroll run summary
export interface PayrollRunSummary {
  id: string;
  payrollRunNumber: string;
  payrollPeriod: string;
  runDate: string;
  
  // Employee counts
  totalEmployees: number;
  processedEmployees: number;
  pendingEmployees: number;
  errorEmployees: number;
  
  // Financial summary
  totalGrossSalary: number;
  totalNetSalary: number;
  totalAllowances: number;
  totalDeductions: number;
  totalGosiContributions: number;
  totalEOSAccruals: number;
  
  // Status
  status: 'In Progress' | 'Completed' | 'Failed' | 'Cancelled';
  completionPercentage: number;
  
  // WPS integration
  wpsFilesGenerated: number;
  wpsSubmissionStatus: 'Pending' | 'Submitted' | 'Approved' | 'Rejected';
  
  // Approval
  approvalStatus: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  approvalDate?: string;
  
  // System metadata
  systemMetadata: SystemMetadata;
}

// Payroll analytics
export interface PayrollAnalytics {
  period: string;
  totalPayrollCost: number;
  averageSalary: number;
  medianSalary: number;
  
  // Department breakdown
  departmentBreakdown: {
    department: string;
    employeeCount: number;
    totalCost: number;
    averageSalary: number;
  }[];
  
  // Cost breakdown
  salaryDistribution: {
    basicSalary: number;
    allowances: number;
    deductions: number;
    gosiContributions: number;
    eosAccruals: number;
  };
  
  // Trends
  monthlyTrends: {
    month: string;
    totalCost: number;
    employeeCount: number;
    averageSalary: number;
  }[];
  
  // Compliance metrics
  complianceMetrics: {
    wpsCompliance: number;
    gosiCompliance: number;
    eosCompliance: number;
    taxCompliance: number;
  };
}

// Payroll type definitions
export type PayslipStatus = 
  | 'Draft'
  | 'Calculated'
  | 'Validated'
  | 'Approved'
  | 'Processed'
  | 'Paid'
  | 'Cancelled'
  | 'Archived';

export type PayrollFrequency = 
  | 'Monthly'
  | 'Bi-Weekly'
  | 'Weekly'
  | 'Quarterly'
  | 'Annual';

export type PayrollComponent = 
  | 'Basic Salary'
  | 'Allowance'
  | 'Deduction'
  | 'Benefit'
  | 'Tax'
  | 'GOSI'
  | 'Bonus'
  | 'Overtime';

// Payroll constants
export const PAYSLIP_STATUSES: PayslipStatus[] = [
  'Draft',
  'Calculated',
  'Validated',
  'Approved',
  'Processed',
  'Paid',
  'Cancelled',
  'Archived'
];

export const PAYROLL_FREQUENCIES: PayrollFrequency[] = [
  'Monthly',
  'Bi-Weekly',
  'Weekly',
  'Quarterly',
  'Annual'
];

export const PAYROLL_COMPONENTS: PayrollComponent[] = [
  'Basic Salary',
  'Allowance',
  'Deduction',
  'Benefit',
  'Tax',
  'GOSI',
  'Bonus',
  'Overtime'
];

// Payroll utility functions
export const calculateNetSalary = (payslip: Payslip): number => {
  return payslip.grossSalary - payslip.totalDeductions;
};

export const calculateGrossSalary = (payslip: Payslip): number => {
  return payslip.basicSalary + payslip.allowances.totalAllowances;
};

export const calculateGosiContributions = (basicSalary: number): GOSICalculation => {
  const employeeRate = 0.09; // 9%
  const employerRate = 0.11; // 11%
  const gosiSalary = basicSalary; // Simplified calculation
  
  return {
    employeeRate: employeeRate * 100,
    employerRate: employerRate * 100,
    gosiSalary,
    employeeContribution: gosiSalary * employeeRate,
    employerContribution: gosiSalary * employerRate,
    totalContribution: gosiSalary * (employeeRate + employerRate),
    isExempt: false
  };
};

export const calculateEOSBenefit = (
  basicSalary: number,
  serviceYears: number,
  serviceMonths: number
): EOSCalculation => {
  const totalServiceYears = serviceYears + (serviceMonths / 12);
  let eosRatePerYear = 0.5; // First 5 years
  
  if (totalServiceYears > 5) {
    eosRatePerYear = 1.0; // After 5 years
  }
  
  const accruedAmount = basicSalary * eosRatePerYear * totalServiceYears;
  
  return {
    totalServiceYears,
    totalServiceMonths: serviceMonths,
    basicSalaryForEOS: basicSalary,
    eosRatePerYear,
    accruedAmount,
    totalEOSBenefit: accruedAmount,
    previousPayouts: 0,
    netEOSBenefit: accruedAmount,
    calculationMethod: 'Progressive',
    lastCalculationDate: new Date().toISOString()
  };
};

export const formatPayrollAmount = (amount: number, currency: string = 'SAR'): string => {
  return new Intl.NumberFormat('en-SA', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export const getPayslipStatusColor = (status: PayslipStatus): string => {
  const colorMap: Record<PayslipStatus, string> = {
    'Draft': 'gray',
    'Calculated': 'blue',
    'Validated': 'blue',
    'Approved': 'green',
    'Processed': 'green',
    'Paid': 'green',
    'Cancelled': 'red',
    'Archived': 'gray'
  };
  return colorMap[status] || 'gray';
};

export const isPayslipEditable = (payslip: Payslip): boolean => {
  return !payslip.isLocked && ['Draft', 'Calculated'].includes(payslip.status);
};

export const validatePayslip = (payslip: Payslip): PayrollValidation => {
  const errors: PayrollValidationError[] = [];
  const warnings: PayrollValidationWarning[] = [];
  
  // Basic validations
  if (payslip.basicSalary <= 0) {
    errors.push({
      code: 'BASIC_SALARY_ZERO',
      message: 'Basic salary must be greater than zero',
      field: 'basicSalary',
      severity: 'Critical'
    });
  }
  
  if (payslip.netSalary < 0) {
    errors.push({
      code: 'NEGATIVE_NET_SALARY',
      message: 'Net salary cannot be negative',
      field: 'netSalary',
      severity: 'Critical'
    });
  }
  
  // GOSI validation
  if (!payslip.gosiCalculation.isExempt && payslip.gosiCalculation.employeeContribution <= 0) {
    warnings.push({
      code: 'GOSI_CONTRIBUTION_ZERO',
      message: 'GOSI contribution is zero for non-exempt employee',
      field: 'gosiCalculation',
      canIgnore: false
    });
  }
  
  // WPS validation
  if (payslip.paymentMethod === 'WPS' && !payslip.wpsInformation.isWPSCompliant) {
    errors.push({
      code: 'WPS_NOT_COMPLIANT',
      message: 'WPS payment method requires WPS compliance',
      field: 'wpsInformation',
      severity: 'High'
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validationDate: new Date().toISOString(),
    validatedBy: 'System'
  };
}; 