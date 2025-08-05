/**
 * Sample Management Service
 * Connects to the backend sample management API endpoints
 */

import { Sample, SampleFilters, SampleStats } from '../modules/sample-management/types/sampleTypes';

class SampleManagementService {
  private baseUrl = '/v1/samples';
  private token = localStorage.getItem('authToken');

  /**
   * Get all samples with optional filters
   */
  async getSamples(filters?: SampleFilters): Promise<Sample[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.sampleType) queryParams.append('sample_type', filters.sampleType);
      if (filters?.status) queryParams.append('status', filters.status);
      if (filters?.searchTerm) queryParams.append('search', filters.searchTerm);
      if (filters?.dateFrom) queryParams.append('start_date', filters.dateFrom);
      if (filters?.dateTo) queryParams.append('end_date', filters.dateTo);
      if (filters?.location) queryParams.append('location', filters.location);
      if (filters?.researchOnly) queryParams.append('research_only', 'true');
      if (filters?.geneticStatus) queryParams.append('genetic_status', filters.geneticStatus);

      const response = await fetch(`${this.baseUrl}?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformBackendSamples(data);
    } catch (error) {
      console.error('Error fetching samples:', error);
      throw error;
    }
  }

  /**
   * Get sample by ID
   */
  async getSampleById(sampleId: string): Promise<Sample> {
    try {
      const response = await fetch(`${this.baseUrl}/${sampleId}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformBackendSample(data);
    } catch (error) {
      console.error('Error fetching sample:', error);
      throw error;
    }
  }

  /**
   * Get sample by QR code
   */
  async getSampleByQR(qrCode: string): Promise<Sample> {
    try {
      const response = await fetch(`${this.baseUrl}/qr/${qrCode}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformBackendSample(data);
    } catch (error) {
      console.error('Error fetching sample by QR:', error);
      throw error;
    }
  }

  /**
   * Create a new sample
   */
  async createSample(sampleData: Partial<Sample>): Promise<Sample> {
    try {
      const backendData = this.transformToBackendFormat(sampleData);
      
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(backendData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformBackendSample(data);
    } catch (error) {
      console.error('Error creating sample:', error);
      throw error;
    }
  }

  /**
   * Update a sample
   */
  async updateSample(sampleId: string, sampleData: Partial<Sample>): Promise<Sample> {
    try {
      const backendData = this.transformToBackendFormat(sampleData);
      
      const response = await fetch(`${this.baseUrl}/${sampleId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(backendData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.transformBackendSample(data);
    } catch (error) {
      console.error('Error updating sample:', error);
      throw error;
    }
  }

  /**
   * Delete a sample
   */
  async deleteSample(sampleId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/${sampleId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting sample:', error);
      throw error;
    }
  }

  /**
   * Bulk operations on samples
   */
  async bulkOperation(sampleIds: string[], operation: 'update_status' | 'transfer_location' | 'delete', data?: any): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/bulk`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sample_ids: sampleIds,
          operation,
          data
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error performing bulk operation:', error);
      throw error;
    }
  }

  /**
   * Transfer sample to biobank
   */
  async transferToBiobank(sampleId: string, transferData: any): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/${sampleId}/biobank-transfer`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(transferData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error transferring to biobank:', error);
      throw error;
    }
  }

  /**
   * Record sample usage
   */
  async recordUsage(sampleId: string, usageData: any): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/${sampleId}/usage`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(usageData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error recording usage:', error);
      throw error;
    }
  }

  /**
   * Add quality control result
   */
  async addQualityControl(sampleId: string, qcData: any): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/${sampleId}/quality-control`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(qcData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error adding quality control:', error);
      throw error;
    }
  }

  /**
   * Get sample history
   */
  async getSampleHistory(sampleId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/${sampleId}/history`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching sample history:', error);
      throw error;
    }
  }

  /**
   * Calculate sample statistics
   */
  async getStatistics(samples: Sample[]): Promise<SampleStats> {
    const stats: SampleStats = {
      totalSamples: samples.length,
      freshSamples: samples.filter(s => s.status === 'Fresh').length,
      biobankSamples: samples.filter(s => s.status === 'Assigned to Biobank').length,
      usedSamples: samples.filter(s => s.status === 'Used').length,
      researchSamples: samples.filter(s => s.research_flag).length,
      byType: { embryo: 0, oocyte: 0, semen: 0, blood: 0, DNA: 0, fibroblast: 0 },
      byStatus: { Fresh: 0, Used: 0, Assigned: 0, 'In Transfer': 0, Research: 0, 'Assigned to Biobank': 0, Discarded: 0, Ready: 0, 'Partially Used': 0, 'In Fertilization': 0, 'Fertilization Complete': 0 }
    };

    samples.forEach(sample => {
      if (sample.sample_type in stats.byType) {
        stats.byType[sample.sample_type as keyof typeof stats.byType]++;
      }
      if (sample.status in stats.byStatus) {
        stats.byStatus[sample.status as keyof typeof stats.byStatus]++;
      }
    });

    return stats;
  }

  /**
   * Transform backend sample data to frontend format
   */
  private transformBackendSample(backendSample: any): Sample {
    return {
      id: backendSample.id,
      sample_id: backendSample.sample_number,
      animal_id: backendSample.animal_id,
      animal_name: backendSample.animal?.name || '',
      animalInternalNumber: backendSample.animal?.internal_number,
      // customer_id: backendSample.customer_id, // Removed as not in Sample interface
      sample_type: backendSample.sample_type?.toLowerCase() as any,
      collection_method: backendSample.collection_method,
      collection_date: backendSample.collection_date,
      // collection_time: backendSample.collection_time, // Removed as not in Sample interface
      status: this.mapBackendStatus(backendSample.status),
      location: backendSample.location,
      // barcode: backendSample.barcode, // Removed as not in Sample interface
      // qr_code: backendSample.qr_code, // Removed as not in Sample interface
      quality_score: backendSample.quality_score,
      viability_percentage: backendSample.viability_percentage,
      concentration: backendSample.concentration,
      volume_ml: backendSample.volume,
      morphology_grade: backendSample.morphology_grade,
      cell_count: backendSample.cell_count,
      notes: backendSample.processing_notes,
      research_flag: backendSample.research_purpose,
      genetic_status: backendSample.genetic_status,
      storage_temperature: backendSample.storage_temperature,
      // storage_duration_days: backendSample.storage_duration_days,
      container_type: backendSample.container_type,
      // container_id: backendSample.container_id,
      // parent_sample_id: backendSample.parent_sample_id,
      created_by: backendSample.collector?.name || backendSample.collector_id,
      created_at: backendSample.created_at,
      updated_at: backendSample.updated_at,
      // notes: backendSample.notes,
      metadata: backendSample.metadata
    };
  }

  /**
   * Transform multiple backend samples
   */
  private transformBackendSamples(backendSamples: any[]): Sample[] {
    return backendSamples.map(sample => this.transformBackendSample(sample));
  }

  /**
   * Transform frontend sample data to backend format
   */
  private transformToBackendFormat(sample: Partial<Sample>): any {
    return {
      sample_type: sample.sample_type?.toUpperCase(),
      animal_id: sample.animal_id,
      // customer_id: sample.customer_id, // Removed as not in Sample interface
      collection_method: sample.collection_method,
      collection_date: sample.collection_date,
      location: sample.location,
      quality_score: sample.quality_score,
      viability_percentage: sample.viability_percentage,
      concentration: sample.concentration,
      volume: sample.volume_ml,
      morphology_grade: sample.morphology_grade,
      cell_count: sample.cell_count,
      notes: sample.notes,
      research_purpose: sample.research_flag,
      genetic_status: sample.genetic_status,
      storage_temperature: sample.storage_temperature,
      // storage_duration_days: sample.storage_duration_days, // Removed as not in Sample interface
      container_type: sample.container_type,
      // container_id: sample.container_id, // Removed as not in Sample interface
      // parent_sample_id: sample.parent_sample_id, // Removed as not in Sample interface
      // metadata: sample.metadata // Removed as not in Sample interface
    };
  }

  /**
   * Map backend status to frontend status
   */
  private mapBackendStatus(backendStatus: string): Sample['status'] {
    const statusMap: Record<string, Sample['status']> = {
      'COLLECTED': 'Fresh',
      'IN_STORAGE': 'Assigned',
      'IN_PROCESS': 'In Transfer',
      'USED': 'Used',
      'EXPIRED': 'Discarded',
      'DESTROYED': 'Discarded'
    };

    return statusMap[backendStatus] || 'Fresh';
  }
}

// Export singleton instance
export const sampleManagementService = new SampleManagementService(); 
