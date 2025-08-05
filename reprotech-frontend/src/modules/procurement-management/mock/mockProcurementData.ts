import {
  PurchaseRequest,
  PurchaseOrder,
  Invoice,
  Payment,
  StockReceipt,
  Supplier,
  ProcurementItem,
  ApprovalWorkflow,
  ProcurementAnalytics,
  ProcurementSettings
} from "../types/procurementTypes";

// Mock Purchase Requests
export const mockPurchaseRequests: PurchaseRequest[] = [
  {
    id: "PR-2025-001",
    requester: "Dr. Sarah Johnson",
    department: "Laboratory",
    date: "2025-01-08",
    items: [
      { itemId: "ITM-001", name: "Culture Media (500ml)", quantity: 50 },
      { itemId: "ITM-002", name: "Cryopreservation Straws", quantity: 1000 }
    ],
    status: "pending"
  },
  {
    id: "PR-2025-002",
    requester: "Dr. Ahmed Al-Rashid",
    department: "Breeding",
    date: "2025-01-07",
    items: [
      { itemId: "ITM-003", name: "Hormone Injections", quantity: 25 },
      { itemId: "ITM-004", name: "Ultrasound Gel", quantity: 10 }
    ],
    status: "approved"
  },
  {
    id: "PR-2025-003",
    requester: "Dr. Maria Santos",
    department: "Genetics",
    date: "2025-01-06",
    items: [
      { itemId: "ITM-005", name: "DNA Extraction Kit", quantity: 5 },
      { itemId: "ITM-006", name: "PCR Reagents", quantity: 20 }
    ],
    status: "rejected"
  }
];

// Mock Purchase Orders
export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: "PO-2025-001",
    requestId: "PR-2025-002",
    supplierId: "SUP-001",
    supplierName: "VetSupply International",
    items: [
      { itemId: "ITM-003", name: "Hormone Injections", quantity: 25 },
      { itemId: "ITM-004", name: "Ultrasound Gel", quantity: 10 }
    ],
    date: "2025-01-08",
    expectedDelivery: "2025-01-15",
    status: "created"
  },
  {
    id: "PO-2025-002",
    requestId: "PR-2024-089",
    supplierId: "SUP-002",
    supplierName: "BioTech Solutions",
    items: [
      { itemId: "ITM-007", name: "Embryo Transfer Catheters", quantity: 100 },
      { itemId: "ITM-008", name: "Surgical Gloves", quantity: 500 }
    ],
    date: "2025-01-05",
    expectedDelivery: "2025-01-12",
    status: "invoiced"
  },
  {
    id: "PO-2025-003",
    requestId: "PR-2024-088",
    supplierId: "SUP-003",
    supplierName: "Lab Equipment Plus",
    items: [
      { itemId: "ITM-009", name: "Microscope Slides", quantity: 1000 },
      { itemId: "ITM-010", name: "Cover Slips", quantity: 2000 }
    ],
    date: "2025-01-03",
    expectedDelivery: "2025-01-10",
    status: "paid"
  }
];

// Mock Invoices
export const mockInvoices: Invoice[] = [
  {
    id: "INV-2025-001",
    poId: "PO-2025-002",
    fileUrl: "/invoices/INV-2025-001.pdf",
    total: 2850.00,
    dueDate: "2025-01-22"
  },
  {
    id: "INV-2025-002",
    poId: "PO-2025-003",
    fileUrl: "/invoices/INV-2025-002.pdf",
    total: 1250.00,
    dueDate: "2025-01-18"
  },
  {
    id: "INV-2024-156",
    poId: "PO-2024-087",
    fileUrl: "/invoices/INV-2024-156.pdf",
    total: 4500.00,
    dueDate: "2025-01-15"
  }
];

// Mock Payments
export const mockPayments: Payment[] = [
  {
    id: "PAY-2025-001",
    poId: "PO-2025-003",
    method: "bank",
    amount: 1250.00,
    paidDate: "2025-01-08"
  },
  {
    id: "PAY-2024-089",
    poId: "PO-2024-085",
    method: "transfer",
    amount: 3200.00,
    paidDate: "2024-12-28"
  },
  {
    id: "PAY-2024-088",
    poId: "PO-2024-084",
    method: "bank",
    amount: 1800.00,
    paidDate: "2024-12-25"
  }
];

// Mock Stock Receipts
export const mockStockReceipts: StockReceipt[] = [
  {
    id: "SR-2025-001",
    poId: "PO-2025-003",
    items: [
      { itemId: "ITM-009", quantity: 1000, batch: "MS-2025-001", expiry: "2026-01-10" },
      { itemId: "ITM-010", quantity: 2000, batch: "CS-2025-001", expiry: "2026-01-10" }
    ],
    dateReceived: "2025-01-08"
  },
  {
    id: "SR-2024-089",
    poId: "PO-2024-085",
    items: [
      { itemId: "ITM-011", quantity: 50, batch: "CM-2024-089", expiry: "2025-06-15" },
      { itemId: "ITM-012", quantity: 100, batch: "CS-2024-089" }
    ],
    dateReceived: "2024-12-28"
  }
];

// Mock Suppliers
export const mockSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    name: "VetSupply International",
    contact: "James Wilson",
    email: "james@vetsupply.com",
    phone: "+1-555-0123",
    address: "123 Medical Drive, Boston, MA 02101",
    rating: 4.8,
    status: "active",
    paymentTerms: "Net 30",
    deliveryTime: 7,
    categories: ["Pharmaceuticals", "Medical Equipment", "Consumables"]
  },
  {
    id: "SUP-002",
    name: "BioTech Solutions",
    contact: "Dr. Lisa Chen",
    email: "lisa@biotechsolutions.com",
    phone: "+1-555-0456",
    address: "456 Science Blvd, San Francisco, CA 94102",
    rating: 4.9,
    status: "active",
    paymentTerms: "Net 15",
    deliveryTime: 5,
    categories: ["Laboratory Equipment", "Biotechnology", "Research Tools"]
  },
  {
    id: "SUP-003",
    name: "Lab Equipment Plus",
    contact: "Michael Rodriguez",
    email: "michael@labequipmentplus.com",
    phone: "+1-555-0789",
    address: "789 Industrial Ave, Chicago, IL 60601",
    rating: 4.6,
    status: "active",
    paymentTerms: "Net 45",
    deliveryTime: 10,
    categories: ["Laboratory Supplies", "Glassware", "Instruments"]
  }
];

// Mock Procurement Items
export const mockProcurementItems: ProcurementItem[] = [
  {
    id: "ITM-001",
    name: "Culture Media (500ml)",
    description: "High-quality culture media for embryo development",
    category: "Laboratory Supplies",
    unit: "bottle",
    standardPrice: 45.00,
    minOrderQuantity: 10,
    preferredSupplierId: "SUP-002",
    specifications: "Sterile, pH 7.2-7.4, osmolarity 280-290 mOsm/kg",
    reorderLevel: 20,
    maxStockLevel: 100
  },
  {
    id: "ITM-002",
    name: "Cryopreservation Straws",
    description: "Sterile straws for embryo cryopreservation",
    category: "Consumables",
    unit: "piece",
    standardPrice: 0.75,
    minOrderQuantity: 500,
    preferredSupplierId: "SUP-001",
    specifications: "0.25ml capacity, color-coded, sterile",
    reorderLevel: 1000,
    maxStockLevel: 5000
  },
  {
    id: "ITM-003",
    name: "Hormone Injections",
    description: "Reproductive hormone for synchronization",
    category: "Pharmaceuticals",
    unit: "vial",
    standardPrice: 25.00,
    minOrderQuantity: 5,
    preferredSupplierId: "SUP-001",
    specifications: "GnRH, 2ml vial, refrigerated storage",
    reorderLevel: 10,
    maxStockLevel: 50
  }
];

// Mock Approval Workflows
export const mockApprovalWorkflows: ApprovalWorkflow[] = [
  {
    id: "WF-001",
    name: "Standard Approval",
    thresholdAmount: 1000,
    approvers: [
      { level: 1, userId: "USR-001", userName: "Dr. Sarah Johnson", department: "Laboratory" },
      { level: 2, userId: "USR-002", userName: "Dr. Ahmed Al-Rashid", department: "Administration" }
    ],
    isActive: true
  },
  {
    id: "WF-002",
    name: "High Value Approval",
    thresholdAmount: 5000,
    approvers: [
      { level: 1, userId: "USR-001", userName: "Dr. Sarah Johnson", department: "Laboratory" },
      { level: 2, userId: "USR-002", userName: "Dr. Ahmed Al-Rashid", department: "Administration" },
      { level: 3, userId: "USR-003", userName: "Dr. Maria Santos", department: "Finance" }
    ],
    isActive: true
  }
];

// Mock Procurement Analytics
export const mockProcurementAnalytics: ProcurementAnalytics = {
  totalSpending: 245800,
  pendingRequests: 8,
  overduePayments: 3,
  topSuppliers: [
    { id: "SUP-001", name: "VetSupply International", totalSpent: 89500, orderCount: 24 },
    { id: "SUP-002", name: "BioTech Solutions", totalSpent: 76300, orderCount: 18 },
    { id: "SUP-003", name: "Lab Equipment Plus", totalSpent: 54200, orderCount: 15 }
  ],
  categorySpending: [
    { category: "Laboratory Supplies", amount: 98500, percentage: 40.1 },
    { category: "Pharmaceuticals", amount: 67200, percentage: 27.3 },
    { category: "Medical Equipment", amount: 45800, percentage: 18.6 },
    { category: "Consumables", amount: 34300, percentage: 14.0 }
  ],
  monthlyTrends: [
    { month: "2024-07", spending: 18500, orders: 12 },
    { month: "2024-08", spending: 22300, orders: 15 },
    { month: "2024-09", spending: 19800, orders: 11 },
    { month: "2024-10", spending: 25600, orders: 16 },
    { month: "2024-11", spending: 28200, orders: 18 },
    { month: "2024-12", spending: 31400, orders: 20 }
  ]
};

// Mock Procurement Settings
export const mockProcurementSettings: ProcurementSettings = {
  autoApprovalLimit: 500,
  requiredApprovals: 2,
  budgetAlertThreshold: 80,
  defaultPaymentTerms: "Net 30",
  emailNotifications: true,
  requirePOForOrders: true,
  enableBudgetControl: true
}; 