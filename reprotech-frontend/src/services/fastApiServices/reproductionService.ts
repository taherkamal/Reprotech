import { FastApiService, FastApiListResponse } from '../fastApiService';

// Reproduction types
export interface BreedingRecord {
  id: number;
  breeding_id: string;
  internal_number: string;
  donor_id: number;
  sire_id?: number;
  breeding_date: string;
  breeding_method: string;
  status: string;
  estrus_date?: string;
  ovulation_date?: string;
  technician_id?: number;
  semen_batch?: string;
  semen_volume?: number;
  semen_concentration?: number;
  semen_motility?: number;
  pregnancy_confirmed?: boolean;
  pregnancy_date?: string;
  expected_calving_date?: string;
  created_at: string;
  updated_at: string;
}

export interface FlushingSession {
  id: number;
  session_id: string;
  internal_number: string;
  donor_id: number;
  session_date: string;
  status: string;
  superovulation_protocol?: string;
  fsh_dose?: number;
  fsh_frequency?: string;
  treatment_start_date?: string;
  treatment_end_date?: string;
  technician_id?: number;
  anesthesia_type?: string;
  flushing_medium?: string;
  flush_volume?: number;
  flush_count?: number;
  total_embryos?: number;
  viable_embryos?: number;
  grade_a_embryos?: number;
  grade_b_embryos?: number;
  grade_c_embryos?: number;
  created_at: string;
  updated_at: string;
}

export interface Embryo {
  id: number;
  embryo_id: string;
  internal_number: string;
  breeding_record_id?: number;
  flushing_session_id?: number;
  donor_id: number;
  sire_id?: number;
  collection_date: string;
  development_stage: string;
  quality_grade?: string;
  cell_count?: number;
  morphology_score?: number;
  fragmentation_percentage?: number;
  symmetry_score?: number;
  current_status?: string;
  storage_location?: string;
  storage_tank?: string;
  storage_position?: string;
  cryopreservation_date?: string;
  cryopreservation_method?: string;
  cryoprotectant?: string;
  thaw_date?: string;
  post_thaw_viability?: number;
  transfer_date?: string;
  recipient_id?: number;
  transfer_technician_id?: number;
  pregnancy_result?: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmbryoTransfer {
  id: number;
  transfer_id: string;
  internal_number: string;
  recipient_id: number;
  embryo_id: number;
  transfer_date: string;
  status: string;
  synchronization_protocol?: string;
  estrus_date?: string;
  ovulation_date?: string;
  corpus_luteum_present?: boolean;
  uterine_tone?: string;
  technician_id?: number;
  transfer_method?: string;
  anesthesia_type?: string;
  transfer_medium?: string;
  transfer_volume?: number;
  transfer_successful?: boolean;
  pregnancy_confirmed?: boolean;
  pregnancy_date?: string;
  expected_calving_date?: string;
  created_at: string;
  updated_at: string;
}

export interface FertilizationSession {
  id: number;
  session_id: string;
  internal_number: string;
  donor_id: number;
  sire_id?: number;
  session_date: string;
  status: string;
  fertilization_type: string;
  oocyte_collection_date?: string;
  total_oocytes?: number;
  mature_oocytes?: number;
  immature_oocytes?: number;
  degenerate_oocytes?: number;
  semen_batch?: string;
  sperm_concentration?: number;
  sperm_motility?: number;
  sperm_morphology?: number;
  sperm_preparation_method?: string;
  technician_id?: number;
  culture_medium?: string;
  incubation_temperature?: number;
  incubation_time?: number;
  co_incubation_time?: number;
  fertilized_oocytes?: number;
  cleavage_rate?: number;
  blastocyst_rate?: number;
  total_embryos?: number;
  viable_embryos?: number;
  created_at: string;
  updated_at: string;
}

// Service classes
export class BreedingService extends FastApiService {
  
  // Get all breeding records
  async getBreedingRecords(params?: {
    donor_id?: number;
    sire_id?: number;
    status?: string;
    breeding_method?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<FastApiListResponse<BreedingRecord>> {
    return this.get<FastApiListResponse<BreedingRecord>>('/api/reproduction/breeding/', params);
  }

  // Get breeding record by ID
  async getBreedingRecord(id: number): Promise<BreedingRecord> {
    return this.get<BreedingRecord>(`/api/reproduction/breeding/${id}`);
  }

  // Create breeding record
  async createBreedingRecord(data: Partial<BreedingRecord>): Promise<BreedingRecord> {
    return this.post<BreedingRecord>('/api/reproduction/breeding/', data);
  }

  // Update breeding record
  async updateBreedingRecord(id: number, data: Partial<BreedingRecord>): Promise<BreedingRecord> {
    return this.put<BreedingRecord>(`/api/reproduction/breeding/${id}`, data);
  }

  // Delete breeding record
  async deleteBreedingRecord(id: number): Promise<void> {
    return this.delete<void>(`/api/reproduction/breeding/${id}`);
  }
}

export class FlushingService extends FastApiService {
  
  // Get all flushing sessions
  async getFlushingSessions(params?: {
    donor_id?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<FastApiListResponse<FlushingSession>> {
    return this.get<FastApiListResponse<FlushingSession>>('/api/reproduction/flushing/', params);
  }

  // Get flushing session by ID
  async getFlushingSession(id: number): Promise<FlushingSession> {
    return this.get<FlushingSession>(`/api/reproduction/flushing/${id}`);
  }

  // Create flushing session
  async createFlushingSession(data: Partial<FlushingSession>): Promise<FlushingSession> {
    return this.post<FlushingSession>('/api/reproduction/flushing/', data);
  }

  // Update flushing session
  async updateFlushingSession(id: number, data: Partial<FlushingSession>): Promise<FlushingSession> {
    return this.put<FlushingSession>(`/api/reproduction/flushing/${id}`, data);
  }

  // Delete flushing session
  async deleteFlushingSession(id: number): Promise<void> {
    return this.delete<void>(`/api/reproduction/flushing/${id}`);
  }
}

export class EmbryoService extends FastApiService {
  
  // Get all embryos
  async getEmbryos(params?: {
    donor_id?: number;
    sire_id?: number;
    development_stage?: string;
    quality_grade?: string;
    current_status?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<FastApiListResponse<Embryo>> {
    return this.get<FastApiListResponse<Embryo>>('/api/reproduction/embryos/', params);
  }

  // Get embryo by ID
  async getEmbryo(id: number): Promise<Embryo> {
    return this.get<Embryo>(`/api/reproduction/embryos/${id}`);
  }

  // Create embryo
  async createEmbryo(data: Partial<Embryo>): Promise<Embryo> {
    return this.post<Embryo>('/api/reproduction/embryos/', data);
  }

  // Update embryo
  async updateEmbryo(id: number, data: Partial<Embryo>): Promise<Embryo> {
    return this.put<Embryo>(`/api/reproduction/embryos/${id}`, data);
  }

  // Delete embryo
  async deleteEmbryo(id: number): Promise<void> {
    return this.delete<void>(`/api/reproduction/embryos/${id}`);
  }

  // Cryopreserve embryo
  async cryopreserveEmbryo(id: number, data: {
    cryopreservation_method: string;
    cryoprotectant: string;
    storage_location: string;
    storage_tank: string;
    storage_position: string;
  }): Promise<Embryo> {
    return this.post<Embryo>(`/api/reproduction/embryos/${id}/cryopreserve`, data);
  }

  // Thaw embryo
  async thawEmbryo(id: number, data: {
    thaw_date: string;
    post_thaw_viability: number;
  }): Promise<Embryo> {
    return this.post<Embryo>(`/api/reproduction/embryos/${id}/thaw`, data);
  }
}

export class EmbryoTransferService extends FastApiService {
  
  // Get all embryo transfers
  async getEmbryoTransfers(params?: {
    recipient_id?: number;
    embryo_id?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<FastApiListResponse<EmbryoTransfer>> {
    return this.get<FastApiListResponse<EmbryoTransfer>>('/api/reproduction/transfers/', params);
  }

  // Get embryo transfer by ID
  async getEmbryoTransfer(id: number): Promise<EmbryoTransfer> {
    return this.get<EmbryoTransfer>(`/api/reproduction/transfers/${id}`);
  }

  // Create embryo transfer
  async createEmbryoTransfer(data: Partial<EmbryoTransfer>): Promise<EmbryoTransfer> {
    return this.post<EmbryoTransfer>('/api/reproduction/transfers/', data);
  }

  // Update embryo transfer
  async updateEmbryoTransfer(id: number, data: Partial<EmbryoTransfer>): Promise<EmbryoTransfer> {
    return this.put<EmbryoTransfer>(`/api/reproduction/transfers/${id}`, data);
  }

  // Delete embryo transfer
  async deleteEmbryoTransfer(id: number): Promise<void> {
    return this.delete<void>(`/api/reproduction/transfers/${id}`);
  }
}

export class FertilizationService extends FastApiService {
  
  // Get all fertilization sessions
  async getFertilizationSessions(params?: {
    donor_id?: number;
    sire_id?: number;
    status?: string;
    fertilization_type?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<FastApiListResponse<FertilizationSession>> {
    return this.get<FastApiListResponse<FertilizationSession>>('/api/reproduction/fertilization/', params);
  }

  // Get fertilization session by ID
  async getFertilizationSession(id: number): Promise<FertilizationSession> {
    return this.get<FertilizationSession>(`/api/reproduction/fertilization/${id}`);
  }

  // Create fertilization session
  async createFertilizationSession(data: Partial<FertilizationSession>): Promise<FertilizationSession> {
    return this.post<FertilizationSession>('/api/reproduction/fertilization/', data);
  }

  // Update fertilization session
  async updateFertilizationSession(id: number, data: Partial<FertilizationSession>): Promise<FertilizationSession> {
    return this.put<FertilizationSession>(`/api/reproduction/fertilization/${id}`, data);
  }

  // Delete fertilization session
  async deleteFertilizationSession(id: number): Promise<void> {
    return this.delete<void>(`/api/reproduction/fertilization/${id}`);
  }
}

// Create singleton instances
export const breedingService = new BreedingService();
export const flushingService = new FlushingService();
export const embryoService = new EmbryoService();
export const embryoTransferService = new EmbryoTransferService();
export const fertilizationService = new FertilizationService(); 
