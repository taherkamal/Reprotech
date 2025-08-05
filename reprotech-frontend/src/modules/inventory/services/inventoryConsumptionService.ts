// Cross-Module Inventory Consumption Service
// Handles automatic stock deduction and cost tracking across all modules

export interface InventoryConsumptionRequest {
  procedureId: string;
  procedureType: string;
  module: 'MEDIA_PREPARATION' | 'REPRODUCTION' | 'GENOMIC' | 'FINANCE' | 'BIOBANK' | 'LABORATORY';
  performedBy: string;
  consumedItems: ConsumedItem[];
  notes?: string;
  batchId?: string; // For batch operations
  animalId?: string; // For animal-specific procedures
  clientId?: string; // For client billing
}

export interface ConsumedItem {
  itemId: string;
  batchId?: string; // Specific batch if required
  quantityConsumed: number;
  unitOfMeasure: string;
  consumptionType: 'DIRECT_USE' | 'PREPARATION' | 'WASTE' | 'TRANSFER' | 'EXPIRY';
  costPerUnit?: number; // Override default cost if needed
  notes?: string;
}

export interface InventoryConsumptionRecord {
  id: string;
  consumptionId: string; // Auto-generated IC-YYYY-NNNN
  procedureId: string;
  procedureType: string;
  module: string;
  consumptionDate: string;
  performedBy: string;
  consumedItems: ConsumedItemRecord[];
  totalCost: number;
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED';
  approvedBy?: string;
  approvalDate?: string;
  batchId?: string;
  animalId?: string;
  clientId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsumedItemRecord extends ConsumedItem {
  itemName: string;
  category: string;
  supplier: string;
  actualCostPerUnit: number;
  totalCost: number;
  stockBefore: number;
  stockAfter: number;
  batchNumber?: string;
  expiryDate?: string;
  qualityScore?: number; // For biological samples
}

export interface StockValidationResult {
  isValid: boolean;
  insufficientItems: InsufficientStockItem[];
  warnings: StockWarning[];
  totalEstimatedCost: number;
}

export interface InsufficientStockItem {
  itemId: string;
  itemName: string;
  requestedQuantity: number;
  availableQuantity: number;
  shortfall: number;
  unitOfMeasure: string;
}

export interface StockWarning {
  type: 'EXPIRY_WARNING' | 'LOW_STOCK' | 'QUALITY_CONCERN' | 'BATCH_MISMATCH';
  itemId: string;
  itemName: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface ModuleConsumptionSummary {
  module: string;
  totalConsumptions: number;
  totalCost: number;
  topConsumedItems: Array<{
    itemId: string;
    itemName: string;
    totalQuantity: number;
    totalCost: number;
    consumptionCount: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    consumptions: number;
    cost: number;
  }>;
}

export interface ProcedureCostAnalysis {
  procedureType: string;
  module: string;
  averageCost: number;
  minCost: number;
  maxCost: number;
  totalProcedures: number;
  costBreakdown: Array<{
    category: string;
    averageCost: number;
    percentage: number;
  }>;
  efficiency: {
    costPerUnit: number;
    wastePercentage: number;
    utilizationRate: number;
  };
}

class InventoryConsumptionService {
  private baseUrl = '/api/inventory/consumption';

  /**
   * Validate if sufficient stock is available for consumption
   */
  async validateStockAvailability(request: InventoryConsumptionRequest): Promise<StockValidationResult> {
    try {
      // Mock validation - in production, this would call the backend
      const mockItems = await this.getMockInventoryItems();
      const insufficientItems: InsufficientStockItem[] = [];
      const warnings: StockWarning[] = [];
      let totalEstimatedCost = 0;

      for (const item of request.consumedItems) {
        const inventoryItem = mockItems.find(inv => inv.id === item.itemId);
        if (!inventoryItem) {
          insufficientItems.push({
            itemId: item.itemId,
            itemName: 'Unknown Item',
            requestedQuantity: item.quantityConsumed,
            availableQuantity: 0,
            shortfall: item.quantityConsumed,
            unitOfMeasure: item.unitOfMeasure
          });
          continue;
        }

        const availableStock = inventoryItem.quantityInStock;
        const estimatedCost = item.quantityConsumed * (item.costPerUnit || inventoryItem.costPerUnit);
        totalEstimatedCost += estimatedCost;

        // Check stock availability
        if (availableStock < item.quantityConsumed) {
          insufficientItems.push({
            itemId: item.itemId,
            itemName: inventoryItem.itemName,
            requestedQuantity: item.quantityConsumed,
            availableQuantity: availableStock,
            shortfall: item.quantityConsumed - availableStock,
            unitOfMeasure: item.unitOfMeasure
          });
        }

        // Check for warnings
        if (availableStock - item.quantityConsumed < inventoryItem.minLevel) {
          warnings.push({
            type: 'LOW_STOCK',
            itemId: item.itemId,
            itemName: inventoryItem.itemName,
            message: `Stock will fall below minimum level (${inventoryItem.minLevel}) after consumption`,
            severity: 'WARNING'
          });
        }

        if (inventoryItem.expiryDate) {
          const daysToExpiry = this.getDaysUntilExpiry(inventoryItem.expiryDate);
          if (daysToExpiry < 30) {
            warnings.push({
              type: 'EXPIRY_WARNING',
              itemId: item.itemId,
              itemName: inventoryItem.itemName,
              message: `Item expires in ${daysToExpiry} days`,
              severity: daysToExpiry < 7 ? 'CRITICAL' : 'WARNING'
            });
          }
        }
      }

      return {
        isValid: insufficientItems.length === 0,
        insufficientItems,
        warnings,
        totalEstimatedCost
      };
    } catch (error) {
      console.error('Error validating stock availability:', error);
      throw error;
    }
  }

  /**
   * Process inventory consumption and deduct stock
   */
  async processConsumption(request: InventoryConsumptionRequest): Promise<InventoryConsumptionRecord> {
    try {
      // First validate stock availability
      const validation = await this.validateStockAvailability(request);
      if (!validation.isValid) {
        throw new Error(`Insufficient stock: ${validation.insufficientItems.map(item => 
          `${item.itemName} (need ${item.requestedQuantity}, have ${item.availableQuantity})`
        ).join(', ')}`);
      }

      const consumptionId = `IC-${new Date().getFullYear()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`;
      const mockItems = await this.getMockInventoryItems();
      
      const consumedItemRecords: ConsumedItemRecord[] = [];
      let totalCost = 0;

      for (const item of request.consumedItems) {
        const inventoryItem = mockItems.find(inv => inv.id === item.itemId);
        if (!inventoryItem) continue;

        const actualCostPerUnit = item.costPerUnit || inventoryItem.costPerUnit;
        const itemTotalCost = item.quantityConsumed * actualCostPerUnit;
        totalCost += itemTotalCost;

        const consumedRecord: ConsumedItemRecord = {
          ...item,
          itemName: inventoryItem.itemName,
          category: inventoryItem.category,
          supplier: inventoryItem.supplier,
          actualCostPerUnit,
          totalCost: itemTotalCost,
          stockBefore: inventoryItem.quantityInStock,
          stockAfter: inventoryItem.quantityInStock - item.quantityConsumed,
          batchNumber: inventoryItem.batchNumber,
          expiryDate: inventoryItem.expiryDate,
          qualityScore: inventoryItem.qualityScore
        };

        consumedItemRecords.push(consumedRecord);

        // In production, this would update the actual database
        console.log(`Deducted ${item.quantityConsumed} ${item.unitOfMeasure} of ${inventoryItem.itemName} for ${request.module} procedure`);
      }

      const consumptionRecord: InventoryConsumptionRecord = {
        id: Math.random().toString(36).substr(2, 9),
        consumptionId,
        procedureId: request.procedureId,
        procedureType: request.procedureType,
        module: request.module,
        consumptionDate: new Date().toISOString(),
        performedBy: request.performedBy,
        consumedItems: consumedItemRecords,
        totalCost,
        status: 'CONFIRMED',
        batchId: request.batchId,
        animalId: request.animalId,
        clientId: request.clientId,
        notes: request.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Log consumption for audit trail
      console.log('Inventory consumption processed:', consumptionRecord);

      return consumptionRecord;
    } catch (error) {
      console.error('Error processing consumption:', error);
      throw error;
    }
  }

  /**
   * Get consumption history for a specific module
   */
  async getModuleConsumptionHistory(module: string, startDate?: string, endDate?: string): Promise<InventoryConsumptionRecord[]> {
    try {
      // Mock consumption history
      return [
        {
          id: '1',
          consumptionId: 'IC-2025-0001',
          procedureId: 'PROC-001',
          procedureType: 'IVF Media Preparation',
          module: 'MEDIA_PREPARATION',
          consumptionDate: '2025-01-25T10:30:00Z',
          performedBy: 'Dr. Smith',
          consumedItems: [
            {
              itemId: 'item-001',
              quantityConsumed: 50,
              unitOfMeasure: 'mL',
              consumptionType: 'PREPARATION',
              itemName: 'DMEM Culture Medium',
              category: 'MEDIA',
              supplier: 'Life Technologies',
              actualCostPerUnit: 85.50,
              totalCost: 4275,
              stockBefore: 1000,
              stockAfter: 950
            }
          ],
          totalCost: 4275,
          status: 'CONFIRMED',
          animalId: 'RT-A-2001',
          createdAt: '2025-01-25T10:30:00Z',
          updatedAt: '2025-01-25T10:30:00Z'
        },
        {
          id: '2',
          consumptionId: 'IC-2025-0002',
          procedureId: 'PROC-002',
          procedureType: 'Embryo Transfer',
          module: 'REPRODUCTION',
          consumptionDate: '2025-01-25T14:15:00Z',
          performedBy: 'Dr. Johnson',
          consumedItems: [
            {
              itemId: 'item-002',
              quantityConsumed: 2,
              unitOfMeasure: 'straws',
              consumptionType: 'DIRECT_USE',
              itemName: 'Premium Semen Straws',
              category: 'BIOLOGICAL',
              supplier: 'Elite Genetics',
              actualCostPerUnit: 125.00,
              totalCost: 250,
              stockBefore: 100,
              stockAfter: 98,
              qualityScore: 9.2
            }
          ],
          totalCost: 250,
          status: 'CONFIRMED',
          animalId: 'RT-R-1505',
          clientId: 'CL-001',
          createdAt: '2025-01-25T14:15:00Z',
          updatedAt: '2025-01-25T14:15:00Z'
        }
      ];
    } catch (error) {
      console.error('Error getting consumption history:', error);
      throw error;
    }
  }

  /**
   * Get consumption summary by module
   */
  async getModuleConsumptionSummary(timeframe: 'week' | 'month' | 'quarter' | 'year'): Promise<ModuleConsumptionSummary[]> {
    try {
      // Mock consumption summary
      return [
        {
          module: 'MEDIA_PREPARATION',
          totalConsumptions: 45,
          totalCost: 12850.50,
          topConsumedItems: [
            {
              itemId: 'item-001',
              itemName: 'DMEM Culture Medium',
              totalQuantity: 2500,
              totalCost: 8550,
              consumptionCount: 23
            },
            {
              itemId: 'item-003',
              itemName: 'BSA Protein',
              totalQuantity: 150,
              totalCost: 2250,
              consumptionCount: 15
            }
          ],
          monthlyTrend: [
            { month: '2025-01', consumptions: 45, cost: 12850.50 },
            { month: '2024-12', consumptions: 38, cost: 11250.25 },
            { month: '2024-11', consumptions: 42, cost: 13150.75 }
          ]
        },
        {
          module: 'REPRODUCTION',
          totalConsumptions: 28,
          totalCost: 8950.75,
          topConsumedItems: [
            {
              itemId: 'item-002',
              itemName: 'Premium Semen Straws',
              totalQuantity: 56,
              totalCost: 7000,
              consumptionCount: 28
            },
            {
              itemId: 'item-004',
              itemName: 'Transfer Catheters',
              totalQuantity: 84,
              totalCost: 1260,
              consumptionCount: 28
            }
          ],
          monthlyTrend: [
            { month: '2025-01', consumptions: 28, cost: 8950.75 },
            { month: '2024-12', consumptions: 25, cost: 8125.50 },
            { month: '2024-11', consumptions: 31, cost: 9875.25 }
          ]
        },
        {
          module: 'GENOMIC',
          totalConsumptions: 18,
          totalCost: 15750.00,
          topConsumedItems: [
            {
              itemId: 'item-005',
              itemName: 'DNA Extraction Kit',
              totalQuantity: 36,
              totalCost: 14400,
              consumptionCount: 18
            },
            {
              itemId: 'item-006',
              itemName: 'PCR Reagents',
              totalQuantity: 180,
              totalCost: 1350,
              consumptionCount: 18
            }
          ],
          monthlyTrend: [
            { month: '2025-01', consumptions: 18, cost: 15750.00 },
            { month: '2024-12', consumptions: 15, cost: 13125.00 },
            { month: '2024-11', consumptions: 22, cost: 19250.00 }
          ]
        }
      ];
    } catch (error) {
      console.error('Error getting consumption summary:', error);
      throw error;
    }
  }

  /**
   * Analyze procedure costs based on consumption data
   */
  async analyzeProcedureCosts(procedureType?: string, module?: string): Promise<ProcedureCostAnalysis[]> {
    try {
      // Mock procedure cost analysis
      return [
        {
          procedureType: 'IVF Media Preparation',
          module: 'MEDIA_PREPARATION',
          averageCost: 285.50,
          minCost: 185.75,
          maxCost: 425.25,
          totalProcedures: 23,
          costBreakdown: [
            { category: 'Culture Media', averageCost: 175.25, percentage: 61.4 },
            { category: 'Supplements', averageCost: 85.50, percentage: 29.9 },
            { category: 'Consumables', averageCost: 24.75, percentage: 8.7 }
          ],
          efficiency: {
            costPerUnit: 285.50,
            wastePercentage: 3.2,
            utilizationRate: 96.8
          }
        },
        {
          procedureType: 'Embryo Transfer',
          module: 'REPRODUCTION',
          averageCost: 319.75,
          minCost: 250.00,
          maxCost: 450.00,
          totalProcedures: 28,
          costBreakdown: [
            { category: 'Semen/Embryos', averageCost: 200.00, percentage: 62.5 },
            { category: 'Consumables', averageCost: 75.25, percentage: 23.5 },
            { category: 'Medications', averageCost: 44.50, percentage: 14.0 }
          ],
          efficiency: {
            costPerUnit: 319.75,
            wastePercentage: 1.8,
            utilizationRate: 98.2
          }
        },
        {
          procedureType: 'DNA Extraction',
          module: 'GENOMIC',
          averageCost: 875.00,
          minCost: 750.00,
          maxCost: 1200.00,
          totalProcedures: 18,
          costBreakdown: [
            { category: 'Extraction Kits', averageCost: 650.00, percentage: 74.3 },
            { category: 'Reagents', averageCost: 150.00, percentage: 17.1 },
            { category: 'Consumables', averageCost: 75.00, percentage: 8.6 }
          ],
          efficiency: {
            costPerUnit: 875.00,
            wastePercentage: 5.5,
            utilizationRate: 94.5
          }
        }
      ];
    } catch (error) {
      console.error('Error analyzing procedure costs:', error);
      throw error;
    }
  }

  /**
   * Calculate estimated cost for a proposed consumption
   */
  async calculateEstimatedCost(consumedItems: ConsumedItem[]): Promise<number> {
    try {
      const mockItems = await this.getMockInventoryItems();
      let totalCost = 0;

      for (const item of consumedItems) {
        const inventoryItem = mockItems.find(inv => inv.id === item.itemId);
        if (inventoryItem) {
          const costPerUnit = item.costPerUnit || inventoryItem.costPerUnit;
          totalCost += item.quantityConsumed * costPerUnit;
        }
      }

      return totalCost;
    } catch (error) {
      console.error('Error calculating estimated cost:', error);
      throw error;
    }
  }

  /**
   * Create consumption records for specific module integrations
   */
  
  // Media Preparation Integration
  async processMediaPreparationConsumption(batchData: {
    batchId: string;
    formulaId: string;
    ingredients: Array<{
      itemId: string;
      quantityUsed: number;
      unit: string;
    }>;
    preparedBy: string;
    batchSize: number;
    targetVolume: number;
  }): Promise<InventoryConsumptionRecord> {
    const consumedItems: ConsumedItem[] = batchData.ingredients.map(ingredient => ({
      itemId: ingredient.itemId,
      quantityConsumed: ingredient.quantityUsed,
      unitOfMeasure: ingredient.unit,
      consumptionType: 'PREPARATION'
    }));

    const request: InventoryConsumptionRequest = {
      procedureId: batchData.batchId,
      procedureType: 'Media Preparation Batch',
      module: 'MEDIA_PREPARATION',
      performedBy: batchData.preparedBy,
      consumedItems,
      batchId: batchData.batchId,
      notes: `Prepared ${batchData.targetVolume}mL of media, batch size: ${batchData.batchSize}`
    };

    return this.processConsumption(request);
  }

  // Reproduction Module Integration
  async processReproductionConsumption(procedureData: {
    procedureId: string;
    procedureType: 'EMBRYO_TRANSFER' | 'AI' | 'IVF' | 'ICSI' | 'OPU';
    animalId: string;
    performedBy: string;
    clientId?: string;
    consumables: Array<{
      itemId: string;
      quantity: number;
      unit: string;
    }>;
  }): Promise<InventoryConsumptionRecord> {
    const consumedItems: ConsumedItem[] = procedureData.consumables.map(item => ({
      itemId: item.itemId,
      quantityConsumed: item.quantity,
      unitOfMeasure: item.unit,
      consumptionType: 'DIRECT_USE'
    }));

    const request: InventoryConsumptionRequest = {
      procedureId: procedureData.procedureId,
      procedureType: procedureData.procedureType,
      module: 'REPRODUCTION',
      performedBy: procedureData.performedBy,
      consumedItems,
      animalId: procedureData.animalId,
      clientId: procedureData.clientId,
      notes: `${procedureData.procedureType} procedure on animal ${procedureData.animalId}`
    };

    return this.processConsumption(request);
  }

  // Genomic Module Integration
  async processGenomicConsumption(labData: {
    workflowId: string;
    workflowType: 'DNA_EXTRACTION' | 'SNP_GENOTYPING' | 'PARENTAGE_TESTING' | 'GENOMIC_SELECTION';
    sampleIds: string[];
    performedBy: string;
    kitsAndReagents: Array<{
      itemId: string;
      quantity: number;
      unit: string;
      samplesProcessed: number;
    }>;
  }): Promise<InventoryConsumptionRecord> {
    const consumedItems: ConsumedItem[] = labData.kitsAndReagents.map(item => ({
      itemId: item.itemId,
      quantityConsumed: item.quantity,
      unitOfMeasure: item.unit,
      consumptionType: 'DIRECT_USE',
      notes: `Used for ${item.samplesProcessed} samples`
    }));

    const request: InventoryConsumptionRequest = {
      procedureId: labData.workflowId,
      procedureType: labData.workflowType,
      module: 'GENOMIC',
      performedBy: labData.performedBy,
      consumedItems,
      notes: `${labData.workflowType} workflow for ${labData.sampleIds.length} samples: ${labData.sampleIds.join(', ')}`
    };

    return this.processConsumption(request);
  }

  // Utility methods
  private async getMockInventoryItems(): Promise<any[]> {
    return [
      {
        id: 'item-001',
        itemName: 'DMEM Culture Medium',
        category: 'MEDIA',
        supplier: 'Life Technologies',
        quantityInStock: 1000,
        minLevel: 200,
        costPerUnit: 85.50,
        batchNumber: 'DM-240101-001',
        expiryDate: '2025-01-01'
      },
      {
        id: 'item-002',
        itemName: 'Premium Semen Straws',
        category: 'BIOLOGICAL',
        supplier: 'Elite Genetics',
        quantityInStock: 100,
        minLevel: 20,
        costPerUnit: 125.00,
        batchNumber: 'PS-240115-002',
        qualityScore: 9.2
      },
      {
        id: 'item-003',
        itemName: 'BSA Protein',
        category: 'SUPPLEMENT',
        supplier: 'Sigma-Aldrich',
        quantityInStock: 500,
        minLevel: 50,
        costPerUnit: 15.75,
        batchNumber: 'BSA-240201-003'
      },
      {
        id: 'item-004',
        itemName: 'Transfer Catheters',
        category: 'CONSUMABLE',
        supplier: 'Veterinary Supply Co',
        quantityInStock: 200,
        minLevel: 50,
        costPerUnit: 15.00,
        batchNumber: 'TC-240210-004'
      },
      {
        id: 'item-005',
        itemName: 'DNA Extraction Kit',
        category: 'KIT',
        supplier: 'Qiagen',
        quantityInStock: 50,
        minLevel: 10,
        costPerUnit: 400.00,
        batchNumber: 'DEK-240215-005',
        expiryDate: '2025-12-31'
      },
      {
        id: 'item-006',
        itemName: 'PCR Reagents',
        category: 'REAGENT',
        supplier: 'Thermo Fisher',
        quantityInStock: 300,
        minLevel: 50,
        costPerUnit: 7.50,
        batchNumber: 'PCR-240220-006',
        expiryDate: '2025-06-30'
      }
    ];
  }

  private getDaysUntilExpiry(expiryDate: string): number {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}

export const inventoryConsumptionService = new InventoryConsumptionService(); 