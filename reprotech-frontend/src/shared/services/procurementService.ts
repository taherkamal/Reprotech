// Shared Procurement Service
// Consolidates procurement services from multiple modules

// Core procurement types
export interface PurchaseRequest {
  id: string;
  requestNumber: string;
  title: string;
  description: string;
  requestedBy: string;
  department: string;
  requestDate: string;
  requiredDate: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  items: PurchaseRequestItem[];
  totalAmount: number;
  currency: string;
  justification: string;
  approvalChain: ApprovalStep[];
  budgetCode?: string;
  supplier?: string;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseRequestItem {
  id: string;
  itemName: string;
  description: string;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  totalPrice: number;
  category: string;
  specifications?: string;
  preferredSupplier?: string;
  catalogNumber?: string;
  notes?: string;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  requestId: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  deliveryDate: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  paymentTerms: string;
  shippingAddress: string;
  billingAddress: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  itemName: string;
  description: string;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  totalPrice: number;
  receivedQuantity?: number;
  status: 'pending' | 'received' | 'partial' | 'cancelled';
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId?: string;
  paymentTerms: string;
  category: string;
  status: 'active' | 'inactive' | 'pending' | 'blacklisted';
  rating: number;
  qualityScore: number;
  deliveryScore: number;
  communicationScore: number;
  totalOrders: number;
  totalValue: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  certifications: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  purchaseOrderId: string;
  supplierId: string;
  supplierName: string;
  invoiceDate: string;
  dueDate: string;
  status: 'pending' | 'approved' | 'paid' | 'overdue' | 'cancelled';
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  paymentMethod?: string;
  paymentDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  itemName: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Payment {
  id: string;
  paymentNumber: string;
  invoiceId: string;
  supplierId: string;
  paymentDate: string;
  amount: number;
  currency: string;
  method: 'bank_transfer' | 'check' | 'credit_card' | 'cash';
  reference: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockReceipt {
  id: string;
  receiptNumber: string;
  purchaseOrderId: string;
  supplierId: string;
  receivedDate: string;
  receivedBy: string;
  status: 'pending' | 'partial' | 'complete' | 'rejected';
  items: StockReceiptItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockReceiptItem {
  id: string;
  itemName: string;
  orderedQuantity: number;
  receivedQuantity: number;
  unitOfMeasure: string;
  condition: 'good' | 'damaged' | 'expired' | 'incorrect';
  notes?: string;
}

export interface ApprovalStep {
  id: string;
  stepNumber: number;
  approverId: string;
  approverName: string;
  approverRole: string;
  status: 'pending' | 'approved' | 'rejected' | 'skipped';
  approvalDate?: string;
  comments?: string;
  createdAt: string;
}

export interface ProcurementAnalytics {
  totalRequests: number;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  topSuppliers: Array<{
    supplierId: string;
    supplierName: string;
    totalOrders: number;
    totalValue: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    totalValue: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    requests: number;
    orders: number;
    spending: number;
  }>;
  statusBreakdown: {
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
  };
}

export interface ProcurementSettings {
  autoApprovalLimit: number;
  currency: string;
  taxRate: number;
  paymentTerms: string;
  approvalWorkflow: string[];
  emailNotifications: boolean;
  budgetIntegration: boolean;
  inventoryIntegration: boolean;
}

export class ProcurementService {
  private static instance: ProcurementService;
  private baseUrl = '/api/procurement';

  private constructor() {
    // Private constructor for singleton pattern
  }

  static getInstance(): ProcurementService {
    if (!ProcurementService.instance) {
      ProcurementService.instance = new ProcurementService();
    }
    return ProcurementService.instance;
  }

  // Purchase Request Operations
  async getPurchaseRequests(): Promise<PurchaseRequest[]> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests`);
      if (!response.ok) throw new Error('Failed to fetch purchase requests');
      return await response.json();
    } catch (error) {
      console.warn('Using mock purchase requests:', error);
      return this.getMockPurchaseRequests();
    }
  }

  async getPurchaseRequest(id: string): Promise<PurchaseRequest | null> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests/${id}`);
      if (!response.ok) throw new Error('Failed to fetch purchase request');
      return await response.json();
    } catch (error) {
      console.warn('Using mock purchase request:', error);
      return this.getMockPurchaseRequests().find(req => req.id === id) || null;
    }
  }

  async createPurchaseRequest(request: Omit<PurchaseRequest, 'id'>): Promise<PurchaseRequest> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      if (!response.ok) throw new Error('Failed to create purchase request');
      return await response.json();
    } catch (error) {
      console.warn('Using mock create purchase request:', error);
      return { id: `req-${Date.now()}`, ...request };
    }
  }

  async updatePurchaseRequest(id: string, updates: Partial<PurchaseRequest>): Promise<PurchaseRequest> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update purchase request');
      return await response.json();
    } catch (error) {
      console.warn('Using mock update purchase request:', error);
      const requests = this.getMockPurchaseRequests();
      const request = requests.find(req => req.id === id);
      return request ? { ...request, ...updates } : { id, ...updates } as PurchaseRequest;
    }
  }

  async deletePurchaseRequest(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests/${id}`, {
        method: 'DELETE'
      });
      return response.ok;
    } catch (error) {
      console.warn('Using mock delete purchase request:', error);
      return true;
    }
  }

  // Purchase Order Operations
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders`);
      if (!response.ok) throw new Error('Failed to fetch purchase orders');
      return await response.json();
    } catch (error) {
      console.warn('Using mock purchase orders:', error);
      return this.getMockPurchaseOrders();
    }
  }

  async getPurchaseOrder(id: string): Promise<PurchaseOrder | null> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders/${id}`);
      if (!response.ok) throw new Error('Failed to fetch purchase order');
      return await response.json();
    } catch (error) {
      console.warn('Using mock purchase order:', error);
      return this.getMockPurchaseOrders().find(order => order.id === id) || null;
    }
  }

  async createPurchaseOrder(order: Omit<PurchaseOrder, 'id'>): Promise<PurchaseOrder> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      if (!response.ok) throw new Error('Failed to create purchase order');
      return await response.json();
    } catch (error) {
      console.warn('Using mock create purchase order:', error);
      return { id: `ord-${Date.now()}`, ...order };
    }
  }

  async updatePurchaseOrder(id: string, updates: Partial<PurchaseOrder>): Promise<PurchaseOrder> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update purchase order');
      return await response.json();
    } catch (error) {
      console.warn('Using mock update purchase order:', error);
      const orders = this.getMockPurchaseOrders();
      const order = orders.find(ord => ord.id === id);
      return order ? { ...order, ...updates } : { id, ...updates } as PurchaseOrder;
    }
  }

  // Supplier Operations
  async getSuppliers(): Promise<Supplier[]> {
    try {
      const response = await fetch(`${this.baseUrl}/suppliers`);
      if (!response.ok) throw new Error('Failed to fetch suppliers');
      return await response.json();
    } catch (error) {
      console.warn('Using mock suppliers:', error);
      return this.getMockSuppliers();
    }
  }

  async getSupplier(id: string): Promise<Supplier | null> {
    try {
      const response = await fetch(`${this.baseUrl}/suppliers/${id}`);
      if (!response.ok) throw new Error('Failed to fetch supplier');
      return await response.json();
    } catch (error) {
      console.warn('Using mock supplier:', error);
      return this.getMockSuppliers().find(supplier => supplier.id === id) || null;
    }
  }

  async createSupplier(supplier: Omit<Supplier, 'id'>): Promise<Supplier> {
    try {
      const response = await fetch(`${this.baseUrl}/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplier)
      });
      if (!response.ok) throw new Error('Failed to create supplier');
      return await response.json();
    } catch (error) {
      console.warn('Using mock create supplier:', error);
      return { id: `sup-${Date.now()}`, ...supplier };
    }
  }

  async updateSupplier(id: string, updates: Partial<Supplier>): Promise<Supplier> {
    try {
      const response = await fetch(`${this.baseUrl}/suppliers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update supplier');
      return await response.json();
    } catch (error) {
      console.warn('Using mock update supplier:', error);
      const suppliers = this.getMockSuppliers();
      const supplier = suppliers.find(sup => sup.id === id);
      return supplier ? { ...supplier, ...updates } : { id, ...updates } as Supplier;
    }
  }

  // Invoice Operations
  async getInvoices(): Promise<Invoice[]> {
    try {
      const response = await fetch(`${this.baseUrl}/invoices`);
      if (!response.ok) throw new Error('Failed to fetch invoices');
      return await response.json();
    } catch (error) {
      console.warn('Using mock invoices:', error);
      return this.getMockInvoices();
    }
  }

  async getInvoice(id: string): Promise<Invoice | null> {
    try {
      const response = await fetch(`${this.baseUrl}/invoices/${id}`);
      if (!response.ok) throw new Error('Failed to fetch invoice');
      return await response.json();
    } catch (error) {
      console.warn('Using mock invoice:', error);
      return this.getMockInvoices().find(invoice => invoice.id === id) || null;
    }
  }

  async createInvoice(invoice: Omit<Invoice, 'id'>): Promise<Invoice> {
    try {
      const response = await fetch(`${this.baseUrl}/invoices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoice)
      });
      if (!response.ok) throw new Error('Failed to create invoice');
      return await response.json();
    } catch (error) {
      console.warn('Using mock create invoice:', error);
      return { id: `inv-${Date.now()}`, ...invoice };
    }
  }

  // Payment Operations
  async getPayments(): Promise<Payment[]> {
    try {
      const response = await fetch(`${this.baseUrl}/payments`);
      if (!response.ok) throw new Error('Failed to fetch payments');
      return await response.json();
    } catch (error) {
      console.warn('Using mock payments:', error);
      return this.getMockPayments();
    }
  }

  async createPayment(payment: Omit<Payment, 'id'>): Promise<Payment> {
    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment)
      });
      if (!response.ok) throw new Error('Failed to create payment');
      return await response.json();
    } catch (error) {
      console.warn('Using mock create payment:', error);
      return { id: `pay-${Date.now()}`, ...payment };
    }
  }

  // Stock Receipt Operations
  async getStockReceipts(): Promise<StockReceipt[]> {
    try {
      const response = await fetch(`${this.baseUrl}/stock-receipts`);
      if (!response.ok) throw new Error('Failed to fetch stock receipts');
      return await response.json();
    } catch (error) {
      console.warn('Using mock stock receipts:', error);
      return this.getMockStockReceipts();
    }
  }

  async createStockReceipt(receipt: Omit<StockReceipt, 'id'>): Promise<StockReceipt> {
    try {
      const response = await fetch(`${this.baseUrl}/stock-receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receipt)
      });
      if (!response.ok) throw new Error('Failed to create stock receipt');
      return await response.json();
    } catch (error) {
      console.warn('Using mock create stock receipt:', error);
      return { id: `rec-${Date.now()}`, ...receipt };
    }
  }

  // Analytics Operations
  async getProcurementAnalytics(): Promise<ProcurementAnalytics> {
    try {
      const response = await fetch(`${this.baseUrl}/analytics`);
      if (!response.ok) throw new Error('Failed to fetch procurement analytics');
      return await response.json();
    } catch (error) {
      console.warn('Using mock procurement analytics:', error);
      return this.getMockProcurementAnalytics();
    }
  }

  // Settings Operations
  async getProcurementSettings(): Promise<ProcurementSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/settings`);
      if (!response.ok) throw new Error('Failed to fetch procurement settings');
      return await response.json();
    } catch (error) {
      console.warn('Using mock procurement settings:', error);
      return this.getMockProcurementSettings();
    }
  }

  async updateProcurementSettings(settings: Partial<ProcurementSettings>): Promise<ProcurementSettings> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const updatedSettings = {
      ...this.getMockProcurementSettings(),
      ...settings
    };
    
    return updatedSettings;
  }

  // Add missing methods that are called in the procurement management page
  async approvePurchaseRequest(requestId: string, approver: string): Promise<PurchaseRequest> {
    const request = await this.getPurchaseRequest(requestId);
    if (!request) {
      throw new Error('Purchase request not found');
    }
    
    const updatedRequest = {
      ...request,
      status: 'approved' as const,
      approvalChain: [
        ...request.approvalChain,
        {
          id: `approval-${Date.now()}`,
          stepNumber: request.approvalChain.length + 1,
          approverId: approver,
          approverName: approver,
          approverRole: 'Manager',
          status: 'approved' as const,
          approvalDate: new Date().toISOString(),
          comments: 'Approved',
          createdAt: new Date().toISOString()
        }
      ]
    };
    
    return updatedRequest;
  }

  async rejectPurchaseRequest(requestId: string, rejector: string): Promise<PurchaseRequest> {
    const request = await this.getPurchaseRequest(requestId);
    if (!request) {
      throw new Error('Purchase request not found');
    }
    
    const updatedRequest = {
      ...request,
      status: 'rejected' as const,
      approvalChain: [
        ...request.approvalChain,
        {
          id: `rejection-${Date.now()}`,
          stepNumber: request.approvalChain.length + 1,
          approverId: rejector,
          approverName: rejector,
          approverRole: 'Manager',
          status: 'rejected' as const,
          approvalDate: new Date().toISOString(),
          comments: 'Rejected',
          createdAt: new Date().toISOString()
        }
      ]
    };
    
    return updatedRequest;
  }

  async convertRequestToOrder(requestId: string, supplierId: string): Promise<PurchaseOrder> {
    const request = await this.getPurchaseRequest(requestId);
    if (!request) {
      throw new Error('Purchase request not found');
    }
    
    const supplier = await this.getSupplier(supplierId);
    if (!supplier) {
      throw new Error('Supplier not found');
    }
    
    const newOrder: Omit<PurchaseOrder, 'id'> = {
      orderNumber: `PO-${Date.now()}`,
      requestId: request.id,
      supplierId: supplier.id,
      supplierName: supplier.name,
      orderDate: new Date().toISOString(),
      deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      status: 'pending',
      items: request.items.map(item => ({
        id: item.id,
        itemName: item.itemName,
        description: item.description,
        quantity: item.quantity,
        unitOfMeasure: item.unitOfMeasure,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        status: 'pending'
      })),
      subtotal: request.totalAmount,
      tax: request.totalAmount * 0.15, // 15% tax
      shipping: 0,
      total: request.totalAmount * 1.15,
      currency: request.currency,
      paymentTerms: 'Net 30',
      shippingAddress: 'Default shipping address',
      billingAddress: 'Default billing address',
      createdBy: request.requestedBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return this.createPurchaseOrder(newOrder);
  }

  async filterPurchaseRequestsByStatus(status: string): Promise<PurchaseRequest[]> {
    const requests = await this.getPurchaseRequests();
    return requests.filter(req => req.status === status);
  }

  async filterPurchaseOrdersByStatus(status: string): Promise<PurchaseOrder[]> {
    const orders = await this.getPurchaseOrders();
    return orders.filter(order => order.status === status);
  }

  // Mock data methods
  private getMockPurchaseRequests(): PurchaseRequest[] {
    return [
      {
        id: 'req-1',
        requestNumber: 'PR-2024-001',
        title: 'Laboratory Supplies',
        description: 'Monthly laboratory supply order',
        requestedBy: 'John Smith',
        department: 'Laboratory',
        requestDate: '2024-01-15',
        requiredDate: '2024-01-30',
        status: 'pending',
        priority: 'medium',
        items: [
          {
            id: 'item-1',
            itemName: 'Petri Dishes',
            description: '100mm sterile petri dishes',
            quantity: 100,
            unitOfMeasure: 'pieces',
            unitPrice: 0.25,
            totalPrice: 25.00,
            category: 'Laboratory Supplies'
          }
        ],
        totalAmount: 25.00,
        currency: 'USD',
        justification: 'Required for monthly laboratory operations',
        approvalChain: [
          {
            id: 'approval-1',
            stepNumber: 1,
            approverId: 'manager-1',
            approverName: 'Jane Doe',
            approverRole: 'Lab Manager',
            status: 'pending',
            createdAt: '2024-01-15T10:00:00Z'
          }
        ],
        attachments: [],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z'
      }
    ];
  }

  private getMockPurchaseOrders(): PurchaseOrder[] {
    return [
      {
        id: 'ord-1',
        orderNumber: 'PO-2024-001',
        requestId: 'req-1',
        supplierId: 'sup-1',
        supplierName: 'Lab Supply Co.',
        orderDate: '2024-01-16',
        deliveryDate: '2024-01-30',
        status: 'pending',
        items: [
          {
            id: 'item-1',
            itemName: 'Petri Dishes',
            description: '100mm sterile petri dishes',
            quantity: 100,
            unitOfMeasure: 'pieces',
            unitPrice: 0.25,
            totalPrice: 25.00,
            status: 'pending'
          }
        ],
        subtotal: 25.00,
        tax: 2.50,
        shipping: 5.00,
        total: 32.50,
        currency: 'USD',
        paymentTerms: 'Net 30',
        shippingAddress: '123 Main St, City, State 12345',
        billingAddress: '123 Main St, City, State 12345',
        createdBy: 'John Smith',
        createdAt: '2024-01-16T09:00:00Z',
        updatedAt: '2024-01-16T09:00:00Z'
      }
    ];
  }

  private getMockSuppliers(): Supplier[] {
    return [
      {
        id: 'sup-1',
        name: 'Lab Supply Co.',
        contactPerson: 'Sarah Johnson',
        email: 'sarah@labsupplyco.com',
        phone: '+1-555-0123',
        address: '456 Industrial Blvd',
        city: 'Boston',
        country: 'USA',
        paymentTerms: 'Net 30',
        category: 'Laboratory Supplies',
        status: 'active',
        rating: 4.5,
        qualityScore: 4.2,
        deliveryScore: 4.8,
        communicationScore: 4.3,
        totalOrders: 25,
        totalValue: 15000,
        averageDeliveryTime: 7,
        onTimeDeliveryRate: 95.5,
        certifications: ['ISO 9001'],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ];
  }

  private getMockInvoices(): Invoice[] {
    return [
      {
        id: 'inv-1',
        invoiceNumber: 'INV-2024-001',
        purchaseOrderId: 'ord-1',
        supplierId: 'sup-1',
        supplierName: 'Lab Supply Co.',
        invoiceDate: '2024-01-30',
        dueDate: '2024-02-29',
        status: 'pending',
        items: [
          {
            id: 'item-1',
            itemName: 'Petri Dishes',
            description: '100mm sterile petri dishes',
            quantity: 100,
            unitPrice: 0.25,
            totalPrice: 25.00
          }
        ],
        subtotal: 25.00,
        tax: 2.50,
        total: 27.50,
        currency: 'USD',
        createdAt: '2024-01-30T10:00:00Z',
        updatedAt: '2024-01-30T10:00:00Z'
      }
    ];
  }

  private getMockPayments(): Payment[] {
    return [
      {
        id: 'pay-1',
        paymentNumber: 'PAY-2024-001',
        invoiceId: 'inv-1',
        supplierId: 'sup-1',
        paymentDate: '2024-02-15',
        amount: 27.50,
        currency: 'USD',
        method: 'bank_transfer',
        reference: 'TXN-123456',
        status: 'completed',
        createdBy: 'Finance Team',
        createdAt: '2024-02-15T14:00:00Z',
        updatedAt: '2024-02-15T14:00:00Z'
      }
    ];
  }

  private getMockStockReceipts(): StockReceipt[] {
    return [
      {
        id: 'rec-1',
        receiptNumber: 'REC-2024-001',
        purchaseOrderId: 'ord-1',
        supplierId: 'sup-1',
        receivedDate: '2024-01-30',
        receivedBy: 'John Smith',
        status: 'complete',
        items: [
          {
            id: 'item-1',
            itemName: 'Petri Dishes',
            orderedQuantity: 100,
            receivedQuantity: 100,
            unitOfMeasure: 'pieces',
            condition: 'good'
          }
        ],
        createdAt: '2024-01-30T15:00:00Z',
        updatedAt: '2024-01-30T15:00:00Z'
      }
    ];
  }

  private getMockProcurementAnalytics(): ProcurementAnalytics {
    return {
      totalRequests: 45,
      totalOrders: 38,
      totalSpent: 125000,
      averageOrderValue: 3289.47,
      topSuppliers: [
        { supplierId: 'sup-1', supplierName: 'Lab Supply Co.', totalOrders: 15, totalValue: 45000 },
        { supplierId: 'sup-2', supplierName: 'Medical Equipment Inc.', totalOrders: 12, totalValue: 38000 }
      ],
      categoryBreakdown: [
        { category: 'Laboratory Supplies', totalValue: 65000, percentage: 52.0 },
        { category: 'Medical Equipment', totalValue: 38000, percentage: 30.4 },
        { category: 'Office Supplies', totalValue: 22000, percentage: 17.6 }
      ],
      monthlyTrends: [
        { month: 'Jan', requests: 12, orders: 10, spending: 32000 },
        { month: 'Feb', requests: 15, orders: 13, spending: 41000 },
        { month: 'Mar', requests: 18, orders: 15, spending: 52000 }
      ],
      statusBreakdown: {
        pending: 8,
        approved: 32,
        rejected: 3,
        cancelled: 2
      }
    };
  }

  private getMockProcurementSettings(): ProcurementSettings {
    return {
      autoApprovalLimit: 1000,
      currency: 'USD',
      taxRate: 0.08,
      paymentTerms: 'Net 30',
      approvalWorkflow: ['manager', 'finance', 'director'],
      emailNotifications: true,
      budgetIntegration: true,
      inventoryIntegration: true
    };
  }
}

// Create and export singleton instance
export const procurementService = ProcurementService.getInstance();

// Export default for backward compatibility
export default procurementService; 
