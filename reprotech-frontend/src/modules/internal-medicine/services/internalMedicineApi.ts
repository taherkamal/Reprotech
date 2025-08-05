import { z } from 'zod';
import realApiService from '@/services/realApiService';
import { camelToSnake, snakeToCamel } from '@/utils/caseConverter';

// Zod Schemas for Validation
const internalMedicineSchema = z.object({
  id: z.string(),
  animalId: z.string(),
  animalName: z.string().optional(),
  examinationDate: z.string(),
  diagnosis: z.string(),
  treatment: z.string().optional().nullable(),
  veterinarian: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const createInternalMedicineSchema = internalMedicineSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  animalName: true,
});

const updateInternalMedicineSchema = internalMedicineSchema.omit({ 
  createdAt: true, 
  updatedAt: true,
  animalName: true,
});

// TypeScript Types
export type InternalMedicine = z.infer<typeof internalMedicineSchema>;
export type CreateInternalMedicine = z.infer<typeof createInternalMedicineSchema>;
export type UpdateInternalMedicine = z.infer<typeof updateInternalMedicineSchema>;

// API Service
const internalMedicineApiService = {
  getRecords: async (animalId?: string): Promise<InternalMedicine[]> => {
    const params = animalId ? { animal_id: animalId } : {};
    const response = await realApiService.get('/internal-medicines/', { params });
    const records = z.array(z.any()).parse(response.data);
    return records.map(snakeToCamel) as InternalMedicine[];
  },

  createRecord: async (data: CreateInternalMedicine): Promise<InternalMedicine> => {
    const response = await realApiService.post('/internal-medicines/', camelToSnake(data));
    const record = z.any().parse(response.data);
    return snakeToCamel(record) as InternalMedicine;
  },

  updateRecord: async (data: UpdateInternalMedicine): Promise<InternalMedicine> => {
    const { id, ...updateData } = data;
    const response = await realApiService.put(`/internal-medicines/${id}`, camelToSnake(updateData));
    const record = z.any().parse(response.data);
    return snakeToCamel(record) as InternalMedicine;
  },

  deleteRecord: async (id: string): Promise<void> => {
    await realApiService.delete(`/internal-medicines/${id}`);
  },
};

export default internalMedicineApiService;
