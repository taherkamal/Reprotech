export const PROCUREMENT_KEYS = {
  requests: "purchaseRequests",
  orders: "purchaseOrders", 
  invoices: "purchaseInvoices",
  payments: "purchasePayments",
  receipts: "stockReceipts",
  suppliers: "supplierList",
  items: "procurementItems",
  workflows: "approvalWorkflows",
  analytics: "procurementAnalytics",
  settings: "procurementSettings"
} as const;

export const PROCUREMENT_STATUS = {
  PENDING: "pending",
  APPROVED: "approved", 
  REJECTED: "rejected",
  CREATED: "created",
  INVOICED: "invoiced",
  PAID: "paid",
  STOCKED: "stocked",
  ACTIVE: "active",
  INACTIVE: "inactive"
} as const;

export const SUPPLIER_CATEGORIES = [
  "Laboratory Supplies",
  "Pharmaceuticals", 
  "Medical Equipment",
  "Consumables",
  "Biotechnology",
  "Research Tools",
  "Glassware",
  "Instruments"
] as const;

export const PROCUREMENT_CONFIG = {
  DEFAULT_DELIVERY_TIME: 7,
  MIN_RATING: 1,
  MAX_RATING: 5,
  AUTO_APPROVAL_LIMIT: 1000,
  DEFAULT_PAYMENT_TERMS: "Net 30"
} as const; 