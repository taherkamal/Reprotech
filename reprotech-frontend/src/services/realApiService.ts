/**
 * Real API Service - Connects to Reprotech Backend
 * Replaces mock APIs with real backend endpoints
 */

// Enhanced Real API Service with all module endpoints
class RealApiService {
  private baseUrl = '/api/v1';

  constructor() {
    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Add request interceptor for authentication
    if (typeof window !== 'undefined') {
      const originalFetch = window.fetch;
      window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const token = localStorage.getItem('access_token');
        if (token && init) {
          init.headers = {
            ...init.headers,
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          };
        }
        return originalFetch(input, init);
      };
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    // Get fresh token from localStorage each time
    const token = localStorage.getItem('access_token');
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        if (response.status === 401) {
          // Clear invalid token and throw authentication error
          localStorage.removeItem('access_token');
          localStorage.removeItem('reprotech_auth_user');
          throw new Error('Authentication required');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // ============================================================================
  // DASHBOARD METHODS
  // ============================================================================

  async getDashboardData(): Promise<any> {
    return this.request('/v1/dashboard/');
  }

  async getMonitoringData(): Promise<any> {
    return this.request('/v1/monitoring/');
  }

  async getPhenotypes(): Promise<any> {
    return this.request('/v1/phenotypes/');
  }

  // ============================================================================
  // AUTHENTICATION METHODS
  // ============================================================================

  async authenticate(credentials: { email: string; password: string }): Promise<boolean> {
    try {
      console.log('🔐 Attempting authentication...');
      
      const formData = new URLSearchParams();
      formData.append('username', credentials.email);
      formData.append('password', credentials.password);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        throw new Error(`Login failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (data && data.access_token) {
        // Store the authentication data
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        localStorage.setItem('reprotech_auth_user', JSON.stringify(data.user));
        
        console.log('✅ Authentication successful');
        console.log('User:', data.user.name);
        console.log('Role:', data.user.role);
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Authentication failed:', error);
      return false;
    }
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  // ============================================================================
  // GENERIC API METHODS
  // ============================================================================

  async get<T>(endpoint: string, params?: any): Promise<T> {
    const searchParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const url = searchParams.toString() ? `${endpoint}?${searchParams.toString()}` : endpoint;
    return this.request<T>(url);
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE'
    });
  }

  // ============================================================================
  // ANIMAL MANAGEMENT API
  // ============================================================================

  async getAnimals(params?: any) {
    return this.get('/animals', params);
  }

  async getAnimal(id: string) {
    return this.get(`/animals/${id}`);
  }

  async createAnimal(data: any) {
    return this.post('/animals', data);
  }

  async updateAnimal(id: string, data: any) {
    return this.put(`/animals/${id}`, data);
  }

  async deleteAnimal(id: string) {
    return this.delete(`/animals/${id}`);
  }

  async getAnimalStats() {
    return this.get('/animals/stats');
  }

  async getAnimalActivity(id: string) {
    return this.get(`/animals/${id}/activity`);
  }

  // Species and Breeds Management
  async getSpecies() {
    return this.get('/species');
  }

  async getBreeds(species?: string) {
    const params = species ? { species } : undefined;
    return this.get('/breeds', params);
  }

  // ============================================================================
  // CUSTOMER MANAGEMENT API
  // ============================================================================

  async getCustomers(params?: any) {
    return this.get('/customers', params);
  }

  async getCustomer(id: string) {
    return this.get(`/customers/${id}`);
  }

  async createCustomer(data: any) {
    return this.post('/customers', data);
  }

  async updateCustomer(id: string, data: any) {
    return this.put(`/customers/${id}`, data);
  }

  async deleteCustomer(id: string) {
    return this.delete(`/customers/${id}`);
  }

  async getCustomerStats() {
    return this.get('/customers/stats');
  }

  async getCustomerAnimals(id: string) {
    return this.get(`/customers/${id}/animals`);
  }

  // ============================================================================
  // REPRODUCTION MODULE API
  // ============================================================================

  async getReproductionHealth() {
    return this.get('/reproduction/health');
  }

  async getReproductionWorkflow(animalId: string) {
    return this.get(`/reproduction/workflow/${animalId}`);
  }

  // Ultrasound
  async getUltrasoundExams(params?: any) {
    return this.get('/ultrasound', params);
  }

  async createUltrasoundExam(data: any) {
    return this.post('/ultrasound', data);
  }

  // Breeding
  async getBreedings(params?: any) {
    return this.get('/reproduction/breeding', params);
  }

  async createBreeding(data: any) {
    return this.post('/reproduction/breeding', data);
  }

  // Flushing
  async getFlushingSessions(params?: any) {
    return this.get('/flushing', params);
  }

  async createFlushingSession(data: any) {
    return this.post('/flushing', data);
  }

  // Embryo Transfer
  async getEmbryoTransfers(params?: any) {
    return this.get('/reproduction/embryo-transfer', params);
  }

  async createEmbryoTransfer(data: any) {
    return this.post('/reproduction/embryo-transfer', data);
  }

  // ============================================================================
  // ART MODULE API
  // ============================================================================

  // Fertilization (IVF/ICSI)
  async getFertilizationSessions(params?: any) {
    return this.get('/fertilization', params);
  }

  async createFertilizationSession(data: any) {
    return this.post('/fertilization', data);
  }

  async getIVFSessions() {
    return this.get('/fertilization/ivf/sessions');
  }

  async getICSISessions() {
    return this.get('/fertilization/icsi/sessions');
  }

  // Semen Management
  async getSemenCollections(params?: any) {
    return this.get('/semen-management', params);
  }

  async createSemenCollection(data: any) {
    return this.post('/semen-management', data);
  }

  async getSemenAnalysis(id: string) {
    return this.get(`/semen-management/analysis/${id}`);
  }

  async createSemenAnalysis(data: any) {
    return this.post('/semen-management/analysis', data);
  }

  async getSemenSorting(id: string) {
    return this.get(`/semen-management/sorting/${id}`);
  }

  async createSemenSorting(data: any) {
    return this.post('/semen-management/sorting', data);
  }

  // ============================================================================
  // LABORATORY MODULE API
  // ============================================================================

  async getLaboratoryTests(params?: any) {
    return this.get('/laboratory', params);
  }

  async createLaboratoryTest(data: any) {
    return this.post('/laboratory', data);
  }

  async getLaboratoryStats() {
    return this.get('/laboratory/stats');
  }

  // Sample Management Integration
  async getSamples(params?: any) {
    return this.get('/laboratory/samples', params);
  }

  async getSample(id: string) {
    return this.get(`/laboratory/samples/${id}`);
  }

  async createSample(data: any) {
    return this.post('/laboratory/samples', data);
  }

  async getEquipmentStatus() {
    return this.get('/laboratory/equipment/status');
  }

  // ============================================================================
  // AUTHENTICATION API
  // ============================================================================

  async login(credentials: { email: string; password: string }) {
    return this.post('/auth/login', credentials);
  }

  async logout() {
    return this.post('/auth/logout');
  }

  async refreshToken() {
    return this.post('/auth/refresh');
  }

  // ============================================================================
  // HEALTH CHECK
  // ============================================================================

  async getHealth() {
    return this.get('/health');
  }
}

const realApiService = new RealApiService();
export default realApiService;
