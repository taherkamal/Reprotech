// Unified Ledger Types - Financial Definitions
// Consolidates Finance and HR module ledger types

import { EmployeeReference } from '../core/employee';
import { CustomerReference } from '../core/customer';
import { SystemMetadata } from '../core/common';

// Cost center allocation for ledger entries
export interface CostCenterAllocation {
  costCenterId: string;
  costCenterName: string;
  allocationPercentage: number;
  allocationAmount: number;
  description?: string;
}

// Account classification
export interface AccountInfo {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  accountCategory: string;
  isActive: boolean;
}

// Journal entry reference
export interface JournalEntryReference {
  journalEntryId: string;
  journalEntryNumber: string;
  batchId?: string;
  reversalReference?: string;
}

// Entity relationship tracking
export interface EntityRelationship {
  entityType: 'Customer' | 'Supplier' | 'Employee' | 'Asset' | 'Liability' | 'Equity' | 'Internal';
  entityId: string;
  entityName: string;
  entityReference?: string;
  relationshipType: 'Direct' | 'Indirect' | 'Allocation' | 'Accrual';
}

// Tax and compliance tracking
export interface TaxInformation {
  taxType: string;
  taxRate: number;
  taxableAmount: number;
  taxAmount: number;
  taxRegion: string;
  taxPeriod: string;
  isReverseCharge: boolean;
  taxExemptionReason?: string;
}

// Payroll-specific ledger information
export interface PayrollLedgerInfo {
  payrollId: string;
  payrollPeriod: string;
  employeeId: string;
  employeeName: string;
  department: string;
  payrollComponent: 'Salary' | 'Allowance' | 'Deduction' | 'Benefit' | 'Tax' | 'GOSI' | 'Bonus';
  componentDescription: string;
  isRegularPayroll: boolean;
  isOffCycle: boolean;
  paymentDate?: string;
  paymentMethod?: string;
  wpsReference?: string;
}

// Main unified LedgerEntry interface
export interface LedgerEntry {
  id: string;
  entryNumber: string;
  entryDate: string;
  
  // Account information
  account: AccountInfo;
  
  // Transaction details
  transactionType: TransactionType;
  description: string;
  reference: string;
  
  // Financial amounts
  debitAmount: number;
  creditAmount: number;
  netAmount: number;
  currency: string;
  exchangeRate?: number;
  baseCurrencyAmount?: number;
  
  // Running balance
  runningBalance: number;
  
  // Entity relationships
  entityRelationships: EntityRelationship[];
  
  // Cost center allocation
  costCenterAllocations: CostCenterAllocation[];
  
  // Tax information
  taxInformation?: TaxInformation;
  
  // Payroll-specific information
  payrollInfo?: PayrollLedgerInfo;
  
  // Journal entry reference
  journalEntry?: JournalEntryReference;
  
  // Due date and payment terms
  dueDate?: string;
  paymentTerms?: string;
  
  // Status and processing
  status: LedgerEntryStatus;
  isPosted: boolean;
  postingDate?: string;
  postedBy?: string;
  
  // Reconciliation
  isReconciled: boolean;
  reconciledDate?: string;
  reconciledBy?: string;
  bankStatementReference?: string;
  
  // Approval workflow
  approvalStatus: 'Draft' | 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  approvalDate?: string;
  
  // Integration tracking
  moduleSource: ModuleSource;
  sourceTransactionId?: string;
  sourceTransactionType?: string;
  
  // Additional information
  notes?: string;
  internalNotes?: string;
  tags?: string[];
  
  // Attachments
  attachments?: {
    fileName: string;
    filePath: string;
    fileSize: number;
    uploadDate: string;
  }[];
  
  // System metadata
  systemMetadata: SystemMetadata;
}

// Simplified LedgerEntry for listings
export interface LedgerEntryBasic {
  id: string;
  entryNumber: string;
  entryDate: string;
  accountName: string;
  description: string;
  debitAmount: number;
  creditAmount: number;
  netAmount: number;
  currency: string;
  status: LedgerEntryStatus;
  entityName?: string;
}

// Ledger summary for reports
export interface LedgerSummary {
  accountId: string;
  accountName: string;
  accountType: AccountType;
  totalDebits: number;
  totalCredits: number;
  netBalance: number;
  currency: string;
  entryCount: number;
  dateRange: {
    fromDate: string;
    toDate: string;
  };
}

// Trial balance entry
export interface TrialBalanceEntry {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  debitBalance: number;
  creditBalance: number;
  netBalance: number;
  currency: string;
}

// Ledger entry filters
export interface LedgerFilters {
  accountIds?: string[];
  accountTypes?: AccountType[];
  entityTypes?: string[];
  entityIds?: string[];
  transactionTypes?: TransactionType[];
  dateRange?: {
    fromDate: string;
    toDate: string;
  };
  amountRange?: {
    minAmount: number;
    maxAmount: number;
  };
  statuses?: LedgerEntryStatus[];
  modules?: ModuleSource[];
  costCenterIds?: string[];
  isReconciled?: boolean;
  isPosted?: boolean;
}

// Account type definitions
export type AccountType = 
  | 'Asset'
  | 'Liability'
  | 'Equity'
  | 'Revenue'
  | 'Expense'
  | 'Cost of Goods Sold'
  | 'Other Income'
  | 'Other Expense';

export type TransactionType = 
  | 'Invoice'
  | 'Payment'
  | 'Receipt'
  | 'Purchase'
  | 'Payroll'
  | 'Journal Entry'
  | 'Adjustment'
  | 'Accrual'
  | 'Depreciation'
  | 'Tax'
  | 'Bank Transfer'
  | 'Currency Exchange'
  | 'Other';

export type LedgerEntryStatus = 
  | 'Draft'
  | 'Pending'
  | 'Posted'
  | 'Reversed'
  | 'Cancelled'
  | 'On Hold'
  | 'Under Review';

export type ModuleSource = 
  | 'Finance'
  | 'HR'
  | 'CRM'
  | 'Inventory'
  | 'Laboratory'
  | 'Clinical'
  | 'Breeding'
  | 'System';

// Ledger constants
export const ACCOUNT_TYPES: AccountType[] = [
  'Asset',
  'Liability',
  'Equity',
  'Revenue',
  'Expense',
  'Cost of Goods Sold',
  'Other Income',
  'Other Expense'
];

export const TRANSACTION_TYPES: TransactionType[] = [
  'Invoice',
  'Payment',
  'Receipt',
  'Purchase',
  'Payroll',
  'Journal Entry',
  'Adjustment',
  'Accrual',
  'Depreciation',
  'Tax',
  'Bank Transfer',
  'Currency Exchange',
  'Other'
];

export const LEDGER_ENTRY_STATUSES: LedgerEntryStatus[] = [
  'Draft',
  'Pending',
  'Posted',
  'Reversed',
  'Cancelled',
  'On Hold',
  'Under Review'
];

export const MODULE_SOURCES: ModuleSource[] = [
  'Finance',
  'HR',
  'CRM',
  'Inventory',
  'Laboratory',
  'Clinical',
  'Breeding',
  'System'
];

// Ledger utility functions
export const isDebitEntry = (entry: LedgerEntry): boolean => {
  return entry.debitAmount > 0;
};

export const isCreditEntry = (entry: LedgerEntry): boolean => {
  return entry.creditAmount > 0;
};

export const getLedgerEntryAmount = (entry: LedgerEntry): number => {
  return entry.debitAmount > 0 ? entry.debitAmount : entry.creditAmount;
};

export const getLedgerEntryType = (entry: LedgerEntry): 'Debit' | 'Credit' => {
  return entry.debitAmount > 0 ? 'Debit' : 'Credit';
};

export const calculateAccountBalance = (entries: LedgerEntry[], accountType: AccountType): number => {
  const totalDebits = entries.reduce((sum, entry) => sum + entry.debitAmount, 0);
  const totalCredits = entries.reduce((sum, entry) => sum + entry.creditAmount, 0);
  
  // Assets and Expenses are increased by debits
  if (accountType === 'Asset' || accountType === 'Expense' || accountType === 'Cost of Goods Sold') {
    return totalDebits - totalCredits;
  }
  
  // Liabilities, Equity, and Revenue are increased by credits
  return totalCredits - totalDebits;
};

export const formatLedgerAmount = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export const getLedgerEntryStatusColor = (status: LedgerEntryStatus): string => {
  const colorMap: Record<LedgerEntryStatus, string> = {
    'Draft': 'gray',
    'Pending': 'blue',
    'Posted': 'green',
    'Reversed': 'red',
    'Cancelled': 'gray',
    'On Hold': 'yellow',
    'Under Review': 'blue'
  };
  return colorMap[status] || 'gray';
};

export const validateLedgerEntry = (entry: LedgerEntry): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Basic validation
  if (!entry.account.accountId) {
    errors.push('Account is required');
  }
  
  if (!entry.description || entry.description.trim() === '') {
    errors.push('Description is required');
  }
  
  if (entry.debitAmount < 0 || entry.creditAmount < 0) {
    errors.push('Debit and credit amounts cannot be negative');
  }
  
  if (entry.debitAmount > 0 && entry.creditAmount > 0) {
    errors.push('Entry cannot have both debit and credit amounts');
  }
  
  if (entry.debitAmount === 0 && entry.creditAmount === 0) {
    errors.push('Entry must have either debit or credit amount');
  }
  
  // Cost center allocation validation
  if (entry.costCenterAllocations.length > 0) {
    const totalAllocation = entry.costCenterAllocations.reduce(
      (sum, allocation) => sum + allocation.allocationPercentage, 0
    );
    if (Math.abs(totalAllocation - 100) > 0.01) {
      errors.push('Cost center allocation must total 100%');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}; 