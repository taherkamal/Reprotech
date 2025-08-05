// Shared Inventory Integration Service
// Consolidates inventory integration services from multiple modules

// Core inventory types
export interface InventoryItem {
  id: string;
  itemName: string;
  category: string;
  unitOfMeasure: string;
  currentStock: number;
  minLevel: number;
  costPerUnit: number;
  // Chemical fields
  chemical_name?: string;
  cas_number?: string;
  molecular_weight?: number;
  density?: number;
  purity_percent?: number;
  stock_concentration?: {
    value: number;
    unit: string;
  };
  hazard_class?: 'Safe' | 'Toxic' | 'Irritant' | 'Corrosive' | 'Flammable' | 'Oxidizer';
  storage_temperature?: string;
  available_quantity?: number;
  is_base_media?: boolean;
  is_media_ingredient?: boolean;
  expiry_date?: string;
  solubility?: string;
  ph_range?: string;
  osmolarity_contribution?: number;
}

export interface ChemicalInventoryItem extends InventoryItem {
  chemical_name: string;
  cas_number: string;
  molecular_weight: number;
  density: number;
  purity_percent: number;
  stock_concentration: {
    value: number;
    unit: string;
  };
  hazard_class: 'Safe' | 'Toxic' | 'Irritant' | 'Corrosive' | 'Flammable' | 'Oxidizer';
  storage_temperature: string;
  available_quantity: number;
  is_base_media: boolean;
  is_media_ingredient: boolean;
  expiry_date: string;
  solubility: string;
  ph_range: string;
  osmolarity_contribution: number;
}

export interface StockDeduction {
  itemId: string;
  quantity: number;
  procedureId?: string;
  procedureType: string;
  animalId?: string;
  technician: string;
  notes?: string;
}

export interface ProcedureKit {
  id: string;
  name: string;
  description: string;
  procedureType: string;
  items: KitItem[];
  isActive: boolean;
  estimatedCost: number;
}

export interface KitItem {
  itemId: string;
  itemName: string;
  quantity: number;
  unitOfMeasure: string;
  isOptional: boolean;
  notes?: string;
}

export interface ProcedureTemplate {
  id: string;
  name: string;
  procedureType: string;
  defaultKit: ProcedureKit;
  variations: ProcedureKit[];
  species: string[];
  estimatedDuration: number; // minutes
  requiredStaff: string[];
}

export interface AutoDeductionResult {
  success: boolean;
  deductions: StockDeduction[];
  warnings: string[];
  errors: string[];
  totalCost: number;
  insufficientStock: KitItem[];
}

export interface ChemicalInventoryFilters {
  category?: string;
  hazardClass?: string;
  isMediaIngredient?: boolean;
  minStock?: number;
  searchTerm?: string;
}

export interface MediaIngredient {
  id: string;
  name: string;
  concentration: number;
  unit: string;
  category: 'base' | 'supplement' | 'growth_factor' | 'indicator' | 'buffer';
  isEssential: boolean;
  compatibleWith: string[];
  incompatibleWith: string[];
  storageConditions: string;
  shelfLife: number; // days
  supplier: string;
  catalogNumber: string;
  casNumber?: string;
  molecularWeight?: number;
  solubility: string;
  ph: number;
  osmolarity: number;
  notes?: string;
}

export interface MediaFormulation {
  id: string;
  name: string;
  description: string;
  category: 'base' | 'complete' | 'serum_free' | 'defined' | 'custom';
  species: string[];
  applicationTypes: string[];
  ingredients: MediaIngredient[];
  preparation: {
    steps: string[];
    equipment: string[];
    conditions: {
      temperature: number;
      ph: number;
      osmolarity: number;
    };
  };
  quality: {
    sterility: boolean;
    endotoxin: boolean;
    mycoplasma: boolean;
  };
  shelfLife: number; // days
  storageConditions: string;
  cost: number;
  volume: number; // ml
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export class InventoryIntegrationService {
  private static instance: InventoryIntegrationService;
  private baseUrl = '/api/inventory';

  private constructor() {
    // Private constructor for singleton pattern
  }

  static getInstance(): InventoryIntegrationService {
    if (!InventoryIntegrationService.instance) {
      InventoryIntegrationService.instance = new InventoryIntegrationService();
    }
    return InventoryIntegrationService.instance;
  }

  // Core inventory methods
  async getInventoryItems(filters?: any): Promise<InventoryItem[]> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      
      const response = await fetch(`${this.baseUrl}/items?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch inventory items: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching inventory items:', error);
      throw error;
    }
  }

  async getInventoryItem(itemId: string): Promise<InventoryItem | null> {
    try {
      const response = await fetch(`${this.baseUrl}/items/${itemId}`);
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Failed to fetch inventory item: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching inventory item:', error);
      throw error;
    }
  }

  async updateInventoryItem(itemId: string, updates: Partial<InventoryItem>): Promise<InventoryItem> {
    try {
      const response = await fetch(`${this.baseUrl}/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      if (!response.ok) {
        throw new Error(`Failed to update inventory item: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error updating inventory item:', error);
      throw error;
    }
  }

  async createInventoryItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
    try {
      const response = await fetch(`${this.baseUrl}/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
      });
      if (!response.ok) {
        throw new Error(`Failed to create inventory item: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating inventory item:', error);
      throw error;
    }
  }

  // Chemical inventory methods
  async getChemicalInventory(filters?: ChemicalInventoryFilters): Promise<ChemicalInventoryItem[]> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      
      const response = await fetch(`${this.baseUrl}/chemicals?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch chemical inventory: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching chemical inventory:', error);
      throw error;
    }
  }

  async searchChemicalsByCAS(casNumber: string): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/search/cas/${encodeURIComponent(casNumber)}`);
      if (!response.ok) {
        throw new Error(`Failed to search chemicals by CAS: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error searching chemicals by CAS:', error);
      throw error;
    }
  }

  async searchChemicalsByName(name: string): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/search/name/${encodeURIComponent(name)}`);
      if (!response.ok) {
        throw new Error(`Failed to search chemicals by name: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error searching chemicals by name:', error);
      throw error;
    }
  }

  async getMediaIngredients(): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/media-ingredients`);
      if (!response.ok) {
        throw new Error(`Failed to fetch media ingredients: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching media ingredients:', error);
      throw error;
    }
  }

  async getChemicalsByHazardClass(hazardClass: string): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/hazard-class/${encodeURIComponent(hazardClass)}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch chemicals by hazard class: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching chemicals by hazard class:', error);
      throw error;
    }
  }

  // Media formulation methods
  async getMediaFormulations(): Promise<MediaFormulation[]> {
    try {
      const response = await fetch(`${this.baseUrl}/media-formulations`);
      if (!response.ok) {
        throw new Error(`Failed to fetch media formulations: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching media formulations:', error);
      throw error;
    }
  }

  async getMediaFormulation(id: string): Promise<MediaFormulation | null> {
    try {
      const response = await fetch(`${this.baseUrl}/media-formulations/${id}`);
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Failed to fetch media formulation: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching media formulation:', error);
      throw error;
    }
  }

  async createMediaFormulation(formulation: Omit<MediaFormulation, 'id'>): Promise<MediaFormulation> {
    try {
      const response = await fetch(`${this.baseUrl}/media-formulations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formulation),
      });
      if (!response.ok) {
        throw new Error(`Failed to create media formulation: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating media formulation:', error);
      throw error;
    }
  }

  // Procedure kit methods
  async getProcedureTemplates(procedureType?: string): Promise<ProcedureTemplate[]> {
    try {
      const params = new URLSearchParams();
      if (procedureType) {
        params.append('procedureType', procedureType);
      }
      
      const response = await fetch(`${this.baseUrl}/procedure-templates?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch procedure templates: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching procedure templates:', error);
      throw error;
    }
  }

  async createProcedureTemplate(template: Omit<ProcedureTemplate, 'id'>): Promise<ProcedureTemplate> {
    try {
      const response = await fetch(`${this.baseUrl}/procedure-templates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(template),
      });
      if (!response.ok) {
        throw new Error(`Failed to create procedure template: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating procedure template:', error);
      throw error;
    }
  }

  async getProcedureKits(procedureType?: string): Promise<ProcedureKit[]> {
    try {
      const params = new URLSearchParams();
      if (procedureType) {
        params.append('procedureType', procedureType);
      }
      
      const response = await fetch(`${this.baseUrl}/procedure-kits?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch procedure kits: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching procedure kits:', error);
      throw error;
    }
  }

  async createProcedureKit(kit: Omit<ProcedureKit, 'id'>): Promise<ProcedureKit> {
    try {
      const response = await fetch(`${this.baseUrl}/procedure-kits`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(kit),
      });
      if (!response.ok) {
        throw new Error(`Failed to create procedure kit: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating procedure kit:', error);
      throw error;
    }
  }

  // Stock management methods
  async checkStockAvailability(items: KitItem[]): Promise<{
    available: boolean;
    insufficientItems: KitItem[];
    warnings: string[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/stock/check-availability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items }),
      });
      if (!response.ok) {
        throw new Error(`Failed to check stock availability: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error checking stock availability:', error);
      throw error;
    }
  }

  async performAutoDeduction(deductions: StockDeduction[]): Promise<AutoDeductionResult> {
    try {
      const response = await fetch(`${this.baseUrl}/stock/auto-deduction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deductions }),
      });
      if (!response.ok) {
        throw new Error(`Failed to perform auto deduction: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error performing auto deduction:', error);
      throw error;
    }
  }

  async deductForProcedure(
    procedureType: string,
    procedureId: string,
    kitId: string,
    technician: string,
    animalId?: string,
    customQuantities?: Record<string, number>
  ): Promise<AutoDeductionResult> {
    try {
      const response = await fetch(`${this.baseUrl}/stock/deduct-for-procedure`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          procedureType,
          procedureId,
          kitId,
          technician,
          animalId,
          customQuantities,
        }),
      });
      if (!response.ok) {
        throw new Error(`Failed to deduct for procedure: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error deducting for procedure:', error);
      throw error;
    }
  }

  async estimateProcedureCost(kitId: string): Promise<{
    totalCost: number;
    itemCosts: Array<{ itemId: string; itemName: string; quantity: number; unitCost: number; totalCost: number }>;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/cost-estimate/${kitId}`);
      if (!response.ok) {
        throw new Error(`Failed to estimate procedure cost: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error estimating procedure cost:', error);
      throw error;
    }
  }
}

// Create and export singleton instance
export const inventoryIntegrationService = InventoryIntegrationService.getInstance();

// Export default for backward compatibility
export default inventoryIntegrationService; 
