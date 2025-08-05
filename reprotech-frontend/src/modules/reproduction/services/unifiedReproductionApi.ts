/**
 * Unified Reproduction API Service
 * Consolidates all reproduction module functionality with proper API connections
 */
import apiClient from '@/services/api';

// Core Types
export interface ReproductionEvent {
  id: string;
  animalId: string;
  type: 'heat' | 'insemination' | 'pregnancy_check' | 'ultrasound' | 'flushing' | 'transfer' | 'birth' | 'medical';
  date: string;
  technician: string;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  results?: any;
  metadata?: any;
}

export interface ReproductionCycle {
  id: string;
  animalId: string;
  startDate: string;
  endDate?: string;
  status: 'active' | 'completed' | 'aborted';
  events: ReproductionEvent[];
  outcomes: {
    pregnancyRate: number;
    embryoQuality: number;
    transferSuccess: boolean;
  };
}

export interface BreedingRecord {
  id: string;
  femaleId: string;
  maleId: string;
  breedingDate: string;
  method: 'natural' | 'ai' | 'et' | 'ivf';
  technician: string;
  status: 'scheduled' | 'completed' | 'failed';
  results?: {
    pregnancyConfirmed: boolean;
    pregnancyDate?: string;
    expectedCalving?: string;
    complications?: string[];
  };
}

export interface PregnancyRecord {
  id: string;
  animalId: string;
  sireId: string;
  confirmationDate: string;
  expectedCalving: string;
  status: 'active' | 'completed' | 'aborted';
  checkups: Array<{
    date: string;
    technician: string;
    findings: string;
    recommendations: string;
  }>;
}

export interface EmbryoTransferRecord {
  id: string;
  recipientId: string;
  donorId: string;
  embryoId: string;
  transferDate: string;
  method: 'surgical' | 'non_surgical';
  technician: string;
  status: 'scheduled' | 'completed' | 'failed';
  pregnancyStatus?: 'pregnant' | 'not_pregnant' | 'questionable';
  notes?: string;
}

export interface FertilizationSession {
  id: string;
  sessionId: string;
  fertilizationType: 'IVF' | 'ICSI' | 'SCNT';
  fertilizationDate: string;
  technician: string;
  recipientLab: string;
  targetEmbryoCount: number;
  actualEmbryoCount?: number;
  status: 'Setup' | 'In Progress' | 'Development Tracking' | 'Embryos Generated' | 'Completed' | 'Failed';
  selectedOocytes: any[];
  selectedSemen?: any[];
  selectedFibroblasts?: any[];
  cleavageObserved: boolean;
  cleavageDate?: string;
  blastocystStage: boolean;
  blastocystDay?: string;
  blastocystGrade?: string;
  generatedEmbryos: any[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface ReproductionStats {
  totalEvents: number;
  pregnancyRate: number;
  averageCycleLength: number;
  successfulBreedings: number;
  activeCycles: number;
  trends: {
    pregnancyRateByMonth: number[];
    eventsByType: Record<string, number>;
  };
}

export interface ReproductionAnalytics {
  totalTransfers: number;
  successRate: number;
  pregnancyRate: number;
  calvingRate: number;
  averageGestationLength: number;
  embryoGradeDistribution: Record<string, number>;
  methodSuccessRates: Record<string, number>;
  recipientAgeGroups: Record<string, number>;
  monthlyTrends: Array<{
    month: string;
    transfers: number;
    pregnancies: number;
    calvings: number;
  }>;
  topPerformingTechnicians: Array<{
    id: string;
    name: string;
    transfers: number;
    successRate: number;
  }>;
}

class UnifiedReproductionApi {
  private baseUrl = '/api/reproduction';

  // ==========================================
  // CORE REPRODUCTION EVENTS
  // ==========================================

  async getReproductionEvents(animalId?: string, dateRange?: { start: string; end: string }): Promise<ReproductionEvent[]> {
    try {
      const params = new URLSearchParams();
      if (animalId) params.append('animalId', animalId);
      if (dateRange) {
        params.append('startDate', dateRange.start);
        params.append('endDate', dateRange.end);
      }
      
      const response = await apiClient.get(`${this.baseUrl}/events?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reproduction events:', error);
      throw error;
    }
  }

  async createReproductionEvent(event: Partial<ReproductionEvent>): Promise<ReproductionEvent> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/events`, event);
      return response.data;
    } catch (error) {
      console.error('Error creating reproduction event:', error);
      throw error;
    }
  }

  async updateReproductionEvent(id: string, event: Partial<ReproductionEvent>): Promise<ReproductionEvent> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/events/${id}`, event);
      return response.data;
    } catch (error) {
      console.error('Error updating reproduction event:', error);
      throw error;
    }
  }

  async deleteReproductionEvent(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/events/${id}`);
    } catch (error) {
      console.error('Error deleting reproduction event:', error);
      throw error;
    }
  }

  // ==========================================
  // REPRODUCTION CYCLES
  // ==========================================

  async getReproductionCycles(animalId?: string): Promise<ReproductionCycle[]> {
    try {
      const params = animalId ? `?animalId=${animalId}` : '';
      const response = await apiClient.get(`${this.baseUrl}/cycles${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reproduction cycles:', error);
      throw error;
    }
  }

  async createReproductionCycle(cycle: Partial<ReproductionCycle>): Promise<ReproductionCycle> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/cycles`, cycle);
      return response.data;
    } catch (error) {
      console.error('Error creating reproduction cycle:', error);
      throw error;
    }
  }

  async updateReproductionCycle(id: string, cycle: Partial<ReproductionCycle>): Promise<ReproductionCycle> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/cycles/${id}`, cycle);
      return response.data;
    } catch (error) {
      console.error('Error updating reproduction cycle:', error);
      throw error;
    }
  }

  async completeReproductionCycle(id: string, outcomes: any): Promise<ReproductionCycle> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/cycles/${id}/complete`, { outcomes });
      return response.data;
    } catch (error) {
      console.error('Error completing reproduction cycle:', error);
      throw error;
    }
  }

  // ==========================================
  // BREEDING RECORDS
  // ==========================================

  async getBreedingRecords(animalId?: string): Promise<BreedingRecord[]> {
    try {
      const params = animalId ? `?animalId=${animalId}` : '';
      const response = await apiClient.get(`${this.baseUrl}/breeding${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching breeding records:', error);
      throw error;
    }
  }

  async createBreedingRecord(record: Partial<BreedingRecord>): Promise<BreedingRecord> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/breeding`, record);
      return response.data;
    } catch (error) {
      console.error('Error creating breeding record:', error);
      throw error;
    }
  }

  async updateBreedingRecord(id: string, record: Partial<BreedingRecord>): Promise<BreedingRecord> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/breeding/${id}`, record);
      return response.data;
    } catch (error) {
      console.error('Error updating breeding record:', error);
      throw error;
    }
  }

  async deleteBreedingRecord(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/breeding/${id}`);
    } catch (error) {
      console.error('Error deleting breeding record:', error);
      throw error;
    }
  }

  // ==========================================
  // PREGNANCY RECORDS
  // ==========================================

  async getPregnancyRecords(animalId?: string): Promise<PregnancyRecord[]> {
    try {
      const params = animalId ? `?animalId=${animalId}` : '';
      const response = await apiClient.get(`${this.baseUrl}/pregnancy${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pregnancy records:', error);
      throw error;
    }
  }

  async createPregnancyRecord(record: Partial<PregnancyRecord>): Promise<PregnancyRecord> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/pregnancy`, record);
      return response.data;
    } catch (error) {
      console.error('Error creating pregnancy record:', error);
      throw error;
    }
  }

  async updatePregnancyRecord(id: string, record: Partial<PregnancyRecord>): Promise<PregnancyRecord> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/pregnancy/${id}`, record);
      return response.data;
    } catch (error) {
      console.error('Error updating pregnancy record:', error);
      throw error;
    }
  }

  async addPregnancyCheckup(pregnancyId: string, checkup: any): Promise<PregnancyRecord> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/pregnancy/${pregnancyId}/checkups`, checkup);
      return response.data;
    } catch (error) {
      console.error('Error adding pregnancy checkup:', error);
      throw error;
    }
  }

  // ==========================================
  // EMBRYO TRANSFER
  // ==========================================

  async getEmbryoTransfers(filters?: {
    recipientId?: string;
    donorId?: string;
    dateRange?: { start: string; end: string };
    status?: string;
    method?: string;
  }): Promise<EmbryoTransferRecord[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.recipientId) params.append('recipientId', filters.recipientId);
      if (filters?.donorId) params.append('donorId', filters.donorId);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.method) params.append('method', filters.method);
      if (filters?.dateRange) {
        params.append('startDate', filters.dateRange.start);
        params.append('endDate', filters.dateRange.end);
      }

      const response = await apiClient.get(`${this.baseUrl}/embryo-transfers?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching embryo transfers:', error);
      throw error;
    }
  }

  async createEmbryoTransfer(transfer: Partial<EmbryoTransferRecord>): Promise<EmbryoTransferRecord> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/embryo-transfers`, transfer);
      return response.data;
    } catch (error) {
      console.error('Error creating embryo transfer:', error);
      throw error;
    }
  }

  async updateEmbryoTransfer(id: string, transfer: Partial<EmbryoTransferRecord>): Promise<EmbryoTransferRecord> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/embryo-transfers/${id}`, transfer);
      return response.data;
    } catch (error) {
      console.error('Error updating embryo transfer:', error);
      throw error;
    }
  }

  async deleteEmbryoTransfer(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/embryo-transfers/${id}`);
    } catch (error) {
      console.error('Error deleting embryo transfer:', error);
      throw error;
    }
  }

  async getAvailableRecipients(): Promise<any[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/embryo-transfers/available-recipients`);
      return response.data;
    } catch (error) {
      console.error('Error fetching available recipients:', error);
      throw error;
    }
  }

  async getAvailableEmbryos(): Promise<any[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/embryo-transfers/available-embryos`);
      return response.data;
    } catch (error) {
      console.error('Error fetching available embryos:', error);
      throw error;
    }
  }

  // ==========================================
  // FERTILIZATION SESSIONS
  // ==========================================

  async getFertilizationSessions(filters?: {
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

      const response = await apiClient.get(`${this.baseUrl}/fertilization/sessions?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching fertilization sessions:', error);
      throw error;
    }
  }

  async createFertilizationSession(session: Partial<FertilizationSession>): Promise<FertilizationSession> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/fertilization/sessions`, session);
      return response.data;
    } catch (error) {
      console.error('Error creating fertilization session:', error);
      throw error;
    }
  }

  async updateFertilizationSession(id: string, session: Partial<FertilizationSession>): Promise<FertilizationSession> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/fertilization/sessions/${id}`, session);
      return response.data;
    } catch (error) {
      console.error('Error updating fertilization session:', error);
      throw error;
    }
  }

  async deleteFertilizationSession(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/fertilization/sessions/${id}`);
    } catch (error) {
      console.error('Error deleting fertilization session:', error);
      throw error;
    }
  }

  // ==========================================
  // ANALYTICS AND REPORTS
  // ==========================================

  async getReproductionAnalytics(timeRange?: { start: string; end: string }): Promise<ReproductionAnalytics> {
    try {
      const params = timeRange ? `?startDate=${timeRange.start}&endDate=${timeRange.end}` : '';
      const response = await apiClient.get(`${this.baseUrl}/analytics${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reproduction analytics:', error);
      throw error;
    }
  }

  async getReproductionStats(): Promise<ReproductionStats> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reproduction stats:', error);
      throw error;
    }
  }

  async getPerformanceReport(animalId?: string, period?: 'monthly' | 'quarterly' | 'yearly'): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (animalId) params.append('animalId', animalId);
      if (period) params.append('period', period);
      
      const response = await apiClient.get(`${this.baseUrl}/reports/performance?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching performance report:', error);
      throw error;
    }
  }

  async getBreedingEfficiencyReport(): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/reports/breeding-efficiency`);
      return response.data;
    } catch (error) {
      console.error('Error fetching breeding efficiency report:', error);
      throw error;
    }
  }

  // ==========================================
  // SCHEDULING AND CALENDAR
  // ==========================================

  async getScheduledEvents(date: string): Promise<ReproductionEvent[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/schedule?date=${date}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching scheduled events:', error);
      throw error;
    }
  }

  async scheduleEvent(event: Partial<ReproductionEvent>): Promise<ReproductionEvent> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/schedule`, event);
      return response.data;
    } catch (error) {
      console.error('Error scheduling event:', error);
      throw error;
    }
  }

  async rescheduleEvent(eventId: string, newDate: string): Promise<ReproductionEvent> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/schedule/${eventId}`, { date: newDate });
      return response.data;
    } catch (error) {
      console.error('Error rescheduling event:', error);
      throw error;
    }
  }

  // ==========================================
  // DATA EXPORT
  // ==========================================

  async exportData(type: 'events' | 'cycles' | 'breeding' | 'pregnancy' | 'embryo-transfers' | 'fertilization', format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/export/${type}?format=${format}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  // ==========================================
  // CROSS-MODULE INTEGRATION
  // ==========================================

  async getAnimalsWithReproductiveData(): Promise<any[]> {
    try {
      const response = await apiClient.get('/api/animals?include=reproductive_data');
      return response.data;
    } catch (error) {
      console.error('Error fetching animals with reproductive data:', error);
      throw error;
    }
  }

  async getAvailableSamples(sampleType: string): Promise<any[]> {
    try {
      const response = await apiClient.get(`/api/sample-management/samples?type=${sampleType}&status=ready`);
      return response.data;
    } catch (error) {
      console.error('Error fetching available samples:', error);
      throw error;
    }
  }

  async syncWithClinicalHub(animalId: string): Promise<void> {
    try {
      await apiClient.post('/api/clinical-hub/sync', { animalId, module: 'reproduction' });
    } catch (error) {
      console.error('Error syncing with clinical hub:', error);
      throw error;
    }
  }

  // ==========================================
  // HEALTH CHECK
  // ==========================================

  async healthCheck(): Promise<{ status: string; modules: Record<string, boolean> }> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/health`);
      return response.data;
    } catch (error) {
      console.error('Error checking reproduction module health:', error);
      throw error;
    }
  }
}

export const unifiedReproductionApi = new UnifiedReproductionApi(); 
