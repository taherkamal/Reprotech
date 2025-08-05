export interface LedgerEntry {
  id: string;
  date: string;
  entityType: "Customer" | "Supplier";
  entityName: string;
  reference: string;
  service: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  dueDate?: string;
  status: "Paid" | "Pending" | "Overdue";
  costCenterId?: string; // Cost center assignment
  createdAt: string;
  updatedAt: string;
}

export interface AgingBucket {
  current: LedgerEntry[];
  overdue30: LedgerEntry[];
  overdue60: LedgerEntry[];
  overdue90: LedgerEntry[];
  overdue120plus: LedgerEntry[];
}

export interface AgingSummary {
  current: {
    entries: LedgerEntry[];
    total: number;
    count: number;
  };
  overdue30: {
    entries: LedgerEntry[];
    total: number;
    count: number;
  };
  overdue60: {
    entries: LedgerEntry[];
    total: number;
    count: number;
  };
  overdue90: {
    entries: LedgerEntry[];
    total: number;
    count: number;
  };
  overdue120plus: {
    entries: LedgerEntry[];
    total: number;
    count: number;
  };
  totalPending: number;
  totalOverdue: number;
  totalCount: number;
}

export interface LedgerFilters {
  entityType?: "Customer" | "Supplier";
  entityName?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: "Paid" | "Pending" | "Overdue";
  service?: string;
  reference?: string;
}

export interface LedgerStats {
  totalDebit: number;
  totalCredit: number;
  balance: number;
  pendingAmount: number;
  overdueAmount: number;
  paidAmount: number;
  totalEntries: number;
}

export interface EntitySummary {
  entityName: string;
  entityType: "Customer" | "Supplier";
  totalBalance: number;
  totalPending: number;
  totalOverdue: number;
  lastTransaction: string;
  entryCount: number;
}

export type LedgerAction = 
  | { type: "ADD_ENTRY"; payload: LedgerEntry }
  | { type: "UPDATE_ENTRY"; payload: { id: string; updates: Partial<LedgerEntry> } }
  | { type: "DELETE_ENTRY"; payload: string }
  | { type: "MARK_PAID"; payload: string }
  | { type: "SET_ENTRIES"; payload: LedgerEntry[] }
  | { type: "CLEAR_ENTRIES" };

export interface LedgerContextState {
  entries: LedgerEntry[];
  loading: boolean;
  error: string | null;
  filters: LedgerFilters;
  stats: LedgerStats;
} 