// Payslip Types
export interface Payslip {
  id: string;
  payslipNumber: string;
  employeeId: string;
  employeeName: string;
  period: {
    startDate: string;
    endDate: string;
  };
  lineItems: PayslipLineItem[];
  allowances: PayslipAllowance[];
  deductions: PayslipDeduction[];
  taxes: PayslipTax[];
  gosiCalculation: {
    employeeContribution: number;
    employerContribution: number;
    totalContribution: number;
  };
  eosCalculation: {
    accruedAmount: number;
    paidAmount: number;
    remainingAmount: number;
  };
  grossSalary: number;
  netSalary: number;
  status: PayslipStatus;
  type: PayslipType;
  issuedDate: string;
  paymentDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayslipBasic {
  id: string;
  payslipNumber: string;
  employeeName: string;
  grossSalary: number;
  netSalary: number;
  status: PayslipStatus;
  period: string;
}

export interface PayslipReference {
  id: string;
  payslipNumber: string;
  employeeName: string;
  netSalary: number;
  status: PayslipStatus;
}

export interface PayslipLineItem {
  id: string;
  description: string;
  type: 'BASIC_SALARY' | 'OVERTIME' | 'BONUS' | 'COMMISSION' | 'OTHER';
  amount: number;
  taxable: boolean;
}

export interface PayslipAllowance {
  id: string;
  type: AllowanceType;
  description: string;
  amount: number;
  taxable: boolean;
}

export interface PayslipDeduction {
  id: string;
  type: DeductionType;
  description: string;
  amount: number;
  percentage?: number;
}

export interface PayslipTax {
  id: string;
  type: TaxType;
  description: string;
  amount: number;
  rate: number;
}

export type PayslipStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'CANCELLED' | 'VOIDED';
export type PayslipType = 'REGULAR' | 'BONUS' | 'EOS' | 'TERMINATION' | 'SPECIAL';
export type AllowanceType = 'HOUSING' | 'TRANSPORT' | 'MEAL' | 'COMMUNICATION' | 'EDUCATION' | 'OTHER';
export type DeductionType = 'GOSI' | 'INCOME_TAX' | 'LOAN' | 'INSURANCE' | 'OTHER';
export type TaxType = 'INCOME_TAX' | 'GOSI' | 'WITHHOLDING_TAX' | 'OTHER';

export const PAYSLIP_STATUSES: PayslipStatus[] = ['DRAFT', 'ISSUED', 'PAID', 'CANCELLED', 'VOIDED'];
export const PAYSLIP_TYPES: PayslipType[] = ['REGULAR', 'BONUS', 'EOS', 'TERMINATION', 'SPECIAL'];
export const ALLOWANCE_TYPES: AllowanceType[] = ['HOUSING', 'TRANSPORT', 'MEAL', 'COMMUNICATION', 'EDUCATION', 'OTHER'];
export const DEDUCTION_TYPES: DeductionType[] = ['GOSI', 'INCOME_TAX', 'LOAN', 'INSURANCE', 'OTHER'];

export const getPayslipDisplayName = (payslip: Payslip): string => {
  return `${payslip.payslipNumber} - ${payslip.employeeName}`;
};

export const calculatePayslipTotal = (payslip: Payslip): number => {
  const grossTotal = payslip.lineItems.reduce((sum, item) => sum + item.amount, 0);
  const allowanceTotal = payslip.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
  const deductionTotal = payslip.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
  const taxTotal = payslip.taxes.reduce((sum, tax) => sum + tax.amount, 0);
  
  return grossTotal + allowanceTotal - deductionTotal - taxTotal;
};

export const getPayslipStatusDisplayName = (status: PayslipStatus): string => {
  const statusMap: Record<PayslipStatus, string> = {
    DRAFT: 'Draft',
    ISSUED: 'Issued',
    PAID: 'Paid',
    CANCELLED: 'Cancelled',
    VOIDED: 'Voided'
  };
  return statusMap[status];
};

export const isPayslipProcessed = (payslip: Payslip): boolean => {
  return payslip.status === 'PAID';
}; 
