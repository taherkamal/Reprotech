// Export all FastAPI services
export * from './animalsService';
export * from './customersService';
export * from './reproductionService';
export * from './selectorsService';

// Export base service
export * from '../fastApiService';

// Re-export singleton instances for convenience
export { animalsService } from './animalsService';
export { customersService } from './customersService';
export { 
  breedingService, 
  flushingService, 
  embryoService, 
  embryoTransferService, 
  fertilizationService 
} from './reproductionService';
export { selectorsService } from './selectorsService'; 
