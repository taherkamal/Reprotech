import { apiClient, createCrudFunctions } from '@/api/apiClient';
import { LabResult, LabResultCreate, LabResultUpdate } from '../schemas/labResultSchemas';

const labResultCrud = createCrudFunctions<LabResult, LabResultCreate, LabResultUpdate>('lab');

export const labResultsApiService = {
  ...labResultCrud,
  // Add any other lab-result-specific API calls here
};

