import apiClient from '@/services/api';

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

export class ReproductionService {
  private static instance: ReproductionService;
  private baseUrl = '/api/reproduction';

  public static getInstance(): ReproductionService {
    if (!ReproductionService.instance) {
      ReproductionService.instance = new ReproductionService();
    }
    return ReproductionService.instance;
  }

  // Reproduction Events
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

  // Reproduction Cycles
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

  // Breeding Records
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

  // Pregnancy Records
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

  // Analytics and Reports
  async getReproductionAnalytics(timeRange?: { start: string; end: string }): Promise<any> {
    try {
      const params = timeRange ? `?startDate=${timeRange.start}&endDate=${timeRange.end}` : '';
      const response = await apiClient.get(`${this.baseUrl}/analytics${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reproduction analytics:', error);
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

  // Scheduling and Calendar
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

  // Data Export
  async exportData(type: 'events' | 'cycles' | 'breeding' | 'pregnancy', format: 'csv' | 'excel' | 'json'): Promise<Blob> {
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
}

export const reproductionService = ReproductionService.getInstance(); 
