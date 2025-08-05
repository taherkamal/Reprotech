/**
 * Production Backend Service - Full Integration with 6-Phase Backend
 * Connects frontend to the complete ReproTech production backend
 * Supports all phases: Customer, Animal, HR, Laboratory, Reproduction/Inventory, Financial
 */

import { FastApiService } from './fastApiService';
import axios from 'axios';

// Backend configuration
const BACKEND_URL = import.meta.env.VITE_FASTAPI_URL || 'http://localhost:8001';

// ===== AUTHENTICATION TYPES =====
export interface AuthResponse {
  success: boolean;
  access_token: string;
  token_type: string;
  user: {
    id: string;
    email: string;
    role: string;
    name?: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

// ===== CUSTOMER TYPES (PHASE 1) =====
export interface Customer {
  id: string;
  customerId: string;
  name: string;
  displayName?: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerListResponse {
  data: Customer[];
  total: number;
  page: number;
  limit: number;
}

// ===== ANIMAL TYPES (PHASE 2) =====
export interface Animal {
  id: string;
  animalId: string;
  name: string;
  species: string;
  breed?: string;
  gender: string;
  birthDate?: string;
  customerId: string;
  status: string;
  created_at: string;
  updated_at: string;
}

// ===== HR TYPES (PHASE 3) =====
export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  department?: string;
  position?: string;
  status: string;
  hire_date?: string;
}

export interface EmployeeListResponse {
  employees: Employee[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
  };
  filters: {
    department?: string;
    status: string;
  };
}

// ===== LABORATORY TYPES (PHASE 4) =====
export interface LabEquipment {
  id: string;
  name: string;
  type: string;
  status: string;
  location?: string;
  last_maintenance?: string;
}

// ===== REPRODUCTION & INVENTORY TYPES (PHASE 5) =====
export interface ReproductionRecord {
  id: string;
  animalId: string;
  procedure: string;
  date: string;
  result?: string;
  notes?: string;
}

// ===== FINANCIAL TYPES (PHASE 6) =====
export interface FinancialTransaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  date: string;
  customerId?: string;
}

// ===== SELECTOR TYPES =====
export interface SelectorResponse {
  selectors: string[];
  total: number;
  version: string;
}

export interface SelectorOptions {
  [key: string]: Array<{
    value: string;
    label: string;
    metadata?: any;
  }>;
}

// ===== MAIN SERVICE CLASS =====
export class ProductionBackendService extends FastApiService {
  private static instance: ProductionBackendService;
  private authToken: string | null = null;

  constructor() {
    super();
    this.authToken = localStorage.getItem('access_token');
  }

  public static getInstance(): ProductionBackendService {
    if (!ProductionBackendService.instance) {
      ProductionBackendService.instance = new ProductionBackendService();
    }
    return ProductionBackendService.instance;
  }

  // ===== AUTHENTICATION METHODS =====
  
  /**
   * Development login - gets a development token
   */
  async devLogin(): Promise<AuthResponse> {
    try {
      const response = await this.post<AuthResponse>('/api/auth/dev-login');
      
      if (response.success && response.access_token) {
        this.authToken = response.access_token;
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('reprotech_auth_user', JSON.stringify(response.user));
      }
      
      return response;
    } catch (error: any) {
      throw new Error(`Development login failed: ${error.message}`);
    }
  }

  /**
   * Production login with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.post<AuthResponse>('/api/auth/login', credentials);
      
      if (response.success && response.access_token) {
        this.authToken = response.access_token;
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('reprotech_auth_user', JSON.stringify(response.user));
      }
      
      return response;
    } catch (error: any) {
      throw new Error(`Login failed: ${error.message}`);
    }
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<any> {
    return this.get('/api/auth/me');
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await this.post('/api/auth/logout');
    } finally {
      this.authToken = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('reprotech_auth_user');
    }
  }

  // ===== HEALTH & STATUS METHODS =====
  
  /**
   * Health check
   */
  async healthCheck(): Promise<any> {
    return this.get('/health');
  }

  // ===== PHASE 1: CUSTOMER MANAGEMENT =====
  
  /**
   * Get all customers
   */
  async getCustomers(params?: { 
    page?: number; 
    limit?: number; 
    search?: string; 
  }): Promise<CustomerListResponse> {
    return this.get('/api/customers', params);
  }

  /**
   * Get customer by ID
   */
  async getCustomerById(id: string): Promise<Customer> {
    return this.get(`/api/customers/${id}`);
  }

  /**
   * Create new customer
   */
  async createCustomer(customer: Partial<Customer>): Promise<Customer> {
    return this.post('/api/customers', customer);
  }

  /**
   * Update customer
   */
  async updateCustomer(id: string, customer: Partial<Customer>): Promise<Customer> {
    return this.put(`/api/customers/${id}`, customer);
  }

  /**
   * Delete customer
   */
  async deleteCustomer(id: string): Promise<void> {
    return this.delete(`/api/customers/${id}`);
  }

  // ===== PHASE 2: ANIMAL MANAGEMENT =====
  
  /**
   * Get all animals
   */
  async getAnimals(params?: { 
    page?: number; 
    limit?: number; 
    search?: string; 
    customerId?: string;
  }): Promise<any> {
    return this.get('/api/animals', params);
  }

  /**
   * Create new animal
   */
  async createAnimal(animal: Partial<Animal>): Promise<Animal> {
    return this.post('/api/animals', animal);
  }

  /**
   * Get animal statistics
   */
  async getAnimalStats(): Promise<any> {
    return this.get('/api/animals/stats');
  }

  // ===== PHASE 3: HR MANAGEMENT =====
  
  /**
   * Get all employees
   */
  async getEmployees(params?: {
    department?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<EmployeeListResponse> {
    return this.get('/api/hr/employees', params);
  }

  /**
   * Create new employee
   */
  async createEmployee(employee: Partial<Employee>): Promise<Employee> {
    return this.post('/api/hr/employees', employee);
  }

  /**
   * Get payroll budget information
   */
  async getPayrollBudget(): Promise<any> {
    return this.get('/api/hr/payroll-budget');
  }

  /**
   * Get contract expiries
   */
  async getContractExpiries(): Promise<any> {
    return this.get('/api/hr/contract-expiries');
  }

  /**
   * Get visa expiries
   */
  async getVisaExpiries(): Promise<any> {
    return this.get('/api/hr/visa-expiries');
  }

  // ===== PHASE 4: LABORATORY MANAGEMENT =====
  
  /**
   * Get laboratory equipment
   */
  async getLabEquipment(params?: {
    equipment_type?: string;
    status?: string;
    location?: string;
  }): Promise<any> {
    return this.get('/api/laboratory/equipment', params);
  }

  /**
   * Create laboratory equipment
   */
  async createLabEquipment(equipment: Partial<LabEquipment>): Promise<LabEquipment> {
    return this.post('/api/laboratory/equipment', equipment);
  }

  /**
   * Get critical lab results
   */
  async getCriticalLabResults(): Promise<any> {
    return this.get('/api/lab/critical-results');
  }

  /**
   * Get lab samples
   */
  async getLabSamples(): Promise<any> {
    return this.get('/api/lab/samples');
  }

  // ===== PHASE 5: REPRODUCTION & INVENTORY =====
  
  /**
   * Get reproduction records
   */
  async getReproductionRecords(params?: {
    page?: number;
    limit?: number;
    animalId?: string;
  }): Promise<any> {
    return this.get('/api/reproduction/records', params);
  }

  /**
   * Create reproduction record
   */
  async createReproductionRecord(record: Partial<ReproductionRecord>): Promise<ReproductionRecord> {
    return this.post('/api/reproduction/records', record);
  }

  /**
   * Get semen inventory
   */
  async getSemenInventory(): Promise<any> {
    return this.get('/api/semen/inventory');
  }

  /**
   * Create semen batch
   */
  async createSemenBatch(batch: any): Promise<any> {
    return this.post('/api/semen/batches', batch);
  }

  // ===== PHASE 6: FINANCIAL MANAGEMENT =====
  
  /**
   * Get financial transactions
   */
  async getFinancialTransactions(params?: {
    page?: number;
    limit?: number;
    type?: string;
  }): Promise<any> {
    return this.get('/api/financial/transactions', params);
  }

  /**
   * Create financial transaction
   */
  async createFinancialTransaction(transaction: Partial<FinancialTransaction>): Promise<FinancialTransaction> {
    return this.post('/api/financial/transactions', transaction);
  }

  /**
   * Get budgets
   */
  async getBudgets(): Promise<any> {
    return this.get('/api/finance/budgets');
  }

  /**
   * Get overdue invoices
   */
  async getOverdueInvoices(): Promise<any> {
    return this.get('/api/finance/overdue-invoices');
  }

  /**
   * Get recent expenses
   */
  async getRecentExpenses(): Promise<any> {
    return this.get('/api/finance/recent-expenses');
  }

  // ===== SELECTOR SYSTEM =====
  
  /**
   * Get available selectors
   */
  async getAvailableSelectors(): Promise<SelectorResponse> {
    return this.get('/api/selectors/available');
  }

  /**
   * Get selector options
   */
  async getSelectorOptions(selectorType: string, params?: any): Promise<any> {
    return this.get(`/api/selectors/${selectorType}/options`, params);
  }

  /**
   * Search selector values
   */
  async searchSelector(selectorType: string, query: string): Promise<any> {
    return this.get(`/api/selectors/${selectorType}/search`, { q: query });
  }

  /**
   * Validate selector value
   */
  async validateSelector(selectorType: string, value: string): Promise<any> {
    return this.get(`/api/selectors/${selectorType}/validate/${value}`);
  }

  /**
   * Get selector cache statistics
   */
  async getSelectorCacheStats(): Promise<any> {
    return this.get('/api/selectors/cache/stats');
  }

  /**
   * Clear selector cache
   */
  async clearSelectorCache(): Promise<any> {
    return this.post('/api/selectors/cache/clear');
  }

  // ===== SPECIES & BREEDS =====
  
  /**
   * Get all species
   */
  async getSpecies(): Promise<any> {
    return this.get('/api/species');
  }

  /**
   * Get all breeds
   */
  async getBreeds(params?: { species?: string }): Promise<any> {
    return this.get('/api/breeds', params);
  }

  // ===== ANALYTICS & DASHBOARD =====
  
  /**
   * Get analytics dashboard data
   */
  async getAnalyticsDashboard(): Promise<any> {
    return this.get('/api/analytics/dashboard');
  }

  // ===== FILE MANAGEMENT =====
  
  /**
   * Upload file
   */
  async uploadFile(file: File, category: string): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    
    return this.post('/api/files/upload', formData);
  }

  /**
   * Get file
   */
  async getFile(category: string, filename: string): Promise<any> {
    return this.get(`/api/files/${category}/${filename}`);
  }
}

// Export singleton instance
export const productionBackend = ProductionBackendService.getInstance();

// Export health check function
export const checkBackendHealth = async (): Promise<any> => {
  try {
    const response = await axios.get(`${BACKEND_URL}/health`);
    return response.data;
  } catch (error: any) {
    throw new Error(`Backend health check failed: ${error.message}`);
  }
};

export default productionBackend;
