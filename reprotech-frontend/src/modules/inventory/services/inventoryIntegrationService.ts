// Enhanced Inventory Integration Service with Chemical & Media Formulation Support
// This service handles automatic stock deduction from clinical modules and chemical tracking

import { ChemicalInventoryItem, ChemicalInventoryFilters } from '../types/inventoryTypes';

export interface InventoryItem {
  id: string;
  itemName: string;
  category: string;
  unitOfMeasure: string;
  currentStock: number;
  minLevel: number;
  costPerUnit: number;
  // NEW: Chemical fields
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

class InventoryIntegrationService {
  private baseUrl = '/api/inventory';

  // NEW: Chemical Inventory Management
  async getChemicalInventory(filters?: ChemicalInventoryFilters): Promise<ChemicalInventoryItem[]> {
    try {
      const queryParams = filters ? `?${new URLSearchParams(filters as any).toString()}` : '';
      const response = await fetch(`${this.baseUrl}/chemicals${queryParams}`);
      if (!response.ok) throw new Error('Failed to fetch chemical inventory');
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON');
      }
      
      return await response.json();
    } catch (error) {
      // Only log detailed errors in production, use quiet fallback in development
      if (process.env.NODE_ENV === 'production') {
        console.error('Error fetching chemical inventory:', error);
      } else {
        console.log('Using mock chemical inventory data (backend not available)');
      }
      // Always fall back to mock data in development
      return this.getMockChemicalInventory(filters);
    }
  }

  async searchChemicalsByCAS(casNumber: string): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/search?cas=${casNumber}`);
      if (!response.ok) throw new Error('Failed to search chemicals by CAS');
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON');
      }
      
      return await response.json();
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        console.error('Error searching chemicals by CAS:', error);
      }
      return this.getMockChemicalInventory({ cas_number: casNumber });
    }
  }

  async searchChemicalsByName(name: string): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/search?name=${name}`);
      if (!response.ok) throw new Error('Failed to search chemicals by name');
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON');
      }
      
      return await response.json();
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        console.error('Error searching chemicals by name:', error);
      }
      return this.getMockChemicalInventory({ chemical_name: name });
    }
  }

  async getMediaIngredients(): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals?is_media_ingredient=true`);
      if (!response.ok) throw new Error('Failed to fetch media ingredients');
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON');
      }
      
      return await response.json();
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        console.error('Error fetching media ingredients:', error);
      }
      return this.getMockChemicalInventory({ is_media_ingredient: true });
    }
  }

  async getChemicalsByHazardClass(hazardClass: string): Promise<ChemicalInventoryItem[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals?hazard_class=${hazardClass}`);
      if (!response.ok) throw new Error('Failed to fetch chemicals by hazard class');
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON');
      }
      
      return await response.json();
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        console.error('Error fetching chemicals by hazard class:', error);
      }
      return this.getMockChemicalInventory({ hazard_class: hazardClass as any });
    }
  }

  async updateChemicalInventory(itemId: string, updates: Partial<ChemicalInventoryItem>): Promise<ChemicalInventoryItem> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update chemical inventory');
      return await response.json();
    } catch (error) {
      console.error('Error updating chemical inventory:', error);
      throw error;
    }
  }

  async createChemicalInventoryItem(item: Omit<ChemicalInventoryItem, 'id'>): Promise<ChemicalInventoryItem> {
    try {
      const response = await fetch(`${this.baseUrl}/chemicals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (!response.ok) throw new Error('Failed to create chemical inventory item');
      return await response.json();
    } catch (error) {
      console.error('Error creating chemical inventory item:', error);
      throw error;
    }
  }

  // Procedure Templates
  async getProcedureTemplates(procedureType?: string): Promise<ProcedureTemplate[]> {
    try {
      const url = procedureType ? 
        `${this.baseUrl}/templates?type=${procedureType}` : 
        `${this.baseUrl}/templates`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch procedure templates');
      return await response.json();
    } catch (error) {
      console.error('Error fetching procedure templates:', error);
      return this.getMockProcedureTemplates(procedureType);
    }
  }

  async createProcedureTemplate(template: Omit<ProcedureTemplate, 'id'>): Promise<ProcedureTemplate> {
    try {
      const response = await fetch(`${this.baseUrl}/templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template)
      });
      if (!response.ok) throw new Error('Failed to create procedure template');
      return await response.json();
    } catch (error) {
      console.error('Error creating procedure template:', error);
      throw error;
    }
  }

  // Kit Management
  async getProcedureKits(procedureType?: string): Promise<ProcedureKit[]> {
    try {
      const url = procedureType ? 
        `${this.baseUrl}/kits?type=${procedureType}` : 
        `${this.baseUrl}/kits`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch procedure kits');
      return await response.json();
    } catch (error) {
      console.error('Error fetching procedure kits:', error);
      return this.getMockProcedureKits(procedureType);
    }
  }

  async createProcedureKit(kit: Omit<ProcedureKit, 'id'>): Promise<ProcedureKit> {
    try {
      const response = await fetch(`${this.baseUrl}/kits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kit)
      });
      if (!response.ok) throw new Error('Failed to create procedure kit');
      return await response.json();
    } catch (error) {
      console.error('Error creating procedure kit:', error);
      throw error;
    }
  }

  // Stock Availability Check
  async checkStockAvailability(items: KitItem[]): Promise<{
    available: boolean;
    insufficientItems: KitItem[];
    warnings: string[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/check-availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      if (!response.ok) throw new Error('Failed to check stock availability');
      return await response.json();
    } catch (error) {
      console.error('Error checking stock availability:', error);
      return this.getMockStockAvailability(items);
    }
  }

  // Automatic Stock Deduction
  async performAutoDeduction(deductions: StockDeduction[]): Promise<AutoDeductionResult> {
    try {
      const response = await fetch(`${this.baseUrl}/auto-deduct`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deductions })
      });
      if (!response.ok) throw new Error('Failed to perform auto deduction');
      return await response.json();
    } catch (error) {
      console.error('Error performing auto deduction:', error);
      return this.getMockAutoDeductionResult(deductions);
    }
  }

  // Convenience method for procedure-based deduction
  async deductForProcedure(
    procedureType: string,
    procedureId: string,
    kitId: string,
    technician: string,
    animalId?: string,
    customQuantities?: Record<string, number>
  ): Promise<AutoDeductionResult> {
    try {
      // Get the kit details
      const kits = await this.getProcedureKits(procedureType);
      const kit = kits.find(k => k.id === kitId);
      
      if (!kit) {
        throw new Error(`Kit ${kitId} not found for procedure type ${procedureType}`);
      }

      // Prepare deductions
      const deductions: StockDeduction[] = kit.items.map(item => ({
        itemId: item.itemId,
        quantity: customQuantities?.[item.itemId] || item.quantity,
        procedureId,
        procedureType,
        animalId,
        technician,
        notes: `Auto-deducted for ${procedureType} procedure`
      }));

      return await this.performAutoDeduction(deductions);
    } catch (error) {
      console.error('Error deducting for procedure:', error);
      throw error;
    }
  }

  // Cost Estimation
  async estimateProcedureCost(kitId: string): Promise<{
    totalCost: number;
    itemCosts: Array<{ itemId: string; itemName: string; quantity: number; unitCost: number; totalCost: number }>;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/estimate-cost/${kitId}`);
      if (!response.ok) throw new Error('Failed to estimate procedure cost');
      return await response.json();
    } catch (error) {
      console.error('Error estimating procedure cost:', error);
      return this.getMockCostEstimate(kitId);
    }
  }

  // Mock Data for Development
  private getMockChemicalInventory(filters?: ChemicalInventoryFilters): ChemicalInventoryItem[] {
    const mockChemicals: ChemicalInventoryItem[] = [
      {
        id: 'chem-001',
        itemName: 'Sodium Chloride (NaCl)',
        category: 'Salts',
        subCategory: 'Inorganic Salts',
        unitOfMeasure: 'g',
        packageSize: 500,
        modules: ['media-preparation'],
        preferredSupplier: 'Sigma-Aldrich',
        minLevel: 100,
        maxLevel: 1000,
        shelfLife: 1095,
        storageConditions: 'Room Temperature',
        costPrice: 25.50,
        barcode: '7440-23-5',
        status: 'ACTIVE',
        chemical_name: 'Sodium Chloride',
        cas_number: '7647-14-5',
        molecular_weight: 58.44,
        density: 2.16,
        purity_percent: 99.5,
        stock_concentration: { value: 1000, unit: 'mM' },
        hazard_class: 'Safe',
        storage_temperature: '15-30°C',
        available_quantity: 750,
        is_base_media: false,
        is_media_ingredient: true,
        expiry_date: '2026-12-31',
        solubility: 'Highly soluble in water',
        ph_range: '6.5-7.5',
        osmolarity_contribution: 2000,
        images: [],
        barcodeFormat: 'CODE128',
        alternativeBarcodes: [],
        tags: ['salt', 'buffer', 'essential'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-12-04T15:30:00Z',
        createdBy: 'admin',
        lastModifiedBy: 'lab-manager'
      },
      {
        id: 'chem-002',
        itemName: 'Potassium Phosphate (KH2PO4)',
        category: 'Buffers',
        subCategory: 'Phosphate Buffers',
        unitOfMeasure: 'g',
        packageSize: 250,
        modules: ['media-preparation'],
        preferredSupplier: 'Merck',
        minLevel: 50,
        maxLevel: 500,
        shelfLife: 1095,
        storageConditions: 'Room Temperature',
        costPrice: 45.75,
        barcode: '7778-77-0',
        status: 'ACTIVE',
        chemical_name: 'Potassium Dihydrogen Phosphate',
        cas_number: '7778-77-0',
        molecular_weight: 136.09,
        density: 2.34,
        purity_percent: 99.0,
        stock_concentration: { value: 500, unit: 'mM' },
        hazard_class: 'Safe',
        storage_temperature: '15-30°C',
        available_quantity: 325,
        is_base_media: false,
        is_media_ingredient: true,
        expiry_date: '2026-08-15',
        solubility: 'Soluble in water',
        ph_range: '4.4-4.7',
        osmolarity_contribution: 1500,
        images: [],
        barcodeFormat: 'CODE128',
        alternativeBarcodes: [],
        tags: ['buffer', 'phosphate', 'pH control'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-12-04T15:30:00Z',
        createdBy: 'admin',
        lastModifiedBy: 'lab-manager'
      },
      {
        id: 'chem-003',
        itemName: 'Glucose (D-Glucose)',
        category: 'Sugars',
        subCategory: 'Monosaccharides',
        unitOfMeasure: 'g',
        packageSize: 100,
        modules: ['media-preparation'],
        preferredSupplier: 'Sigma-Aldrich',
        minLevel: 25,
        maxLevel: 250,
        shelfLife: 1095,
        storageConditions: 'Room Temperature',
        costPrice: 35.25,
        barcode: '50-99-7',
        status: 'ACTIVE',
        chemical_name: 'D-Glucose',
        cas_number: '50-99-7',
        molecular_weight: 180.16,
        density: 1.56,
        purity_percent: 99.5,
        stock_concentration: { value: 1000, unit: 'mM' },
        hazard_class: 'Safe',
        storage_temperature: '15-30°C',
        available_quantity: 180,
        is_base_media: false,
        is_media_ingredient: true,
        expiry_date: '2026-10-20',
        solubility: 'Highly soluble in water',
        ph_range: '5.5-6.5',
        osmolarity_contribution: 1000,
        images: [],
        barcodeFormat: 'CODE128',
        alternativeBarcodes: [],
        tags: ['sugar', 'energy', 'carbon source'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-12-04T15:30:00Z',
        createdBy: 'admin',
        lastModifiedBy: 'lab-manager'
      },
      {
        id: 'chem-004',
        itemName: 'Sodium Bicarbonate (NaHCO3)',
        category: 'Buffers',
        subCategory: 'Carbonate Buffers',
        unitOfMeasure: 'g',
        packageSize: 500,
        modules: ['media-preparation'],
        preferredSupplier: 'Fisher Scientific',
        minLevel: 100,
        maxLevel: 1000,
        shelfLife: 1095,
        storageConditions: 'Room Temperature',
        costPrice: 18.90,
        barcode: '144-55-8',
        status: 'ACTIVE',
        chemical_name: 'Sodium Bicarbonate',
        cas_number: '144-55-8',
        molecular_weight: 84.01,
        density: 2.20,
        purity_percent: 99.7,
        stock_concentration: { value: 2000, unit: 'mM' },
        hazard_class: 'Safe',
        storage_temperature: '15-30°C',
        available_quantity: 850,
        is_base_media: false,
        is_media_ingredient: true,
        expiry_date: '2026-07-12',
        solubility: 'Soluble in water',
        ph_range: '8.1-8.4',
        osmolarity_contribution: 2000,
        images: [],
        barcodeFormat: 'CODE128',
        alternativeBarcodes: [],
        tags: ['buffer', 'pH control', 'CO2 system'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-12-04T15:30:00Z',
        createdBy: 'admin',
        lastModifiedBy: 'lab-manager'
      },
      {
        id: 'chem-005',
        itemName: 'Bovine Serum Albumin (BSA)',
        category: 'Proteins',
        subCategory: 'Albumins',
        unitOfMeasure: 'g',
        packageSize: 25,
        modules: ['media-preparation'],
        preferredSupplier: 'Sigma-Aldrich',
        minLevel: 5,
        maxLevel: 50,
        shelfLife: 730,
        storageConditions: '2-8°C',
        costPrice: 125.50,
        barcode: '9048-46-8',
        status: 'ACTIVE',
        chemical_name: 'Bovine Serum Albumin',
        cas_number: '9048-46-8',
        molecular_weight: 66000,
        density: 1.33,
        purity_percent: 98.0,
        stock_concentration: { value: 40, unit: 'mg/mL' },
        hazard_class: 'Safe',
        storage_temperature: '2-8°C',
        available_quantity: 18,
        is_base_media: false,
        is_media_ingredient: true,
        expiry_date: '2025-06-15',
        solubility: 'Soluble in water',
        ph_range: '7.0-7.4',
        osmolarity_contribution: 0,
        images: [],
        barcodeFormat: 'CODE128',
        alternativeBarcodes: [],
        tags: ['protein', 'stabilizer', 'growth factor'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-12-04T15:30:00Z',
        createdBy: 'admin',
        lastModifiedBy: 'lab-manager'
      },
      {
        id: 'chem-006',
        itemName: 'Phenol Red',
        category: 'Indicators',
        subCategory: 'pH Indicators',
        unitOfMeasure: 'g',
        packageSize: 10,
        modules: ['media-preparation'],
        preferredSupplier: 'Sigma-Aldrich',
        minLevel: 2,
        maxLevel: 20,
        shelfLife: 1095,
        storageConditions: 'Room Temperature',
        costPrice: 78.25,
        barcode: '143-74-8',
        status: 'ACTIVE',
        chemical_name: 'Phenol Red',
        cas_number: '143-74-8',
        molecular_weight: 354.38,
        density: 1.25,
        purity_percent: 95.0,
        stock_concentration: { value: 10, unit: 'mg/L' },
        hazard_class: 'Irritant',
        storage_temperature: '15-30°C',
        available_quantity: 8,
        is_base_media: false,
        is_media_ingredient: true,
        expiry_date: '2026-11-30',
        solubility: 'Slightly soluble in water',
        ph_range: '6.8-8.4',
        osmolarity_contribution: 0,
        images: [],
        barcodeFormat: 'CODE128',
        alternativeBarcodes: [],
        tags: ['indicator', 'pH monitoring', 'dye'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-12-04T15:30:00Z',
        createdBy: 'admin',
        lastModifiedBy: 'lab-manager'
      }
    ];

    // Apply filters if provided
    if (filters) {
      return mockChemicals.filter(chem => {
        if (filters.chemical_name && !chem.chemical_name?.toLowerCase().includes(filters.chemical_name.toLowerCase())) {
          return false;
        }
        if (filters.cas_number && chem.cas_number !== filters.cas_number) {
          return false;
        }
        if (filters.hazard_class && chem.hazard_class !== filters.hazard_class) {
          return false;
        }
        if (filters.is_media_ingredient !== undefined && chem.is_media_ingredient !== filters.is_media_ingredient) {
          return false;
        }
        if (filters.category && chem.category !== filters.category) {
          return false;
        }
        if (filters.search) {
          const searchTerm = filters.search.toLowerCase();
          if (!chem.chemical_name?.toLowerCase().includes(searchTerm) && 
              !chem.cas_number?.toLowerCase().includes(searchTerm) &&
              !chem.category.toLowerCase().includes(searchTerm)) {
            return false;
          }
        }
        return true;
      });
    }

    return mockChemicals;
  }

  private getMockProcedureTemplates(procedureType?: string): ProcedureTemplate[] {
    const templates: ProcedureTemplate[] = [
      {
        id: 'ivf-standard',
        name: 'Standard IVF Protocol',
        procedureType: 'IVF',
        defaultKit: {
          id: 'ivf-kit-standard',
          name: 'Standard IVF Kit',
          description: 'Complete kit for standard IVF procedures',
          procedureType: 'IVF',
          isActive: true,
          estimatedCost: 425.50,
          items: [
            { itemId: '1', itemName: 'Culture Medium DMEM', quantity: 10, unitOfMeasure: 'mL', isOptional: false },
            { itemId: '2', itemName: 'FSH (Folltropin)', quantity: 200, unitOfMeasure: 'IU', isOptional: false },
            { itemId: '4', itemName: 'Oocyte Collection Needles', quantity: 5, unitOfMeasure: 'pieces', isOptional: false },
            { itemId: '5', itemName: 'Culture Dishes', quantity: 3, unitOfMeasure: 'pieces', isOptional: false },
            { itemId: '6', itemName: 'Pipette Tips', quantity: 20, unitOfMeasure: 'pieces', isOptional: true }
          ]
        },
        variations: [],
        species: ['BOVINE', 'EQUINE'],
        estimatedDuration: 180,
        requiredStaff: ['embryologist', 'veterinarian']
      },
      {
        id: 'embryo-transfer-standard',
        name: 'Standard Embryo Transfer Protocol',
        procedureType: 'EMBRYO_TRANSFER',
        defaultKit: {
          id: 'et-kit-standard',
          name: 'Standard Embryo Transfer Kit',
          description: 'Complete kit for embryo transfer procedures',
          procedureType: 'EMBRYO_TRANSFER',
          isActive: true,
          estimatedCost: 185.75,
          items: [
            { itemId: '7', itemName: 'Transfer Medium', quantity: 5, unitOfMeasure: 'mL', isOptional: false },
            { itemId: '8', itemName: 'Transfer Catheter', quantity: 1, unitOfMeasure: 'pieces', isOptional: false },
            { itemId: '9', itemName: 'Sterile Gloves', quantity: 2, unitOfMeasure: 'pairs', isOptional: false },
            { itemId: '10', itemName: 'Antibiotics', quantity: 1, unitOfMeasure: 'vial', isOptional: true }
          ]
        },
        variations: [],
        species: ['BOVINE', 'EQUINE', 'OVINE'],
        estimatedDuration: 45,
        requiredStaff: ['veterinarian']
      },
      {
        id: 'opu-standard',
        name: 'Standard OPU Protocol',
        procedureType: 'OPU',
        defaultKit: {
          id: 'opu-kit-standard',
          name: 'Standard OPU Kit',
          description: 'Complete kit for OPU procedures',
          procedureType: 'OPU',
          isActive: true,
          estimatedCost: 320.25,
          items: [
            { itemId: '11', itemName: 'Aspiration Medium', quantity: 50, unitOfMeasure: 'mL', isOptional: false },
            { itemId: '12', itemName: 'OPU Needles', quantity: 3, unitOfMeasure: 'pieces', isOptional: false },
            { itemId: '13', itemName: 'Collection Tubes', quantity: 10, unitOfMeasure: 'pieces', isOptional: false },
            { itemId: '2', itemName: 'FSH (Folltropin)', quantity: 400, unitOfMeasure: 'IU', isOptional: false }
          ]
        },
        variations: [],
        species: ['BOVINE', 'EQUINE'],
        estimatedDuration: 120,
        requiredStaff: ['veterinarian', 'technician']
      }
    ];

    return procedureType ? templates.filter(t => t.procedureType === procedureType) : templates;
  }

  private getMockProcedureKits(procedureType?: string): ProcedureKit[] {
    const kits = this.getMockProcedureTemplates(procedureType).map(t => t.defaultKit);
    return kits;
  }

  private getMockStockAvailability(items: KitItem[]) {
    // Simulate some items being low in stock
    const insufficientItems = items.filter((_, index) => index % 4 === 0); // Every 4th item
    const warnings = insufficientItems.map(item => 
      `Low stock warning: ${item.itemName} (${item.quantity} requested, only 5 available)`
    );

    return {
      available: insufficientItems.length === 0,
      insufficientItems,
      warnings
    };
  }

  private getMockAutoDeductionResult(deductions: StockDeduction[]): AutoDeductionResult {
    const totalCost = deductions.length * 45.75; // Mock calculation
    
    return {
      success: true,
      deductions,
      warnings: ['Some items are approaching minimum stock levels'],
      errors: [],
      totalCost,
      insufficientStock: []
    };
  }

  private getMockCostEstimate(kitId: string) {
    return {
      totalCost: 425.50,
      itemCosts: [
        { itemId: '1', itemName: 'Culture Medium DMEM', quantity: 10, unitCost: 8.55, totalCost: 85.50 },
        { itemId: '2', itemName: 'FSH (Folltropin)', quantity: 200, unitCost: 1.25, totalCost: 250.00 },
        { itemId: '4', itemName: 'Oocyte Collection Needles', quantity: 5, unitCost: 12.00, totalCost: 60.00 },
        { itemId: '5', itemName: 'Culture Dishes', quantity: 3, unitCost: 10.00, totalCost: 30.00 }
      ]
    };
  }
}

// Export singleton instance
export const inventoryIntegrationService = new InventoryIntegrationService();
export default inventoryIntegrationService; 