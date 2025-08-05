import realApiService from '../../../services/realApiService';
import { z } from 'zod';

// Zod schema for a single vaccination record
export const vaccinationSchema = z.object({
  id: z.string(),
  animalId: z.string(),
  animalName: z.string().optional(),
  animalInternalNumber: z.string().optional(),
  vaccineName: z.string().min(1, "Vaccine name is required"),
  vaccinationDate: z.string().min(1, "Vaccination date is required"),
  dosage: z.string().optional(),
  administeredBy: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

// Zod schema for creating a vaccination record (omits id, createdAt, updatedAt)
export const createVaccinationSchema = vaccinationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Zod schema for updating a vaccination record (all fields optional except id)
export const updateVaccinationSchema = vaccinationSchema.partial().required({
  id: true,
});


// Type definitions inferred from Zod schemas
export type Vaccination = z.infer<typeof vaccinationSchema>;
export type CreateVaccination = z.infer<typeof createVaccinationSchema>;
export type UpdateVaccination = z.infer<typeof updateVaccinationSchema>;


class VaccinationApiService {
  private baseUrl = '/vaccinations';

  private convertToFrontendFormat(backendRecord: any): Vaccination {
    return {
      id: backendRecord.id,
      animalId: backendRecord.animal_id,
      vaccineName: backendRecord.vaccine_name,
      vaccinationDate: backendRecord.vaccination_date,
      dosage: backendRecord.dosage,
      administeredBy: backendRecord.administered_by,
      notes: backendRecord.notes,
      createdAt: backendRecord.created_at,
      updatedAt: backendRecord.updated_at,
    };
  }

  private convertToBackendFormat(frontendRecord: CreateVaccination | UpdateVaccination): any {
    const backendRecord: any = {
        animal_id: frontendRecord.animalId,
        vaccine_name: frontendRecord.vaccineName,
        vaccination_date: frontendRecord.vaccinationDate,
        dosage: frontendRecord.dosage,
        administered_by: frontendRecord.administeredBy,
        notes: frontendRecord.notes,
    };
    if ('id' in frontendRecord) {
        backendRecord.id = (frontendRecord as UpdateVaccination).id;
      }
      return backendRecord;
  }

  async getVaccinations(animalId?: string): Promise<Vaccination[]> {
    try {
      const url = animalId ? `${this.baseUrl}?animal_id=${animalId}` : this.baseUrl;
      const data = await realApiService.get(url);
      return data.map(this.convertToFrontendFormat);
    } catch (error) {
      console.error('Error fetching vaccination records:', error);
      throw error;
    }
  }

  async createVaccination(record: CreateVaccination): Promise<Vaccination> {
    try {
        const backendRecord = this.convertToBackendFormat(record);
      const data = await realApiService.post(this.baseUrl, backendRecord);
      return this.convertToFrontendFormat(data);
    } catch (error) {
      console.error('Error creating vaccination record:', error);
      throw error;
    }
  }

  async updateVaccination(record: UpdateVaccination): Promise<Vaccination> {
    try {
        const backendRecord = this.convertToBackendFormat(record);
      const data = await realApiService.put(`${this.baseUrl}/${record.id}`, backendRecord);
      return this.convertToFrontendFormat(data);
    } catch (error) {
      console.error('Error updating vaccination record:', error);
      throw error;
    }
  }

  async deleteVaccination(recordId: string): Promise<void> {
    try {
      await realApiService.delete(`${this.baseUrl}/${recordId}`);
    } catch (error) {
      console.error('Error deleting vaccination record:', error);
      throw error;
    }
  }
}

const vaccinationApiService = new VaccinationApiService();
export default vaccinationApiService;
