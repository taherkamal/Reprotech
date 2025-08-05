import { createCrudFunctions } from '@/api/apiClient';
import { Tender, TenderCreate, TenderUpdate } from '../schemas/tenderSchemas';

const tenderCrud = createCrudFunctions<Tender, TenderCreate, TenderUpdate>('tender');

export const tenderApiService = {
  ...tenderCrud,
  // Add any other tender-specific API calls here
};
