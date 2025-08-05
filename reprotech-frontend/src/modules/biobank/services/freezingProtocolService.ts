// Freezing Protocol Service for Biobank Module
// Phase 1: Foundation & Architecture

import { 
  FreezingProtocol, 
  ProtocolFormData, 
  ProtocolPerformance, 
  BiobankApiResponse,
  PaginatedResponse
} from '../types/biobankTypes';

class FreezingProtocolService {
  private baseUrl = '/api/biobank/protocols';

  // ===== PROTOCOL MANAGEMENT =====

  /**
   * Get all freezing protocols with filtering and pagination
   */
  async getProtocols(filters?: {
    sampleType?: string;
    species?: string;
    category?: string;
    isActive?: boolean;
    isRecommended?: boolean;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<FreezingProtocol>> {
    try {
      // Mock data for development - replace with actual API call
      const mockProtocols = this.generateMockProtocols();
      
      // Apply filters
      let filteredProtocols = mockProtocols;
      if (filters?.sampleType) {
        filteredProtocols = filteredProtocols.filter(p => 
          p.sampleTypes.includes(filters.sampleType as any)
        );
      }
      if (filters?.species) {
        filteredProtocols = filteredProtocols.filter(p => 
          p.species.includes(filters.species!)
        );
      }
      if (filters?.category) {
        filteredProtocols = filteredProtocols.filter(p => 
          p.category === filters.category
        );
      }
      if (filters?.isActive !== undefined) {
        filteredProtocols = filteredProtocols.filter(p => 
          p.isActive === filters.isActive
        );
      }
      if (filters?.search) {
        filteredProtocols = filteredProtocols.filter(p => 
          p.protocolName.toLowerCase().includes(filters.search!.toLowerCase()) ||
          p.description.toLowerCase().includes(filters.search!.toLowerCase())
        );
      }

      // Pagination
      const page = filters?.page || 1;
      const pageSize = filters?.pageSize || 10;
      const startIndex = (page - 1) * pageSize;
      const paginatedData = filteredProtocols.slice(startIndex, startIndex + pageSize);

      return {
        data: paginatedData,
        total: filteredProtocols.length,
        page,
        pageSize,
        totalPages: Math.ceil(filteredProtocols.length / pageSize)
      };
    } catch (error) {
      console.error('Error fetching protocols:', error);
      throw error;
    }
  }

  /**
   * Get a specific protocol by ID
   */
  async getProtocolById(id: string): Promise<FreezingProtocol> {
    try {
      const protocols = this.generateMockProtocols();
      const protocol = protocols.find(p => p.id === id);
      
      if (!protocol) {
        throw new Error(`Protocol with ID ${id} not found`);
      }
      
      return protocol;
    } catch (error) {
      console.error('Error fetching protocol:', error);
      throw error;
    }
  }

  /**
   * Create a new freezing protocol
   */
  async createProtocol(protocolData: ProtocolFormData): Promise<FreezingProtocol> {
    try {
      const newProtocol: FreezingProtocol = {
        id: this.generateId(),
        protocolName: protocolData.protocolName,
        version: '1.0',
        sampleTypes: protocolData.sampleTypes as any[],
        species: protocolData.species,
        description: protocolData.description,
        category: protocolData.category,
        steps: protocolData.steps.map((step, index) => ({
          stepNumber: index + 1,
          stepName: step.stepName,
          description: step.description,
          duration: step.duration,
          temperature: step.temperature,
          conditions: step.conditions,
          criticalPoint: step.stepName.toLowerCase().includes('critical') ||
                       step.stepName.toLowerCase().includes('equilibration'),
          notes: undefined
        })),
        materials: protocolData.materials.map(material => ({
          materialName: material.materialName,
          quantity: material.quantity,
          unit: material.unit,
          supplier: material.supplier,
          catalogNumber: undefined,
          expiryRequired: material.materialName.toLowerCase().includes('media') ||
                         material.materialName.toLowerCase().includes('serum'),
          notes: undefined
        })),
        expectedOutcome: {
          survivalRate: 85, // Default expected survival rate
          pregnancyRate: 60, // Default expected pregnancy rate
          qualityScore: 8 // Default expected quality score
        },
        actualPerformance: {
          usageCount: 0,
          averageSurvivalRate: 0,
          averagePregnancyRate: 0,
          averageQualityScore: 0,
          lastUpdated: new Date().toISOString()
        },
        temperatureProfile: protocolData.temperatureProfile,
        createdBy: 'current-user-id', // Replace with actual user ID
        createdByName: 'Current User', // Replace with actual user name
        isActive: true,
        isRecommended: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // In real implementation, make API call to create protocol
      console.log('Creating protocol:', newProtocol);
      
      return newProtocol;
    } catch (error) {
      console.error('Error creating protocol:', error);
      throw error;
    }
  }

  /**
   * Update an existing protocol
   */
  async updateProtocol(id: string, protocolData: Partial<ProtocolFormData>): Promise<FreezingProtocol> {
    try {
      const existingProtocol = await this.getProtocolById(id);
      
      const updatedProtocol: FreezingProtocol = {
        ...existingProtocol,
        ...protocolData,
        version: this.incrementVersion(existingProtocol.version),
        updatedAt: new Date().toISOString()
      };

      // In real implementation, make API call to update protocol
      console.log('Updating protocol:', updatedProtocol);
      
      return updatedProtocol;
    } catch (error) {
      console.error('Error updating protocol:', error);
      throw error;
    }
  }

  /**
   * Delete a protocol
   */
  async deleteProtocol(id: string): Promise<void> {
    try {
      // In real implementation, make API call to delete protocol
      console.log('Deleting protocol:', id);
    } catch (error) {
      console.error('Error deleting protocol:', error);
      throw error;
    }
  }

  // ===== PROTOCOL OPTIMIZATION =====

  /**
   * Get protocol performance analytics
   */
  async getProtocolPerformance(protocolId?: string): Promise<ProtocolPerformance[]> {
    try {
      // Mock performance data
      const mockPerformance: ProtocolPerformance[] = [
        {
          protocolId: '1',
          protocolName: 'Standard Bovine Semen Freezing',
          usageCount: 45,
          successRate: 87.5,
          averageQualityScore: 8.2,
          averageRecoveryRate: 82.1,
          pregnancyRate: 65.4,
          costEfficiency: 92.3,
          trend: 'improving',
          recommendation: 'Excellent performance - continue current protocol'
        },
        {
          protocolId: '2',
          protocolName: 'Oocyte Vitrification Protocol',
          usageCount: 32,
          successRate: 78.2,
          averageQualityScore: 7.8,
          averageRecoveryRate: 75.6,
          pregnancyRate: 58.1,
          costEfficiency: 85.7,
          trend: 'stable',
          recommendation: 'Consider optimization of equilibration time'
        },
        {
          protocolId: '3',
          protocolName: 'Embryo Slow Freezing',
          usageCount: 28,
          successRate: 72.4,
          averageQualityScore: 7.2,
          averageRecoveryRate: 68.9,
          pregnancyRate: 52.3,
          costEfficiency: 78.9,
          trend: 'declining',
          recommendation: 'Review cryoprotectant concentration and cooling rate'
        }
      ];

      if (protocolId) {
        return mockPerformance.filter(p => p.protocolId === protocolId);
      }

      return mockPerformance;
    } catch (error) {
      console.error('Error fetching protocol performance:', error);
      throw error;
    }
  }

  /**
   * Get recommended protocols based on sample type and species
   */
  async getRecommendedProtocols(sampleType: string, species: string): Promise<FreezingProtocol[]> {
    try {
      const allProtocols = this.generateMockProtocols();
      
      // Filter by sample type, species, and recommendation status
      const recommended = allProtocols.filter(protocol => 
        protocol.sampleTypes.includes(sampleType as any) &&
        protocol.species.includes(species) &&
        protocol.isRecommended &&
        protocol.isActive
      );

      // Sort by performance (if available)
      return recommended.sort((a, b) => 
        b.actualPerformance.averageQualityScore - a.actualPerformance.averageQualityScore
      );
    } catch (error) {
      console.error('Error fetching recommended protocols:', error);
      throw error;
    }
  }

  /**
   * Update protocol performance based on usage outcomes
   */
  async updateProtocolPerformance(protocolId: string, outcomes: {
    survivalRate: number;
    pregnancyRate?: number;
    qualityScore: number;
  }): Promise<void> {
    try {
      // In real implementation, this would update the protocol's performance metrics
      console.log('Updating protocol performance:', protocolId, outcomes);
    } catch (error) {
      console.error('Error updating protocol performance:', error);
      throw error;
    }
  }

  // ===== PROTOCOL COMPARISON =====

  /**
   * Compare multiple protocols
   */
  async compareProtocols(protocolIds: string[]): Promise<{
    protocols: FreezingProtocol[];
    performance: ProtocolPerformance[];
    comparison: {
      bestForQuality: string;
      bestForSuccess: string;
      bestForCost: string;
      recommendations: string[];
    };
  }> {
    try {
      const protocols = await Promise.all(
        protocolIds.map(id => this.getProtocolById(id))
      );
      
      const performance = await this.getProtocolPerformance();
      const relevantPerformance = performance.filter(p => 
        protocolIds.includes(p.protocolId)
      );

      // Determine best protocols
      const bestForQuality = relevantPerformance.reduce((best, current) => 
        current.averageQualityScore > best.averageQualityScore ? current : best
      );
      
      const bestForSuccess = relevantPerformance.reduce((best, current) => 
        current.successRate > best.successRate ? current : best
      );
      
      const bestForCost = relevantPerformance.reduce((best, current) => 
        current.costEfficiency > best.costEfficiency ? current : best
      );

      return {
        protocols,
        performance: relevantPerformance,
        comparison: {
          bestForQuality: bestForQuality.protocolName,
          bestForSuccess: bestForSuccess.protocolName,
          bestForCost: bestForCost.protocolName,
          recommendations: [
            `${bestForQuality.protocolName} provides the highest quality outcomes`,
            `${bestForSuccess.protocolName} has the best success rate`,
            `${bestForCost.protocolName} offers the best cost efficiency`
          ]
        }
      };
    } catch (error) {
      console.error('Error comparing protocols:', error);
      throw error;
    }
  }

  // ===== HELPER METHODS =====

  private generateMockProtocols(): FreezingProtocol[] {
    return [
      {
        id: '1',
        protocolName: 'Standard Bovine Semen Freezing',
        version: '2.1',
        sampleTypes: ['semen'],
        species: ['bovine'],
        description: 'Standard protocol for bovine semen cryopreservation using egg yolk extender',
        category: 'freezing',
        steps: [
          {
            stepNumber: 1,
            stepName: 'Sample Collection',
            description: 'Collect semen sample using artificial vagina',
            duration: 10,
            temperature: 37,
            conditions: 'Clean environment, avoid temperature shock',
            criticalPoint: true
          },
          {
            stepNumber: 2,
            stepName: 'Initial Evaluation',
            description: 'Assess motility, concentration, and morphology',
            duration: 15,
            temperature: 37,
            conditions: 'Maintain at body temperature',
            criticalPoint: false
          },
          {
            stepNumber: 3,
            stepName: 'Dilution',
            description: 'Dilute sample with egg yolk extender',
            duration: 5,
            temperature: 37,
            conditions: '1:1 dilution ratio',
            criticalPoint: true
          },
          {
            stepNumber: 4,
            stepName: 'Equilibration',
            description: 'Allow sample to equilibrate at 4°C',
            duration: 120,
            temperature: 4,
            conditions: 'Slow cooling to 4°C over 2 hours',
            criticalPoint: true
          },
          {
            stepNumber: 5,
            stepName: 'Freezing',
            description: 'Freeze in liquid nitrogen vapor',
            duration: 30,
            temperature: -196,
            conditions: 'Hold 4cm above LN2 for 10 minutes, then plunge',
            criticalPoint: true
          }
        ],
        materials: [
          {
            materialName: 'Egg Yolk Extender',
            quantity: '50',
            unit: 'mL',
            supplier: 'IMV Technologies',
            catalogNumber: 'EYE-50',
            expiryRequired: true
          },
          {
            materialName: 'Glycerol',
            quantity: '5',
            unit: 'mL',
            supplier: 'Sigma-Aldrich',
            catalogNumber: 'G5516',
            expiryRequired: false
          },
          {
            materialName: '0.25ml Straws',
            quantity: '100',
            unit: 'pieces',
            supplier: 'IMV Technologies',
            catalogNumber: 'STR-025',
            expiryRequired: false
          }
        ],
        expectedOutcome: {
          survivalRate: 85,
          pregnancyRate: 65,
          qualityScore: 8
        },
        actualPerformance: {
          usageCount: 45,
          averageSurvivalRate: 87.5,
          averagePregnancyRate: 67.2,
          averageQualityScore: 8.2,
          lastUpdated: '2025-01-20T10:30:00Z'
        },
        temperatureProfile: {
          startTemp: 37,
          endTemp: -196,
          coolingRate: '-1°C/min to 4°C, then rapid',
          equilibrationTime: 120,
          holdingTime: 10
        },
        createdBy: 'dr-smith',
        createdByName: 'Dr. Smith',
        isActive: true,
        isRecommended: true,
        createdAt: '2024-01-15T08:00:00Z',
        updatedAt: '2025-01-20T10:30:00Z'
      },
      {
        id: '2',
        protocolName: 'Oocyte Vitrification Protocol',
        version: '1.3',
        sampleTypes: ['oocyte'],
        species: ['bovine', 'ovine'],
        description: 'Vitrification protocol for mammalian oocytes using cryoprotectant solutions',
        category: 'freezing',
        steps: [
          {
            stepNumber: 1,
            stepName: 'Oocyte Selection',
            description: 'Select mature oocytes with intact cumulus cells',
            duration: 10,
            temperature: 37,
            conditions: 'Under oil overlay, CO2 incubator',
            criticalPoint: true
          },
          {
            stepNumber: 2,
            stepName: 'Equilibration Solution',
            description: 'Place oocytes in equilibration solution',
            duration: 15,
            temperature: 37,
            conditions: '7.5% DMSO + 7.5% EG',
            criticalPoint: true
          },
          {
            stepNumber: 3,
            stepName: 'Vitrification Solution',
            description: 'Transfer to vitrification solution',
            duration: 1,
            temperature: 37,
            conditions: '15% DMSO + 15% EG + 0.5M sucrose',
            criticalPoint: true
          },
          {
            stepNumber: 4,
            stepName: 'Loading and Freezing',
            description: 'Load onto cryotop and plunge into LN2',
            duration: 1,
            temperature: -196,
            conditions: 'Minimize exposure time, immediate plunge',
            criticalPoint: true
          }
        ],
        materials: [
          {
            materialName: 'DMSO',
            quantity: '10',
            unit: 'mL',
            supplier: 'Sigma-Aldrich',
            catalogNumber: 'D2650',
            expiryRequired: false
          },
          {
            materialName: 'Ethylene Glycol',
            quantity: '10',
            unit: 'mL',
            supplier: 'Sigma-Aldrich',
            catalogNumber: 'E9129',
            expiryRequired: false
          },
          {
            materialName: 'Cryotops',
            quantity: '20',
            unit: 'pieces',
            supplier: 'Kitazato',
            catalogNumber: 'CT-K1',
            expiryRequired: false
          }
        ],
        expectedOutcome: {
          survivalRate: 80,
          pregnancyRate: 55,
          qualityScore: 7.5
        },
        actualPerformance: {
          usageCount: 32,
          averageSurvivalRate: 78.2,
          averagePregnancyRate: 58.1,
          averageQualityScore: 7.8,
          lastUpdated: '2025-01-18T14:20:00Z'
        },
        temperatureProfile: {
          startTemp: 37,
          endTemp: -196,
          coolingRate: 'Rapid vitrification',
          equilibrationTime: 15,
          holdingTime: 1
        },
        createdBy: 'dr-jones',
        createdByName: 'Dr. Jones',
        isActive: true,
        isRecommended: true,
        createdAt: '2024-02-10T09:15:00Z',
        updatedAt: '2025-01-18T14:20:00Z'
      },
      {
        id: '3',
        protocolName: 'Embryo Slow Freezing',
        version: '1.1',
        sampleTypes: ['embryo'],
        species: ['bovine'],
        description: 'Controlled rate freezing protocol for bovine embryos',
        category: 'freezing',
        steps: [
          {
            stepNumber: 1,
            stepName: 'Embryo Evaluation',
            description: 'Grade embryos according to IETS standards',
            duration: 5,
            temperature: 37,
            conditions: 'Under microscope, assess quality',
            criticalPoint: true
          },
          {
            stepNumber: 2,
            stepName: 'Cryoprotectant Addition',
            description: 'Add glycerol in step-wise manner',
            duration: 20,
            temperature: 37,
            conditions: 'Add 1.5M glycerol gradually',
            criticalPoint: true
          },
          {
            stepNumber: 3,
            stepName: 'Equilibration',
            description: 'Equilibrate embryos in cryoprotectant',
            duration: 10,
            temperature: 37,
            conditions: 'Allow full penetration of cryoprotectant',
            criticalPoint: false
          },
          {
            stepNumber: 4,
            stepName: 'Controlled Freezing',
            description: 'Freeze using controlled rate freezer',
            duration: 45,
            temperature: -35,
            conditions: 'Cool at -0.5°C/min to -35°C',
            criticalPoint: true
          },
          {
            stepNumber: 5,
            stepName: 'Transfer to LN2',
            description: 'Transfer straws to liquid nitrogen',
            duration: 2,
            temperature: -196,
            conditions: 'Immediate transfer',
            criticalPoint: false
          }
        ],
        materials: [
          {
            materialName: 'Glycerol',
            quantity: '10',
            unit: 'mL',
            supplier: 'Sigma-Aldrich',
            catalogNumber: 'G5516',
            expiryRequired: false
          },
          {
            materialName: 'PBS',
            quantity: '50',
            unit: 'mL',
            supplier: 'Gibco',
            catalogNumber: '10010-023',
            expiryRequired: true
          },
          {
            materialName: 'Fetal Bovine Serum',
            quantity: '5',
            unit: 'mL',
            supplier: 'Gibco',
            catalogNumber: '10437-028',
            expiryRequired: true
          }
        ],
        expectedOutcome: {
          survivalRate: 75,
          pregnancyRate: 50,
          qualityScore: 7
        },
        actualPerformance: {
          usageCount: 28,
          averageSurvivalRate: 72.4,
          averagePregnancyRate: 52.3,
          averageQualityScore: 7.2,
          lastUpdated: '2025-01-15T16:45:00Z'
        },
        temperatureProfile: {
          startTemp: 37,
          endTemp: -196,
          coolingRate: '-0.5°C/min to -35°C',
          equilibrationTime: 10,
          holdingTime: 5
        },
        createdBy: 'dr-wilson',
        createdByName: 'Dr. Wilson',
        isActive: true,
        isRecommended: false,
        createdAt: '2024-03-05T11:30:00Z',
        updatedAt: '2025-01-15T16:45:00Z'
      }
    ];
  }

  private generateId(): string {
    return `protocol-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private incrementVersion(currentVersion: string): string {
    const parts = currentVersion.split('.');
    const minor = parseInt(parts[1]) + 1;
    return `${parts[0]}.${minor}`;
  }
}

export const freezingProtocolService = new FreezingProtocolService();
export default freezingProtocolService; 