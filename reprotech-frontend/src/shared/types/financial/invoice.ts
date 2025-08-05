// Unified Invoice Types - Financial Definitions
// Consolidates Finance and CRM module invoice types

import { Customer, CustomerReference } from '../core/customer';
import { Service, ServiceReference } from '../core/service';
import { EmployeeReference } from '../core/employee';
import { MonetaryAmount, SystemMetadata } from '../core/common';

// Invoice line item details
export interface InvoiceLineItem {
  id: string;
  lineNumber: number;
  
  // Service/Product information
  serviceId?: string;
  service?: ServiceReference;
  description: string;
  productCode?: string;
  
  // Quantity and pricing
  quantity: number;
  unitPrice: number;
  unitOfMeasure: string;
  discountPercentage?: number;
  discountAmount?: number;
  totalPrice: number;
  netPrice: number;
  
  // Tax information
  taxRate: number;
  taxAmount: number;
  taxType: string;
  taxExempt: boolean;
  
  // Service execution details
  serviceDate?: string;
  serviceLocation?: string;
  projectReference?: string;
  
  // Employee tracking
  primaryTechnician?: EmployeeReference;
  supportingTechnicians?: EmployeeReference[];
  
  // Animal and sample tracking
  animalIds?: string[];
  sampleIds?: string[];
  
  // Additional information
  notes?: string;
  customFields?: {
    key: string;
    value: string;
  }[];
}

// Invoice payment information
export interface InvoicePayment {
  id: string;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  reference: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    transactionId: string;
  };
  status: PaymentStatus;
  processedBy: string;
  notes?: string;
}

// Invoice tax breakdown
export interface InvoiceTaxBreakdown {
  taxType: string;
  taxRate: number;
  taxableAmount: number;
  taxAmount: number;
  taxRegion: string;
  taxExemptionReason?: string;
}

// Invoice delivery information
export interface InvoiceDelivery {
  method: 'Email' | 'Mail' | 'Portal' | 'Fax' | 'Hand Delivery';
  address?: string;
  deliveryDate?: string;
  deliveryStatus: 'Pending' | 'Sent' | 'Delivered' | 'Failed';
  trackingNumber?: string;
  deliveredBy?: string;
  recipientConfirmation?: {
    confirmedBy: string;
    confirmationDate: string;
    method: string;
  };
}

// Invoice attachments and documents
export interface InvoiceDocument {
  id: string;
  type: 'Invoice' | 'Credit Note' | 'Debit Note' | 'Receipt' | 'Contract' | 'Report' | 'Other';
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  uploadDate: string;
  description?: string;
  isActive: boolean;
}

// Main unified Invoice interface
export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  
  // Customer information
  customerId: string;
  customer: CustomerReference;
  billingAddress: string;
  shippingAddress?: string;
  
  // Invoice details
  type: InvoiceType;
  status: InvoiceStatus;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  paymentTerms: string;
  
  // Line items
  lineItems: InvoiceLineItem[];
  
  // Financial totals
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  currency: string;
  
  // Tax breakdown
  taxBreakdown: InvoiceTaxBreakdown[];
  
  // Payment information
  payments: InvoicePayment[];
  paymentStatus: PaymentStatus;
  lastPaymentDate?: string;
  
  // Delivery information
  delivery: InvoiceDelivery;
  
  // Project and reference information
  projectId?: string;
  projectName?: string;
  purchaseOrderNumber?: string;
  contractReference?: string;
  
  // Additional information
  notes?: string;
  internalNotes?: string;
  terms?: string;
  
  // Documents and attachments
  documents: InvoiceDocument[];
  
  // Approval workflow
  approvalStatus: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected';
  approvedBy?: string;
  approvalDate?: string;
  rejectionReason?: string;
  
  // Collection information
  collectionStatus: 'Not Required' | 'Pending' | 'In Progress' | 'Completed' | 'Written Off';
  collectionNotes?: string;
  
  // Integration and tracking
  moduleSource: 'Finance' | 'CRM' | 'Laboratory' | 'Clinical' | 'Breeding';
  ledgerEntryId?: string;
  journalEntryId?: string;
  
  // System metadata
  systemMetadata: SystemMetadata;
}

// Simplified Invoice interface for listings
export interface InvoiceBasic {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  customerName: string;
  totalAmount: number;
  currency: string;
  status: InvoiceStatus;
  paymentStatus: PaymentStatus;
  balanceAmount: number;
}

// Invoice summary for dashboard
export interface InvoiceSummary {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  currency: string;
  
  statusBreakdown: {
    status: InvoiceStatus;
    count: number;
    amount: number;
  }[];
  
  paymentStatusBreakdown: {
    status: PaymentStatus;
    count: number;
    amount: number;
  }[];
}

// Invoice template configuration
export interface InvoiceTemplate {
  id: string;
  name: string;
  type: InvoiceType;
  customerType?: string;
  serviceCategory?: string;
  
  // Template settings
  headerConfiguration: {
    includeCompanyLogo: boolean;
    includeCustomerAddress: boolean;
    includeProjectInfo: boolean;
    customFields: string[];
  };
  
  lineItemConfiguration: {
    showDescription: boolean;
    showQuantity: boolean;
    showUnitPrice: boolean;
    showDiscount: boolean;
    showTax: boolean;
    customColumns: string[];
  };
  
  footerConfiguration: {
    includeTerms: boolean;
    includeNotes: boolean;
    includePaymentInfo: boolean;
    includeSignature: boolean;
    customText: string;
  };
  
  isDefault: boolean;
  isActive: boolean;
}

// Invoice type definitions
export type InvoiceType = 
  | 'Standard'
  | 'Recurring'
  | 'Proforma'
  | 'Credit Note'
  | 'Debit Note'
  | 'Interim'
  | 'Final'
  | 'Advance Payment';

export type InvoiceStatus = 
  | 'Draft'
  | 'Pending'
  | 'Sent'
  | 'Viewed'
  | 'Approved'
  | 'Paid'
  | 'Partially Paid'
  | 'Overdue'
  | 'Cancelled'
  | 'Void'
  | 'Disputed';

export type PaymentMethod = 
  | 'Cash'
  | 'Check'
  | 'Bank Transfer'
  | 'Credit Card'
  | 'Debit Card'
  | 'Online Payment'
  | 'Mobile Payment'
  | 'Wire Transfer'
  | 'ACH'
  | 'Other';

export type PaymentStatus = 
  | 'Pending'
  | 'Paid'
  | 'Partially Paid'
  | 'Overdue'
  | 'Failed'
  | 'Refunded'
  | 'Cancelled'
  | 'Disputed';

// Invoice constants
export const INVOICE_TYPES: InvoiceType[] = [
  'Standard',
  'Recurring',
  'Proforma',
  'Credit Note',
  'Debit Note',
  'Interim',
  'Final',
  'Advance Payment'
];

export const INVOICE_STATUSES: InvoiceStatus[] = [
  'Draft',
  'Pending',
  'Sent',
  'Viewed',
  'Approved',
  'Paid',
  'Partially Paid',
  'Overdue',
  'Cancelled',
  'Void',
  'Disputed'
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'Check',
  'Bank Transfer',
  'Credit Card',
  'Debit Card',
  'Online Payment',
  'Mobile Payment',
  'Wire Transfer',
  'ACH',
  'Other'
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Paid',
  'Partially Paid',
  'Overdue',
  'Failed',
  'Refunded',
  'Cancelled',
  'Disputed'
];

// Invoice utility functions
export const calculateInvoiceTotal = (lineItems: InvoiceLineItem[]): number => {
  return lineItems.reduce((total, item) => total + item.totalPrice, 0);
};

export const calculateInvoiceTax = (lineItems: InvoiceLineItem[]): number => {
  return lineItems.reduce((total, item) => total + item.taxAmount, 0);
};

export const getInvoiceBalance = (invoice: Invoice): number => {
  return invoice.totalAmount - invoice.paidAmount;
};

export const isInvoiceOverdue = (invoice: Invoice): boolean => {
  const today = new Date();
  const dueDate = new Date(invoice.dueDate);
  return today > dueDate && invoice.paymentStatus !== 'Paid';
};

export const getInvoiceAging = (invoice: Invoice): number => {
  const today = new Date();
  const dueDate = new Date(invoice.dueDate);
  const diffTime = today.getTime() - dueDate.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getInvoiceStatusColor = (status: InvoiceStatus): string => {
  const colorMap: Record<InvoiceStatus, string> = {
    'Draft': 'gray',
    'Pending': 'blue',
    'Sent': 'blue',
    'Viewed': 'green',
    'Approved': 'green',
    'Paid': 'green',
    'Partially Paid': 'yellow',
    'Overdue': 'red',
    'Cancelled': 'gray',
    'Void': 'gray',
    'Disputed': 'red'
  };
  return colorMap[status] || 'gray';
}; 