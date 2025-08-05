import { z } from 'zod';

export const tenderSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().optional().nullable(),
  status: z.string(),
  start_date: z.string().datetime(),
  end_date: z.string().datetime(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const tenderCreateSchema = tenderSchema.omit({ id: true, created_at: true, updated_at: true });
export const tenderUpdateSchema = tenderCreateSchema.partial();

export type Tender = z.infer<typeof tenderSchema>;
export type TenderCreate = z.infer<typeof tenderCreateSchema>;
export type TenderUpdate = z.infer<typeof tenderUpdateSchema>;
