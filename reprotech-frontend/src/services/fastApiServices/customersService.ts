import { FastApiService, FastApiListResponse } from '../fastApiService';

// Customer types
export interface Customer {
  id: number;
  customer_id: string;
  internal_number: string;
  name: string;
  company_name?: string;
  email?: string;
  phone?: string;
  customer_type: string;
  status: string;
  tier: string;
  city?: string;
  country?: string;
  address_line1?: string;
  address_line2?: string;
  state_province?: string;
  postal_code?: string;
  contact_person?: string;
  contact_title?: string;
  contact_email?: string;
  contact_phone?: string;
  primary_species?: string;
  farm_size_hectares?: number;
  animal_count?: number;
  breeding_program: boolean;
  research_focus?: string;
  total_spent: number;
  last_purchase_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerCreateRequest {
  customer_id: string;
  internal_number: string;
  name: string;
  company_name?: string;
  email?: string;
  phone?: string;
  customer_type: string;
  status?: string;
  tier?: string;
  city?: string;
  country?: string;
  address_line1?: string;
  address_line2?: string;
  state_province?: string;
  postal_code?: string;
  contact_person?: string;
  contact_title?: string;
  contact_email?: string;
  contact_phone?: string;
  primary_species?: string;
  farm_size_hectares?: number;
  animal_count?: number;
  breeding_program?: boolean;
  research_focus?: string;
}

export interface CustomerUpdateRequest extends Partial<CustomerCreateRequest> {}

export interface CustomerFilters {
  customer_type?: string;
  status?: string;
  tier?: string;
  city?: string;
  country?: string;
  primary_species?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

// Customer service class
export class CustomersService extends FastApiService {
  
  // Get all customers with filters
  async getCustomers(filters?: CustomerFilters): Promise<FastApiListResponse<Customer>> {
    return this.get<FastApiListResponse<Customer>>('/api/customers/', filters);
  }

  // Get customer by ID
  async getCustomer(id: number): Promise<Customer> {
    return this.get<Customer>(`/api/customers/${id}`);
  }

  // Create new customer
  async createCustomer(data: CustomerCreateRequest): Promise<Customer> {
    return this.post<Customer>('/api/customers/', data);
  }

  // Update customer
  async updateCustomer(id: number, data: CustomerUpdateRequest): Promise<Customer> {
    return this.put<Customer>(`/api/customers/${id}`, data);
  }

  // Delete customer
  async deleteCustomer(id: number): Promise<void> {
    return this.delete<void>(`/api/customers/${id}`);
  }

  // Get customer selector for dropdowns
  async getCustomerSelector(params?: {
    query?: string;
    customer_type?: string;
    limit?: number;
  }): Promise<Customer[]> {
    return this.get<Customer[]>('/api/selectors/customers', params);
  }

  // Bulk operations
  async bulkCreateCustomers(customers: CustomerCreateRequest[]): Promise<Customer[]> {
    return this.post<Customer[]>('/api/customers/bulk', { customers });
  }

  async bulkUpdateCustomers(updates: { id: number; data: CustomerUpdateRequest }[]): Promise<Customer[]> {
    return this.put<Customer[]>('/api/customers/bulk', { updates });
  }

  async bulkDeleteCustomers(ids: number[]): Promise<void> {
    return this.post<void>('/api/customers/bulk-delete', { ids });
  }

  // Export customers
  async exportCustomers(format: 'csv' | 'excel' | 'json', filters?: CustomerFilters): Promise<Blob> {
    const response = await this.client.get('/api/customers/export', {
      params: { format, ...filters },
      responseType: 'blob'
    });
    return response.data;
  }

  // Import customers
  async importCustomers(file: File): Promise<{ success: boolean; message: string; imported: number }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await this.client.post('/api/customers/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }

  // Get customer statistics
  async getCustomerStatistics(): Promise<{
    total_customers: number;
    active_customers: number;
    type_breakdown: Record<string, number>;
    tier_breakdown: Record<string, number>;
    geographic_breakdown: Record<string, number>;
    total_revenue: number;
    average_revenue_per_customer: number;
  }> {
    return this.get('/api/customers/statistics');
  }

  // Get customer analytics
  async getCustomerAnalytics(): Promise<{
    customer_lifecycle: Record<string, number>;
    customer_satisfaction: number;
    repeat_customer_rate: number;
    average_animals_per_customer: number;
    top_customers: Customer[];
  }> {
    return this.get('/api/customers/analytics');
  }
}

// Create singleton instance
export const customersService = new CustomersService(); 
