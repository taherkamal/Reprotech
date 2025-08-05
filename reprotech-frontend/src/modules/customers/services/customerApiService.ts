import { apiClient } from '@/api/apiClient';

// Define types for Customer API
export interface Customer {
  id: number;
  customer_code: string;
  legal_business_name: string;
  name?: string; // Alias for legal_business_name
  displayName?: string;
  trading_name?: string;
  primary_contact_person: string;
  primary_contact_role?: string;
  email?: string;
  phone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'FORMER';
  category: 'INDIVIDUAL' | 'COMPANY' | 'PARTNERSHIP' | 'COOPERATIVE' | 'Standard' | 'Premium' | 'VIP';
  type: 'BREEDER' | 'VETERINARIAN' | 'SUPPLIER' | 'RESEARCH' | 'OTHER' | 'Farm';
  farmType?: string;
  tax_id?: string;
  registration_number?: string;
  website?: string;
  notes?: string;
  businessInfo?: {
    businessType: string;
    industry: string;
    companySize: string;
    yearEstablished: number;
    website: string;
    taxId: string;
    registrationNumber: string;
  };
  relationshipInfo?: {
    preferredCommunication: string;
    accountManager: string;
    customerSince: string;
    priority: string;
    tags: string[];
  };
  systemMetadata?: {
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    lastModifiedBy: string;
    version: string;
  };
  customFields?: Record<string, any>;
  internalNotes?: string;
  created_at?: string;
  updated_at?: string;
  contacts?: CustomerContact[];
  addresses?: CustomerAddress[];
  total_animals?: number;
  last_activity?: string;
}

export interface CustomerCreate {
  legal_business_name: string;
  trading_name?: string;
  primary_contact_person: string;
  primary_contact_role?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'FORMER';
  category: 'INDIVIDUAL' | 'COMPANY' | 'PARTNERSHIP' | 'COOPERATIVE';
  type: 'BREEDER' | 'VETERINARIAN' | 'SUPPLIER' | 'RESEARCH' | 'OTHER';
  tax_id?: string;
  registration_number?: string;
  website?: string;
  notes?: string;
}

export interface CustomerUpdate {
  legal_business_name?: string;
  trading_name?: string;
  primary_contact_person?: string;
  primary_contact_role?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'FORMER';
  category?: 'INDIVIDUAL' | 'COMPANY' | 'PARTNERSHIP' | 'COOPERATIVE';
  type?: 'BREEDER' | 'VETERINARIAN' | 'SUPPLIER' | 'RESEARCH' | 'OTHER';
  tax_id?: string;
  registration_number?: string;
  website?: string;
  notes?: string;
}

export interface CustomerContact {
  id: number;
  customer_id: number;
  type: 'EMAIL' | 'PHONE' | 'MOBILE' | 'FAX';
  value: string;
  label?: string;
  is_primary?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerContactCreate {
  type: 'EMAIL' | 'PHONE' | 'MOBILE' | 'FAX';
  value: string;
  label?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

export interface CustomerAddress {
  id: number;
  customer_id: number;
  type: 'BILLING' | 'SHIPPING' | 'BUSINESS' | 'HOME';
  street_address: string;
  city: string;
  state_province?: string;
  postal_code?: string;
  country: string;
  is_primary?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerSearchParams {
  search?: string;
  status?: string;
  category?: string;
  type?: string;
  skip?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

export interface CustomerStats {
  total_customers: number;
  by_status: { [key: string]: number };
  by_category: { [key: string]: number };
  by_type: { [key: string]: number };
  active_customers: number;
  total_animals: number;
  recent_activity: number;
}

class CustomerApiService {
  private baseUrl = '/customers';

  // Customer CRUD operations
  async getCustomers(params?: CustomerSearchParams): Promise<PaginatedResponse<Customer>> {
    const response = await apiClient.get(this.baseUrl, { params });
    return response.data;
  }

  async getCustomer(id: number): Promise<Customer> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data;
  }

  async createCustomer(data: CustomerCreate): Promise<Customer> {
    const response = await apiClient.post(this.baseUrl, data);
    return response.data;
  }

  async updateCustomer(id: number, data: CustomerUpdate): Promise<Customer> {
    const response = await apiClient.put(`${this.baseUrl}/${id}`, data);
    return response.data;
  }

  async deleteCustomer(id: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${id}`);
  }

  // Statistics
  async getStatistics(): Promise<CustomerStats> {
    const response = await apiClient.get(`${this.baseUrl}/statistics`);
    return response.data;
  }

  // Customer contacts
  async getCustomerContacts(customerId: number): Promise<CustomerContact[]> {
    const response = await apiClient.get(`${this.baseUrl}/${customerId}/contacts`);
    return response.data;
  }

  async createCustomerContact(customerId: number, data: CustomerContactCreate): Promise<CustomerContact> {
    const response = await apiClient.post(`${this.baseUrl}/${customerId}/contacts`, data);
    return response.data;
  }

  async updateCustomerContact(customerId: number, contactId: number, data: Partial<CustomerContactCreate>): Promise<CustomerContact> {
    const response = await apiClient.put(`${this.baseUrl}/${customerId}/contacts/${contactId}`, data);
    return response.data;
  }

  async deleteCustomerContact(customerId: number, contactId: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${customerId}/contacts/${contactId}`);
  }

  // Search customers
  async searchCustomers(query: string): Promise<Customer[]> {
    const response = await apiClient.get(`${this.baseUrl}/search`, { 
      params: { q: query } 
    });
    return response.data;
  }

  // Get customer animals
  async getCustomerAnimals(customerId: number): Promise<any[]> {
    const response = await apiClient.get(`${this.baseUrl}/${customerId}/animals`);
    return response.data;
  }
}

export const customerApiService = new CustomerApiService();
