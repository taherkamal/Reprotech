import { apiClient } from '@/api/apiClient';

// Define types for Animal API
export interface Animal {
  id: number;
  name: string;
  species: string;
  breed?: string;
  animalID?: string;
  internal_number?: string;
  birth_date?: string;
  gender?: 'MALE' | 'FEMALE';
  status?: 'ACTIVE' | 'INACTIVE' | 'SOLD' | 'DECEASED';
  microchip?: string;
  customer_id?: number;
  customer?: {
    id: number;
    name: string;
    customer_code: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface AnimalCreate {
  name: string;
  species: string;
  breed?: string;
  animalID?: string;
  internal_number?: string;
  birth_date?: string;
  gender?: 'MALE' | 'FEMALE';
  status?: 'ACTIVE' | 'INACTIVE' | 'SOLD' | 'DECEASED';
  microchip?: string;
  customer_id?: number;
}

export interface AnimalUpdate {
  name?: string;
  species?: string;
  breed?: string;
  animalID?: string;
  internal_number?: string;
  birth_date?: string;
  gender?: 'MALE' | 'FEMALE';
  status?: 'ACTIVE' | 'INACTIVE' | 'SOLD' | 'DECEASED';
  microchip?: string;
  customer_id?: number;
}

export interface AnimalSearchParams {
  search?: string;
  species?: string;
  breed?: string;
  gender?: string;
  status?: string;
  customer_id?: number;
  skip?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

export interface AnimalStatistics {
  total_animals: number;
  by_species: { [key: string]: number };
  by_gender: { [key: string]: number };
  by_status: { [key: string]: number };
  active_animals: number;
}

export interface Species {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface Breed {
  id: number;
  name: string;
  code: string;
  species_id: number;
  species?: Species;
  description?: string;
}

class AnimalApiService {
  private baseUrl = '/animals';

  // Animal CRUD operations
  async getAnimals(params?: AnimalSearchParams): Promise<PaginatedResponse<Animal>> {
    const response = await apiClient.get(this.baseUrl, { params });
    return response.data;
  }

  async getAnimal(id: number): Promise<Animal> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data;
  }

  async createAnimal(data: AnimalCreate): Promise<Animal> {
    const response = await apiClient.post(this.baseUrl, data);
    return response.data;
  }

  async updateAnimal(id: number, data: AnimalUpdate): Promise<Animal> {
    const response = await apiClient.put(`${this.baseUrl}/${id}`, data);
    return response.data;
  }

  async deleteAnimal(id: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${id}`);
  }

  // Statistics
  async getStatistics(): Promise<AnimalStatistics> {
    const response = await apiClient.get(`${this.baseUrl}/statistics`);
    return response.data;
  }

  // Species operations
  async getSpecies(): Promise<Species[]> {
    const response = await apiClient.get(`${this.baseUrl}/species`);
    return response.data;
  }

  async createSpecies(data: { name: string; code: string; description?: string }): Promise<Species> {
    const response = await apiClient.post(`${this.baseUrl}/species`, data);
    return response.data;
  }

  // Breed operations
  async getBreeds(speciesId?: number): Promise<Breed[]> {
    const params = speciesId ? { species_id: speciesId } : undefined;
    const response = await apiClient.get(`${this.baseUrl}/breeds`, { params });
    return response.data;
  }

  async createBreed(data: { name: string; code: string; species_id: number; description?: string }): Promise<Breed> {
    const response = await apiClient.post(`${this.baseUrl}/breeds`, data);
    return response.data;
  }

  // Search animals
  async searchAnimals(query: string): Promise<Animal[]> {
    const response = await apiClient.get(`${this.baseUrl}/search`, { 
      params: { q: query } 
    });
    return response.data;
  }
}

export const animalApiService = new AnimalApiService();
