import { ApiService, ApiResponse } from './api';
import type { Customer as SharedCustomer, CustomerStatus, CustomerCategory, CustomerType } from '@/shared/types/core/customer';

// Legacy Customer interface - keeping for backward compatibility but using SharedCustomer in new code
export interface Customer {
  customerId: string;
  displayName: any;
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country: string;
  farmName?: string;
  farmType?: string;
  registrationNumber?: string;
  taxId?: string;
  contactPerson?: string;
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    animals: number;
  };
}

export interface CustomerCreateInput {
  name: string;
  displayName?: string;
  email: string;
  phone: string; // Required field - backend expects this
  address?: string;
  city?: string;
  country?: string;
  farmName?: string;
  farmType?: string;
  registrationNumber?: string;
  taxId?: string;
  contactPerson?: string;
  notes?: string;
  status?: string;
}

export interface CustomerUpdateInput extends Partial<CustomerCreateInput> {}

export interface CustomerFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  farmType?: string;
  city?: string;
}

export interface CustomerStats {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  customersByFarmType: Array<{
    farmType: string | null;
    _count: { farmType: number };
  }>;
  recentCustomers: Array<{
    id: string;
    name: string;
    farmName: string | null;
    createdAt: string;
  }>;
  customersByCity: Array<{
    city: string | null;
    _count: { city: number };
  }>;
}

export interface CustomerWithAnimals extends Customer {
  animals: Array<{
    id: string;
    name: string;
    species: string;
    breed: string | null;
    sex: string;
    status: string;
    internalNumber: string | null;
  }>;
}

// Customer service class - No Authentication Required
export class CustomerService extends ApiService {
  // Get all customers with pagination and filters
  async getAllCustomers(filters: CustomerFilters = {}): Promise<Customer[]> {
    try {
      // Use relative URL so Vite proxy handles the request
      const response = await fetch('/api/selectors/customers');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      // Transform selector data to customer format
      const selectorData = result.data || [];
      
      const customers: Customer[] = selectorData.map((item: any) => ({
        id: item.id,
        customerId: item.id,
        name: item.label,
        displayName: item.displayName || item.label,
        email: item.email || '',
        phone: item.phone || '',
        address: '',
        city: '',
        country: '',
        farmName: item.displayName || item.label,
        farmType: '',
        registrationNumber: '',
        taxId: '',
        contactPerson: item.displayName || item.label,
        notes: '',
        status: item.status || 'ACTIVE',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));
      
      return customers;
    } catch (error: any) {
      console.error('Error fetching customers:', error);
      return [];
    }
  }

  // Get customer by ID
  async getCustomerById(id: string): Promise<CustomerWithAnimals | null> {
    try {
      const response = await this.client.get(`/customers/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching customer:', error);
      return null;
    }
  }

  // Create new customer
  async createCustomer(data: CustomerCreateInput): Promise<Customer> {
    try {
      const response = await this.client.post('/customers', data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating customer:', error);
      // Re-throw the error with more specific information
      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.detail || error.response.data?.message || 'Validation failed';
        throw new Error(`Validation error: ${JSON.stringify(validationErrors)}`);
      } else if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in.');
      } else if (error.response?.status === 403) {
        throw new Error('Access denied. Insufficient permissions.');
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error('Network error. Please check your connection and try again.');
      } else {
        throw new Error(error.response?.data?.message || error.message || 'Failed to create customer');
      }
    }
  }

  // Update customer
  async updateCustomer(id: string, data: CustomerUpdateInput): Promise<Customer> {
    try {
      const response = await this.client.put(`/customers/${id}`, data);
      return response.data;
    } catch (error: any) {
      console.error('Error updating customer:', error);
      // Re-throw the error with more specific information
      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.detail || error.response.data?.message || 'Validation failed';
        throw new Error(`Validation error: ${JSON.stringify(validationErrors)}`);
      } else if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in.');
      } else if (error.response?.status === 403) {
        throw new Error('Access denied. Insufficient permissions.');
      } else if (error.response?.status === 404) {
        throw new Error('Customer not found.');
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error('Network error. Please check your connection and try again.');
      } else {
        throw new Error(error.response?.data?.message || error.message || 'Failed to update customer');
      }
    }
  }

  // Delete customer
  async deleteCustomer(id: string): Promise<boolean> {
    try {
      await this.client.delete(`/customers/${id}`);
      return true;
    } catch (error: any) {
      console.error('Error deleting customer:', error);
      return false;
    }
  }

  // Get customer statistics
  async getCustomerStats(): Promise<CustomerStats | null> {
    try {
      const response = await this.client.get('/analytics');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching customer stats:', error);
      return null;
    }
  }

  // Get customer animals
  async getCustomerAnimals(customerId: string): Promise<any[]> {
    try {
      const response = await this.client.get('/animals', { 
        params: { customerId } 
      });
      return response.data || [];
    } catch (error: any) {
      console.error('Error fetching customer animals:', error);
      return [];
    }
  }

  // Search customers
  async searchCustomers(query: string): Promise<Customer[]> {
    try {
      const response = await this.client.get('/customers', { 
        params: { search: query } 
      });
      return response.data || [];
    } catch (error: any) {
      console.error('Error searching customers:', error);
      return [];
    }
  }

  // Get customer animal summary
  async getCustomerAnimalSummary(customerId: string): Promise<any> {
    try {
      const response = await this.client.get(`/customers/${customerId}/animal-summary`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching customer animal summary:', error);
      return null;
    }
  }

  // Get animal customer summary
  async getAnimalCustomerSummary(animalId: string): Promise<any> {
    try {
      const response = await this.client.get(`/customers/animal/${animalId}/customer-summary`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching animal customer summary:', error);
      return null;
    }
  }

  // Transfer animal ownership
  async transferAnimalOwnership(animalId: string, newCustomerId: string, transferReason?: string): Promise<boolean> {
    try {
      await this.client.post('/customers/animal/transfer', { animalId, newCustomerId, transferReason });
      return true;
    } catch (error: any) {
      console.error('Error transferring animal ownership:', error);
      return false;
    }
  }

  // Bulk transfer animals
  async bulkTransferAnimals(animalIds: string[], newCustomerId: string, transferReason?: string): Promise<any> {
    try {
      const response = await this.client.post('/customers/animal/bulk-transfer', { animalIds, newCustomerId, transferReason });
      return response.data;
    } catch (error: any) {
      console.error('Error bulk transferring animals:', error);
      return null;
    }
  }

  // Get customer animal stats
  async getCustomerAnimalStats(customerId: string): Promise<any> {
    try {
      const response = await this.client.get(`/customers/${customerId}/animal-stats`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching customer animal stats:', error);
      return null;
    }
  }
}
