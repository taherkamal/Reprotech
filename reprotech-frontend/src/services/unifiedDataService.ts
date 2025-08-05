// Unified Data Service for Cross-Module Integration
// This service aggregates data from all modules into the unified schema

import { 
  UnifiedAnimal, 
  UnifiedAnimalProfile,
  UnifiedGenomicProfile,
  UnifiedReproductiveProfile,
  UnifiedPhenotypeProfile,
  UnifiedHealthProfile,
  UnifiedWorkflowProfile,
  ModuleDataStatus,
  UnifiedDataQuery,
  UnifiedDataResponse,
  ModuleName,
  AnimalWarning,
  CrossModuleLinkage
} from '@/shared/types/unifiedDataSchema';

import { Animal } from '@/modules/animals/types/animalTypes';

class UnifiedDataService {
  private moduleEndpoints: Record<string, string> = {
    animal_management: '/v1/animals',
    reproductive_management: '/api/reproduction',
    genomic_intelligence: '/api/genomics',
    phenotype_catalog: '/api/phenotype',
    health_management: '/api/health',
    workflow_management: '/api/workflows',
    // Temporarily disabled endpoints that don't exist in backend yet
    // sample_management: '/api/samples',
    // embryo_management: '/api/embryos',
    // semen_management: '/api/semen',
    // laboratory: '/api/lab-results',
    // clinical_hub: '/api/clinical',
    // integration_hub: '/api/integration'
  };

  /**
   * Get unified animal data with cross-module integration
   */
  async getUnifiedAnimal(animalId: string): Promise<UnifiedAnimal> {
    try {
      // Fetch data from all relevant modules in parallel
      const [
        animalData,
        genomicData,
        reproductiveData,
        phenotypeData,
        healthData,
        workflowData,
        sampleData,
        warningData,
        linkageData
      ] = await Promise.allSettled([
        this.fetchAnimalData(animalId),
        this.fetchGenomicData(animalId),
        this.fetchReproductiveData(animalId),
        this.fetchPhenotypeData(animalId),
        this.fetchHealthData(animalId),
        this.fetchWorkflowData(animalId),
        this.fetchSampleData(animalId),
        this.fetchWarningData(animalId),
        this.fetchCrossModuleLinks(animalId)
      ]);

      // Process and integrate all data
      const unifiedAnimal = await this.integrateAnimalData({
        animalData: this.extractResult(animalData),
        genomicData: this.extractResult(genomicData),
        reproductiveData: this.extractResult(reproductiveData),
        phenotypeData: this.extractResult(phenotypeData),
        healthData: this.extractResult(healthData),
        workflowData: this.extractResult(workflowData),
        sampleData: this.extractResult(sampleData),
        warningData: this.extractResult(warningData),
        linkageData: this.extractResult(linkageData)
      });

      return unifiedAnimal;
    } catch (error) {
      console.error('Error fetching unified animal data:', error);
      throw new Error(`Failed to fetch unified data for animal ${animalId}`);
    }
  }

  /**
   * Search and filter animals with unified data
   */
  async queryUnifiedAnimals(query: UnifiedDataQuery): Promise<UnifiedDataResponse> {
    try {
      const startTime = Date.now();
      
      // Build search parameters
      const searchParams = this.buildSearchParams(query);
      
      // Fetch animals with basic data first
      const response = await fetch(`/v1/animals/unified?${searchParams}`);
      const data = await response.json();
      
      // Enhance with cross-module data
      const enhancedAnimals = await Promise.all(
        data.animals.map(async (animal: any) => {
          return this.getUnifiedAnimal(animal.id);
        })
      );

      // Get module status
      const moduleStatus = await this.getModuleStatus();
      
      const queryTime = Date.now() - startTime;
      
      return {
        animals: enhancedAnimals,
        totalCount: data.totalCount,
        moduleStatus,
        queryTime,
        lastSync: new Date().toISOString(),
        dataQuality: this.calculateDataQuality(enhancedAnimals)
      };
    } catch (error) {
      console.error('Error querying unified animals:', error);
      throw new Error('Failed to query unified animal data');
    }
  }

  /**
   * Get module integration status
   */
  async getModuleStatus(): Promise<ModuleDataStatus[]> {
    const moduleStatuses: ModuleDataStatus[] = [];
    
    for (const [moduleName, endpoint] of Object.entries(this.moduleEndpoints)) {
      try {
        const response = await fetch(`${endpoint}/status`);
        const status = await response.json();
        
        moduleStatuses.push({
          module: moduleName as ModuleName,
          hasData: status.hasData || false,
          recordCount: status.recordCount || 0,
          lastUpdated: status.lastUpdated || new Date().toISOString(),
          dataQuality: status.dataQuality || 'FAIR',
          syncStatus: response.ok ? 'CURRENT' : 'ERROR'
        });
      } catch (error) {
        moduleStatuses.push({
          module: moduleName as ModuleName,
          hasData: false,
          recordCount: 0,
          lastUpdated: new Date().toISOString(),
          dataQuality: 'POOR',
          syncStatus: 'ERROR'
        });
      }
    }
    
    return moduleStatuses;
  }

  // ============================================================================
  // PRIVATE DATA FETCHING METHODS
  // ============================================================================

  private async fetchAnimalData(animalId: string): Promise<any> {
    try {
      const response = await fetch(`/v1/animals/${animalId}`);
      if (!response.ok) throw new Error('Animal data not found');
      return await response.json();
    } catch (error) {
      console.warn(`Animal data not available for ${animalId}, using mock data`);
      // Return mock data for development
      return this.getMockAnimalData(animalId);
    }
  }

  private async fetchGenomicData(animalId: string): Promise<UnifiedGenomicProfile | null> {
    try {
      const response = await fetch(`/api/genomics/animals/${animalId}`);
      if (!response.ok) return null;
      const data = await response.json();
      return this.transformGenomicData(data);
    } catch (error) {
      console.warn(`Genomic data not available for ${animalId}`);
      return this.getMockGenomicProfile();
    }
  }

  private async fetchReproductiveData(animalId: string): Promise<UnifiedReproductiveProfile | null> {
    try {
      const response = await fetch(`/api/reproduction/animals/${animalId}`);
      if (!response.ok) return null;
      const data = await response.json();
      return this.transformReproductiveData(data);
    } catch (error) {
      console.warn(`Reproductive data not available for ${animalId}`);
      return this.getMockReproductiveProfile();
    }
  }

  private async fetchPhenotypeData(animalId: string): Promise<UnifiedPhenotypeProfile | null> {
    try {
      const response = await fetch(`/api/phenotype/animals/${animalId}`);
      if (!response.ok) return null;
      const data = await response.json();
      return this.transformPhenotypeData(data);
    } catch (error) {
      console.warn(`Phenotype data not available for ${animalId}`);
      return this.getMockPhenotypeProfile();
    }
  }

  private async fetchHealthData(animalId: string): Promise<UnifiedHealthProfile | null> {
    try {
      const response = await fetch(`/api/health/animals/${animalId}`);
      if (!response.ok) return null;
      const data = await response.json();
      return this.transformHealthData(data);
    } catch (error) {
      console.warn(`Health data not available for ${animalId}`);
      return this.getMockHealthProfile();
    }
  }

  private async fetchWorkflowData(animalId: string): Promise<UnifiedWorkflowProfile | null> {
    try {
      const response = await fetch(`/api/workflows/animals/${animalId}`);
      if (!response.ok) return null;
      const data = await response.json();
      return this.transformWorkflowData(data);
    } catch (error) {
      console.warn(`Workflow data not available for ${animalId}`);
      return this.getMockWorkflowProfile();
    }
  }

  private async fetchSampleData(animalId: string): Promise<any> {
    // TODO: Implement when samples API is available
    // Currently disabled to prevent 404 errors
    console.warn(`Sample data endpoint not implemented for ${animalId}`);
    return null;
    
    /* 
    try {
      const response = await fetch(`/v1/samples/animals/${animalId}`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      return null;
    }
    */
  }

  private async fetchWarningData(animalId: string): Promise<AnimalWarning[]> {
    try {
      const response = await fetch(`/api/warnings/animals/${animalId}`);
      if (!response.ok) return [];
      return await response.json();
    } catch (error) {
      console.warn(`Warning data not available for ${animalId}`);
      return this.getMockWarnings();
    }
  }

  private async fetchCrossModuleLinks(animalId: string): Promise<CrossModuleLinkage | null> {
    try {
      const response = await fetch(`/api/integration/animals/${animalId}/links`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.warn(`Cross-module links not available for ${animalId}`);
      return this.getMockCrossModuleLinks();
    }
  }

  // ============================================================================
  // DATA INTEGRATION AND TRANSFORMATION
  // ============================================================================

  private async integrateAnimalData(data: any): Promise<UnifiedAnimal> {
    const baseAnimal = data.animalData;
    
    // Calculate computed scores
    const overallHealthScore = this.calculateHealthScore(data.healthData);
    const reproductiveEfficiency = this.calculateReproductiveEfficiency(data.reproductiveData);
    const genomicMerit = this.calculateGenomicMerit(data.genomicData);
    const economicValue = this.calculateEconomicValue(data);

    const unifiedAnimal: UnifiedAnimal = {
      // Core identification and basic info
      identifiers: {
        id: baseAnimal.id,
        animalID: baseAnimal.animalID,
        currentInternalNumber: baseAnimal.currentInternalNumber,
        internalNumberHistory: baseAnimal.internalNumberHistory || [],
        microchip: baseAnimal.microchip,
        registrationNumber: baseAnimal.registrationNumber,
        qrCode: baseAnimal.qrCode
      },
      
      name: baseAnimal.name,
      species: baseAnimal.species,
      sex: baseAnimal.sex,
      breed: baseAnimal.breed,
      color: baseAnimal.color,
      weight: baseAnimal.weight,
      height: baseAnimal.height,
      age: baseAnimal.age,
      dateOfBirth: baseAnimal.dateOfBirth,
      
      roles: baseAnimal.roles || [],
      purpose: baseAnimal.purpose,
      status: baseAnimal.status,
      
      lineage: {
        fatherID: baseAnimal.fatherID,
        fatherName: baseAnimal.fatherName,
        motherID: baseAnimal.motherID,
        motherName: baseAnimal.motherName,
        family: baseAnimal.family
      },
      
      ownership: {
        currentOwner: baseAnimal.owner,
        customer: baseAnimal.customer,
        currentLocation: baseAnimal.currentLocation,
        yard: baseAnimal.yard
      },
      
      // Cross-module profiles
      genomicProfile: data.genomicData,
      reproductiveProfile: data.reproductiveData,
      phenotypeProfile: data.phenotypeData,
      healthProfile: data.healthData,
      workflowProfile: data.workflowData,
      
      metadata: {
        registrationDate: baseAnimal.registrationDate,
        createdAt: baseAnimal.createdAt,
        updatedAt: baseAnimal.updatedAt,
        createdBy: baseAnimal.createdBy || 'System',
        lastModifiedBy: baseAnimal.lastModifiedBy || 'System',
        version: baseAnimal.version || 1,
        notes: baseAnimal.notes,
        images: baseAnimal.images || [],
        tags: baseAnimal.tags || []
      },
      
      // Additional integrated data
      sampleProfile: this.transformSampleData(data.sampleData),
      warningSystem: {
        activeWarnings: data.warningData || [],
        warningHistory: [],
        alertPreferences: [],
        escalationRules: []
      },
      crossModuleLinks: data.linkageData,
      
      // Computed properties
      overallHealthScore,
      reproductiveEfficiency,
      genomicMerit,
      economicValue,
      
      // Integration metadata
      lastDataSync: new Date().toISOString(),
      syncStatus: 'SUCCESS',
      moduleVersions: {
        'animal_management': '1.0.0',
        'reproductive_management': '1.0.0',
        'genomic_intelligence': '1.0.0',
        'phenotype_catalog': '1.0.0',
        'health_management': '1.0.0'
      }
    };

    return unifiedAnimal;
  }

  // ============================================================================
  // DATA TRANSFORMATION METHODS
  // ============================================================================

  private transformGenomicData(data: any): UnifiedGenomicProfile {
    return {
      snpData: {
        hasSNPData: data.hasSNPData || false,
        snpCount: data.snpCount || 0,
        callRate: data.callRate || 0,
        qualityScore: data.qualityScore || 0,
        beadChipID: data.beadChipId,
        genotypingDate: data.genotypingDate,
        platform: data.platform || 'Illumina',
        fileSize: data.fileSize
      },
      parentageVerification: data.parentageVerification,
      riskProfile: data.riskProfile,
      breedingValues: data.breedingValues,
      traitPredictions: data.traitPredictions
    };
  }

  private transformReproductiveData(data: any): UnifiedReproductiveProfile {
    return {
      currentStatus: {
        reproductiveStatus: data.reproductiveStatus || 'ACTIVE',
        breedingReadiness: data.breedingReadiness || 'NOT_READY',
        cycleStage: data.cycleStage,
        pregnancyStatus: data.pregnancyStatus,
        lastEstrus: data.lastEstrus,
        expectedNextEstrus: data.expectedNextEstrus
      },
      activeWorkflow: data.activeWorkflow,
      lastUltrasound: data.lastUltrasound,
      lastInjection: data.lastInjection,
      currentMedications: data.currentMedications || [],
      reproductiveHistory: data.reproductiveHistory || {
        totalCycles: 0,
        successRate: 0,
        totalOPUProcedures: 0,
        totalFlushingProcedures: 0,
        totalEmbryoTransfers: 0,
        totalAIBreedings: 0,
        totalNaturalBreedings: 0,
        totalEmbryosCollected: 0,
        totalEmbryosTransferred: 0,
        successfulTransfers: 0,
        averageEmbryosPerFlush: 0,
        totalPregnancies: 0,
        livebirths: 0,
        abortions: 0,
        stillbirths: 0,
        averageEmbryoQuality: 0
      },
      scheduledEvents: data.scheduledEvents || [],
      performanceMetrics: data.performanceMetrics || {
        workflowSuccessRate: 0,
        totalProcedures: 0,
        successfulProcedures: 0,
        averageCycleLength: 0,
        conceptionRate: 0,
        embryoSurvivalRate: 0,
        lastActivityDate: new Date().toISOString()
      }
    };
  }

  private transformPhenotypeData(data: any): UnifiedPhenotypeProfile {
    return {
      measurements: data.measurements,
      morphology: data.morphology,
      traitEvaluations: data.traitEvaluations,
      growthData: data.growthData,
      adaptationTraits: data.adaptationTraits
    };
  }

  private transformHealthData(data: any): UnifiedHealthProfile {
    return {
      currentHealth: data.currentHealth || {
        overallStatus: 'GOOD',
        lastVetCheck: new Date().toISOString(),
        activeConditions: [],
        currentMedications: []
      },
      vaccinations: data.vaccinations || [],
      medicalHistory: data.medicalHistory || [],
      labResults: data.labResults || [],
      vitalSigns: data.vitalSigns
    };
  }

  private transformWorkflowData(data: any): UnifiedWorkflowProfile {
    return {
      activeWorkflows: data.activeWorkflows || [],
      workflowHistory: data.workflowHistory || [],
      scheduledTasks: data.scheduledTasks || [],
      workflowPerformance: data.workflowPerformance || {
        totalWorkflowsCompleted: 0,
        averageCompletionTime: 0,
        successRate: 0,
        onTimeCompletion: 0,
        mostUsedTemplate: '',
        performanceRank: 0,
        efficiencyScore: 0
      },
      moduleIntegration: data.moduleIntegration || {
        connectedModules: [],
        dataSync: {},
        crossModuleLinks: {
          embryoManagement: 0,
          semenManagement: 0,
          labResults: 0,
          healthRecords: 0,
          genomicData: 0
        }
      }
    };
  }

  private transformSampleData(data: any): any {
    if (!data) return undefined;
    
    return {
      embryoSamples: data.embryos || [],
      semenSamples: data.semen || [],
      tissueSamples: data.tissues || [],
      sampleStatistics: data.statistics || {
        totalSamples: 0,
        embryoCount: 0,
        semenDoses: 0,
        tissueCount: 0,
        storageUtilization: 0,
        qualityDistribution: {}
      }
    };
  }

  // ============================================================================
  // CALCULATION METHODS
  // ============================================================================

  private calculateHealthScore(healthData: any): number {
    if (!healthData) return 75; // Default score
    
    let score = 100;
    
    // Reduce score based on active conditions
    const activeConditions = healthData.currentHealth?.activeConditions?.length || 0;
    score -= activeConditions * 10;
    
    // Consider overall health status
    const statusScore = {
      'EXCELLENT': 0,
      'GOOD': -5,
      'FAIR': -15,
      'POOR': -30,
      'CRITICAL': -50
    };
    
    const status = healthData.currentHealth?.overallStatus || 'GOOD';
    score += statusScore[status] || -10;
    
    return Math.max(0, Math.min(100, score));
  }

  private calculateReproductiveEfficiency(reproData: any): number {
    if (!reproData?.reproductiveHistory) return 50;
    
    const history = reproData.reproductiveHistory;
    const successRate = history.successRate || 0;
    const totalProcedures = history.totalOPUProcedures + history.totalFlushingProcedures;
    const avgEmbryos = history.averageEmbryosPerFlush || 0;
    
    // Weight different factors
    return Math.round(
      (successRate * 0.5) + 
      (Math.min(totalProcedures / 10, 1) * 20) + 
      (Math.min(avgEmbryos / 10, 1) * 30)
    );
  }

  private calculateGenomicMerit(genomicData: any): number {
    if (!genomicData) return 50;
    
    let score = 50;
    
    // SNP data quality
    if (genomicData.snpData?.hasSNPData) {
      score += 20;
      score += (genomicData.snpData.callRate || 0) * 20;
    }
    
    // Breeding values
    if (genomicData.breedingValues) {
      score += (genomicData.breedingValues.percentileRank || 50) * 0.3;
    }
    
    return Math.round(Math.max(0, Math.min(100, score)));
  }

  private calculateEconomicValue(data: any): number {
    const reproEfficiency = this.calculateReproductiveEfficiency(data.reproductiveData);
    const genomicMerit = this.calculateGenomicMerit(data.genomicData);
    const healthScore = this.calculateHealthScore(data.healthData);
    
    // Simple economic model (can be enhanced with actual cost/benefit analysis)
    return Math.round((reproEfficiency * 0.4 + genomicMerit * 0.3 + healthScore * 0.3) * 100);
  }

  private calculateDataQuality(animals: UnifiedAnimal[]): number {
    if (animals.length === 0) return 0;
    
    const qualityScores = animals.map(animal => {
      let score = 0;
      let maxScore = 0;
      
      // Check data completeness
      if (animal.genomicProfile) { score += 20; maxScore += 20; }
      if (animal.reproductiveProfile) { score += 20; maxScore += 20; }
      if (animal.phenotypeProfile) { score += 15; maxScore += 15; }
      if (animal.healthProfile) { score += 15; maxScore += 15; }
      if (animal.workflowProfile) { score += 10; maxScore += 10; }
      if (animal.sampleProfile) { score += 10; maxScore += 10; }
      if (animal.crossModuleLinks) { score += 10; maxScore += 10; }
      
      return maxScore > 0 ? (score / maxScore) * 100 : 0;
    });
    
    return Math.round(qualityScores.reduce((a, b) => a + b, 0) / qualityScores.length);
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  private extractResult(result: PromiseSettledResult<any>): any {
    return result.status === 'fulfilled' ? result.value : null;
  }

  private buildSearchParams(query: UnifiedDataQuery): string {
    const params = new URLSearchParams();
    
    if (query.animalIDs) params.append('animalIDs', query.animalIDs.join(','));
    if (query.species) params.append('species', query.species.join(','));
    if (query.roles) params.append('roles', query.roles.join(','));
    if (query.status) params.append('status', query.status.join(','));
    if (query.includeModules) params.append('includeModules', query.includeModules.join(','));
    if (query.excludeModules) params.append('excludeModules', query.excludeModules.join(','));
    if (query.includeInactive) params.append('includeInactive', 'true');
    if (query.dateRange) {
      params.append('startDate', query.dateRange.start);
      params.append('endDate', query.dateRange.end);
    }
    if (query.qualityThreshold) params.append('qualityThreshold', query.qualityThreshold.toString());
    
    return params.toString();
  }

  // ============================================================================
  // MOCK DATA FOR DEVELOPMENT
  // ============================================================================

  private getMockAnimalData(animalId: string): any {
    return {
      id: animalId,
      animalID: 'CM-2025-015',
      name: 'Desert Star',
      species: 'CAMEL',
      sex: 'FEMALE',
      breed: 'Dromedary',
      color: 'Light Brown',
      weight: 450,
      height: 180,
      age: 5,
      dateOfBirth: '2020-03-15',
      status: 'ACTIVE',
      purpose: 'Breeding',
      roles: [
        {
          role: 'DONOR',
          assignedAt: '2024-01-15T00:00:00Z',
          assignedBy: 'admin',
          isActive: true
        }
      ],
      currentInternalNumber: {
        id: 'int-001',
        internalNumber: 'INT-2025-0015',
        isActive: true,
        assignedDate: '2025-01-01T00:00:00Z'
      },
      internalNumberHistory: [],
      registrationDate: '2024-01-15T00:00:00Z',
      createdAt: '2024-01-15T00:00:00Z',
      updatedAt: '2025-01-14T00:00:00Z',
      owner: 'Al-Dhafra Camel Farm',
      customer: {
        id: 'cust-001',
        customerID: 'CUST-2024-001',
        name: 'Al-Dhafra Camel Farm',
        contactPerson: 'Ahmed Al-Mansouri',
        email: 'ahmed@aldhafra.ae',
        phone: '+971-50-1234567',
        category: 'Commercial Farm',
        region: 'Abu Dhabi'
      }
    };
  }

  private getMockGenomicProfile(): UnifiedGenomicProfile {
    return {
      snpData: {
        hasSNPData: true,
        snpCount: 54000,
        callRate: 0.98,
        qualityScore: 0.95,
        beadChipID: 'BC-54K-v1.0',
        genotypingDate: '2024-06-15',
        platform: 'Illumina BeadChip',
        fileSize: 125000
      },
      parentageVerification: {
        paternityConfirmed: true,
        maternityConfirmed: true,
        parentageScore: 0.999,
        conflictFlags: [],
        verificationDate: '2024-06-20'
      },
      riskProfile: {
        overallRiskScore: 15,
        riskCategory: 'Low',
        carrierStatuses: [
          {
            markerID: 'CAMEL_CD01',
            geneName: 'TYRP1',
            chromosome: '15',
            status: 'Clear',
            riskLevel: 'Low',
            inheritance: 'Recessive',
            description: 'Coat color deficiency'
          }
        ],
        affectedCount: 0,
        carrierCount: 2,
        clearCount: 18,
        lastAssessment: '2024-06-20'
      },
      breedingValues: {
        totalMeritIndex: 85,
        percentileRank: 78,
        reliability: 0.85,
        indexScores: [
          {
            indexName: 'Racing Performance Index',
            score: 88,
            percentile: 82,
            reliability: 0.87,
            components: [
              { trait: 'Speed', contribution: 0.4, weight: 35 },
              { trait: 'Endurance', contribution: 0.35, weight: 30 },
              { trait: 'Recovery', contribution: 0.25, weight: 25 }
            ]
          }
        ],
        lastCalculation: '2024-06-25'
      }
    };
  }

  private getMockReproductiveProfile(): UnifiedReproductiveProfile {
    return {
      currentStatus: {
        reproductiveStatus: 'ACTIVE',
        breedingReadiness: 'READY',
        cycleStage: 'DIESTRUS',
        pregnancyStatus: 'OPEN',
        lastEstrus: '2025-01-01',
        expectedNextEstrus: '2025-01-22'
      },
      reproductiveHistory: {
        totalCycles: 8,
        successRate: 75,
        totalOPUProcedures: 15,
        totalFlushingProcedures: 5,
        totalEmbryoTransfers: 12,
        totalAIBreedings: 8,
        totalNaturalBreedings: 2,
        totalEmbryosCollected: 45,
        totalEmbryosTransferred: 12,
        successfulTransfers: 9,
        averageEmbryosPerFlush: 9,
        totalPregnancies: 6,
        livebirths: 5,
        abortions: 1,
        stillbirths: 0,
        averageEmbryoQuality: 8.2
      },
      scheduledEvents: [
        {
          id: 'event-001',
          eventType: 'ULTRASOUND',
          scheduledDate: '2025-01-16',
          daysUntil: 2,
          assignedVet: 'Dr. Sarah Al-Zahra',
          priority: 'MEDIUM',
          isOverdue: false,
          status: 'SCHEDULED'
        }
      ],
      performanceMetrics: {
        workflowSuccessRate: 85,
        totalProcedures: 25,
        successfulProcedures: 21,
        averageCycleLength: 21,
        conceptionRate: 75,
        embryoSurvivalRate: 85,
        lastActivityDate: '2025-01-10',
        performanceRank: 12,
        benchmarkComparison: {
          aboveAverage: true,
          percentile: 78,
          comparedToTotal: 156
        }
      }
    };
  }

  private getMockPhenotypeProfile(): UnifiedPhenotypeProfile {
    return {
      measurements: {
        'Body Length': {
          value: 165,
          unit: 'cm',
          measuredDate: '2024-12-01',
          measuredBy: 'Dr. Ahmed Hassan',
          standardScore: 8.5,
          percentile: 85
        },
        'Chest Girth': {
          value: 190,
          unit: 'cm',
          measuredDate: '2024-12-01',
          measuredBy: 'Dr. Ahmed Hassan',
          standardScore: 8.2,
          percentile: 78
        }
      },
      morphology: {
        overallScore: 8.5,
        conformation: 'EXCELLENT',
        locomotion: 'EXCELLENT',
        temperament: 'GOOD',
        assessmentDate: '2024-12-01',
        assessor: 'Dr. Ahmed Hassan'
      },
      growthData: {
        birthWeight: 35,
        weaningWeight: 85,
        currentWeight: 450,
        averageDailyGain: 0.8,
        weightHistory: [
          {
            date: '2024-01-01',
            weight: 420,
            bodyConditionScore: 7,
            measuredBy: 'Farm Staff'
          },
          {
            date: '2024-06-01',
            weight: 435,
            bodyConditionScore: 8,
            measuredBy: 'Dr. Ahmed Hassan'
          },
          {
            date: '2024-12-01',
            weight: 450,
            bodyConditionScore: 8,
            measuredBy: 'Dr. Ahmed Hassan'
          }
        ],
        growthCurve: 'ABOVE_AVERAGE'
      },
      adaptationTraits: {
        heatTolerance: 9.2,
        diseaseResistance: 8.5,
        feedEfficiency: 7.8,
        fertilityIndex: 8.8,
        maternalAbility: 8.5
      }
    };
  }

  private getMockHealthProfile(): UnifiedHealthProfile {
    return {
      currentHealth: {
        overallStatus: 'EXCELLENT',
        lastVetCheck: '2024-12-15',
        nextScheduledCheck: '2025-03-15',
        activeConditions: [],
        currentMedications: []
      },
      vaccinations: [
        {
          id: 'vacc-001',
          vaccine: 'MERS-CoV',
          administeredDate: '2024-06-01',
          administeredBy: 'Dr. Sarah Al-Zahra',
          nextDue: '2025-06-01'
        },
        {
          id: 'vacc-002',
          vaccine: 'Anthrax',
          administeredDate: '2024-01-15',
          administeredBy: 'Dr. Sarah Al-Zahra',
          nextDue: '2025-01-15'
        }
      ],
      medicalHistory: [
        {
          id: 'med-001',
          eventType: 'ROUTINE_CHECK',
          eventDate: '2024-12-15',
          diagnosis: 'Healthy',
          treatment: 'None required',
          outcome: 'RESOLVED',
          treatingVet: 'Dr. Sarah Al-Zahra'
        }
      ],
      labResults: [
        {
          id: 'lab-001',
          testType: 'Complete Blood Count',
          testDate: '2024-12-15',
          results: {
            'WBC': { value: '8.2', unit: '10³/μL', referenceRange: '4.0-12.0', status: 'NORMAL' },
            'RBC': { value: '7.5', unit: '10⁶/μL', referenceRange: '5.0-10.0', status: 'NORMAL' },
            'Hemoglobin': { value: '14.2', unit: 'g/dL', referenceRange: '9.0-15.0', status: 'NORMAL' }
          },
          interpretedBy: 'Dr. Sarah Al-Zahra',
          recommendations: 'Continue current care regimen'
        }
      ],
      vitalSigns: {
        temperature: 37.8,
        heartRate: 68,
        respiratoryRate: 16,
        lastRecorded: '2024-12-15T10:00:00Z'
      }
    };
  }

  private getMockWorkflowProfile(): UnifiedWorkflowProfile {
    return {
      activeWorkflows: [
        {
          id: 'wf-001',
          templateId: 'tmpl-camel-donor',
          templateName: 'Camel Donor SOV Protocol',
          workflowType: 'REPRODUCTIVE',
          currentStep: 'Day 14 Ultrasound',
          stepNumber: 8,
          totalSteps: 12,
          progress: 67,
          status: 'ACTIVE',
          startedDate: '2025-01-01',
          expectedCompletionDate: '2025-01-25',
          assignedTeam: ['Dr. Sarah Al-Zahra', 'Tech. Ahmed'],
          priority: 'HIGH',
          tags: ['SOV', 'Breeding']
        }
      ],
      workflowHistory: [],
      scheduledTasks: [],
      workflowPerformance: {
        totalWorkflowsCompleted: 5,
        averageCompletionTime: 18,
        successRate: 80,
        onTimeCompletion: 85,
        mostUsedTemplate: 'Camel Donor SOV Protocol',
        performanceRank: 8,
        efficiencyScore: 82
      },
      moduleIntegration: {
        connectedModules: ['ultrasound', 'reproduction', 'clinical_hub'],
        dataSync: {
          ultrasound: {
            lastSyncDate: '2025-01-14T12:00:00Z',
            syncStatus: 'SUCCESS',
            recordCount: 12,
            errorCount: 0
          }
        },
        crossModuleLinks: {
          embryoManagement: 8,
          semenManagement: 3,
          labResults: 5,
          healthRecords: 15,
          genomicData: 1
        }
      }
    };
  }

  private getMockWarnings(): AnimalWarning[] {
    return [
      {
        id: 'warn-001',
        type: 'REPRODUCTIVE',
        severity: 'INFO',
        message: 'Ultrasound examination due',
        description: 'Next scheduled ultrasound examination is due in 2 days',
        triggeredAt: '2025-01-14T00:00:00Z',
        autoResolve: true,
        relatedModule: 'ultrasound',
        actionRequired: false,
        suggestedActions: ['Schedule ultrasound appointment', 'Confirm animal availability']
      }
    ];
  }

  private getMockCrossModuleLinks(): CrossModuleLinkage {
    return {
      relatedAnimals: {
        offspring: ['CM-2025-020', 'CM-2025-021'],
        parents: ['CM-2020-005', 'CM-2019-012'],
        siblings: ['CM-2025-016', 'CM-2025-017'],
        mates: ['CM-2024-008']
      },
      procedureLinks: {
        reproductiveProcedures: ['OPU-2024-125', 'ET-2024-089'],
        healthProcedures: ['VACC-2024-456', 'EXAM-2024-789'],
        genomicProcedures: ['SNP-2024-012'],
        researchProcedures: []
      },
      materialLinks: {
        embryos: ['EMB-2024-145', 'EMB-2024-146', 'EMB-2024-147'],
        semen: [],
        tissues: ['TIS-2024-089'],
        DNA: ['DNA-2024-012']
      },
      researchLinks: {
        activeStudies: ['STUDY-2024-CAMEL-FERTILITY'],
        completedStudies: [],
        publications: []
      },
      commercialLinks: {
        contracts: ['CONTRACT-2024-015'],
        invoices: ['INV-2024-234', 'INV-2024-235'],
        services: ['SERVICE-OPU', 'SERVICE-ET'],
        transfers: []
      }
    };
  }
}

export const unifiedDataService = new UnifiedDataService(); 
