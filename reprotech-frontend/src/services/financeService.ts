/**
 * Finance Service
 * Connects to the backend finance and invoicing API endpoints
 */

interface InvoiceItem {
  id?: string;
  service_type: string;
  service_id?: string;
  description: string;
  animal_id?: string;
  quantity: number;
  unit?: string;
  unit_price: number;
  tax_rate?: number;
  discount_rate?: number;
  notes?: string;
}

interface Invoice {
  id?: string;
  invoice_number?: string;
  customer_id: string;
  invoice_date: string;
  due_date: string;
  status?: string;
  currency?: string;
  reference_number?: string;
  purchase_order_number?: string;
  payment_terms?: string;
  late_fee_percentage?: number;
  notes?: string;
  internal_notes?: string;
  items: InvoiceItem[];
  tax_rate?: number;
  discount_rate?: number;
  subtotal?: number;
  tax_amount?: number;
  discount_amount?: number;
  total_amount?: number;
  paid_amount?: number;
  balance_due?: number;
}

interface Payment {
  id?: string;
  payment_number?: string;
  invoice_id: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  reference_number?: string;
  bank_name?: string;
  account_number?: string;
  routing_number?: string;
  processing_fee?: number;
  notes?: string;
  status?: string;
  net_amount?: number;
}

interface ServiceConfiguration {
  id?: string;
  service_code: string;
  service_name: string;
  service_type: string;
  description?: string;
  base_price: number;
  price_unit?: string;
  is_taxable?: boolean;
  tax_rate_override?: number;
  category?: string;
  sub_category?: string;
  revenue_account?: string;
  is_active?: boolean;
  effective_date?: string;
  expiry_date?: string;
  applicable_species?: string[];
  related_module?: string;
}

interface FinancialAnalyticsRequest {
  start_date: string;
  end_date: string;
  group_by?: string;
  customer_id?: string;
  service_type?: string;
}

class FinanceService {
  private baseUrl = '/v1/finance';
  private token = localStorage.getItem('authToken');

  /**
   * Create a new invoice
   */
  async createInvoice(invoiceData: Invoice): Promise<Invoice> {
    try {
      const response = await fetch(`${this.baseUrl}/invoices`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invoiceData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  /**
   * Get invoices with filters
   */
  async getInvoices(filters?: {
    customer_id?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
    overdue_only?: boolean;
    skip?: number;
    limit?: number;
  }): Promise<Invoice[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.customer_id) queryParams.append('customer_id', filters.customer_id);
      if (filters?.status) queryParams.append('status', filters.status);
      if (filters?.start_date) queryParams.append('start_date', filters.start_date);
      if (filters?.end_date) queryParams.append('end_date', filters.end_date);
      if (filters?.overdue_only) queryParams.append('overdue_only', 'true');
      if (filters?.skip) queryParams.append('skip', filters.skip.toString());
      if (filters?.limit) queryParams.append('limit', filters.limit.toString());

      const response = await fetch(`${this.baseUrl}/invoices?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw error;
    }
  }

  /**
   * Get invoice by ID
   */
  async getInvoiceById(invoiceId: string): Promise<Invoice> {
    try {
      const response = await fetch(`${this.baseUrl}/invoices/${invoiceId}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching invoice:', error);
      throw error;
    }
  }

  /**
   * Update invoice
   */
  async updateInvoice(invoiceId: string, updateData: Partial<Invoice>): Promise<Invoice> {
    try {
      const response = await fetch(`${this.baseUrl}/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error updating invoice:', error);
      throw error;
    }
  }

  /**
   * Record a payment
   */
  async recordPayment(paymentData: Payment): Promise<Payment> {
    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error recording payment:', error);
      throw error;
    }
  }

  /**
   * Get payments with filters
   */
  async getPayments(filters?: {
    invoice_id?: string;
    payment_method?: string;
    start_date?: string;
    end_date?: string;
    skip?: number;
    limit?: number;
  }): Promise<Payment[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.invoice_id) queryParams.append('invoice_id', filters.invoice_id);
      if (filters?.payment_method) queryParams.append('payment_method', filters.payment_method);
      if (filters?.start_date) queryParams.append('start_date', filters.start_date);
      if (filters?.end_date) queryParams.append('end_date', filters.end_date);
      if (filters?.skip) queryParams.append('skip', filters.skip.toString());
      if (filters?.limit) queryParams.append('limit', filters.limit.toString());

      const response = await fetch(`${this.baseUrl}/payments?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching payments:', error);
      throw error;
    }
  }

  /**
   * Get service configurations
   */
  async getServices(filters?: {
    service_type?: string;
    category?: string;
    is_active?: boolean;
    species?: string;
    module?: string;
    skip?: number;
    limit?: number;
  }): Promise<ServiceConfiguration[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.service_type) queryParams.append('service_type', filters.service_type);
      if (filters?.category) queryParams.append('category', filters.category);
      if (filters?.is_active !== undefined) queryParams.append('is_active', filters.is_active.toString());
      if (filters?.species) queryParams.append('species', filters.species);
      if (filters?.module) queryParams.append('module', filters.module);
      if (filters?.skip) queryParams.append('skip', filters.skip.toString());
      if (filters?.limit) queryParams.append('limit', filters.limit.toString());

      const response = await fetch(`${this.baseUrl}/services?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching services:', error);
      throw error;
    }
  }

  /**
   * Create service configuration
   */
  async createService(serviceData: ServiceConfiguration): Promise<ServiceConfiguration> {
    try {
      const response = await fetch(`${this.baseUrl}/services`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(serviceData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error creating service:', error);
      throw error;
    }
  }

  /**
   * Get financial analytics
   */
  async getAnalytics(request: FinancialAnalyticsRequest): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/analytics`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    }
  }

  /**
   * Generate financial summary
   */
  async generateSummary(summaryDate: string, periodType: string = 'DAILY'): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/analytics/summary`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary_date: summaryDate,
          period_type: periodType
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error generating summary:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const financeService = new FinanceService(); 