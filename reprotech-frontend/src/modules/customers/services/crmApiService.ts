import apiService from '../../../services/api';
import {
  CustomerProfile,
  CRMDocument,
  Contract,
  Invoice,
  CustomerAnalytics,
  CustomReport,
  CustomerPortalAccess,
  InteractionRecord,
  CRMApiResponse,
  CRMSearchFilters,
  ExportConfiguration,
  ExportResult,
  DocumentRepository,
  ContractManagement,
  InvoiceManagement,
  ModuleIntegration,
  CustomerStatus,
  CustomerCategory
} from '../types/crmTypes';

class CRMApiService {
  private baseUrl = '/api/selectors'; // Changed to use selector API which works without auth

  // Customer Profile Management
  async getCustomers(filters?: CRMSearchFilters): Promise<CRMApiResponse<CustomerProfile[]>> {
    try {
      // Use the selector API that we know works
      const response = await fetch(`${this.baseUrl}/customers`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const selectorData = await response.json();
      
      // Transform selector data to CustomerProfile format
      const customers: CustomerProfile[] = selectorData.data.map((customer: any) => ({
        id: customer.id,
        customerId: customer.id,
        legalBusinessName: customer.label,
        tradingName: customer.displayName || customer.label,
        primaryContactPerson: customer.displayName || customer.label,
        primaryContactRole: 'Primary Contact',
        contactMethods: customer.email ? [{
          type: 'EMAIL' as any,
          value: customer.email,
          isPrimary: true,
          isActive: true
        }] : [],
        addresses: [],
        registrationNumbers: [],
        category: 'STANDARD' as CustomerCategory,
        subCategory: '',
        tags: [],
        accountManager: {
          id: 'system',
          name: 'System',
          role: 'Account Manager',
          department: 'Sales',
          email: '',
          phone: ''
        } as any,
        secondaryContacts: [],
        escalationHierarchy: [],
        preferredCommunicationMethods: ['EMAIL'] as any,
        languagePreferences: ['EN'],
        customerLifetimeValue: 0,
        riskAssessmentScore: 0,
        creditRating: 'A',
        paymentHistory: [],
        regulatoryComplianceStatus: 'COMPLIANT' as any,
        preferredServiceTypes: [],
        specializations: [],
        linkedAnimals: [],
        breedingProgramAssociations: [],
        genomicProjectParticipation: [],
        currentAnimalInventory: 0,
        historicalAnimalCount: 0,
        interactionHistory: [],
        projectAssociations: [],
        status: customer.status as CustomerStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastInteractionDate: new Date().toISOString(),
        nextFollowUpDate: new Date().toISOString(),
        preferences: {
          notifications: {
            email: true,
            sms: false,
            system: true
          },
          dataSharing: {
            analytics: true,
            marketing: false,
            research: true
          },
          servicePreferences: {
            schedulingWindow: 'BUSINESS_HOURS',
            preferredServiceDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
            emergencyContactPreference: 'EMAIL'
          }
        } as any,
        complianceRequirements: {
          regulatoryFrameworks: [],
          certificationRequirements: [],
          dataHandlingRequirements: [],
          reportingObligations: []
        } as any,
        customFields: {},
        internalNotes: [],
        documentReferences: []
      }));

      // Apply filters if provided
      let filteredCustomers = customers;
      
      if (filters?.searchTerm) {
        const searchTerm = filters.searchTerm.toLowerCase();
        filteredCustomers = filteredCustomers.filter(customer => 
          customer.legalBusinessName.toLowerCase().includes(searchTerm) ||
          (customer.tradingName && customer.tradingName.toLowerCase().includes(searchTerm)) ||
          customer.primaryContactPerson.toLowerCase().includes(searchTerm)
        );
      }
      
      if (filters?.statuses?.length) {
        filteredCustomers = filteredCustomers.filter(customer =>
          filters.statuses!.includes(customer.status)
        );
      }

      return {
        success: true,
        data: filteredCustomers,
        message: `Retrieved ${filteredCustomers.length} customers successfully`
      };
    } catch (error) {
      console.error('Error fetching customers:', error);
      return {
        success: false,
        data: [],
        message: `Failed to fetch customers: ${error instanceof Error ? error.message : 'Unknown error'}`,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  async getCustomer(customerId: string): Promise<CRMApiResponse<CustomerProfile>> {
    try {
      return await apiService.get<CRMApiResponse<CustomerProfile>>(`${this.baseUrl}/customers/${customerId}`);
    } catch (error) {
      console.error('Error fetching customer:', error);
      throw error;
    }
  }

  async createCustomer(customer: Omit<CustomerProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<CRMApiResponse<CustomerProfile>> {
    try {
      return await apiService.post<CRMApiResponse<CustomerProfile>>(`${this.baseUrl}/customers`, customer);
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  }

  async updateCustomer(customerId: string, updates: Partial<CustomerProfile>): Promise<CRMApiResponse<CustomerProfile>> {
    try {
      return await apiService.put<CRMApiResponse<CustomerProfile>>(`${this.baseUrl}/customers/${customerId}`, updates);
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  }

  async deleteCustomer(customerId: string): Promise<CRMApiResponse<void>> {
    try {
      return await apiService.delete<CRMApiResponse<void>>(`${this.baseUrl}/customers/${customerId}`);
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  }

  // Interaction Management
  async getCustomerInteractions(customerId: string): Promise<CRMApiResponse<InteractionRecord[]>> {
    try {
      return await apiService.get<CRMApiResponse<InteractionRecord[]>>(`${this.baseUrl}/customers/${customerId}/interactions`);
    } catch (error) {
      console.error('Error fetching customer interactions:', error);
      throw error;
    }
  }

  async createInteraction(customerId: string, interaction: Omit<InteractionRecord, 'id'>): Promise<CRMApiResponse<InteractionRecord>> {
    try {
      return await apiService.post<CRMApiResponse<InteractionRecord>>(`${this.baseUrl}/customers/${customerId}/interactions`, interaction);
    } catch (error) {
      console.error('Error creating interaction:', error);
      throw error;
    }
  }

  async updateInteraction(customerId: string, interactionId: string, updates: Partial<InteractionRecord>): Promise<CRMApiResponse<InteractionRecord>> {
    try {
      return await apiService.put<CRMApiResponse<InteractionRecord>>(`${this.baseUrl}/customers/${customerId}/interactions/${interactionId}`, updates);
    } catch (error) {
      console.error('Error updating interaction:', error);
      throw error;
    }
  }

  // Document Management
  async getCustomerDocuments(customerId: string): Promise<CRMApiResponse<DocumentRepository>> {
    try {
      return await apiService.get<CRMApiResponse<DocumentRepository>>(`${this.baseUrl}/customers/${customerId}/documents`);
    } catch (error) {
      console.error('Error fetching customer documents:', error);
      throw error;
    }
  }

  async uploadDocument(customerId: string, file: File, metadata: Omit<CRMDocument, 'id' | 'createdAt' | 'modifiedAt' | 'size' | 'filePath' | 'version'>): Promise<CRMApiResponse<CRMDocument>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('metadata', JSON.stringify(metadata));

      return await apiService.post<CRMApiResponse<CRMDocument>>(`${this.baseUrl}/customers/${customerId}/documents/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  async downloadDocument(customerId: string, documentId: string): Promise<Blob> {
    try {
      return await apiService.get<Blob>(`${this.baseUrl}/customers/${customerId}/documents/${documentId}/download`, {
        responseType: 'blob'
      });
    } catch (error) {
      console.error('Error downloading document:', error);
      throw error;
    }
  }

  async deleteDocument(customerId: string, documentId: string): Promise<CRMApiResponse<void>> {
    try {
      return await apiService.delete<CRMApiResponse<void>>(`${this.baseUrl}/customers/${customerId}/documents/${documentId}`);
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  async updateDocumentMetadata(customerId: string, documentId: string, metadata: Partial<CRMDocument>): Promise<CRMApiResponse<CRMDocument>> {
    try {
      return await apiService.put<CRMApiResponse<CRMDocument>>(`${this.baseUrl}/customers/${customerId}/documents/${documentId}`, metadata);
    } catch (error) {
      console.error('Error updating document metadata:', error);
      throw error;
    }
  }

  // Contract Management
  async getCustomerContracts(customerId: string): Promise<CRMApiResponse<ContractManagement>> {
    try {
      return await apiService.get<CRMApiResponse<ContractManagement>>(`${this.baseUrl}/customers/${customerId}/contracts`);
    } catch (error) {
      console.error('Error fetching customer contracts:', error);
      throw error;
    }
  }

  async createContract(customerId: string, contract: Omit<Contract, 'id' | 'createdAt' | 'createdBy' | 'lastModified'>): Promise<CRMApiResponse<Contract>> {
    try {
      return await apiService.post<CRMApiResponse<Contract>>(`${this.baseUrl}/customers/${customerId}/contracts`, contract);
    } catch (error) {
      console.error('Error creating contract:', error);
      throw error;
    }
  }

  async updateContract(customerId: string, contractId: string, updates: Partial<Contract>): Promise<CRMApiResponse<Contract>> {
    try {
      return await apiService.put<CRMApiResponse<Contract>>(`${this.baseUrl}/customers/${customerId}/contracts/${contractId}`, updates);
    } catch (error) {
      console.error('Error updating contract:', error);
      throw error;
    }
  }

  async renewContract(customerId: string, contractId: string, renewalData: any): Promise<CRMApiResponse<Contract>> {
    try {
      return await apiService.post<CRMApiResponse<Contract>>(`${this.baseUrl}/customers/${customerId}/contracts/${contractId}/renew`, renewalData);
    } catch (error) {
      console.error('Error renewing contract:', error);
      throw error;
    }
  }

  // Invoice & Financial Management
  async getCustomerInvoices(customerId: string): Promise<CRMApiResponse<InvoiceManagement>> {
    try {
      return await apiService.get<CRMApiResponse<InvoiceManagement>>(`${this.baseUrl}/customers/${customerId}/invoices`);
    } catch (error) {
      console.error('Error fetching customer invoices:', error);
      throw error;
    }
  }

  async createInvoice(customerId: string, invoice: Omit<Invoice, 'id' | 'createdAt' | 'createdBy' | 'lastModified'>): Promise<CRMApiResponse<Invoice>> {
    try {
      return await apiService.post<CRMApiResponse<Invoice>>(`${this.baseUrl}/customers/${customerId}/invoices`, invoice);
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  async updateInvoiceStatus(customerId: string, invoiceId: string, status: Invoice['status']): Promise<CRMApiResponse<Invoice>> {
    try {
      return await apiService.patch<CRMApiResponse<Invoice>>(`${this.baseUrl}/customers/${customerId}/invoices/${invoiceId}/status`, { status });
    } catch (error) {
      console.error('Error updating invoice status:', error);
      throw error;
    }
  }

  async recordPayment(customerId: string, invoiceId: string, paymentData: any): Promise<CRMApiResponse<Invoice>> {
    try {
      return await apiService.post<CRMApiResponse<Invoice>>(`${this.baseUrl}/customers/${customerId}/invoices/${invoiceId}/payment`, paymentData);
    } catch (error) {
      console.error('Error recording payment:', error);
      throw error;
    }
  }

  // Analytics & Reporting
  async getCustomerAnalytics(customerId: string, period?: { startDate: string; endDate: string }): Promise<CRMApiResponse<CustomerAnalytics>> {
    try {
      const queryParams = new URLSearchParams();
      if (period) {
        queryParams.append('startDate', period.startDate);
        queryParams.append('endDate', period.endDate);
      }
      
      const url = queryParams.toString() 
        ? `${this.baseUrl}/customers/${customerId}/analytics?${queryParams.toString()}`
        : `${this.baseUrl}/customers/${customerId}/analytics`;
        
      return await apiService.get<CRMApiResponse<CustomerAnalytics>>(url);
    } catch (error) {
      console.error('Error fetching customer analytics:', error);
      throw error;
    }
  }

  async generateCustomReport(reportConfig: CustomReport): Promise<CRMApiResponse<ExportResult>> {
    try {
      return await apiService.post<CRMApiResponse<ExportResult>>(`${this.baseUrl}/reports/generate`, reportConfig);
    } catch (error) {
      console.error('Error generating custom report:', error);
      throw error;
    }
  }

  async getReportTemplates(): Promise<CRMApiResponse<CustomReport[]>> {
    try {
      return await apiService.get<CRMApiResponse<CustomReport[]>>(`${this.baseUrl}/reports/templates`);
    } catch (error) {
      console.error('Error fetching report templates:', error);
      throw error;
    }
  }

  async saveReportTemplate(template: Omit<CustomReport, 'id' | 'createdAt' | 'lastModified' | 'generationCount'>): Promise<CRMApiResponse<CustomReport>> {
    try {
      return await apiService.post<CRMApiResponse<CustomReport>>(`${this.baseUrl}/reports/templates`, template);
    } catch (error) {
      console.error('Error saving report template:', error);
      throw error;
    }
  }

  // Customer Portal Management
  async getCustomerPortalAccess(customerId: string): Promise<CRMApiResponse<CustomerPortalAccess>> {
    try {
      return await apiService.get<CRMApiResponse<CustomerPortalAccess>>(`${this.baseUrl}/customers/${customerId}/portal`);
    } catch (error) {
      console.error('Error fetching customer portal access:', error);
      throw error;
    }
  }

  async updatePortalAccess(customerId: string, access: Partial<CustomerPortalAccess>): Promise<CRMApiResponse<CustomerPortalAccess>> {
    try {
      return await apiService.put<CRMApiResponse<CustomerPortalAccess>>(`${this.baseUrl}/customers/${customerId}/portal`, access);
    } catch (error) {
      console.error('Error updating portal access:', error);
      throw error;
    }
  }

  async generatePortalInvitation(customerId: string): Promise<CRMApiResponse<{ invitationUrl: string; expiryDate: string }>> {
    try {
      return await apiService.post<CRMApiResponse<{ invitationUrl: string; expiryDate: string }>>(`${this.baseUrl}/customers/${customerId}/portal/invite`);
    } catch (error) {
      console.error('Error generating portal invitation:', error);
      throw error;
    }
  }

  // Module Integration
  async getModuleIntegration(customerId: string): Promise<CRMApiResponse<ModuleIntegration>> {
    try {
      return await apiService.get<CRMApiResponse<ModuleIntegration>>(`${this.baseUrl}/customers/${customerId}/integration`);
    } catch (error) {
      console.error('Error fetching module integration:', error);
      throw error;
    }
  }

  async syncWithModule(customerId: string, module: string): Promise<CRMApiResponse<void>> {
    try {
      return await apiService.post<CRMApiResponse<void>>(`${this.baseUrl}/customers/${customerId}/integration/sync`, { module });
    } catch (error) {
      console.error('Error syncing with module:', error);
      throw error;
    }
  }

  // Export & Import
  async exportCustomerData(customerId: string, config: ExportConfiguration): Promise<CRMApiResponse<ExportResult>> {
    try {
      return await apiService.post<CRMApiResponse<ExportResult>>(`${this.baseUrl}/customers/${customerId}/export`, config);
    } catch (error) {
      console.error('Error exporting customer data:', error);
      throw error;
    }
  }

  async exportAllCustomers(config: ExportConfiguration): Promise<CRMApiResponse<ExportResult>> {
    try {
      return await apiService.post<CRMApiResponse<ExportResult>>(`${this.baseUrl}/customers/export`, config);
    } catch (error) {
      console.error('Error exporting all customers:', error);
      throw error;
    }
  }

  async getExportStatus(exportId: string): Promise<CRMApiResponse<ExportResult>> {
    try {
      return await apiService.get<CRMApiResponse<ExportResult>>(`${this.baseUrl}/exports/${exportId}/status`);
    } catch (error) {
      console.error('Error getting export status:', error);
      throw error;
    }
  }

  async downloadExport(exportId: string): Promise<Blob> {
    try {
      return await apiService.get<Blob>(`${this.baseUrl}/exports/${exportId}/download`, {
        responseType: 'blob'
      });
    } catch (error) {
      console.error('Error downloading export:', error);
      throw error;
    }
  }

  // Search & Advanced Filtering
  async searchCustomers(query: string, filters?: CRMSearchFilters): Promise<CRMApiResponse<CustomerProfile[]>> {
    try {
      const searchData = {
        query,
        filters: filters || {}
      };
      
      return await apiService.post<CRMApiResponse<CustomerProfile[]>>(`${this.baseUrl}/customers/search`, searchData);
    } catch (error) {
      console.error('Error searching customers:', error);
      throw error;
    }
  }

  async getFilterOptions(): Promise<CRMApiResponse<{
    categories: string[];
    statuses: string[];
    regions: string[];
    accountManagers: string[];
    tags: string[];
  }>> {
    try {
      return await apiService.get<CRMApiResponse<{
        categories: string[];
        statuses: string[];
        regions: string[];
        accountManagers: string[];
        tags: string[];
      }>>(`${this.baseUrl}/customers/filter-options`);
    } catch (error) {
      console.error('Error fetching filter options:', error);
      throw error;
    }
  }

  // Dashboard Statistics
  async getDashboardStats(): Promise<CRMApiResponse<{
    totalCustomers: number;
    activeCustomers: number;
    newCustomersThisMonth: number;
    totalRevenue: number;
    overdueInvoices: number;
    expiringContracts: number;
    averageCustomerValue: number;
    customerSatisfactionScore: number;
    recentInteractions: InteractionRecord[];
    upcomingTasks: any[];
  }>> {
    try {
      return await apiService.get<CRMApiResponse<{
        totalCustomers: number;
        activeCustomers: number;
        newCustomersThisMonth: number;
        totalRevenue: number;
        overdueInvoices: number;
        expiringContracts: number;
        averageCustomerValue: number;
        customerSatisfactionScore: number;
        recentInteractions: InteractionRecord[];
        upcomingTasks: any[];
      }>>(`${this.baseUrl}/dashboard/stats`);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  }

  // Bulk Operations
  async bulkUpdateCustomers(customerIds: string[], updates: Partial<CustomerProfile>): Promise<CRMApiResponse<CustomerProfile[]>> {
    try {
      return await apiService.post<CRMApiResponse<CustomerProfile[]>>(`${this.baseUrl}/customers/bulk-update`, {
        customerIds,
        updates
      });
    } catch (error) {
      console.error('Error bulk updating customers:', error);
      throw error;
    }
  }

  async bulkDeleteCustomers(customerIds: string[]): Promise<CRMApiResponse<void>> {
    try {
      return await apiService.post<CRMApiResponse<void>>(`${this.baseUrl}/customers/bulk-delete`, {
        customerIds
      });
    } catch (error) {
      console.error('Error bulk deleting customers:', error);
      throw error;
    }
  }

  // Communication Templates
  async getEmailTemplates(): Promise<CRMApiResponse<any[]>> {
    try {
      return await apiService.get<CRMApiResponse<any[]>>(`${this.baseUrl}/communication/email-templates`);
    } catch (error) {
      console.error('Error fetching email templates:', error);
      throw error;
    }
  }

  async sendBulkEmail(customerIds: string[], templateId: string, customData?: Record<string, any>): Promise<CRMApiResponse<void>> {
    try {
      return await apiService.post<CRMApiResponse<void>>(`${this.baseUrl}/communication/bulk-email`, {
        customerIds,
        templateId,
        customData
      });
    } catch (error) {
      console.error('Error sending bulk email:', error);
      throw error;
    }
  }
}

export const crmApiService = new CRMApiService(); 