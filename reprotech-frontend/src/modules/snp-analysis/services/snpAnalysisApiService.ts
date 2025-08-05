import { z } from 'zod';
import { realApiService } from '@/services/realApiService';

// Zod Schemas for SNP Analysis
export const snpAnalysisSchema = z.object({
  id: z.number(),
  sample_id: z.string(),
  snp_chip_type: z.string().optional(),
  analysis_date: z.string().datetime(),
  result_summary: z.string().optional(),
  num_snps: z.number().optional(),
  call_rate: z.number().optional(),
  quality_score: z.number().optional(),
  status: z.string(),
});

export const snpAnalysisCreateSchema = z.object({
  sample_id: z.string().min(1, "Sample ID is required"),
  snp_chip_type: z.string().optional(),
  result_summary: z.string().optional(),
  num_snps: z.number().optional(),
  call_rate: z.number().optional(),
  quality_score: z.number().optional(),
  status: z.string().optional(),
});

export const snpAnalysisUpdateSchema = snpAnalysisCreateSchema.partial();

export type SNPAnalysis = z.infer<typeof snpAnalysisSchema>;
export type SNPAnalysisCreate = z.infer<typeof snpAnalysisCreateSchema>;
export type SNPAnalysisUpdate = z.infer<typeof snpAnalysisUpdateSchema>;

// API Service for SNP Analysis
export const snpAnalysisApiService = {
  getAnalyses: () => realApiService.get<SNPAnalysis[]>('/snp_analysis'),
  getAnalysis: (id: number) => realApiService.get<SNPAnalysis>(`/snp_analysis/${id}`),
  createAnalysis: (data: SNPAnalysisCreate) => realApiService.post<SNPAnalysis>('/snp_analysis', data),
  updateAnalysis: (id: number, data: SNPAnalysisUpdate) => realApiService.put<SNPAnalysis>(`/snp_analysis/${id}`, data),
  deleteAnalysis: (id: number) => realApiService.delete(`/snp_analysis/${id}`),
};
