import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Zod Schema for LabResult
export const labResultSchema = z.object({
  id: z.number(),
  test_name: z.string(),
  result: z.string(),
  units: z.string().optional().nullable(),
  reference_range: z.string().optional().nullable(),
  status: z.string(),
  notes: z.string().optional().nullable(),
  animal_id: z.number(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

// Zod Schema for creating a LabResult
export const labResultCreateSchema = labResultSchema.omit({ id: true, created_at: true, updated_at: true });

// Zod Schema for updating a LabResult
export const labResultUpdateSchema = labResultCreateSchema.partial();


// TypeScript Types
export type LabResult = z.infer<typeof labResultSchema>;
export type LabResultCreate = z.infer<typeof labResultCreateSchema>;
export type LabResultUpdate = z.infer<typeof labResultUpdateSchema>;

// Form Resolvers
export const labResultFormResolver = zodResolver(labResultSchema);
export const createLabResultFormResolver = zodResolver(labResultCreateSchema);
export const updateLabResultFormResolver = zodResolver(labResultUpdateSchema);
