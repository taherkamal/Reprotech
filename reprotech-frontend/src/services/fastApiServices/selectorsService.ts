import { FastApiService } from '../fastApiService';

// Selector types
export interface AnimalSelector {
  id: number;
  animal_id: string;
  internal_number: string;
  name: string;
  species: string;
  breed: string;
  sex: string;
  role: string;
  status: string;
  customer_id: number;
  customer_name?: string;
  location?: string;
  age_years?: number;
  weight_kg?: number;
  performance_score?: number;
}

export interface CustomerSelector {
  id: string;
  value: string;
  label: string;
  displayName?: string;
  email?: string;
  phone?: string;
  status: string;
}

export interface EmployeeSelector {
  id: number;
  employee_id: string;
  internal_number: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  department: string;
  status: string;
  job_title: string;
  email: string;
  phone?: string;
  specializations?: string[];
  species_expertise?: string[];
}

export interface SampleSelector {
  id: number;
  sample_id: string;
  internal_number: string;
  sample_type: string;
  status: string;
  collection_date: string;
  animal_id: number;
  animal_name?: string;
  animal_species?: string;
  donor_id?: number;
  donor_name?: string;
  sire_id?: number;
  sire_name?: string;
  quality_grade?: string;
  storage_location?: string;
}

// Central selectors service
export class SelectorsService extends FastApiService {
  
  // Animal selector
  async getAnimalSelector(params?: {
    query?: string;
    species?: string;
    breed?: string;
    sex?: string;
    role?: string;
    status?: string;
    customer_id?: number;
    location?: string;
    breeding_ready?: boolean;
    limit?: number;
    offset?: number;
    include_inactive?: boolean;
  }): Promise<AnimalSelector[]> {
    return this.get<AnimalSelector[]>('/api/selectors/animals', params);
  }

  // Customer selector
  async getCustomerSelector(params?: {
    query?: string;
    customer_type?: string;
    status?: string;
    tier?: string;
    city?: string;
    country?: string;
    primary_species?: string;
    limit?: number;
    offset?: number;
    include_inactive?: boolean;
  }): Promise<CustomerSelector[]> {
    const response = await this.get<{data: CustomerSelector[], count: number, limit: number, include_inactive: boolean}>('/api/selectors/customers', params);
    return response.data;
  }

  // Employee selector
  async getEmployeeSelector(params?: {
    query?: string;
    role?: string;
    department?: string;
    status?: string;
    specializations?: string[];
    species_expertise?: string[];
    limit?: number;
    offset?: number;
    include_inactive?: boolean;
  }): Promise<EmployeeSelector[]> {
    return this.get<EmployeeSelector[]>('/api/selectors/employees', params);
  }

  // Sample selector
  async getSampleSelector(params?: {
    query?: string;
    sample_type?: string;
    status?: string;
    animal_id?: number;
    donor_id?: number;
    sire_id?: number;
    quality_grade?: string;
    storage_location?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<SampleSelector[]> {
    return this.get<SampleSelector[]>('/api/selectors/samples', params);
  }

  // Get available species
  async getSpeciesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/species');
  }

  // Get available breeds for a species
  async getBreedsList(species: string): Promise<string[]> {
    return this.get<string[]>(`/api/selectors/breeds/${species}`);
  }

  // Get available roles
  async getRolesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/roles');
  }

  // Get available customer types
  async getCustomerTypesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/customer-types');
  }

  // Get available employee roles
  async getEmployeeRolesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/employee-roles');
  }

  // Get available departments
  async getDepartmentsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/departments');
  }

  // Get available sample types
  async getSampleTypesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/sample-types');
  }

  // Get available locations
  async getLocationsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/locations');
  }

  // Get available storage locations
  async getStorageLocationsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/storage-locations');
  }

  // Get available countries
  async getCountriesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/countries');
  }

  // Get available cities for a country
  async getCitiesList(country: string): Promise<string[]> {
    return this.get<string[]>(`/api/selectors/cities/${country}`);
  }

  // Get available breeding methods
  async getBreedingMethodsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/breeding-methods');
  }

  // Get available development stages
  async getDevelopmentStagesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/development-stages');
  }

  // Get available quality grades
  async getQualityGradesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/quality-grades');
  }

  // Get available fertilization types
  async getFertilizationTypesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/fertilization-types');
  }

  // Get available cryopreservation methods
  async getCryopreservationMethodsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/cryopreservation-methods');
  }

  // Get available transfer methods
  async getTransferMethodsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/transfer-methods');
  }

  // Get available anesthesia types
  async getAnesthesiaTypesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/anesthesia-types');
  }

  // Get available culture media
  async getCultureMediaList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/culture-media');
  }

  // Get available cryoprotectants
  async getCryoprotectantsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/cryoprotectants');
  }

  // Get available synchronization protocols
  async getSynchronizationProtocolsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/synchronization-protocols');
  }

  // Get available superovulation protocols
  async getSuperovulationProtocolsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/superovulation-protocols');
  }

  // Get available sperm preparation methods
  async getSpermPreparationMethodsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/sperm-preparation-methods');
  }

  // Get available transfer media
  async getTransferMediaList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/transfer-media');
  }

  // Get available flushing media
  async getFlushingMediaList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/flushing-media');
  }

  // Get available uterine tones
  async getUterineTonesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/uterine-tones');
  }

  // Get available FSH frequencies
  async getFSHFrequenciesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/fsh-frequencies');
  }

  // Get available specializations
  async getSpecializationsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/specializations');
  }

  // Get available procedures
  async getProceduresList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/procedures');
  }

  // Get available certifications
  async getCertificationsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/certifications');
  }

  // Get available license types
  async getLicenseTypesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/license-types');
  }

  // Get available security clearances
  async getSecurityClearancesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/security-clearances');
  }

  // Get available access levels
  async getAccessLevelsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/access-levels');
  }

  // Get available work schedules
  async getWorkSchedulesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/work-schedules');
  }

  // Get available pay frequencies
  async getPayFrequenciesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/pay-frequencies');
  }

  // Get available benefits packages
  async getBenefitsPackagesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/benefits-packages');
  }

  // Get available education levels
  async getEducationLevelsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/education-levels');
  }

  // Get available degree fields
  async getDegreeFieldsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/degree-fields');
  }

  // Get available industries
  async getIndustriesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/industries');
  }

  // Get available business sizes
  async getBusinessSizesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/business-sizes');
  }

  // Get available service level agreements
  async getServiceLevelAgreementsList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/service-level-agreements');
  }

  // Get available preferred services
  async getPreferredServicesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/preferred-services');
  }

  // Get available communication preferences
  async getCommunicationPreferencesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/communication-preferences');
  }

  // Get available language preferences
  async getLanguagePreferencesList(): Promise<string[]> {
    return this.get<string[]>('/api/selectors/language-preferences');
  }
}

// Create singleton instance
export const selectorsService = new SelectorsService(); 
