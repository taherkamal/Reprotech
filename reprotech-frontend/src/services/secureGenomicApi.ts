// Secure Genomic API Service with JWT Authentication and Scope Checks
import { 
  GenomicModule, 
  Permission, 
  UserPermissions, 
  AuditLogEntry,
  SecuritySettings
} from '../shared/types/rbac';
import { GENOMIC_SCOPES } from '../shared/security/GenomicAccessMatrix';

interface SecureAPIResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  masked_fields?: string[];
  restrictions?: string[];
  audit_id?: string;
}

interface AuthHeader {
  Authorization: string;
  'X-User-Role': string;
  'X-Module': string;
  'X-Permission': string;
}

class SecureGenomicApiService {
  private baseUrl: string;
  private authToken: string | null = null;
  private userRole: string | null = null;

  constructor(baseUrl: string = '/api/genomic') {
    this.baseUrl = baseUrl;
    this.loadAuthToken();
  }

  private loadAuthToken() {
    // In production, this would get token from secure storage
    this.authToken = localStorage.getItem('genomic_auth_token');
    this.userRole = localStorage.getItem('user_role');
  }

  private getAuthHeaders(module: GenomicModule, permission: Permission): AuthHeader {
    return {
      'Authorization': `Bearer ${this.authToken}`,
      'X-User-Role': this.userRole || 'viewer',
      'X-Module': module,
      'X-Permission': permission
    };
  }

  private async makeSecureRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    module: GenomicModule,
    permission: Permission,
    data?: any
  ): Promise<SecureAPIResponse<T>> {
    try {
      const headers = this.getAuthHeaders(module, permission);
      
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required');
        }
        if (response.status === 403) {
          throw new Error('Access denied - insufficient permissions');
        }
        if (response.status === 429) {
          throw new Error('Rate limit exceeded');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      // Log successful API call
      this.logApiCall(endpoint, method, module, permission, true);
      
      return result;
    } catch (error) {
      // Log failed API call
      this.logApiCall(endpoint, method, module, permission, false, error.message);
      
      return {
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private logApiCall(
    endpoint: string,
    method: string,
    module: GenomicModule,
    permission: Permission,
    success: boolean,
    error?: string
  ) {
    const auditEntry: AuditLogEntry = {
      id: `api_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: 'current_user_id',
      userName: 'Current User',
      action: `${method}_${endpoint}`,
      module,
      timestamp: new Date(),
      details: {
        endpoint,
        method,
        permission,
        success,
        error
      }
    };

    // Store audit log
    const existingLogs = JSON.parse(localStorage.getItem('genomic_audit_logs') || '[]');
    existingLogs.push(auditEntry);
    localStorage.setItem('genomic_audit_logs', JSON.stringify(existingLogs));
  }

  // GWAS Analysis API
  async getGWASResults(studyId: string): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/gwas/results/${studyId}`,
      'GET',
      'gwas_analysis',
      'view'
    );
  }

  async runGWASAnalysis(parameters: any): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/gwas/analyze',
      'POST',
      'gwas_analysis',
      'analyze',
      parameters
    );
  }

  // SNP Panel Builder API
  async getSNPPanels(): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/snp-panels',
      'GET',
      'snp_panel_builder',
      'view'
    );
  }

  async createSNPPanel(panelData: any): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/snp-panels',
      'POST',
      'snp_panel_builder',
      'edit',
      panelData
    );
  }

  async deleteSNPPanel(panelId: string): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/snp-panels/${panelId}`,
      'DELETE',
      'snp_panel_builder',
      'delete'
    );
  }

  // Kinship Analysis API
  async getKinshipMatrix(parameters: any): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/kinship/matrix',
      'POST',
      'kinship_analysis',
      'analyze',
      parameters
    );
  }

  async downloadKinshipResults(matrixId: string): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/kinship/download/${matrixId}`,
      'GET',
      'kinship_analysis',
      'export'
    );
  }

  // Parent Finder API
  async findParents(animalId: string): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/parentage/find/${animalId}`,
      'GET',
      'parent_finder',
      'analyze'
    );
  }

  async assignParentage(assignments: any): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/parentage/assign',
      'POST',
      'parent_finder',
      'edit',
      assignments
    );
  }

  // Quality Control API
  async getQualityMetrics(datasetId: string): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/quality/metrics/${datasetId}`,
      'GET',
      'quality_control',
      'view'
    );
  }

  async runQualityControl(parameters: any): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/quality/analyze',
      'POST',
      'quality_control',
      'analyze',
      parameters
    );
  }

  // Genomic Prediction API
  async getPredictionModels(): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/prediction/models',
      'GET',
      'genomic_prediction',
      'view'
    );
  }

  async runGenomicPrediction(modelParameters: any): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/prediction/run',
      'POST',
      'genomic_prediction',
      'analyze',
      modelParameters
    );
  }

  // Data Upload API
  async uploadGenomicData(
    formData: FormData,
    module: GenomicModule
  ): Promise<SecureAPIResponse<any>> {
    try {
      const headers = this.getAuthHeaders(module, 'upload');
      
      // Remove Content-Type header to allow browser to set it with boundary
      const { 'Content-Type': _, ...headersWithoutContentType } = headers as any;
      
      const response = await fetch(`${this.baseUrl}/upload`, {
        method: 'POST',
        headers: headersWithoutContentType,
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      this.logApiCall('/upload', 'POST', module, 'upload', true);
      
      return result;
    } catch (error) {
      this.logApiCall('/upload', 'POST', module, 'upload', false, error.message);
      return {
        error: error instanceof Error ? error.message : 'Upload failed'
      };
    }
  }

  // Data Export API
  async exportGenomicData(
    module: GenomicModule,
    dataType: string,
    format: 'csv' | 'json' | 'excel' | 'vcf',
    filters?: any
  ): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/export/${dataType}?format=${format}`,
      'POST',
      module,
      'export',
      filters
    );
  }

  // Audit Log API
  async getAuditLogs(
    module?: GenomicModule,
    startDate?: Date,
    endDate?: Date
  ): Promise<SecureAPIResponse<AuditLogEntry[]>> {
    const params = new URLSearchParams();
    if (module) params.append('module', module);
    if (startDate) params.append('start_date', startDate.toISOString());
    if (endDate) params.append('end_date', endDate.toISOString());

    return this.makeSecureRequest(
      `/audit/logs?${params.toString()}`,
      'GET',
      'system_administration',
      'view'
    );
  }

  // User Permissions API
  async getUserPermissions(): Promise<SecureAPIResponse<UserPermissions>> {
    return this.makeSecureRequest(
      '/auth/permissions',
      'GET',
      'system_administration',
      'view'
    );
  }

  async updateUserPermissions(
    userId: string,
    permissions: UserPermissions
  ): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/auth/permissions/${userId}`,
      'PUT',
      'system_administration',
      'manage_users',
      permissions
    );
  }

  // Security Settings API
  async getSecuritySettings(): Promise<SecureAPIResponse<SecuritySettings>> {
    return this.makeSecureRequest(
      '/security/settings',
      'GET',
      'system_administration',
      'view'
    );
  }

  async updateSecuritySettings(
    settings: SecuritySettings
  ): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/security/settings',
      'PUT',
      'system_administration',
      'manage_users',
      settings
    );
  }

  // Encrypted Data API
  async getEncryptedData(
    module: GenomicModule,
    resourceId: string
  ): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/encrypted/${module}/${resourceId}`,
      'GET',
      module,
      'view'
    );
  }

  async storeEncryptedData(
    module: GenomicModule,
    data: any
  ): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      `/encrypted/${module}`,
      'POST',
      module,
      'edit',
      data
    );
  }

  // Health Check API
  async healthCheck(): Promise<SecureAPIResponse<any>> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      return await response.json();
    } catch (error) {
      return {
        error: 'Health check failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Session Management
  async validateSession(): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/auth/validate',
      'GET',
      'system_administration',
      'view'
    );
  }

  async refreshToken(): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/auth/refresh',
      'POST',
      'system_administration',
      'view'
    );
  }

  // Rate Limiting Info
  async getRateLimitInfo(): Promise<SecureAPIResponse<any>> {
    return this.makeSecureRequest(
      '/security/rate-limit',
      'GET',
      'system_administration',
      'view'
    );
  }

  // Utility Methods
  setAuthToken(token: string, role: string) {
    this.authToken = token;
    this.userRole = role;
    localStorage.setItem('genomic_auth_token', token);
    localStorage.setItem('user_role', role);
  }

  clearAuth() {
    this.authToken = null;
    this.userRole = null;
    localStorage.removeItem('genomic_auth_token');
    localStorage.removeItem('user_role');
  }

  isAuthenticated(): boolean {
    return this.authToken !== null;
  }

  getCurrentRole(): string | null {
    return this.userRole;
  }
}

// Export singleton instance
export const secureGenomicApi = new SecureGenomicApiService();
export default secureGenomicApi; 
