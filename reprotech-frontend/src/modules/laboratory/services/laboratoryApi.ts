import { z } from 'zod';
import realApiService from '@/services/realApiService';
import { camelToSnake, snakeToCamel } from '@/utils/caseConverter';

const labSampleSchema = z.object({
  id: z.string(),
  animalId: z.string(),
  animalName: z.string().optional(),
  sampleType: z.string(),
  collectionDate: z.string(),
  status: z.string(),
  collectedBy: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const createLabSampleSchema = labSampleSchema.omit({ id: true, createdAt: true, updatedAt: true, animalName: true });
const updateLabSampleSchema = labSampleSchema.omit({ createdAt: true, updatedAt: true, animalName: true });

export type LabSample = z.infer<typeof labSampleSchema>;
export type CreateLabSample = z.infer<typeof createLabSampleSchema>;
export type UpdateLabSample = z.infer<typeof updateLabSampleSchema>;

const laboratoryApiService = {
  getSamples: async (animalId?: string): Promise<LabSample[]> => {
    const params = animalId ? { animal_id: animalId } : {};
    const response = await realApiService.get('/lab/samples/', { params });
    const samples = z.array(z.any()).parse(response.data);
    return samples.map(snakeToCamel) as LabSample[];
  },

  createSample: async (data: CreateLabSample): Promise<LabSample> => {
    const response = await realApiService.post('/lab/samples/', camelToSnake(data));
    const sample = z.any().parse(response.data);
    return snakeToCamel(sample) as LabSample;
  },

  updateSample: async (data: UpdateLabSample): Promise<LabSample> => {
    const { id, ...updateData } = data;
    const response = await realApiService.put(`/lab/samples/${id}`, camelToSnake(updateData));
    const sample = z.any().parse(response.data);
    return snakeToCamel(sample) as LabSample;
  },

  deleteSample: async (id: string): Promise<void> => {
    await realApiService.delete(`/lab/samples/${id}`);
  },
};

export default laboratoryApiService;
