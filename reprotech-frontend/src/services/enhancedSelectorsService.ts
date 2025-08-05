import { toast } from 'sonner';

// API Configuration - using relative URLs for Vite proxy
const API_BASE_PATH = '/api';

// Fetch wrapper with authentication and error handling
async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth_token') || 'test-token';
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_BASE_PATH}${endpoint}`, config);
    
    if (!response.ok) {
      if (response.status === 401) {
        toast.error('Authentication failed. Please login again.');
      } else if (response.status >= 500) {
        toast.error('Server error. Please try again later.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// Enhanced Customer Data Interface
export interface EnhancedCustomerData {
  id: string;
  value: string;
  label: string;
  displayName?: string;
  email?: string;
  phone?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  avatar?: string;
  type?: 'PREMIUM' | 'STANDARD' | 'VIP';
  lastActivity?: string;
  animalsCount?: number;
  tags?: string[];
  location?: string;
  priority?: number;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  metadata?: {
    createdAt?: string;
    updatedAt?: string;
    notes?: string;
    preferences?: Record<string, any>;
  };
}

// API Response Interfaces
export interface CustomerSelectorResponse {
  data: EnhancedCustomerData[];
  count: number;
  limit: number;
  offset?: number;
  hasMore?: boolean;
  facets?: {
    statusCounts?: Record<string, number>;
    typeCounts?: Record<string, number>;
    locationCounts?: Record<string, number>;
  };
}

// Search Parameters Interface
export interface CustomerSearchParams {
  search?: string;
  status?: ('ACTIVE' | 'INACTIVE' | 'PENDING')[];
  type?: ('PREMIUM' | 'STANDARD' | 'VIP')[];
  location?: string[];
  tags?: string[];
  sortBy?: 'name' | 'priority' | 'lastActivity' | 'animalsCount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  includeInactive?: boolean;
  includeMetadata?: boolean;
  includeFacets?: boolean;
}

// Enhanced Selectors Service
class EnhancedSelectorsService {
  // Customer Selector with Advanced Features
  async getCustomerSelector(params: CustomerSearchParams = {}): Promise<CustomerSelectorResponse> {
    try {
      // Use the existing backend endpoint without query parameters to avoid CORS issues
      const response = await apiRequest<any>(`/selectors/customers`);
      
      console.log('🔍 Enhanced Customer Selector - Raw API response:', response);
      
      // Transform the response to ensure consistent structure
      const data = response.data || response; // Handle both new and old API formats
      
      console.log('🔍 Enhanced Customer Selector - Extracted data:', data);
      
      // Handle different response formats for backward compatibility
      if (Array.isArray(data)) {
        // Legacy format - just an array
        let processedData = data.map(this.transformCustomerData);
        
        // Apply client-side filtering and sorting since backend doesn't support query params yet
        if (params.search) {
          const searchLower = params.search.toLowerCase();
          processedData = processedData.filter(customer => 
            customer.label.toLowerCase().includes(searchLower) ||
            customer.displayName?.toLowerCase().includes(searchLower) ||
            customer.email?.toLowerCase().includes(searchLower)
          );
        }
        
        if (params.status?.length) {
          processedData = processedData.filter(customer => 
            params.status!.includes(customer.status || 'ACTIVE')
          );
        }
        
        if (!params.includeInactive) {
          processedData = processedData.filter(customer => 
            customer.status !== 'INACTIVE'
          );
        }
        
        // Apply sorting
        if (params.sortBy) {
          processedData.sort((a, b) => {
            const aVal = a[params.sortBy as keyof EnhancedCustomerData] || '';
            const bVal = b[params.sortBy as keyof EnhancedCustomerData] || '';
            const comparison = aVal.toString().localeCompare(bVal.toString());
            return params.sortOrder === 'desc' ? -comparison : comparison;
          });
        }
        
        // Apply pagination
        const total = processedData.length;
        if (params.offset || params.limit) {
          const start = params.offset || 0;
          const end = params.limit ? start + params.limit : undefined;
          processedData = processedData.slice(start, end);
        }
        
        const result = {
          data: processedData,
          count: processedData.length,
          limit: params.limit || 50,
          offset: params.offset || 0,
          hasMore: params.limit ? (params.offset || 0) + params.limit < total : false,
        };
        
        console.log('🔍 Enhanced Customer Selector - Final result:', result);
        return result;
      } else if (data.data && Array.isArray(data.data)) {
        // Current format - object with data array
        return {
          ...data,
          data: data.data.map(this.transformCustomerData)
        };
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (error: any) {
      console.error('Error fetching customers:', error);
      
      // Return empty result with error indication
      toast.error('Failed to load customers. Please try again.');
      
      return {
        data: [],
        count: 0,
        limit: params.limit || 50
      };
    }
  }

  // Get single customer details
  async getCustomer(customerId: string): Promise<EnhancedCustomerData | null> {
    try {
      const response = await apiRequest<any>(`/customers/${customerId}`);
      return this.transformCustomerData(response.data || response);
    } catch (error) {
      console.error('Error fetching customer:', error);
      toast.error('Failed to load customer details.');
      return null;
    }
  }

  // Search customers with advanced fuzzy matching
  async searchCustomers(query: string, options: Omit<CustomerSearchParams, 'search'> = {}): Promise<CustomerSelectorResponse> {
    return this.getCustomerSelector({ ...options, search: query });
  }

  // Get customer suggestions based on partial input
  async getCustomerSuggestions(partial: string, limit: number = 10): Promise<EnhancedCustomerData[]> {
    try {
      const response = await this.getCustomerSelector({
        search: partial,
        limit,
        sortBy: 'priority',
        sortOrder: 'desc'
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching customer suggestions:', error);
      return [];
    }
  }

  // Get recently accessed customers
  async getRecentCustomers(limit: number = 5): Promise<EnhancedCustomerData[]> {
    try {
      const response = await this.getCustomerSelector({
        sortBy: 'lastActivity',
        sortOrder: 'desc',
        limit,
        includeMetadata: true
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching recent customers:', error);
      return [];
    }
  }

  // Get customer statistics
  async getCustomerStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    byType: Record<string, number>;
    byLocation: Record<string, number>;
  }> {
    try {
      const response = await apiRequest<any>('/customers/stats');
      return response.data || response;
    } catch (error) {
      console.error('Error fetching customer stats:', error);
      return {
        total: 0,
        active: 0,
        inactive: 0,
        byType: {},
        byLocation: {}
      };
    }
  }

  // Batch operations
  async getMultipleCustomers(customerIds: string[]): Promise<EnhancedCustomerData[]> {
    try {
      const response = await apiRequest<any>('/customers/batch', {
        method: 'POST',
        body: JSON.stringify({ ids: customerIds })
      });
      return (response.data || response).map(this.transformCustomerData);
    } catch (error) {
      console.error('Error fetching multiple customers:', error);
      return [];
    }
  }

  // Transform customer data to ensure consistent format
  private transformCustomerData(customer: any): EnhancedCustomerData {
    return {
      id: customer.id,
      value: customer.value || customer.id,
      label: customer.label || customer.name || `Customer ${customer.id}`,
      displayName: customer.displayName || customer.display_name,
      email: customer.email,
      phone: customer.phone,
      status: customer.status || 'ACTIVE',
      avatar: customer.avatar,
      type: customer.type || customer.customer_type || 'STANDARD',
      lastActivity: customer.lastActivity || customer.last_activity,
      animalsCount: customer.animalsCount || customer.animals_count || 0,
      tags: customer.tags || [],
      location: customer.location,
      priority: customer.priority || 0,
      address: customer.address,
      metadata: customer.metadata || {
        createdAt: customer.created_at || customer.createdAt,
        updatedAt: customer.updated_at || customer.updatedAt,
        notes: customer.notes,
        preferences: customer.preferences || {}
      }
    };
  }

  // Cache management
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  private getCached<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCached<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }
}

// Backward compatibility - keep the original interface
export interface CustomerSelector {
  id: string;
  value: string;
  label: string;
  displayName?: string;
  email?: string;
  phone?: string;
  status?: string;
}

export interface CustomerSelectorResponse_Legacy {
  data: CustomerSelector[];
  count: number;
  limit: number;
}

// Legacy service methods for backward compatibility
class LegacySelectorsService {
  private enhancedService = new EnhancedSelectorsService();

  async getCustomerSelector(): Promise<CustomerSelectorResponse_Legacy> {
    const response = await this.enhancedService.getCustomerSelector();
    
    return {
      data: response.data.map(customer => ({
        id: customer.id,
        value: customer.value,
        label: customer.label,
        displayName: customer.displayName,
        email: customer.email,
        phone: customer.phone,
        status: customer.status
      })),
      count: response.count,
      limit: response.limit
    };
  }
}

// Export both services
export const enhancedSelectorsService = new EnhancedSelectorsService();
export const selectorsService = new LegacySelectorsService();

// Default export for backward compatibility
export default selectorsService;
