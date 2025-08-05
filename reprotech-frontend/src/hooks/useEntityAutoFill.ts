import { useCallback } from 'react';

export interface EntityAutoFillConfig {
  enabled?: boolean;
  overrideManualChanges?: boolean;
  onSuccess?: (fieldUpdates: Record<string, any>) => void;
  onError?: (error: Error) => void;
  manualOverride?: boolean; // Optional prop to disable autofill for specific instances
}

export interface Animal {
  id: string;
  name: string;
  species: string;
  breed: string;
  farm: string;
  status: string;
  age: number;
  weight?: number;
  sex: string;
  birthDate?: string;
  registrationNumber?: string;
  parentId?: string;
  owner?: string;
  healthStatus?: string;
  reproductiveStatus?: string;
  lastExamDate?: string;
  animalID?: string;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  position: string;
  email: string;
  phone: string;
  specialization?: string;
  experience?: number;
  certification?: string;
  employeeId?: string;
  isActive: boolean;
  costCenter?: string;
  hourlyRate?: number;
  workingHours?: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
  code: string;
  costCenter?: string;
  laborCost?: number;
  materialCost?: number;
  equipmentCost?: number;
  status: string;
  requiredSpecialization?: string;
  requiredEquipment?: string[];
  module?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  company?: string;
  taxId?: string;
  contactPerson?: string;
  creditLimit?: number;
  paymentTerms?: string;
  preferredPaymentMethod?: string;
  customerType?: string;
  region?: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  unitPrice: number;
  currentStock: number;
  minStock: number;
  maxStock: number;
  supplier?: string;
  description?: string;
  barcode?: string;
  location?: string;
  expiryDate?: string;
  batchNumber?: string;
  costCenter?: string;
  weight?: number;
  dimensions?: string;
}

export interface InventoryLocation {
  id: string;
  name: string;
  type: string;
  description?: string;
  capacity?: number;
  currentOccupancy?: number;
  temperature?: string;
  humidity?: string;
  zone?: string;
  building?: string;
  floor?: string;
  isActive: boolean;
  accessLevel?: string;
  costCenter?: string;
}

export type EntityType = 'Animal' | 'Employee' | 'Service' | 'Customer' | 'InventoryItem' | 'InventoryLocation';

export const useEntityAutoFill = (
  entityType: EntityType,
  config: EntityAutoFillConfig = {}
) => {
  const {
    enabled = true,
    overrideManualChanges = false,
    onSuccess,
    onError,
    manualOverride = false
  } = config;

  const getAnimalAutoFillFields = useCallback((animal: Animal): Record<string, any> => {
    return {
      species: animal.species,
      breed: animal.breed,
      farm: animal.farm,
      animalStatus: animal.status,
      animalAge: animal.age,
      animalWeight: animal.weight,
      animalSex: animal.sex,
      animalBirthDate: animal.birthDate,
      animalRegistrationNumber: animal.registrationNumber,
      animalParentId: animal.parentId,
      animalOwner: animal.owner,
      animalHealthStatus: animal.healthStatus,
      animalReproductiveStatus: animal.reproductiveStatus,
      animalLastExamDate: animal.lastExamDate,
      animalInternalId: animal.animalID
    };
  }, []);

  const getEmployeeAutoFillFields = useCallback((employee: Employee): Record<string, any> => {
    return {
      employeeDepartment: employee.department,
      employeePosition: employee.position,
      employeeEmail: employee.email,
      employeePhone: employee.phone,
      employeeSpecialization: employee.specialization,
      employeeExperience: employee.experience,
      employeeCertification: employee.certification,
      employeeId: employee.employeeId,
      employeeIsActive: employee.isActive,
      employeeCostCenter: employee.costCenter,
      employeeHourlyRate: employee.hourlyRate,
      employeeWorkingHours: employee.workingHours
    };
  }, []);

  const getServiceAutoFillFields = useCallback((service: Service): Record<string, any> => {
    return {
      servicePrice: service.price,
      serviceDuration: service.duration,
      serviceDescription: service.description,
      serviceCode: service.code,
      serviceCategory: service.category,
      serviceCostCenter: service.costCenter,
      serviceLaborCost: service.laborCost,
      serviceMaterialCost: service.materialCost,
      serviceEquipmentCost: service.equipmentCost,
      serviceStatus: service.status,
      serviceRequiredSpecialization: service.requiredSpecialization,
      serviceRequiredEquipment: service.requiredEquipment,
      serviceModule: service.module
    };
  }, []);

  const getCustomerAutoFillFields = useCallback((customer: Customer): Record<string, any> => {
    return {
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerAddress: customer.address,
      customerCompany: customer.company,
      customerTaxId: customer.taxId,
      customerContactPerson: customer.contactPerson,
      customerCreditLimit: customer.creditLimit,
      customerPaymentTerms: customer.paymentTerms,
      customerPreferredPaymentMethod: customer.preferredPaymentMethod,
      customerType: customer.customerType,
      customerRegion: customer.region,
      customerNotes: customer.notes
    };
  }, []);

  const getInventoryItemAutoFillFields = useCallback((item: InventoryItem): Record<string, any> => {
    return {
      itemName: item.name,
      itemSku: item.sku,
      itemCategory: item.category,
      itemUnit: item.unit,
      itemUnitPrice: item.unitPrice,
      itemCurrentStock: item.currentStock,
      itemMinStock: item.minStock,
      itemMaxStock: item.maxStock,
      itemSupplier: item.supplier,
      itemDescription: item.description,
      itemBarcode: item.barcode,
      itemLocation: item.location,
      itemExpiryDate: item.expiryDate,
      itemBatchNumber: item.batchNumber,
      itemCostCenter: item.costCenter,
      itemWeight: item.weight,
      itemDimensions: item.dimensions
    };
  }, []);

  const getInventoryLocationAutoFillFields = useCallback((location: InventoryLocation): Record<string, any> => {
    return {
      locationName: location.name,
      locationType: location.type,
      locationDescription: location.description,
      locationCapacity: location.capacity,
      locationCurrentOccupancy: location.currentOccupancy,
      locationTemperature: location.temperature,
      locationHumidity: location.humidity,
      locationZone: location.zone,
      locationBuilding: location.building,
      locationFloor: location.floor,
      locationIsActive: location.isActive,
      locationAccessLevel: location.accessLevel,
      locationCostCenter: location.costCenter
    };
  }, []);

  const autoFillFields = useCallback((entity: any, existingData?: Record<string, any>, manualOverride?: boolean) => {
    if (!enabled || !entity || manualOverride) {
      return {};
    }

    try {
      let fieldUpdates: Record<string, any> = {};

      switch (entityType) {
        case 'Animal':
          fieldUpdates = getAnimalAutoFillFields(entity as Animal);
          break;
        case 'Employee':
          fieldUpdates = getEmployeeAutoFillFields(entity as Employee);
          break;
        case 'Service':
          fieldUpdates = getServiceAutoFillFields(entity as Service);
          break;
        case 'Customer':
          fieldUpdates = getCustomerAutoFillFields(entity as Customer);
          break;
        case 'InventoryItem':
          fieldUpdates = getInventoryItemAutoFillFields(entity as InventoryItem);
          break;
        case 'InventoryLocation':
          fieldUpdates = getInventoryLocationAutoFillFields(entity as InventoryLocation);
          break;
        default:
          throw new Error(`Unsupported entity type: ${entityType}`);
      }

      // Filter out fields that shouldn't be overridden if they already have values
      if (!overrideManualChanges && existingData) {
        const filteredUpdates: Record<string, any> = {};
        Object.entries(fieldUpdates).forEach(([key, value]) => {
          if (!existingData[key] || existingData[key] === '' || existingData[key] === null || existingData[key] === undefined) {
            filteredUpdates[key] = value;
          }
        });
        fieldUpdates = filteredUpdates;
      }

      // Remove undefined/null values
      const cleanedUpdates = Object.fromEntries(
        Object.entries(fieldUpdates).filter(([_, value]) => value !== undefined && value !== null)
      );

      onSuccess?.(cleanedUpdates);
      return cleanedUpdates;
    } catch (error) {
      console.error('Error in auto-fill:', error);
      onError?.(error as Error);
      return {};
    }
  }, [
    enabled,
    overrideManualChanges,
    entityType,
    getAnimalAutoFillFields,
    getEmployeeAutoFillFields,
    getServiceAutoFillFields,
    getCustomerAutoFillFields,
    getInventoryItemAutoFillFields,
    getInventoryLocationAutoFillFields,
    onSuccess,
    onError
  ]);

  return {
    autoFillFields,
    enabled,
    entityType,
    manualOverride
  };
};

export default useEntityAutoFill; 