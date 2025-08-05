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
} from '../types/procurementTypes';

import {
  mockPurchaseRequests,
  mockPurchaseOrders,
  mockInvoices,
  mockPayments,
  mockStockReceipts,
  mockSuppliers,
  mockProcurementItems,
  mockApprovalWorkflows,
  mockProcurementAnalytics,
  mockProcurementSettings
} from '../mock/mockProcurementData';

class ProcurementService {
  private baseUrl = '/api/procurement';

  // Purchase Request Operations
  async getPurchaseRequests(): Promise<PurchaseRequest[]> {
    try {
      // In development, use mock data
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockPurchaseRequests);
      }
      
      const response = await fetch(`${this.baseUrl}/purchase-requests`);
      if (!response.ok) throw new Error('Failed to fetch purchase requests');
      return response.json();
    } catch (error) {
      console.error('Error fetching purchase requests:', error);
      return mockPurchaseRequests;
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
      return response.json();
    } catch (error) {
      console.error('Error creating purchase request:', error);
      // Return mock data for development
      const newRequest: PurchaseRequest = {
        id: `PR-${Date.now()}`,
        ...request
      };
      return newRequest;
    }
  }

  async updatePurchaseRequest(id: string, request: Partial<PurchaseRequest>): Promise<PurchaseRequest> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      
      if (!response.ok) throw new Error('Failed to update purchase request');
      return response.json();
    } catch (error) {
      console.error('Error updating purchase request:', error);
      throw error;
    }
  }

  async deletePurchaseRequest(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-requests/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete purchase request');
    } catch (error) {
      console.error('Error deleting purchase request:', error);
      throw error;
    }
  }

  // Purchase Order Operations
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockPurchaseOrders);
      }
      
      const response = await fetch(`${this.baseUrl}/purchase-orders`);
      if (!response.ok) throw new Error('Failed to fetch purchase orders');
      return response.json();
    } catch (error) {
      console.error('Error fetching purchase orders:', error);
      return mockPurchaseOrders;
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
      return response.json();
    } catch (error) {
      console.error('Error creating purchase order:', error);
      const newOrder: PurchaseOrder = {
        id: `PO-${Date.now()}`,
        ...order
      };
      return newOrder;
    }
  }

  async updatePurchaseOrder(id: string, order: Partial<PurchaseOrder>): Promise<PurchaseOrder> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      
      if (!response.ok) throw new Error('Failed to update purchase order');
      return response.json();
    } catch (error) {
      console.error('Error updating purchase order:', error);
      throw error;
    }
  }

  // Invoice Operations
  async getInvoices(): Promise<Invoice[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockInvoices);
      }
      
      const response = await fetch(`${this.baseUrl}/invoices`);
      if (!response.ok) throw new Error('Failed to fetch invoices');
      return response.json();
    } catch (error) {
      console.error('Error fetching invoices:', error);
      return mockInvoices;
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
      return response.json();
    } catch (error) {
      console.error('Error creating invoice:', error);
      const newInvoice: Invoice = {
        id: `INV-${Date.now()}`,
        ...invoice
      };
      return newInvoice;
    }
  }

  async uploadInvoiceFile(invoiceId: string, file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${this.baseUrl}/invoices/${invoiceId}/upload`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) throw new Error('Failed to upload invoice file');
      const result = await response.json();
      return result.fileUrl;
    } catch (error) {
      console.error('Error uploading invoice file:', error);
      // Return mock URL for development
      return `/invoices/mock-${invoiceId}.pdf`;
    }
  }

  // Payment Operations
  async getPayments(): Promise<Payment[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockPayments);
      }
      
      const response = await fetch(`${this.baseUrl}/payments`);
      if (!response.ok) throw new Error('Failed to fetch payments');
      return response.json();
    } catch (error) {
      console.error('Error fetching payments:', error);
      return mockPayments;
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
      return response.json();
    } catch (error) {
      console.error('Error creating payment:', error);
      const newPayment: Payment = {
        id: `PAY-${Date.now()}`,
        ...payment
      };
      return newPayment;
    }
  }

  // Stock Receipt Operations
  async getStockReceipts(): Promise<StockReceipt[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockStockReceipts);
      }
      
      const response = await fetch(`${this.baseUrl}/stock-receipts`);
      if (!response.ok) throw new Error('Failed to fetch stock receipts');
      return response.json();
    } catch (error) {
      console.error('Error fetching stock receipts:', error);
      return mockStockReceipts;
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
      return response.json();
    } catch (error) {
      console.error('Error creating stock receipt:', error);
      const newReceipt: StockReceipt = {
        id: `SR-${Date.now()}`,
        ...receipt
      };
      return newReceipt;
    }
  }

  // Supplier Operations
  async getSuppliers(): Promise<Supplier[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockSuppliers);
      }
      
      const response = await fetch(`${this.baseUrl}/suppliers`);
      if (!response.ok) throw new Error('Failed to fetch suppliers');
      return response.json();
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      return mockSuppliers;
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
      return response.json();
    } catch (error) {
      console.error('Error creating supplier:', error);
      const newSupplier: Supplier = {
        id: `SUP-${Date.now()}`,
        ...supplier
      };
      return newSupplier;
    }
  }

  async updateSupplier(id: string, supplier: Partial<Supplier>): Promise<Supplier> {
    try {
      const response = await fetch(`${this.baseUrl}/suppliers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplier)
      });
      
      if (!response.ok) throw new Error('Failed to update supplier');
      return response.json();
    } catch (error) {
      console.error('Error updating supplier:', error);
      throw error;
    }
  }

  // Procurement Item Operations
  async getProcurementItems(): Promise<ProcurementItem[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockProcurementItems);
      }
      
      const response = await fetch(`${this.baseUrl}/items`);
      if (!response.ok) throw new Error('Failed to fetch procurement items');
      return response.json();
    } catch (error) {
      console.error('Error fetching procurement items:', error);
      return mockProcurementItems;
    }
  }

  async createProcurementItem(item: Omit<ProcurementItem, 'id'>): Promise<ProcurementItem> {
    try {
      const response = await fetch(`${this.baseUrl}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      
      if (!response.ok) throw new Error('Failed to create procurement item');
      return response.json();
    } catch (error) {
      console.error('Error creating procurement item:', error);
      const newItem: ProcurementItem = {
        id: `ITM-${Date.now()}`,
        ...item
      };
      return newItem;
    }
  }

  // Approval Workflow Operations
  async getApprovalWorkflows(): Promise<ApprovalWorkflow[]> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockApprovalWorkflows);
      }
      
      const response = await fetch(`${this.baseUrl}/approval-workflows`);
      if (!response.ok) throw new Error('Failed to fetch approval workflows');
      return response.json();
    } catch (error) {
      console.error('Error fetching approval workflows:', error);
      return mockApprovalWorkflows;
    }
  }

  async createApprovalWorkflow(workflow: Omit<ApprovalWorkflow, 'id'>): Promise<ApprovalWorkflow> {
    try {
      const response = await fetch(`${this.baseUrl}/approval-workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workflow)
      });
      
      if (!response.ok) throw new Error('Failed to create approval workflow');
      return response.json();
    } catch (error) {
      console.error('Error creating approval workflow:', error);
      const newWorkflow: ApprovalWorkflow = {
        id: `WF-${Date.now()}`,
        ...workflow
      };
      return newWorkflow;
    }
  }

  // Analytics Operations
  async getProcurementAnalytics(): Promise<ProcurementAnalytics> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockProcurementAnalytics);
      }
      
      const response = await fetch(`${this.baseUrl}/analytics`);
      if (!response.ok) throw new Error('Failed to fetch procurement analytics');
      return response.json();
    } catch (error) {
      console.error('Error fetching procurement analytics:', error);
      return mockProcurementAnalytics;
    }
  }

  // Settings Operations
  async getProcurementSettings(): Promise<ProcurementSettings> {
    try {
      if (process.env.NODE_ENV === 'development') {
        return Promise.resolve(mockProcurementSettings);
      }
      
      const response = await fetch(`${this.baseUrl}/settings`);
      if (!response.ok) throw new Error('Failed to fetch procurement settings');
      return response.json();
    } catch (error) {
      console.error('Error fetching procurement settings:', error);
      return mockProcurementSettings;
    }
  }

  async updateProcurementSettings(settings: Partial<ProcurementSettings>): Promise<ProcurementSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      
      if (!response.ok) throw new Error('Failed to update procurement settings');
      return response.json();
    } catch (error) {
      console.error('Error updating procurement settings:', error);
      throw error;
    }
  }

  // Utility Methods
  async approvePurchaseRequest(id: string, approver: string): Promise<PurchaseRequest> {
    return this.updatePurchaseRequest(id, { status: 'approved' });
  }

  async rejectPurchaseRequest(id: string, approver: string): Promise<PurchaseRequest> {
    return this.updatePurchaseRequest(id, { status: 'rejected' });
  }

  async convertRequestToOrder(requestId: string, supplierId: string): Promise<PurchaseOrder> {
    try {
      const response = await fetch(`${this.baseUrl}/convert-to-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, supplierId })
      });
      
      if (!response.ok) throw new Error('Failed to convert request to order');
      return response.json();
    } catch (error) {
      console.error('Error converting request to order:', error);
      throw error;
    }
  }

  async generatePurchaseOrderPDF(orderId: string): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders/${orderId}/pdf`);
      if (!response.ok) throw new Error('Failed to generate PDF');
      return response.blob();
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  }

  async sendPurchaseOrderToSupplier(orderId: string, email: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/purchase-orders/${orderId}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      if (!response.ok) throw new Error('Failed to send purchase order');
    } catch (error) {
      console.error('Error sending purchase order:', error);
      throw error;
    }
  }

  // Search and Filter Methods
  async searchPurchaseRequests(query: string): Promise<PurchaseRequest[]> {
    const requests = await this.getPurchaseRequests();
    return requests.filter(req => 
      req.requester.toLowerCase().includes(query.toLowerCase()) ||
      req.department.toLowerCase().includes(query.toLowerCase()) ||
      req.items.some(item => item.name?.toLowerCase().includes(query.toLowerCase()))
    );
  }

  async filterPurchaseRequestsByStatus(status: string): Promise<PurchaseRequest[]> {
    const requests = await this.getPurchaseRequests();
    return requests.filter(req => req.status === status);
  }

  async filterPurchaseOrdersByStatus(status: string): Promise<PurchaseOrder[]> {
    const orders = await this.getPurchaseOrders();
    return orders.filter(order => order.status === status);
  }

  async getOverduePayments(): Promise<Payment[]> {
    const invoices = await this.getInvoices();
    const payments = await this.getPayments();
    
    const overdueInvoices = invoices.filter(inv => {
      const dueDate = new Date(inv.dueDate);
      const now = new Date();
      const isPaid = payments.some(payment => payment.poId === inv.poId);
      return dueDate < now && !isPaid;
    });
    
    return payments.filter(payment => 
      overdueInvoices.some(inv => inv.poId === payment.poId)
    );
  }
}

export const procurementService = new ProcurementService();
export default procurementService; 
