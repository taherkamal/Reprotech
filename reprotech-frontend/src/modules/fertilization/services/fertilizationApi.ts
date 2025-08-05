import { 
  FertilizationSession, 
  FertilizationSetupData, 
  DevelopmentTrackingData, 
  EmbryoGenerationData,
  SelectedSample,
  GeneratedEmbryo,
  FertilizationStats,
  EmbryoSummary,
  Laboratory,
  Technician,
  SampleSelectionFilters,
  WorkflowStatusUpdate,
  FertilizationExportData,
  FERTILIZATION_SESSION_STATUSES,
  EMBRYO_DEVELOPMENT_STAGES,
  EMBRYO_STATUSES
} from '../types/fertilizationTypes';
import { Sample, SampleType, FertilizationType } from '../../sample-management/types/sampleTypes';
import apiClient from '@/services/api';

class FertilizationApiService {
  private baseUrl = '/api/fertilization';

  async createSession(setupData: FertilizationSetupData): Promise<FertilizationSession> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/sessions`, setupData);
      return response.data;
    } catch (error) {
      console.error('Error creating fertilization session:', error);
      throw error;
    }
  }

  async getSessions(filters?: {
    search?: string;
    status?: string;
    date?: string;
    technician?: string;
  }): Promise<FertilizationSession[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.date) params.append('date', filters.date);
      if (filters?.technician) params.append('technician', filters.technician);

      const response = await apiClient.get(`${this.baseUrl}/sessions?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching fertilization sessions:', error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<FertilizationSession | null> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/sessions/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching fertilization session:', error);
      throw error;
    }
  }

  async updateSession(sessionId: string, updates: Partial<FertilizationSession>): Promise<FertilizationSession> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/sessions/${sessionId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Error updating fertilization session:', error);
      throw error;
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/sessions/${sessionId}`);
    } catch (error) {
      console.error('Error deleting fertilization session:', error);
      throw error;
    }
  }

  async getAvailableSamples(filters: SampleSelectionFilters): Promise<Sample[]> {
    try {
      const params = new URLSearchParams();
      if (filters.sampleType) params.append('sampleType', filters.sampleType);
      if (filters.qualityMin) params.append('qualityMin', filters.qualityMin.toString());
      if (filters.qualityMax) params.append('qualityMax', filters.qualityMax.toString());
      if (filters.species) params.append('species', filters.species);
      if (filters.animalId) params.append('animalId', filters.animalId);
      if (filters.available) params.append('available', filters.available.toString());

      const response = await apiClient.get(`${this.baseUrl}/samples/available?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching available samples:', error);
      throw error;
    }
  }

  async updateSampleSelection(sessionId: string, sampleIds: string[], sampleType: SampleType): Promise<void> {
    try {
      await apiClient.post(`${this.baseUrl}/sessions/${sessionId}/samples`, {
        sampleIds,
        sampleType
      });
    } catch (error) {
      console.error('Error updating sample selection:', error);
      throw error;
    }
  }

  async updateDevelopment(sessionId: string, data: DevelopmentTrackingData): Promise<FertilizationSession> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/sessions/${sessionId}/development`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating development tracking:', error);
      throw error;
    }
  }

  async updateDevelopmentTracking(data: DevelopmentTrackingData): Promise<FertilizationSession> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/development-tracking`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating development tracking:', error);
      throw error;
    }
  }

  async generateEmbryos(sessionId: string, data: EmbryoGenerationData): Promise<{ session: FertilizationSession, embryos: GeneratedEmbryo[] }> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/sessions/${sessionId}/generate-embryos`, data);
      
      // Integrate with Sample Management
      if (response.data.embryos && response.data.embryos.length > 0) {
        await this.createEmbryoSamples(response.data.embryos, response.data.session);
        await this.updateParentSampleStatuses(response.data.session);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error generating embryos:', error);
      throw error;
    }
  }

  private async createEmbryoSamples(embryos: GeneratedEmbryo[], session: FertilizationSession): Promise<void> {
    try {
      await apiClient.post('/api/sample-management/embryos', {
        embryos: embryos.map(embryo => ({
          sampleNumber: embryo.embryoId,
          animalId: session.selectedOocytes[0]?.animalId,
          sampleType: 'EMBRYO',
          qualityScore: embryo.qualityScore,
          morphologyGrade: embryo.morphologyGrade,
          developmentStage: embryo.developmentStage,
          cellCount: embryo.cellCount,
          sourceSessionId: session.id,
          status: 'ACTIVE'
        }))
      });
    } catch (error) {
      console.error('Error creating embryo samples:', error);
      throw error;
    }
  }

  private async updateParentSampleStatuses(session: FertilizationSession): Promise<void> {
    try {
      const parentSampleIds = [
        ...session.selectedOocytes.map(o => o.sampleId),
        ...session.selectedSemen.map(s => s.sampleId)
      ];
      
      await apiClient.put('/api/sample-management/samples/status', {
        sampleIds: parentSampleIds,
        status: 'USED',
        notes: `Used in fertilization session ${session.sessionId}`
      });
    } catch (error) {
      console.error('Error updating parent sample statuses:', error);
      throw error;
    }
  }

  async getLaboratories(): Promise<Laboratory[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/laboratories`);
      return response.data;
    } catch (error) {
      console.error('Error fetching laboratories:', error);
      throw error;
    }
  }

  async getTechnicians(): Promise<Technician[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/technicians`);
      return response.data;
    } catch (error) {
      console.error('Error fetching technicians:', error);
      throw error;
    }
  }

  async getFertilizationStats(): Promise<FertilizationStats> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching fertilization stats:', error);
      throw error;
    }
  }

  async getStats(): Promise<FertilizationStats> {
    return this.getFertilizationStats();
  }

  async getEmbryoSummary(sessionId: string): Promise<EmbryoSummary> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/sessions/${sessionId}/embryo-summary`);
      return response.data;
    } catch (error) {
      console.error('Error fetching embryo summary:', error);
      throw error;
    }
  }

  async updateWorkflowStatus(update: WorkflowStatusUpdate): Promise<void> {
    try {
      await apiClient.post(`${this.baseUrl}/workflow-status`, update);
    } catch (error) {
      console.error('Error updating workflow status:', error);
      throw error;
    }
  }

  async exportData(sessionIds: string[]): Promise<FertilizationExportData> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/export`, { sessionIds });
      return response.data;
    } catch (error) {
      console.error('Error exporting fertilization data:', error);
      throw error;
    }
  }

  async createIVFSession(basicData: Partial<FertilizationSetupData> = {}): Promise<FertilizationSession> {
    return this.createSession({
      fertilizationType: 'IVF',
      targetEmbryoCount: 8,
      ...basicData
    });
  }

  async createICSISession(basicData: Partial<FertilizationSetupData> = {}): Promise<FertilizationSession> {
    return this.createSession({
      fertilizationType: 'ICSI',
      targetEmbryoCount: 6,
      ...basicData
    });
  }

  async createSCNTSession(basicData: Partial<FertilizationSetupData> = {}): Promise<FertilizationSession> {
    return this.createSession({
      fertilizationType: 'SCNT',
      targetEmbryoCount: 4,
      ...basicData
    });
  }

  private generateSessionId(): string {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 9999) + 1;
    return `FERT-${year}-${randomNum.toString().padStart(4, '0')}`;
  }

  private generateEmbryoId(): string {
    const timestamp = Date.now();
    const randomNum = Math.floor(Math.random() * 999) + 1;
    return `EMB-${timestamp}-${randomNum.toString().padStart(3, '0')}`;
  }

  async updateSampleStatuses(sessionId: string, type: 'start' | 'complete' | 'fail'): Promise<void> {
    try {
      await apiClient.post(`${this.baseUrl}/sessions/${sessionId}/sample-status`, { type });
    } catch (error) {
      console.error('Error updating sample statuses:', error);
      throw error;
    }
  }
}

export const fertilizationApi = new FertilizationApiService(); 
