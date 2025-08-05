// Storage Layout Service for Biobank Module
// Phase 1: Foundation & Architecture

import { 
  StorageLayout, 
  StorageLayoutFormData,
  StorageConfiguration,
  StoragePosition,
  StorageGoblet,
  StorageCanister,
  StorageOccupancy,
  BiobankApiResponse,
  PaginatedResponse
} from '../types/biobankTypes';

class StorageLayoutService {
  private baseUrl = '/api/biobank/storage-layouts';

  // ===== LAYOUT MANAGEMENT =====

  /**
   * Get all storage layouts
   */
  async getStorageLayouts(filters?: {
    tankId?: string;
    isActive?: boolean;
    isTemplate?: boolean;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<StorageLayout>> {
    try {
      // Mock data for development
      const mockLayouts = this.generateMockLayouts();
      
      // Apply filters
      let filteredLayouts = mockLayouts;
      if (filters?.tankId) {
        filteredLayouts = filteredLayouts.filter(layout => 
          layout.tankId === filters.tankId
        );
      }
      if (filters?.isActive !== undefined) {
        filteredLayouts = filteredLayouts.filter(layout => 
          layout.isActive === filters.isActive
        );
      }
      if (filters?.isTemplate !== undefined) {
        filteredLayouts = filteredLayouts.filter(layout => 
          layout.isTemplate === filters.isTemplate
        );
      }
      if (filters?.search) {
        filteredLayouts = filteredLayouts.filter(layout => 
          layout.layoutName.toLowerCase().includes(filters.search!.toLowerCase()) ||
          layout.tankNumber.toLowerCase().includes(filters.search!.toLowerCase())
        );
      }

      // Pagination
      const page = filters?.page || 1;
      const pageSize = filters?.pageSize || 10;
      const startIndex = (page - 1) * pageSize;
      const paginatedData = filteredLayouts.slice(startIndex, startIndex + pageSize);

      return {
        data: paginatedData,
        total: filteredLayouts.length,
        page,
        pageSize,
        totalPages: Math.ceil(filteredLayouts.length / pageSize)
      };
    } catch (error) {
      console.error('Error fetching storage layouts:', error);
      throw error;
    }
  }

  /**
   * Get a specific storage layout by ID
   */
  async getStorageLayoutById(id: string): Promise<StorageLayout> {
    try {
      const layouts = this.generateMockLayouts();
      const layout = layouts.find(l => l.id === id);
      
      if (!layout) {
        throw new Error(`Storage layout with ID ${id} not found`);
      }
      
      return layout;
    } catch (error) {
      console.error('Error fetching storage layout:', error);
      throw error;
    }
  }

  /**
   * Get storage layout by tank ID
   */
  async getStorageLayoutByTankId(tankId: string): Promise<StorageLayout | null> {
    try {
      const layouts = this.generateMockLayouts();
      return layouts.find(l => l.tankId === tankId && l.isActive) || null;
    } catch (error) {
      console.error('Error fetching storage layout by tank ID:', error);
      throw error;
    }
  }

  /**
   * Create a new storage layout
   */
  async createStorageLayout(layoutData: StorageLayoutFormData): Promise<StorageLayout> {
    try {
      const newLayout: StorageLayout = {
        id: this.generateId(),
        layoutName: layoutData.layoutName,
        tankId: layoutData.tankId,
        tankNumber: `Tank-${layoutData.tankId}`,
        facilityLocation: layoutData.facilityLocation,
        configuration: this.generateStorageConfiguration(layoutData),
        capacityPerLevel: {
          canistersPerTank: layoutData.canistersPerTank,
          gobletsPerCanister: layoutData.gobletsPerCanister,
          unitsPerGoblet: layoutData.unitsPerGoblet,
          totalCapacity: layoutData.canistersPerTank * layoutData.gobletsPerCanister * layoutData.unitsPerGoblet
        },
        currentOccupancy: {
          unitsStored: 0,
          utilizationPercentage: 0,
          availablePositions: layoutData.canistersPerTank * layoutData.gobletsPerCanister * layoutData.unitsPerGoblet
        },
        visualMap: this.generateVisualMap(layoutData),
        createdBy: 'current-user-id',
        createdByName: 'Current User',
        isActive: true,
        isTemplate: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // In real implementation, make API call to create layout
      console.log('Creating storage layout:', newLayout);
      
      return newLayout;
    } catch (error) {
      console.error('Error creating storage layout:', error);
      throw error;
    }
  }

  /**
   * Update an existing storage layout
   */
  async updateStorageLayout(id: string, layoutData: Partial<StorageLayoutFormData>): Promise<StorageLayout> {
    try {
      const existingLayout = await this.getStorageLayoutById(id);
      
      const updatedLayout: StorageLayout = {
        ...existingLayout,
        ...layoutData,
        updatedAt: new Date().toISOString()
      };

      // In real implementation, make API call to update layout
      console.log('Updating storage layout:', updatedLayout);
      
      return updatedLayout;
    } catch (error) {
      console.error('Error updating storage layout:', error);
      throw error;
    }
  }

  /**
   * Delete a storage layout
   */
  async deleteStorageLayout(id: string): Promise<void> {
    try {
      // In real implementation, make API call to delete layout
      console.log('Deleting storage layout:', id);
    } catch (error) {
      console.error('Error deleting storage layout:', error);
      throw error;
    }
  }

  // ===== POSITION MANAGEMENT =====

  /**
   * Get available positions in a storage layout
   */
  async getAvailablePositions(layoutId: string, sampleType?: string): Promise<StoragePosition[]> {
    try {
      const layout = await this.getStorageLayoutById(layoutId);
      const availablePositions: StoragePosition[] = [];

      // Iterate through all levels, canisters, and goblets to find available positions
      layout.configuration.levels.forEach(level => {
        level.canisters.forEach(canister => {
          if (canister.isActive) {
            canister.goblets.forEach(goblet => {
              if (goblet.status === 'available' || goblet.status === 'partial') {
                // Check if goblet allows this sample type
                if (!sampleType || goblet.sampleTypesAllowed.includes(sampleType as any)) {
                  goblet.positions.forEach(position => {
                    if (!position.isOccupied) {
                      availablePositions.push(position);
                    }
                  });
                }
              }
            });
          }
        });
      });

      return availablePositions;
    } catch (error) {
      console.error('Error fetching available positions:', error);
      throw error;
    }
  }

  /**
   * Reserve positions for a batch of units
   */
  async reservePositions(layoutId: string, unitCount: number, sampleType: string, reservedFor: string): Promise<StoragePosition[]> {
    try {
      const availablePositions = await this.getAvailablePositions(layoutId, sampleType);
      
      if (availablePositions.length < unitCount) {
        throw new Error(`Not enough available positions. Requested: ${unitCount}, Available: ${availablePositions.length}`);
      }

      // Reserve the first 'unitCount' positions
      const reservedPositions = availablePositions.slice(0, unitCount).map(position => ({
        ...position,
        isOccupied: true,
        reservedFor,
        assignedDate: new Date().toISOString()
      }));

      // In real implementation, make API call to reserve positions
      console.log('Reserving positions:', reservedPositions);
      
      return reservedPositions;
    } catch (error) {
      console.error('Error reserving positions:', error);
      throw error;
    }
  }

  /**
   * Assign a unit to a specific position
   */
  async assignUnitToPosition(layoutId: string, positionAddress: string, unitId: string, sampleType: string): Promise<StoragePosition> {
    try {
      const layout = await this.getStorageLayoutById(layoutId);
      
      // Find the position by address
      let targetPosition: StoragePosition | null = null;
      
      layout.configuration.levels.forEach(level => {
        level.canisters.forEach(canister => {
          canister.goblets.forEach(goblet => {
            goblet.positions.forEach(position => {
              if (position.fullAddress === positionAddress) {
                targetPosition = position;
              }
            });
          });
        });
      });

      if (!targetPosition) {
        throw new Error(`Position with address ${positionAddress} not found`);
      }

      if (targetPosition.isOccupied) {
        throw new Error(`Position ${positionAddress} is already occupied`);
      }

      // Assign the unit
      const updatedPosition: StoragePosition = {
        ...targetPosition,
        isOccupied: true,
        unitId,
        sampleType,
        assignedDate: new Date().toISOString()
      };

      // In real implementation, make API call to assign unit
      console.log('Assigning unit to position:', updatedPosition);
      
      return updatedPosition;
    } catch (error) {
      console.error('Error assigning unit to position:', error);
      throw error;
    }
  }

  /**
   * Remove unit from position
   */
  async removeUnitFromPosition(layoutId: string, positionAddress: string): Promise<StoragePosition> {
    try {
      const layout = await this.getStorageLayoutById(layoutId);
      
      // Find and clear the position
      let targetPosition: StoragePosition | null = null;
      
      layout.configuration.levels.forEach(level => {
        level.canisters.forEach(canister => {
          canister.goblets.forEach(goblet => {
            goblet.positions.forEach(position => {
              if (position.fullAddress === positionAddress) {
                targetPosition = position;
              }
            });
          });
        });
      });

      if (!targetPosition) {
        throw new Error(`Position with address ${positionAddress} not found`);
      }

      // Clear the position
      const clearedPosition: StoragePosition = {
        ...targetPosition,
        isOccupied: false,
        unitId: undefined,
        sampleType: undefined,
        assignedDate: undefined,
        reservedFor: undefined
      };

      // In real implementation, make API call to clear position
      console.log('Removing unit from position:', clearedPosition);
      
      return clearedPosition;
    } catch (error) {
      console.error('Error removing unit from position:', error);
      throw error;
    }
  }

  // ===== UTILITY METHODS =====

  /**
   * Get storage occupancy data for visualization
   */
  async getStorageOccupancy(layoutId: string): Promise<StorageOccupancy> {
    try {
      const layout = await this.getStorageLayoutById(layoutId);
      const utilization = await this.getStorageUtilization(layoutId);
      
      return {
        layoutId,
        totalCapacity: utilization.totalCapacity,
        occupiedPositions: utilization.unitsStored,
        availablePositions: utilization.availablePositions,
        utilizationPercentage: utilization.utilizationPercentage,
        lastUpdated: new Date().toISOString(),
        occupancyByContainer: utilization.utilizationByGoblet.map(goblet => ({
          containerId: goblet.gobletAddress,
          containerType: 'goblet',
          capacity: goblet.capacity,
          occupied: goblet.occupied,
          utilizationPercentage: goblet.utilizationPercentage,
          status: goblet.status
        }))
      };
    } catch (error) {
      console.error('Error getting storage occupancy:', error);
      throw error;
    }
  }

  /**
   * Get storage utilization statistics
   */
  async getStorageUtilization(layoutId: string): Promise<{
    totalCapacity: number;
    unitsStored: number;
    utilizationPercentage: number;
    availablePositions: number;
    utilizationByGoblet: Array<{
      gobletAddress: string;
      capacity: number;
      occupied: number;
      utilizationPercentage: number;
      status: string;
    }>;
  }> {
    try {
      const layout = await this.getStorageLayoutById(layoutId);
      
      let totalCapacity = 0;
      let unitsStored = 0;
      const utilizationByGoblet: Array<{
        gobletAddress: string;
        capacity: number;
        occupied: number;
        utilizationPercentage: number;
        status: string;
      }> = [];

      layout.configuration.levels.forEach(level => {
        level.canisters.forEach(canister => {
          canister.goblets.forEach(goblet => {
            const occupiedPositions = goblet.positions.filter(p => p.isOccupied).length;
            const capacity = goblet.capacity;
            const utilizationPercentage = (occupiedPositions / capacity) * 100;
            
            totalCapacity += capacity;
            unitsStored += occupiedPositions;
            
            utilizationByGoblet.push({
              gobletAddress: `${layout.tankNumber}-Canister-${canister.canisterNumber}-Goblet-${goblet.gobletNumber}`,
              capacity,
              occupied: occupiedPositions,
              utilizationPercentage,
              status: goblet.status
            });
          });
        });
      });

      const overallUtilizationPercentage = totalCapacity > 0 ? (unitsStored / totalCapacity) * 100 : 0;

      return {
        totalCapacity,
        unitsStored,
        utilizationPercentage: overallUtilizationPercentage,
        availablePositions: totalCapacity - unitsStored,
        utilizationByGoblet
      };
    } catch (error) {
      console.error('Error calculating storage utilization:', error);
      throw error;
    }
  }

  /**
   * Search for units in storage
   */
  async searchUnitsInStorage(layoutId: string, searchCriteria: {
    unitId?: string;
    sampleType?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<Array<{
    position: StoragePosition;
    gobletInfo: {
      gobletNumber: number;
      canisterNumber: number;
      levelNumber: number;
    };
  }>> {
    try {
      const layout = await this.getStorageLayoutById(layoutId);
      const results: Array<{
        position: StoragePosition;
        gobletInfo: {
          gobletNumber: number;
          canisterNumber: number;
          levelNumber: number;
        };
      }> = [];

      layout.configuration.levels.forEach(level => {
        level.canisters.forEach(canister => {
          canister.goblets.forEach(goblet => {
            goblet.positions.forEach(position => {
              if (position.isOccupied) {
                let matches = true;

                if (searchCriteria.unitId && position.unitId !== searchCriteria.unitId) {
                  matches = false;
                }
                if (searchCriteria.sampleType && position.sampleType !== searchCriteria.sampleType) {
                  matches = false;
                }
                if (searchCriteria.dateFrom && position.assignedDate) {
                  if (new Date(position.assignedDate) < new Date(searchCriteria.dateFrom)) {
                    matches = false;
                  }
                }
                if (searchCriteria.dateTo && position.assignedDate) {
                  if (new Date(position.assignedDate) > new Date(searchCriteria.dateTo)) {
                    matches = false;
                  }
                }

                if (matches) {
                  results.push({
                    position,
                    gobletInfo: {
                      gobletNumber: goblet.gobletNumber,
                      canisterNumber: canister.canisterNumber,
                      levelNumber: level.levelNumber
                    }
                  });
                }
              }
            });
          });
        });
      });

      return results;
    } catch (error) {
      console.error('Error searching units in storage:', error);
      throw error;
    }
  }

  // ===== HELPER METHODS =====

  private generateMockLayouts(): StorageLayout[] {
    return [
      {
        id: '1',
        layoutName: 'Standard LN2 Tank Layout',
        tankId: 'LN2-001',
        tankNumber: 'LN2-001',
        facilityLocation: 'Main Laboratory - Section A',
        configuration: {
          tankType: 'LN2',
          levels: [
            {
              levelNumber: 1,
              levelName: 'Level 1',
              canisters: this.generateMockCanisters(6, 8, 100)
            }
          ],
          naming: {
            tankPrefix: 'LN2',
            canisterPrefix: 'CAN',
            gobletPrefix: 'GOB',
            positionPrefix: 'POS'
          },
          rules: {
            maxUnitsPerGoblet: 100,
            allowMixedSampleTypes: false,
            reservedPositions: []
          }
        },
        capacityPerLevel: {
          canistersPerTank: 6,
          gobletsPerCanister: 8,
          unitsPerGoblet: 100,
          totalCapacity: 4800
        },
        currentOccupancy: {
          unitsStored: 3600,
          utilizationPercentage: 75,
          availablePositions: 1200
        },
        visualMap: {
          tankDimensions: {
            width: 600,
            height: 800,
            depth: 600
          },
          canisterPositions: [],
          colorCoding: {
            available: '#10B981',
            occupied: '#EF4444',
            reserved: '#F59E0B',
            maintenance: '#6B7280'
          },
          visualStyle: '2D'
        },
        createdBy: 'admin',
        createdByName: 'System Administrator',
        isActive: true,
        isTemplate: false,
        createdAt: '2024-01-15T08:00:00Z',
        updatedAt: '2025-01-25T10:30:00Z'
      },
      {
        id: '2',
        layoutName: 'Field Unit Compact Layout',
        tankId: 'LN2-002',
        tankNumber: 'LN2-002',
        facilityLocation: 'Field Laboratory - Mobile Unit',
        configuration: {
          tankType: 'LN2',
          levels: [
            {
              levelNumber: 1,
              levelName: 'Level 1',
              canisters: this.generateMockCanisters(4, 6, 50)
            }
          ],
          naming: {
            tankPrefix: 'LN2',
            canisterPrefix: 'CAN',
            gobletPrefix: 'GOB',
            positionPrefix: 'POS'
          },
          rules: {
            maxUnitsPerGoblet: 50,
            allowMixedSampleTypes: true,
            reservedPositions: []
          }
        },
        capacityPerLevel: {
          canistersPerTank: 4,
          gobletsPerCanister: 6,
          unitsPerGoblet: 50,
          totalCapacity: 1200
        },
        currentOccupancy: {
          unitsStored: 900,
          utilizationPercentage: 75,
          availablePositions: 300
        },
        visualMap: {
          tankDimensions: {
            width: 400,
            height: 600,
            depth: 400
          },
          canisterPositions: [],
          colorCoding: {
            available: '#10B981',
            occupied: '#EF4444',
            reserved: '#F59E0B',
            maintenance: '#6B7280'
          },
          visualStyle: '2D'
        },
        createdBy: 'field-tech',
        createdByName: 'Field Technician',
        isActive: true,
        isTemplate: false,
        createdAt: '2024-02-01T10:00:00Z',
        updatedAt: '2025-01-20T14:15:00Z'
      }
    ];
  }

  private generateMockCanisters(canisterCount: number, gobletsPerCanister: number, unitsPerGoblet: number): StorageCanister[] {
    const canisters: StorageCanister[] = [];
    
    for (let c = 1; c <= canisterCount; c++) {
      const goblets: StorageGoblet[] = [];
      
      for (let g = 1; g <= gobletsPerCanister; g++) {
        const positions: StoragePosition[] = [];
        
        for (let p = 1; p <= unitsPerGoblet; p++) {
          positions.push({
            positionNumber: p,
            positionName: `Position-${p}`,
            fullAddress: `Tank-LN2-001-Canister-${c}-Goblet-${g}-Position-${p}`,
            isOccupied: Math.random() > 0.3, // 70% occupancy rate
            unitId: Math.random() > 0.3 ? `unit-${c}-${g}-${p}` : undefined,
            sampleType: Math.random() > 0.3 ? ['semen', 'oocyte', 'embryo'][Math.floor(Math.random() * 3)] : undefined,
            assignedDate: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : undefined
          });
        }

        const occupiedCount = positions.filter(p => p.isOccupied).length;
        let status: 'available' | 'partial' | 'full' | 'reserved' | 'maintenance' = 'available';
        
        if (occupiedCount === unitsPerGoblet) {
          status = 'full';
        } else if (occupiedCount > 0) {
          status = 'partial';
        }

        goblets.push({
          gobletNumber: g,
          gobletName: `Goblet-${g}`,
          positions,
          capacity: unitsPerGoblet,
          currentOccupancy: occupiedCount,
          sampleTypesAllowed: ['semen', 'oocyte', 'embryo', 'fibroblast'],
          temperatureZone: 'LN2',
          status
        });
      }

      canisters.push({
        canisterNumber: c,
        canisterName: `Canister-${c}`,
        goblets,
        isActive: true,
        maintenanceDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
      });
    }
    
    return canisters;
  }

  private generateStorageConfiguration(layoutData: StorageLayoutFormData): StorageConfiguration {
    return {
      tankType: layoutData.tankType,
      levels: [
        {
          levelNumber: 1,
          levelName: 'Level 1',
          canisters: this.generateMockCanisters(
            layoutData.canistersPerTank,
            layoutData.gobletsPerCanister,
            layoutData.unitsPerGoblet
          )
        }
      ],
      naming: {
        tankPrefix: layoutData.tankType,
        canisterPrefix: 'CAN',
        gobletPrefix: 'GOB',
        positionPrefix: 'POS'
      },
      rules: {
        maxUnitsPerGoblet: layoutData.unitsPerGoblet,
        allowMixedSampleTypes: layoutData.allowMixedSampleTypes,
        reservedPositions: []
      }
    };
  }

  private generateVisualMap(layoutData: StorageLayoutFormData): any {
    return {
      tankDimensions: {
        width: 500,
        height: 700,
        depth: 500
      },
      canisterPositions: [],
      colorCoding: {
        available: '#10B981',
        occupied: '#EF4444',
        reserved: '#F59E0B',
        maintenance: '#6B7280'
      },
      visualStyle: layoutData.visualStyle
    };
  }

  private generateId(): string {
    return `layout-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const storageLayoutService = new StorageLayoutService();
export default storageLayoutService; 