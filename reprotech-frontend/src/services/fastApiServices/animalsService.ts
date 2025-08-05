import { FastApiService, FastApiListResponse } from '../fastApiService';

// Animal types
export interface Animal {
  id: number;
  animal_id: string;
  internal_number: string;
  name: string;
  species: string;
  breed: string;
  sex: string;
  birth_date: string;
  role: string;
  status: string;
  customer_id: number;
  weight_kg: number;
  height_cm: number;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface AnimalCreateRequest {
  animal_id: string;
  internal_number: string;
  name: string;
  species: string;
  breed?: string;
  sex: string;
  birth_date?: string;
  role: string;
  status?: string;
  customer_id?: number;
  weight_kg?: number;
  height_cm?: number;
  color?: string;
}

export interface AnimalUpdateRequest extends Partial<AnimalCreateRequest> {}

export interface AnimalFilters {
  species?: string;
  breed?: string;
  sex?: string;
  role?: string;
  status?: string;
  customer_id?: number;
  search?: string;
  limit?: number;
  offset?: number;
}

// Animal service class
export class AnimalsService extends FastApiService {
  
  // Get all animals with filters
  async getAnimals(filters?: AnimalFilters): Promise<FastApiListResponse<Animal>> {
    return this.get<FastApiListResponse<Animal>>('/api/animals/', filters);
  }

  // Get animal by ID
  async getAnimal(id: number): Promise<Animal> {
    return this.get<Animal>(`/api/animals/${id}`);
  }

  // Create new animal
  async createAnimal(data: AnimalCreateRequest): Promise<Animal> {
    return this.post<Animal>('/api/animals/', data);
  }

  // Update animal
  async updateAnimal(id: number, data: AnimalUpdateRequest): Promise<Animal> {
    return this.put<Animal>(`/api/animals/${id}`, data);
  }

  // Delete animal
  async deleteAnimal(id: number): Promise<void> {
    return this.delete<void>(`/api/animals/${id}`);
  }

  // Get animal selector for dropdowns
  async getAnimalSelector(params?: {
    query?: string;
    species?: string;
    role?: string;
    limit?: number;
  }): Promise<Animal[]> {
    return this.get<Animal[]>('/api/selectors/animals', params);
  }

  // Bulk operations
  async bulkCreateAnimals(animals: AnimalCreateRequest[]): Promise<Animal[]> {
    return this.post<Animal[]>('/api/animals/bulk', { animals });
  }

  async bulkUpdateAnimals(updates: { id: number; data: AnimalUpdateRequest }[]): Promise<Animal[]> {
    return this.put<Animal[]>('/api/animals/bulk', { updates });
  }

  async bulkDeleteAnimals(ids: number[]): Promise<void> {
    return this.post<void>('/api/animals/bulk-delete', { ids });
  }

  // Export animals
  async exportAnimals(format: 'csv' | 'excel' | 'json', filters?: AnimalFilters): Promise<Blob> {
    const response = await this.client.get('/api/animals/export', {
      params: { format, ...filters },
      responseType: 'blob'
    });
    return response.data;
  }

  // Import animals
  async importAnimals(file: File): Promise<{ success: boolean; message: string; imported: number }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await this.client.post('/api/animals/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }

  // Get animal statistics
  async getAnimalStatistics(): Promise<{
    total_animals: number;
    active_animals: number;
    species_breakdown: Record<string, number>;
    role_breakdown: Record<string, number>;
  }> {
    return this.get('/api/animals/statistics');
  }
}

// Create singleton instance
export const animalsService = new AnimalsService(); 
