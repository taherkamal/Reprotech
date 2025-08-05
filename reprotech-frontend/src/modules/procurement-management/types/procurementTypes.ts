export interface PurchaseRequest {
  id: string;
  requester: string;
  department: string;
  date: string;
  items: {
    itemId: string;
    name?: string;
    quantity: number;
  }[];
  status: 'pending' | 'approved' | 'rejected';
}

export interface PurchaseOrder {
  id: string;
  requestId: string;
  supplierId: string;
  supplierName: string;
  items: {
    itemId: string;
    name?: string;
    quantity: number;
  }[];
  date: string;
  expectedDelivery: string;
  status: 'created' | 'invoiced' | 'paid' | 'stocked';
}

export interface Invoice {
  id: string;
  poId: string;
  fileUrl: string;
  total: number;
  dueDate: string;
  invoiceNumber?: string;
  description?: string;
  taxAmount?: number;
  discountAmount?: number;
  issueDate?: string;
  status?: 'pending' | 'paid' | 'overdue' | 'cancelled';
}

export interface Payment {
  id: string;
  poId: string;
  method: 'bank' | 'cash' | 'transfer';
  amount: number;
  paidDate: string;
  paymentNumber?: string;
  invoiceId?: string;
  reference?: string;
  notes?: string;
  status?: 'pending' | 'completed' | 'failed' | 'cancelled';
}

export interface StockReceipt {
  id: string;
  poId: string;
  items: {
    itemId: string;
    name?: string;
    quantityOrdered?: number;
    quantityReceived?: number;
    quantity?: number; // For backward compatibility
    batch: string;
    expiry?: string;
    condition?: 'good' | 'damaged' | 'expired';
    notes?: string;
  }[];
  dateReceived: string;
  receiptNumber?: string;
  deliveryNote?: string;
  receiver?: string;
  supplier?: string;
  notes?: string;
  status?: 'pending' | 'completed' | 'partial';
}

// Additional procurement types for enhanced functionality
export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  rating: number;
  status: 'active' | 'inactive' | 'pending';
  paymentTerms: string;
  deliveryTime: number; // in days
  categories: string[];
}

export interface ProcurementItem {
  id: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  standardPrice: number;
  minOrderQuantity: number;
  preferredSupplierId?: string;
  specifications: string;
  reorderLevel: number;
  maxStockLevel: number;
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  thresholdAmount: number;
  approvers: {
    level: number;
    userId: string;
    userName: string;
    department: string;
  }[];
  isActive: boolean;
}

export interface ProcurementAnalytics {
  totalSpending: number;
  pendingRequests: number;
  overduePayments: number;
  topSuppliers: {
    id: string;
    name: string;
    totalSpent: number;
    orderCount: number;
  }[];
  categorySpending: {
    category: string;
    amount: number;
    percentage: number;
  }[];
  monthlyTrends: {
    month: string;
    spending: number;
    orders: number;
  }[];
}

export interface ProcurementSettings {
  autoApprovalLimit: number;
  requiredApprovals: number;
  budgetAlertThreshold: number;
  defaultPaymentTerms: string;
  emailNotifications: boolean;
  requirePOForOrders: boolean;
  enableBudgetControl: boolean;
} 