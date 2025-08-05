import api from './api';

// Entity validation types
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface EntityValidationConfig {
  required: boolean;
  allowNull: boolean;
  customMessage?: string;
}

// Entity existence checker types
export interface EntityExistence {
  id: string;
  exists: boolean;
  entityType: string;
  entityData?: any;
  error?: string;
}

export interface BulkValidationResult {
  allValid: boolean;
  results: EntityExistence[];
  errors: string[];
  warnings: string[];
}

// Cache for entity existence checks
const entityExistenceCache = new Map<string, EntityExistence>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

class EntityValidationService {
  private cacheTimestamps = new Map<string, number>();

  // Clear expired cache entries
  private clearExpiredCache(): void {
    const now = Date.now();
    for (const [key, timestamp] of this.cacheTimestamps.entries()) {
      if (now - timestamp > CACHE_DURATION) {
        entityExistenceCache.delete(key);
        this.cacheTimestamps.delete(key);
      }
    }
  }

  // Get cache key for entity
  private getCacheKey(entityType: string, entityId: string): string {
    return `${entityType}:${entityId}`;
  }

  // Check if entity exists in cache
  private getFromCache(entityType: string, entityId: string): EntityExistence | null {
    this.clearExpiredCache();
    const key = this.getCacheKey(entityType, entityId);
    return entityExistenceCache.get(key) || null;
  }

  // Add entity to cache
  private addToCache(entityType: string, entityId: string, existence: EntityExistence): void {
    const key = this.getCacheKey(entityType, entityId);
    entityExistenceCache.set(key, existence);
    this.cacheTimestamps.set(key, Date.now());
  }

  // Validate Animal existence
  async validateAnimalExists(animalId: string): Promise<EntityExistence> {
    if (!animalId) {
      return { id: '', exists: false, entityType: 'Animal', error: 'Animal ID is required' };
    }

    // Check cache first
    const cached = this.getFromCache('Animal', animalId);
    if (cached) return cached;

    try {
      const response = await api.get(`/animals/${animalId}`);
      const result: EntityExistence = {
        id: animalId,
        exists: response.status === 200,
        entityType: 'Animal',
        entityData: response.data
      };
      this.addToCache('Animal', animalId, result);
      return result;
    } catch (error: any) {
      const result: EntityExistence = {
        id: animalId,
        exists: false,
        entityType: 'Animal',
        error: error.response?.status === 404 ? 'Animal not found' : 'Error checking animal existence'
      };
      this.addToCache('Animal', animalId, result);
      return result;
    }
  }

  // Validate Employee existence
  async validateEmployeeExists(employeeId: string): Promise<EntityExistence> {
    if (!employeeId) {
      return { id: '', exists: false, entityType: 'Employee', error: 'Employee ID is required' };
    }

    const cached = this.getFromCache('Employee', employeeId);
    if (cached) return cached;

    try {
      const response = await api.get(`/employees/${employeeId}`);
      const result: EntityExistence = {
        id: employeeId,
        exists: response.status === 200,
        entityType: 'Employee',
        entityData: response.data
      };
      this.addToCache('Employee', employeeId, result);
      return result;
    } catch (error: any) {
      const result: EntityExistence = {
        id: employeeId,
        exists: false,
        entityType: 'Employee',
        error: error.response?.status === 404 ? 'Employee not found' : 'Error checking employee existence'
      };
      this.addToCache('Employee', employeeId, result);
      return result;
    }
  }

  // Validate Customer existence
  async validateCustomerExists(customerId: string): Promise<EntityExistence> {
    if (!customerId) {
      return { id: '', exists: false, entityType: 'Customer', error: 'Customer ID is required' };
    }

    const cached = this.getFromCache('Customer', customerId);
    if (cached) return cached;

    try {
      const response = await api.get(`/customers/${customerId}`);
      const result: EntityExistence = {
        id: customerId,
        exists: response.status === 200,
        entityType: 'Customer',
        entityData: response.data
      };
      this.addToCache('Customer', customerId, result);
      return result;
    } catch (error: any) {
      const result: EntityExistence = {
        id: customerId,
        exists: false,
        entityType: 'Customer',
        error: error.response?.status === 404 ? 'Customer not found' : 'Error checking customer existence'
      };
      this.addToCache('Customer', customerId, result);
      return result;
    }
  }

  // Validate Service existence
  async validateServiceExists(serviceId: string): Promise<EntityExistence> {
    if (!serviceId) {
      return { id: '', exists: false, entityType: 'Service', error: 'Service ID is required' };
    }

    const cached = this.getFromCache('Service', serviceId);
    if (cached) return cached;

    try {
      const response = await api.get(`/services/${serviceId}`);
      const result: EntityExistence = {
        id: serviceId,
        exists: response.status === 200,
        entityType: 'Service',
        entityData: response.data
      };
      this.addToCache('Service', serviceId, result);
      return result;
    } catch (error: any) {
      const result: EntityExistence = {
        id: serviceId,
        exists: false,
        entityType: 'Service',
        error: error.response?.status === 404 ? 'Service not found' : 'Error checking service existence'
      };
      this.addToCache('Service', serviceId, result);
      return result;
    }
  }

  // Validate Inventory Item existence
  async validateInventoryItemExists(itemId: string): Promise<EntityExistence> {
    if (!itemId) {
      return { id: '', exists: false, entityType: 'InventoryItem', error: 'Inventory item ID is required' };
    }

    const cached = this.getFromCache('InventoryItem', itemId);
    if (cached) return cached;

    try {
      const response = await api.get(`/inventory/items/${itemId}`);
      const result: EntityExistence = {
        id: itemId,
        exists: response.status === 200,
        entityType: 'InventoryItem',
        entityData: response.data
      };
      this.addToCache('InventoryItem', itemId, result);
      return result;
    } catch (error: any) {
      const result: EntityExistence = {
        id: itemId,
        exists: false,
        entityType: 'InventoryItem',
        error: error.response?.status === 404 ? 'Inventory item not found' : 'Error checking inventory item existence'
      };
      this.addToCache('InventoryItem', itemId, result);
      return result;
    }
  }

  // Validate Inventory Location existence
  async validateInventoryLocationExists(locationId: string): Promise<EntityExistence> {
    if (!locationId) {
      return { id: '', exists: false, entityType: 'InventoryLocation', error: 'Inventory location ID is required' };
    }

    const cached = this.getFromCache('InventoryLocation', locationId);
    if (cached) return cached;

    try {
      const response = await api.get(`/inventory/locations/${locationId}`);
      const result: EntityExistence = {
        id: locationId,
        exists: response.status === 200,
        entityType: 'InventoryLocation',
        entityData: response.data
      };
      this.addToCache('InventoryLocation', locationId, result);
      return result;
    } catch (error: any) {
      const result: EntityExistence = {
        id: locationId,
        exists: false,
        entityType: 'InventoryLocation',
        error: error.response?.status === 404 ? 'Inventory location not found' : 'Error checking inventory location existence'
      };
      this.addToCache('InventoryLocation', locationId, result);
      return result;
    }
  }

  // Bulk validation for multiple entities
  async validateMultipleEntities(
    entities: Array<{ type: string; id: string; config?: EntityValidationConfig }>
  ): Promise<BulkValidationResult> {
    const results: EntityExistence[] = [];
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const entity of entities) {
      const config = entity.config || { required: true, allowNull: false };
      
      // Skip validation if entity is not required and ID is empty
      if (!config.required && !entity.id) {
        continue;
      }

      let validationResult: EntityExistence;

      switch (entity.type) {
        case 'Animal':
          validationResult = await this.validateAnimalExists(entity.id);
          break;
        case 'Employee':
          validationResult = await this.validateEmployeeExists(entity.id);
          break;
        case 'Customer':
          validationResult = await this.validateCustomerExists(entity.id);
          break;
        case 'Service':
          validationResult = await this.validateServiceExists(entity.id);
          break;
        case 'InventoryItem':
          validationResult = await this.validateInventoryItemExists(entity.id);
          break;
        case 'InventoryLocation':
          validationResult = await this.validateInventoryLocationExists(entity.id);
          break;
        default:
          validationResult = {
            id: entity.id,
            exists: false,
            entityType: entity.type,
            error: `Unknown entity type: ${entity.type}`
          };
      }

      results.push(validationResult);

      // Add errors for failed validations
      if (!validationResult.exists) {
        if (config.required) {
          errors.push(
            config.customMessage || 
            `${entity.type} '${entity.id}' ${validationResult.error || 'does not exist'}`
          );
        } else {
          warnings.push(
            `${entity.type} '${entity.id}' ${validationResult.error || 'does not exist'}`
          );
        }
      }
    }

    return {
      allValid: errors.length === 0,
      results,
      errors,
      warnings
    };
  }

  // Validate form selector requirements
  async validateFormSelectors(
    formData: any,
    selectorConfigs: Array<{
      field: string;
      entityType: string;
      config: EntityValidationConfig;
    }>
  ): Promise<ValidationResult> {
    const entities = selectorConfigs.map(config => ({
      type: config.entityType,
      id: formData[config.field] || '',
      config: config.config
    }));

    const bulkResult = await this.validateMultipleEntities(entities);

    return {
      isValid: bulkResult.allValid,
      errors: bulkResult.errors,
      warnings: bulkResult.warnings
    };
  }

  // Get validation message for specific entity type
  getValidationMessage(entityType: string, field: string, exists: boolean): string {
    if (exists) return '';

    const messages = {
      Animal: `Selected animal is required and must exist in the system`,
      Employee: `Selected employee is required and must exist in the system`,
      Customer: `Selected customer is required and must exist in the system`,
      Service: `Selected service is required and must exist in the system`,
      InventoryItem: `Selected inventory item is required and must exist in the system`,
      InventoryLocation: `Selected inventory location is required and must exist in the system`
    };

    return messages[entityType as keyof typeof messages] || `Selected ${entityType.toLowerCase()} is required and must exist in the system`;
  }

  // Clear all cache
  clearCache(): void {
    entityExistenceCache.clear();
    this.cacheTimestamps.clear();
  }

  // Get cache statistics
  getCacheStats(): { size: number; totalChecks: number; hitRate: number } {
    return {
      size: entityExistenceCache.size,
      totalChecks: this.cacheTimestamps.size,
      hitRate: entityExistenceCache.size > 0 ? (entityExistenceCache.size / this.cacheTimestamps.size) * 100 : 0
    };
  }
}

// Export singleton instance
export const entityValidationService = new EntityValidationService();

// Export common validation configurations
export const VALIDATION_CONFIGS = {
  required: { required: true, allowNull: false },
  optional: { required: false, allowNull: true },
  optionalButValidated: { required: false, allowNull: false }
};

export default entityValidationService; 