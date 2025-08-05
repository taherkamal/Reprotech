/**
 * FastAPI Service - Connects to Reprotech FastAPI Backend
 * Handles all API communication with the new FastAPI backend
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';

// FastAPI Configuration
const FASTAPI_BASE_URL = import.meta.env.VITE_FASTAPI_URL || 'http://localhost:8001';

// Create axios instance for FastAPI
const fastApiClient: AxiosInstance = axios.create({
  baseURL: FASTAPI_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor for FastAPI
fastApiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for FastAPI
fastApiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // Handle FastAPI specific errors
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('reprotech_auth_user');
      window.location.href = '/login';
    } else if (error.response?.status === 422) {
      // Validation error
      console.error('Validation error:', error.response.data);
    }
    return Promise.reject(error);
  }
);

// FastAPI response types
export interface FastApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
  status?: string;
}

export interface FastApiListResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

// FastAPI service class
export class FastApiService {
  protected client: AxiosInstance;

  constructor() {
    this.client = fastApiClient;
  }

  protected async get<T>(url: string, params?: any): Promise<T> {
    try {
      const response = await this.client.get(url, { params });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async post<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await this.client.post(url, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async put<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await this.client.put(url, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  protected async delete<T>(url: string): Promise<T> {
    try {
      const response = await this.client.delete(url);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    if (error.response?.data?.detail) {
      return new Error(error.response.data.detail);
    } else if (error.response?.data?.message) {
      return new Error(error.response.data.message);
    } else if (error.message) {
      return new Error(error.message);
    } else {
      return new Error('An unexpected error occurred');
    }
  }
}

// Health check
export const fastApiHealthCheck = async (): Promise<any> => {
  try {
    const response = await fastApiClient.get('/health');
    return response.data;
  } catch (error: any) {
    throw new Error(`Health check failed: ${error.message}`);
  }
};

// Root endpoint
export const fastApiRoot = async (): Promise<any> => {
  try {
    const response = await fastApiClient.get('/');
    return response.data;
  } catch (error: any) {
    throw new Error(`Root endpoint failed: ${error.message}`);
  }
}; 
