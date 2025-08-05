import { z } from 'zod';
import { apiClient, createCrudFunctions } from '@/api/apiClient';

const aiAnalyticsSchema = z.object({
  id: z.number(),
  model_name: z.string(),
  version: z.string().optional(),
  description: z.string().optional(),
  status: z.string().optional(),
  accuracy: z.number().optional(),
  precision: z.number().optional(),
  recall: z.number().optional(),
  f1_score: z.number().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

const aiPredictionSchema = z.object({
    id: z.number(),
    model_id: z.number(),
    input_data: z.string(),
    prediction_result: z.string(),
    confidence_score: z.number().optional(),
    prediction_time: z.string(),
});

export type AIAnalytics = z.infer<typeof aiAnalyticsSchema>;
export type AIPrediction = z.infer<typeof aiPredictionSchema>;

const aiAnalyticsCrud = createCrudFunctions<AIAnalytics>('ai_analytics');
const aiPredictionCrud = createCrudFunctions<AIPrediction>('ai_analytics/predictions');

const aiAnalyticsApiService = {
  ...aiAnalyticsCrud,
  getPredictions: aiPredictionCrud.getAll,
  createPrediction: aiPredictionCrud.create,
};

export default aiAnalyticsApiService;
