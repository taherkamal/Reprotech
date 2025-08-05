import { z } from 'zod';

export const equipmentSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().optional().nullable(),
  status: z.string().optional().nullable(),
  purchase_date: z.string().datetime().optional().nullable(),
  purchase_cost: z.number().optional().nullable(),
  location: z.string().optional().nullable(),
});

export const equipmentCreateSchema = equipmentSchema.omit({ id: true });
export const equipmentUpdateSchema = equipmentCreateSchema.partial();

export type Equipment = z.infer<typeof equipmentSchema>;
export type EquipmentCreate = z.infer<typeof equipmentCreateSchema>;
export type EquipmentUpdate = z.infer<typeof equipmentUpdateSchema>;
