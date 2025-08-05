import { z } from 'zod';
import realApiService from '@/services/realApiService';
import { zodResolver } from '@hookform/resolvers/zod';

// Zod Schema for MediaComponent
const mediaComponentSchema = z.object({
  id: z.number(),
  media_preparation_id: z.number(),
  component_name: z.string(),
  supplier: z.string().optional().nullable(),
  component_lot_number: z.string().optional().nullable(),
  concentration: z.number().optional().nullable(),
  units: z.string().optional().nullable(),
});

// Zod Schema for creating a MediaComponent
const createMediaComponentSchema = mediaComponentSchema.omit({ id: true, media_preparation_id: true });

// Zod Schema for MediaPreparation
const mediaPreparationSchema = z.object({
  id: z.number(),
  media_name: z.string(),
  media_type: z.string().optional().nullable(),
  lot_number: z.string(),
  preparation_date: z.string(),
  expiration_date: z.string().optional().nullable(),
  prepared_by_id: z.number(),
  ph: z.number().optional().nullable(),
  osmolality: z.number().optional().nullable(),
  sterility_test_passed: z.boolean().optional().nullable(),
  endotoxin_level: z.number().optional().nullable(),
  notes: z.string().optional().nullable(),
  is_active: z.boolean().optional(),
  created_at: z.string(),
  updated_at: z.string().optional().nullable(),
  status: z.string().optional().nullable(),
  status: z.string().optional().nullable(),
  components: z.array(mediaComponentSchema),
});

// Zod Schema for creating a MediaPreparation
export const mediaPreparationCreateSchema = mediaPreparationSchema.omit({ 
  id: true, 
  lot_number: true,
  status: true,
  created_at: true, 
  updated_at: true, 
  components: true 
}).extend({
    components: z.array(createMediaComponentSchema).optional(),
});

// Zod Schema for updating a MediaPreparation
export const updateMediaPreparationSchema = mediaPreparationCreateSchema.partial();


// TypeScript Types
export type MediaComponent = z.infer<typeof mediaComponentSchema>;
export type CreateMediaComponent = z.infer<typeof createMediaComponentSchema>;
export type MediaPreparation = z.infer<typeof mediaPreparationSchema>;
export type MediaPreparationCreate = z.infer<typeof mediaPreparationCreateSchema>;
export type UpdateMediaPreparation = z.infer<typeof updateMediaPreparationSchema>;

const mediaPreparationApiService = {
  getPreparations: async (): Promise<{ success: boolean, data: MediaPreparation[], error?: string }> => {
    try {
      const data = await realApiService.get<MediaPreparation[]>('/media-preparation/');
      return { success: true, data: z.array(mediaPreparationSchema).parse(data) };
    } catch (error) {
      return { success: false, data: [], error: error instanceof Error ? error.message : String(error) };
    }
  },

  getPreparationById: async (id: number): Promise<MediaPreparation> => {
    const response = await realApiService.get<MediaPreparation>(`/media-preparation/${id}`);
    return mediaPreparationSchema.parse(response);
  },

  createPreparation: async (data: MediaPreparationCreate): Promise<MediaPreparation> => {
    const response = await realApiService.post<MediaPreparation>('/media-preparation/', data);
    return mediaPreparationSchema.parse(response);
  },

  updatePreparation: async (id: number, data: UpdateMediaPreparation): Promise<MediaPreparation> => {
    const response = await realApiService.put<MediaPreparation>(`/media-preparation/${id}`, data);
    return mediaPreparationSchema.parse(response);
  },

  deletePreparation: async (id: number): Promise<void> => {
    await realApiService.delete(`/media-preparation/${id}`);
  },
};

export { mediaPreparationApiService };
export default mediaPreparationApiService;





