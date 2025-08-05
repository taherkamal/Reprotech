// Ledger Types
export interface LedgerEntry {
  id: string;
  entryNumber: string;
  account: LedgerAccount;
  transaction: LedgerTransaction;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  description: string;
  category: LedgerCategory;
  type: LedgerType;
  status: LedgerStatus;
  date: string;
  reference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntryBasic {
  id: string;
  entryNumber: string;
  accountName: string;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  date: string;
  status: LedgerStatus;
}

export interface LedgerEntryReference {
  id: string;
  entryNumber: string;
  accountName: string;
  amount: number;
  date: string;
}

export interface LedgerAccount {
  id: string;
  accountNumber: string;
  name: string;
  type: AccountType;
  parentAccount?: string;
  balance: number;
  isActive: boolean;
  description?: string;
}

export interface LedgerTransaction {
  id: string;
  transactionNumber: string;
  type: TransactionType;
  amount: number;
  date: string;
  description: string;
  reference?: string;
}

export interface LedgerBalance {
  accountId: string;
  accountName: string;
  debitTotal: number;
  creditTotal: number;
  balance: number;
  asOfDate: string;
}

export interface LedgerCategory {
  id: string;
  name: string;
  type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
  description?: string;
}

export interface LedgerType {
  id: string;
  name: string;
  description?: string;
}

export type LedgerStatus = 'PENDING' | 'POSTED' | 'VOIDED' | 'RECONCILED';
export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type TransactionType = 'DEBIT' | 'CREDIT' | 'ADJUSTMENT' | 'TRANSFER' | 'OPENING_BALANCE';
export type BalanceType = 'DEBIT' | 'CREDIT' | 'ZERO';

export const LEDGER_CATEGORIES: LedgerCategory[] = [
  { id: '1', name: 'Assets', type: 'ASSET' },
  { id: '2', name: 'Liabilities', type: 'LIABILITY' },
  { id: '3', name: 'Equity', type: 'EQUITY' },
  { id: '4', name: 'Revenue', type: 'REVENUE' },
  { id: '5', name: 'Expenses', type: 'EXPENSE' }
];

export const LEDGER_TYPES: LedgerType[] = [
  { id: '1', name: 'Journal Entry' },
  { id: '2', name: 'Payment' },
  { id: '3', name: 'Receipt' },
  { id: '4', name: 'Adjustment' },
  { id: '5', name: 'Transfer' }
];

export const LEDGER_STATUSES: LedgerStatus[] = ['PENDING', 'POSTED', 'VOIDED', 'RECONCILED'];
export const ACCOUNT_TYPES: AccountType[] = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'];
export const TRANSACTION_TYPES: TransactionType[] = ['DEBIT', 'CREDIT', 'ADJUSTMENT', 'TRANSFER', 'OPENING_BALANCE'];

export const getLedgerEntryDisplayName = (entry: LedgerEntry): string => {
  return `${entry.entryNumber} - ${entry.account.name}`;
};

export const calculateLedgerBalance = (entries: LedgerEntry[]): number => {
  return entries.reduce((balance, entry) => {
    return balance + entry.creditAmount - entry.debitAmount;
  }, 0);
};

export const getLedgerCategoryDisplayName = (category: LedgerCategory): string => {
  return category.name;
};

export const isLedgerEntryActive = (entry: LedgerEntry): boolean => {
  return entry.status === 'POSTED';
}; 
