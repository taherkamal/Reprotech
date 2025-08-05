// Farm Management Service
// Comprehensive service for managing farms, yards, animal assignments, and transfers

import { 
  Farm, 
  Yard, 
  AnimalAssignment, 
  AnimalTransfer, 
  FarmType, 
  YardType, 
  FarmQueryOptions, 
  AnimalAssignmentQueryOptions, 
  TransferQueryOptions,
  FarmManagementResponse,
  PaginatedResponse,
  FarmStatistics,
  YardStatistics,
  FarmPerformanceMetrics,
  AnimalPerformanceMetrics,
  WeightRecord,
  MilkProductionRecord,
  AnimalManagementPlan,
  FarmIntegrationData
} from '../shared/types/farmManagement';

class FarmManagementService {
  private baseUrl = '/api/farm-management';

  // ============================================================================
  // FARM MANAGEMENT OPERATIONS
  // ============================================================================

  async getFarms(options?: FarmQueryOptions): Promise<FarmManagementResponse<PaginatedResponse<Farm>>> {
    try {
      // Mock implementation - replace with actual API call
      const mockFarms = this.generateMockFarms();
      const filteredFarms = this.filterFarms(mockFarms, options);
      
      return {
        success: true,
        data: {
          items: filteredFarms,
          pagination: {
            page: options?.page || 1,
            limit: options?.limit || 10,
            total: filteredFarms.length,
            totalPages: Math.ceil(filteredFarms.length / (options?.limit || 10)),
            hasNext: (options?.page || 1) < Math.ceil(filteredFarms.length / (options?.limit || 10)),
            hasPrevious: (options?.page || 1) > 1
          }
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch farms',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getFarmById(farmId: string): Promise<FarmManagementResponse<Farm>> {
    try {
      const mockFarms = this.generateMockFarms();
      const farm = mockFarms.find(f => f.id === farmId);
      
      if (!farm) {
        return {
          success: false,
          error: 'Farm not found',
          timestamp: new Date().toISOString()
        };
      }

      return {
        success: true,
        data: farm,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch farm',
        timestamp: new Date().toISOString()
      };
    }
  }

  async createFarm(farmData: Omit<Farm, 'id' | 'createdAt' | 'updatedAt'>): Promise<FarmManagementResponse<Farm>> {
    try {
      const newFarm: Farm = {
        ...farmData,
        id: `farm_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Mock implementation - replace with actual API call
      return {
        success: true,
        data: newFarm,
        message: 'Farm created successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create farm',
        timestamp: new Date().toISOString()
      };
    }
  }

  async updateFarm(farmId: string, farmData: Partial<Farm>): Promise<FarmManagementResponse<Farm>> {
    try {
      // Mock implementation - replace with actual API call
      const updatedFarm: Farm = {
        ...farmData,
        id: farmId,
        updatedAt: new Date().toISOString()
      } as Farm;

      return {
        success: true,
        data: updatedFarm,
        message: 'Farm updated successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update farm',
        timestamp: new Date().toISOString()
      };
    }
  }

  async deleteFarm(farmId: string): Promise<FarmManagementResponse<void>> {
    try {
      // Mock implementation - replace with actual API call
      return {
        success: true,
        message: 'Farm deleted successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete farm',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // YARD MANAGEMENT OPERATIONS
  // ============================================================================

  async getYards(farmId?: string): Promise<FarmManagementResponse<Yard[]>> {
    try {
      const mockYards = this.generateMockYards();
      const filteredYards = farmId ? mockYards.filter(y => y.farmId === farmId) : mockYards;

      return {
        success: true,
        data: filteredYards,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch yards',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getYardById(yardId: string): Promise<FarmManagementResponse<Yard>> {
    try {
      const mockYards = this.generateMockYards();
      const yard = mockYards.find(y => y.id === yardId);

      if (!yard) {
        return {
          success: false,
          error: 'Yard not found',
          timestamp: new Date().toISOString()
        };
      }

      return {
        success: true,
        data: yard,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch yard',
        timestamp: new Date().toISOString()
      };
    }
  }

  async createYard(yardData: Omit<Yard, 'id' | 'createdAt' | 'updatedAt'>): Promise<FarmManagementResponse<Yard>> {
    try {
      const newYard: Yard = {
        ...yardData,
        id: `yard_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return {
        success: true,
        data: newYard,
        message: 'Yard created successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create yard',
        timestamp: new Date().toISOString()
      };
    }
  }

  async updateYard(yardId: string, yardData: Partial<Yard>): Promise<FarmManagementResponse<Yard>> {
    try {
      const updatedYard: Yard = {
        ...yardData,
        id: yardId,
        updatedAt: new Date().toISOString()
      } as Yard;

      return {
        success: true,
        data: updatedYard,
        message: 'Yard updated successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update yard',
        timestamp: new Date().toISOString()
      };
    }
  }

  async deleteYard(yardId: string): Promise<FarmManagementResponse<void>> {
    try {
      return {
        success: true,
        message: 'Yard deleted successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete yard',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // ANIMAL ASSIGNMENT OPERATIONS
  // ============================================================================

  async getAnimalAssignments(options?: AnimalAssignmentQueryOptions): Promise<FarmManagementResponse<PaginatedResponse<AnimalAssignment>>> {
    try {
      const mockAssignments = this.generateMockAssignments();
      const filteredAssignments = this.filterAssignments(mockAssignments, options);

      return {
        success: true,
        data: {
          items: filteredAssignments,
          pagination: {
            page: options?.page || 1,
            limit: options?.limit || 10,
            total: filteredAssignments.length,
            totalPages: Math.ceil(filteredAssignments.length / (options?.limit || 10)),
            hasNext: (options?.page || 1) < Math.ceil(filteredAssignments.length / (options?.limit || 10)),
            hasPrevious: (options?.page || 1) > 1
          }
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch animal assignments',
        timestamp: new Date().toISOString()
      };
    }
  }

  async assignAnimalToFarm(
    animalId: string,
    farmId: string,
    yardId: string,
    managementPlan: AnimalManagementPlan
  ): Promise<FarmManagementResponse<AnimalAssignment>> {
    try {
      const assignment: AnimalAssignment = {
        id: `assignment_${Date.now()}`,
        animalId,
        animalName: `Animal ${animalId}`,
        animalInternalNumber: `INT-${Date.now()}`,
        species: 'BOVINE',
        farmId,
        farmName: `Farm ${farmId}`,
        yardId,
        yardName: `Yard ${yardId}`,
        assignmentDate: new Date().toISOString(),
        assignmentPurpose: 'FATTENING',
        managementPlan,
        status: 'ASSIGNED',
        performanceMetrics: {
          weightHistory: [],
          healthScore: 85,
          diseaseEvents: [],
          treatmentCosts: 0,
          feedCosts: 0,
          veterinaryCosts: 0,
          totalCosts: 0,
          estimatedValue: 0
        },
        assignedBy: 'system',
        assignedByName: 'System Admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return {
        success: true,
        data: assignment,
        message: 'Animal assigned successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to assign animal',
        timestamp: new Date().toISOString()
      };
    }
  }

  async updateAnimalAssignment(
    assignmentId: string,
    updateData: Partial<AnimalAssignment>
  ): Promise<FarmManagementResponse<AnimalAssignment>> {
    try {
      const updatedAssignment: AnimalAssignment = {
        ...updateData,
        id: assignmentId,
        updatedAt: new Date().toISOString()
      } as AnimalAssignment;

      return {
        success: true,
        data: updatedAssignment,
        message: 'Animal assignment updated successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update animal assignment',
        timestamp: new Date().toISOString()
      };
    }
  }

  async removeAnimalFromFarm(
    assignmentId: string,
    removalReason: string
  ): Promise<FarmManagementResponse<void>> {
    try {
      return {
        success: true,
        message: 'Animal removed from farm successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove animal from farm',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // ANIMAL TRANSFER OPERATIONS
  // ============================================================================

  async getAnimalTransfers(options?: TransferQueryOptions): Promise<FarmManagementResponse<PaginatedResponse<AnimalTransfer>>> {
    try {
      const mockTransfers = this.generateMockTransfers();
      const filteredTransfers = this.filterTransfers(mockTransfers, options);

      return {
        success: true,
        data: {
          items: filteredTransfers,
          pagination: {
            page: options?.page || 1,
            limit: options?.limit || 10,
            total: filteredTransfers.length,
            totalPages: Math.ceil(filteredTransfers.length / (options?.limit || 10)),
            hasNext: (options?.page || 1) < Math.ceil(filteredTransfers.length / (options?.limit || 10)),
            hasPrevious: (options?.page || 1) > 1
          }
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch animal transfers',
        timestamp: new Date().toISOString()
      };
    }
  }

  async createAnimalTransfer(transferData: Omit<AnimalTransfer, 'id' | 'createdAt' | 'updatedAt'>): Promise<FarmManagementResponse<AnimalTransfer>> {
    try {
      const newTransfer: AnimalTransfer = {
        ...transferData,
        id: `transfer_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return {
        success: true,
        data: newTransfer,
        message: 'Animal transfer created successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create animal transfer',
        timestamp: new Date().toISOString()
      };
    }
  }

  async updateTransferStatus(
    transferId: string,
    status: 'PENDING' | 'APPROVED' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'
  ): Promise<FarmManagementResponse<AnimalTransfer>> {
    try {
      const mockTransfers = this.generateMockTransfers();
      const transfer = mockTransfers.find(t => t.id === transferId);

      if (!transfer) {
        return {
          success: false,
          error: 'Transfer not found',
          timestamp: new Date().toISOString()
        };
      }

      const updatedTransfer: AnimalTransfer = {
        ...transfer,
        status,
        updatedAt: new Date().toISOString()
      };

      return {
        success: true,
        data: updatedTransfer,
        message: 'Transfer status updated successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update transfer status',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // PERFORMANCE TRACKING OPERATIONS
  // ============================================================================

  async recordAnimalWeight(
    animalId: string,
    weightRecord: Omit<WeightRecord, 'id'>
  ): Promise<FarmManagementResponse<WeightRecord>> {
    try {
      const newRecord: WeightRecord = {
        ...weightRecord,
        id: `weight_${Date.now()}`
      };

      return {
        success: true,
        data: newRecord,
        message: 'Weight recorded successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to record weight',
        timestamp: new Date().toISOString()
      };
    }
  }

  async recordMilkProduction(
    animalId: string,
    milkRecord: Omit<MilkProductionRecord, 'id'>
  ): Promise<FarmManagementResponse<MilkProductionRecord>> {
    try {
      const newRecord: MilkProductionRecord = {
        ...milkRecord,
        id: `milk_${Date.now()}`
      };

      return {
        success: true,
        data: newRecord,
        message: 'Milk production recorded successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to record milk production',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getAnimalPerformanceMetrics(animalId: string): Promise<FarmManagementResponse<AnimalPerformanceMetrics>> {
    try {
      const mockMetrics: AnimalPerformanceMetrics = {
        weightHistory: [
          {
            id: 'weight_1',
            date: '2025-01-01',
            weight: 450,
            recordedBy: 'technician1',
            method: 'SCALE'
          },
          {
            id: 'weight_2',
            date: '2025-01-15',
            weight: 465,
            recordedBy: 'technician1',
            method: 'SCALE'
          }
        ],
        averageDailyGain: 1.2,
        healthScore: 88,
        diseaseEvents: [],
        treatmentCosts: 150,
        feedCosts: 2500,
        veterinaryCosts: 300,
        totalCosts: 2950,
        estimatedValue: 15000,
        profitability: 12050,
        feedConversionRatio: 6.5
      };

      return {
        success: true,
        data: mockMetrics,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch performance metrics',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // STATISTICS AND ANALYTICS
  // ============================================================================

  async getFarmStatistics(): Promise<FarmManagementResponse<FarmStatistics>> {
    try {
      const mockStats: FarmStatistics = {
        totalFarms: 15,
        activeFarms: 12,
        totalAnimals: 2847,
        occupancyRate: 78.5,
        averagePerformance: 82.3,
        topPerformingFarms: ['Farm A', 'Farm B', 'Farm C'],
        lowPerformingFarms: ['Farm X', 'Farm Y'],
        recentTransfers: 23,
        pendingTransfers: 5
      };

      return {
        success: true,
        data: mockStats,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch farm statistics',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getYardStatistics(): Promise<FarmManagementResponse<YardStatistics>> {
    try {
      const mockStats: YardStatistics = {
        totalYards: 45,
        activeYards: 38,
        averageOccupancy: 72.8,
        capacityUtilization: 85.2,
        yardsByType: {
          'FATTENING': 18,
          'MILKING': 12,
          'BREEDING': 8,
          'HOLDING': 5,
          'QUARANTINE': 2
        },
        performanceByType: {
          'FATTENING': 78.5,
          'MILKING': 82.3,
          'BREEDING': 88.7,
          'HOLDING': 65.2,
          'QUARANTINE': 70.0
        }
      };

      return {
        success: true,
        data: mockStats,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch yard statistics',
        timestamp: new Date().toISOString()
      };
    }
  }

  async getFarmPerformanceMetrics(farmId: string): Promise<FarmManagementResponse<FarmPerformanceMetrics>> {
    try {
      const mockMetrics: FarmPerformanceMetrics = {
        occupancyRate: 82.5,
        averageStayDuration: 180,
        turnoverRate: 2.3,
        averageDailyGain: 1.4,
        feedConversionRatio: 6.8,
        mortalityRate: 1.2,
        revenuePerAnimal: 18500,
        costPerAnimal: 12800,
        profitMargin: 30.8,
        laborEfficiency: 85.6,
        equipmentUtilization: 78.2,
        feedEfficiency: 82.9,
        healthScore: 88,
        qualityGrade: 'A',
        customerSatisfaction: 92,
        lastUpdated: new Date().toISOString(),
        reportingPeriod: '2025-01',
        trendAnalysis: {
          weightGainTrend: 'IMPROVING',
          profitabilityTrend: 'STABLE',
          healthTrend: 'IMPROVING',
          efficiencyTrend: 'IMPROVING'
        }
      };

      return {
        success: true,
        data: mockMetrics,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch farm performance metrics',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // INTEGRATION OPERATIONS
  // ============================================================================

  async getFarmIntegrationData(): Promise<FarmManagementResponse<FarmIntegrationData>> {
    try {
      const mockData: FarmIntegrationData = {
        animalProfiles: {
          'animal_1': {
            currentAssignment: {} as AnimalAssignment,
            performanceHistory: [],
            transferHistory: []
          }
        },
        economicData: {
          'farm_1': {
            totalRevenue: 250000,
            totalCosts: 180000,
            profitability: 70000,
            costBreakdown: {
              feed: 120000,
              veterinary: 25000,
              labor: 20000,
              maintenance: 10000,
              utilities: 5000
            }
          }
        },
        inventoryData: {
          'farm_1': {
            feedInventory: {
              'hay': 2500,
              'grain': 1800,
              'concentrate': 850
            },
            medicationInventory: {
              'antibiotic_a': 25,
              'vitamin_supplement': 45
            },
            equipmentInventory: {
              'feeding_equipment': 15,
              'milking_equipment': 8
            }
          }
        },
        reproductionData: {
          'animal_1': {
            reproductiveStatus: 'ACTIVE',
            breedingEvents: ['event_1', 'event_2'],
            pregnancyStatus: 'OPEN',
            lastBreedingDate: '2024-12-15'
          }
        }
      };

      return {
        success: true,
        data: mockData,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch integration data',
        timestamp: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  private generateMockFarms(): Farm[] {
    return [
      {
        id: 'farm_1',
        farmId: 'FM-2025-001',
        name: 'Al-Wijdan Dairy Farm',
        location: 'Riyadh, Saudi Arabia',
        farmType: 'MILKING',
        description: 'Premium dairy farm specializing in Holstein cattle',
        totalCapacity: 500,
        currentOccupancy: 380,
        maxCapacityPerSpecies: {
          'BOVINE': 500,
          'CAPRINE': 0
        },
        managerId: 'manager_1',
        managerName: 'Ahmed Al-Rashid',
        supervisorIds: ['supervisor_1', 'supervisor_2'],
        establishedDate: '2020-03-15',
        operationalStatus: 'ACTIVE',
        coordinates: {
          latitude: 24.7136,
          longitude: 46.6753
        },
        facilities: [
          {
            id: 'facility_1',
            name: 'Milking Parlor A',
            facilityType: 'MILKING_PARLOR',
            capacity: 50,
            condition: 'EXCELLENT',
            lastMaintenanceDate: '2024-12-01',
            nextMaintenanceDate: '2025-03-01',
            equipment: [
              {
                id: 'equipment_1',
                name: 'Automated Milking System',
                equipmentType: 'MILKING_EQUIPMENT',
                model: 'DeLaval VMS V300',
                serialNumber: 'VMS-2024-001',
                purchaseDate: '2024-01-15',
                warrantyExpiry: '2027-01-15',
                operationalStatus: 'OPERATIONAL'
              }
            ]
          }
        ],
        performanceMetrics: {
          occupancyRate: 76.0,
          averageStayDuration: 365,
          turnoverRate: 1.2,
          averageDailyGain: 0.8,
          feedConversionRatio: 5.5,
          mortalityRate: 0.8,
          revenuePerAnimal: 25000,
          costPerAnimal: 18000,
          profitMargin: 28.0,
          laborEfficiency: 88.5,
          equipmentUtilization: 92.3,
          feedEfficiency: 85.7,
          healthScore: 92,
          qualityGrade: 'A',
          customerSatisfaction: 95,
          lastUpdated: new Date().toISOString(),
          reportingPeriod: '2025-01',
          trendAnalysis: {
            weightGainTrend: 'STABLE',
            profitabilityTrend: 'IMPROVING',
            healthTrend: 'IMPROVING',
            efficiencyTrend: 'IMPROVING'
          }
        },
        linkedCustomers: ['customer_1', 'customer_2'],
        linkedVeterinarians: ['vet_1', 'vet_2'],
        createdAt: '2020-03-15T10:00:00Z',
        updatedAt: new Date().toISOString(),
        createdBy: 'admin_1',
        lastModifiedBy: 'manager_1',
        notes: 'State-of-the-art dairy facility with automated systems'
      },
      {
        id: 'farm_2',
        farmId: 'FM-2025-002',
        name: 'Desert Fattening Ranch',
        location: 'Al-Kharj, Saudi Arabia',
        farmType: 'FATTENING',
        description: 'Large-scale fattening operation for beef cattle',
        totalCapacity: 800,
        currentOccupancy: 650,
        maxCapacityPerSpecies: {
          'BOVINE': 800,
          'OVINE': 0
        },
        managerId: 'manager_2',
        managerName: 'Omar Al-Mutairi',
        supervisorIds: ['supervisor_3', 'supervisor_4'],
        establishedDate: '2019-09-01',
        operationalStatus: 'ACTIVE',
        coordinates: {
          latitude: 24.1500,
          longitude: 47.7000
        },
        facilities: [
          {
            id: 'facility_2',
            name: 'Feeding Barn A',
            facilityType: 'BARN',
            capacity: 200,
            condition: 'GOOD',
            lastMaintenanceDate: '2024-11-15',
            nextMaintenanceDate: '2025-02-15',
            equipment: [
              {
                id: 'equipment_2',
                name: 'Automated Feeding System',
                equipmentType: 'FEEDING_EQUIPMENT',
                model: 'Lely Vector',
                serialNumber: 'VECTOR-2023-005',
                purchaseDate: '2023-05-20',
                warrantyExpiry: '2026-05-20',
                operationalStatus: 'OPERATIONAL'
              }
            ]
          }
        ],
        performanceMetrics: {
          occupancyRate: 81.25,
          averageStayDuration: 120,
          turnoverRate: 3.0,
          averageDailyGain: 1.6,
          feedConversionRatio: 6.2,
          mortalityRate: 1.5,
          revenuePerAnimal: 18000,
          costPerAnimal: 12000,
          profitMargin: 33.3,
          laborEfficiency: 82.1,
          equipmentUtilization: 85.4,
          feedEfficiency: 78.9,
          healthScore: 85,
          qualityGrade: 'A',
          customerSatisfaction: 88,
          lastUpdated: new Date().toISOString(),
          reportingPeriod: '2025-01',
          trendAnalysis: {
            weightGainTrend: 'IMPROVING',
            profitabilityTrend: 'STABLE',
            healthTrend: 'STABLE',
            efficiencyTrend: 'IMPROVING'
          }
        },
        linkedCustomers: ['customer_3', 'customer_4'],
        linkedVeterinarians: ['vet_3'],
        createdAt: '2019-09-01T08:00:00Z',
        updatedAt: new Date().toISOString(),
        createdBy: 'admin_1',
        lastModifiedBy: 'manager_2',
        notes: 'High-capacity fattening facility with excellent growth rates'
      }
    ];
  }

  private generateMockYards(): Yard[] {
    return [
      {
        id: 'yard_1',
        yardId: 'YD-2025-001',
        name: 'Milking Yard A',
        farmId: 'farm_1',
        yardType: 'MILKING',
        description: 'Primary milking facility for lactating cows',
        capacity: 100,
        currentOccupancy: 85,
        speciesRestrictions: ['BOVINE'],
        area: 2500,
        dimensions: {
          length: 50,
          width: 50,
          height: 5
        },
        environmentalControls: {
          temperature: {
            min: 18,
            max: 24,
            current: 21
          },
          humidity: {
            min: 40,
            max: 60,
            current: 55
          },
          ventilation: 'MECHANICAL'
        },
        feedingSchedule: [
          {
            id: 'feed_1',
            feedType: 'TMR (Total Mixed Ration)',
            feedingTimes: ['06:00', '14:00', '22:00'],
            quantityPerAnimal: 25,
            specialInstructions: 'Fresh feed only, monitor intake',
            isActive: true
          }
        ],
        waterSystems: [
          {
            id: 'water_1',
            systemType: 'AUTOMATIC',
            capacity: 5000,
            qualityLastChecked: '2025-01-10',
            maintenanceSchedule: 'Weekly',
            isOperational: true
          }
        ],
        createdAt: '2020-03-15T10:30:00Z',
        updatedAt: new Date().toISOString(),
        isActive: true,
        notes: 'High-producing dairy yard with automated systems'
      },
      {
        id: 'yard_2',
        yardId: 'YD-2025-002',
        name: 'Fattening Pen B',
        farmId: 'farm_2',
        yardType: 'FATTENING',
        description: 'Open-air fattening pen for finishing cattle',
        capacity: 150,
        currentOccupancy: 120,
        speciesRestrictions: ['BOVINE'],
        area: 4000,
        dimensions: {
          length: 80,
          width: 50,
          height: 0
        },
        environmentalControls: {
          temperature: {
            min: 15,
            max: 35,
            current: 28
          },
          humidity: {
            min: 30,
            max: 70,
            current: 45
          },
          ventilation: 'NATURAL'
        },
        feedingSchedule: [
          {
            id: 'feed_2',
            feedType: 'High-energy concentrate',
            feedingTimes: ['07:00', '19:00'],
            quantityPerAnimal: 8,
            specialInstructions: 'Gradual increase in concentrate',
            isActive: true
          }
        ],
        waterSystems: [
          {
            id: 'water_2',
            systemType: 'TROUGH',
            capacity: 3000,
            qualityLastChecked: '2025-01-12',
            maintenanceSchedule: 'Daily',
            isOperational: true
          }
        ],
        createdAt: '2019-09-01T09:00:00Z',
        updatedAt: new Date().toISOString(),
        isActive: true,
        notes: 'Optimized for rapid weight gain and feed efficiency'
      }
    ];
  }

  private generateMockAssignments(): AnimalAssignment[] {
    return [
      {
        id: 'assignment_1',
        animalId: 'animal_1',
        animalName: 'Dairy Queen 001',
        animalInternalNumber: 'INT-2025-001',
        species: 'BOVINE',
        farmId: 'farm_1',
        farmName: 'Al-Wijdan Dairy Farm',
        yardId: 'yard_1',
        yardName: 'Milking Yard A',
        assignmentDate: '2024-11-01',
        expectedDuration: 300,
        assignmentPurpose: 'MILKING',
        managementPlan: {
          targetMilkProduction: 35,
          feedingPlan: {
            feedType: 'TMR',
            dailyQuantity: 25,
            feedingTimes: ['06:00', '14:00', '22:00'],
            supplements: ['Mineral mix', 'Vitamin D3']
          },
          healthPlan: {
            regularCheckups: ['2025-02-01', '2025-04-01'],
            vaccinationSchedule: ['2025-03-15'],
            treatmentHistory: []
          },
          milkingSchedule: {
            milkingTimes: ['05:00', '13:00', '21:00'],
            targetYield: 35,
            qualityStandards: ['SCC <200,000', 'Protein >3.2%', 'Fat >3.5%']
          }
        },
        status: 'ASSIGNED',
        performanceMetrics: {
          weightHistory: [
            {
              id: 'weight_1',
              date: '2024-11-01',
              weight: 580,
              recordedBy: 'technician_1',
              method: 'SCALE'
            }
          ],
          milkProduction: [
            {
              id: 'milk_1',
              date: '2025-01-14',
              milkingTime: '05:00',
              volume: 12.5,
              quality: {
                fatPercentage: 3.8,
                proteinPercentage: 3.4,
                lactosePercentage: 4.7,
                somaticCellCount: 150000,
                bacterialCount: 15000,
                temperature: 4.2,
                pH: 6.7,
                grade: 'A'
              },
              recordedBy: 'milker_1'
            }
          ],
          averageDailyMilk: 32.5,
          healthScore: 92,
          diseaseEvents: [],
          treatmentCosts: 0,
          feedCosts: 4500,
          veterinaryCosts: 200,
          totalCosts: 4700,
          estimatedValue: 28000,
          profitability: 23300,
          costPerLiter: 0.38
        },
        assignedBy: 'manager_1',
        assignedByName: 'Ahmed Al-Rashid',
        createdAt: '2024-11-01T08:00:00Z',
        updatedAt: new Date().toISOString(),
        notes: 'High-producing dairy cow with excellent health record'
      }
    ];
  }

  private generateMockTransfers(): AnimalTransfer[] {
    return [
      {
        id: 'transfer_1',
        transferId: 'TR-2025-001',
        animalId: 'animal_1',
        animalName: 'Beef Bull 001',
        animalInternalNumber: 'INT-2025-002',
        species: 'BOVINE',
        transferType: 'FARM_TO_FARM',
        transferDate: '2025-01-15',
        transferTime: '10:00',
        fromFarmId: 'farm_2',
        fromFarmName: 'Desert Fattening Ranch',
        fromYardId: 'yard_2',
        fromYardName: 'Fattening Pen B',
        toFarmId: 'farm_1',
        toFarmName: 'Al-Wijdan Dairy Farm',
        toYardId: 'yard_1',
        toYardName: 'Milking Yard A',
        transferReason: 'Breeding program transfer',
        approvedBy: 'manager_1',
        approvedByName: 'Ahmed Al-Rashid',
        executedBy: 'technician_1',
        executedByName: 'Mohammed Al-Harbi',
        transferDocuments: [
          {
            id: 'doc_1',
            documentType: 'HEALTH_CERTIFICATE',
            documentNumber: 'HC-2025-001',
            issueDate: '2025-01-14',
            expiryDate: '2025-01-29',
            issuedBy: 'Dr. Sarah Al-Zahrani',
            filePath: '/documents/health_certificates/HC-2025-001.pdf'
          }
        ],
        healthCertificates: ['HC-2025-001'],
        status: 'COMPLETED',
        createdAt: '2025-01-10T14:30:00Z',
        updatedAt: '2025-01-15T11:00:00Z',
        notes: 'Successful transfer for breeding program'
      }
    ];
  }

  private filterFarms(farms: Farm[], options?: FarmQueryOptions): Farm[] {
    if (!options) return farms;

    return farms.filter(farm => {
      if (options.farmType && farm.farmType !== options.farmType) return false;
      if (options.operationalStatus && farm.operationalStatus !== options.operationalStatus) return false;
      if (options.managerId && farm.managerId !== options.managerId) return false;
      if (options.location && !farm.location.toLowerCase().includes(options.location.toLowerCase())) return false;
      
      if (options.capacity) {
        if (farm.totalCapacity < options.capacity.min || farm.totalCapacity > options.capacity.max) return false;
      }
      
      if (options.occupancyRate) {
        const occupancy = (farm.currentOccupancy / farm.totalCapacity) * 100;
        if (occupancy < options.occupancyRate.min || occupancy > options.occupancyRate.max) return false;
      }

      return true;
    });
  }

  private filterAssignments(assignments: AnimalAssignment[], options?: AnimalAssignmentQueryOptions): AnimalAssignment[] {
    if (!options) return assignments;

    return assignments.filter(assignment => {
      if (options.farmId && assignment.farmId !== options.farmId) return false;
      if (options.yardId && assignment.yardId !== options.yardId) return false;
      if (options.species && assignment.species !== options.species) return false;
      if (options.assignmentPurpose && assignment.assignmentPurpose !== options.assignmentPurpose) return false;
      if (options.status && assignment.status !== options.status) return false;

      return true;
    });
  }

  private filterTransfers(transfers: AnimalTransfer[], options?: TransferQueryOptions): AnimalTransfer[] {
    if (!options) return transfers;

    return transfers.filter(transfer => {
      if (options.transferType && transfer.transferType !== options.transferType) return false;
      if (options.status && transfer.status !== options.status) return false;
      if (options.fromFarmId && transfer.fromFarmId !== options.fromFarmId) return false;
      if (options.toFarmId && transfer.toFarmId !== options.toFarmId) return false;
      if (options.animalId && transfer.animalId !== options.animalId) return false;

      return true;
    });
  }
}

// Export singleton instance
export const farmManagementService = new FarmManagementService();
export default farmManagementService; 