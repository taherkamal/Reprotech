// Invoice Types
export interface Invoice {
  id: string;
  invoiceNumber: string;
  customer: CustomerReference;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  type: InvoiceType;
  dueDate: string;
  issuedDate: string;
  paidDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceBasic {
  id: string;
  invoiceNumber: string;
  customerName: string;
  totalAmount: number;
  status: InvoiceStatus;
  dueDate: string;
}

export interface InvoiceReference {
  id: string;
  invoiceNumber: string;
  customerName: string;
  totalAmount: number;
  status: InvoiceStatus;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  taxRate: number;
  taxAmount: number;
  discountRate: number;
  discountAmount: number;
}

export interface InvoicePayment {
  id: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  reference?: string;
}

export interface InvoiceDiscount {
  id: string;
  type: DiscountType;
  amount: number;
  percentage: number;
  description: string;
}

export interface InvoiceTax {
  id: string;
  type: TaxType;
  rate: number;
  amount: number;
  description: string;
}

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED' | 'REFUNDED';
export type InvoiceType = 'SERVICE' | 'PRODUCT' | 'CONSULTATION' | 'TREATMENT' | 'PROCEDURE';
export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'CHECK' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'WPS';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
export type TaxType = 'VAT' | 'INCOME_TAX' | 'WITHHOLDING_TAX' | 'CUSTOM';
export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'QUANTITY' | 'LOYALTY' | 'PROMOTIONAL';

export const INVOICE_STATUSES: InvoiceStatus[] = ['DRAFT', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED', 'REFUNDED'];
export const INVOICE_TYPES: InvoiceType[] = ['SERVICE', 'PRODUCT', 'CONSULTATION', 'TREATMENT', 'PROCEDURE'];
export const PAYMENT_STATUSES: PaymentStatus[] = ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED'];
export const TAX_TYPES: TaxType[] = ['VAT', 'INCOME_TAX', 'WITHHOLDING_TAX', 'CUSTOM'];
export const DISCOUNT_TYPES: DiscountType[] = ['PERCENTAGE', 'FIXED_AMOUNT', 'QUANTITY', 'LOYALTY', 'PROMOTIONAL'];

export const getInvoiceDisplayName = (invoice: Invoice): string => {
  return `${invoice.invoiceNumber} - ${invoice.customer.name}`;
};

export const calculateInvoiceTotal = (invoice: Invoice): number => {
  return invoice.lineItems.reduce((sum, item) => sum + item.totalPrice, 0);
};

export const getInvoiceStatusDisplayName = (status: InvoiceStatus): string => {
  const statusMap: Record<InvoiceStatus, string> = {
    DRAFT: 'Draft',
    SENT: 'Sent',
    PAID: 'Paid',
    OVERDUE: 'Overdue',
    CANCELLED: 'Cancelled',
    REFUNDED: 'Refunded'
  };
  return statusMap[status];
};

export const isInvoicePaid = (invoice: Invoice): boolean => {
  return invoice.status === 'PAID';
};

export const getInvoicePaymentStatus = (invoice: Invoice): PaymentStatus => {
  if (invoice.status === 'PAID') return 'COMPLETED';
  if (invoice.status === 'OVERDUE') return 'PENDING';
  return 'PENDING';
};

// Customer reference for invoices
export interface CustomerReference {
  id: string;
  name: string;
  email?: string;
  phone?: string;
} 
