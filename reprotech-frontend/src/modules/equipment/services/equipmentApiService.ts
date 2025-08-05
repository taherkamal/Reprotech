import { apiClient, createCrudFunctions } from '@/api/apiClient';
import { Equipment, EquipmentCreate, EquipmentUpdate } from '../schemas/equipmentSchemas';

const equipmentCrud = createCrudFunctions<Equipment, EquipmentCreate, EquipmentUpdate>('equipment');

export const equipmentApiService = {
  ...equipmentCrud,
};
