// Animal Genomic Group Service
// Integration of genomic reference groups directly within the animal module

import { Animal, AnimalRole } from '../types/animalTypes';
import { animalService } from '../../../services/animalService';
import GenomicCacheService from '../../../services/genomicCacheService';
import { 
  GenotypeRecord, 
  KinshipMatrix, 
  ParentageResult,
  SNPProfileSummary,
  KinshipProfile,
  QualityControlMetrics
} from '../../../shared/types/genomics';

// Genomic group definitions
interface GenomicGroup {
  id: string;
  name: string;
  description: string;
  role: AnimalRole;
  animalIds: string[];
  criteria: GroupCriteria;
  metadata: {
    created: string;
    lastUpdated: string;
    createdBy: string;
    updateReason?: string;
  };
  performance: {
    averageQuality: number;
    averageCallRate: number;
    totalSNPs: number;
    coverageBySpecies: { [species: string]: number };
  };
  status: 'active' | 'inactive' | 'deprecated';
  autoUpdate: boolean;
  updateFrequency: 'daily' | 'weekly' | 'monthly' | 'manual';
}

// Criteria for automatic group membership
interface GroupCriteria {
  species?: string[];
  minQualityScore?: number;
  minCallRate?: number;
  maxAge?: number;
  requiredGenomicData?: boolean;
  customFilters?: {
    field: string;
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in';
    value: any;
  }[];
  excludeAnimals?: string[];
  priority?: 'high' | 'medium' | 'low';
}

// Group performance metrics
interface GroupPerformanceMetrics {
  totalAnimals: number;
  activeAnimals: number;
  qualityDistribution: { [range: string]: number };
  speciesDistribution: { [species: string]: number };
  averageKinshipWithinGroup: number;
  diversityIndex: number;
  redundancyScore: number;
  representativeness: number;
  lastAnalysisDate: string;
}

// Reference group validation result
interface GroupValidationResult {
  groupId: string;
  isValid: boolean;
  issues: {
    type: 'quality' | 'coverage' | 'diversity' | 'redundancy' | 'performance';
    severity: 'critical' | 'warning' | 'info';
    message: string;
    affectedAnimals?: string[];
    suggestedAction?: string;
  }[];
  recommendations: {
    action: 'add_animals' | 'remove_animals' | 'update_criteria' | 'merge_groups' | 'split_group';
    priority: 'high' | 'medium' | 'low';
    description: string;
    expectedImprovement: number;
    suggestedAnimals?: string[];
  }[];
  score: number;
  complianceLevel: 'excellent' | 'good' | 'acceptable' | 'poor';
}

class AnimalGenomicGroupService {
  private static instance: AnimalGenomicGroupService;
  private cacheService: GenomicCacheService;
  private genomicGroups: Map<string, GenomicGroup> = new Map();
  private groupValidationCache: Map<string, GroupValidationResult> = new Map();
  private autoUpdateIntervals: Map<string, NodeJS.Timeout> = new Map();

  private constructor() {
    this.cacheService = GenomicCacheService.getInstance();
    this.initializeDefaultGroups();
    this.startAutoUpdateScheduler();
  }

  public static getInstance(): AnimalGenomicGroupService {
    if (!AnimalGenomicGroupService.instance) {
      AnimalGenomicGroupService.instance = new AnimalGenomicGroupService();
    }
    return AnimalGenomicGroupService.instance;
  }

  private initializeDefaultGroups(): void {
    // Initialize default genomic reference groups
    const defaultGroups: Partial<GenomicGroup>[] = [
      {
        id: 'genomic_ref_bulls',
        name: 'Genomic Reference Bulls',
        description: 'High-quality male animals used as genomic references for breeding programs',
        role: AnimalRole.GENOMIC_REF_BULL,
        criteria: {
          species: ['BOVINE'],
          minQualityScore: 0.95,
          minCallRate: 0.95,
          requiredGenomicData: true,
          priority: 'high'
        },
        autoUpdate: true,
        updateFrequency: 'weekly'
      },
      {
        id: 'genomic_ref_cows',
        name: 'Genomic Reference Cows',
        description: 'High-quality female animals used as genomic references for breeding programs',
        role: AnimalRole.GENOMIC_REF_COW,
        criteria: {
          species: ['BOVINE'],
          minQualityScore: 0.95,
          minCallRate: 0.95,
          requiredGenomicData: true,
          priority: 'high'
        },
        autoUpdate: true,
        updateFrequency: 'weekly'
      },
      {
        id: 'parentage_standards',
        name: 'Parentage Standards',
        description: 'Animals with verified parentage used for validation and calibration',
        role: AnimalRole.PARENTAGE_STANDARD,
        criteria: {
          minQualityScore: 0.9,
          minCallRate: 0.9,
          requiredGenomicData: true,
          priority: 'medium'
        },
        autoUpdate: true,
        updateFrequency: 'monthly'
      },
      {
        id: 'kinship_references',
        name: 'Kinship References',
        description: 'Animals used for kinship matrix construction and relationship analysis',
        role: AnimalRole.KINSHIP_REFERENCE,
        criteria: {
          minQualityScore: 0.85,
          minCallRate: 0.85,
          requiredGenomicData: true,
          priority: 'medium'
        },
        autoUpdate: true,
        updateFrequency: 'monthly'
      }
    ];

    // Create and store default groups
    defaultGroups.forEach(groupData => {
      const group = this.createDefaultGroup(groupData);
      this.genomicGroups.set(group.id, group);
    });
  }

  private createDefaultGroup(data: Partial<GenomicGroup>): GenomicGroup {
    return {
      id: data.id!,
      name: data.name!,
      description: data.description!,
      role: data.role!,
      animalIds: [],
      criteria: data.criteria!,
      metadata: {
        created: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        createdBy: 'system',
        updateReason: 'Initial system setup'
      },
      performance: {
        averageQuality: 0,
        averageCallRate: 0,
        totalSNPs: 0,
        coverageBySpecies: {}
      },
      status: 'active',
      autoUpdate: data.autoUpdate!,
      updateFrequency: data.updateFrequency!
    };
  }

  // ========================================
  // GROUP MANAGEMENT
  // ========================================

  async createGenomicGroup(
    name: string,
    description: string,
    role: AnimalRole,
    criteria: GroupCriteria,
    options: {
      autoUpdate?: boolean;
      updateFrequency?: 'daily' | 'weekly' | 'monthly' | 'manual';
      createdBy?: string;
    } = {}
  ): Promise<GenomicGroup> {
    const id = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const group: GenomicGroup = {
      id,
      name,
      description,
      role,
      animalIds: [],
      criteria,
      metadata: {
        created: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        createdBy: options.createdBy || 'user'
      },
      performance: {
        averageQuality: 0,
        averageCallRate: 0,
        totalSNPs: 0,
        coverageBySpecies: {}
      },
      status: 'active',
      autoUpdate: options.autoUpdate || false,
      updateFrequency: options.updateFrequency || 'manual'
    };

    // Populate group with animals matching criteria
    await this.updateGroupMembership(group);
    
    // Store in cache and local map
    this.genomicGroups.set(id, group);
    await this.cacheService.store(
      `genomic_group_${id}`,
      'animal_groups',
      group,
      { persistent: true, ttl: 7 * 24 * 60 * 60 * 1000 } // 7 days
    );

    // Set up auto-update if enabled
    if (group.autoUpdate) {
      this.scheduleAutoUpdate(group);
    }

    return group;
  }

  async updateGenomicGroup(
    groupId: string,
    updates: Partial<GenomicGroup>
  ): Promise<GenomicGroup> {
    const group = this.genomicGroups.get(groupId);
    if (!group) {
      throw new Error(`Genomic group ${groupId} not found`);
    }

    // Apply updates
    Object.assign(group, updates);
    group.metadata.lastUpdated = new Date().toISOString();
    group.metadata.updateReason = 'Manual update';

    // Update membership if criteria changed
    if (updates.criteria) {
      await this.updateGroupMembership(group);
    }

    // Update cache
    await this.cacheService.store(
      `genomic_group_${groupId}`,
      'animal_groups',
      group,
      { persistent: true, ttl: 7 * 24 * 60 * 60 * 1000 }
    );

    // Update auto-update schedule if needed
    if (updates.autoUpdate !== undefined || updates.updateFrequency) {
      this.updateAutoUpdateSchedule(group);
    }

    return group;
  }

  async deleteGenomicGroup(groupId: string): Promise<void> {
    const group = this.genomicGroups.get(groupId);
    if (!group) {
      throw new Error(`Genomic group ${groupId} not found`);
    }

    // Remove from cache
    await this.cacheService.invalidate(`genomic_group_${groupId}`);
    
    // Remove from local map
    this.genomicGroups.delete(groupId);
    
    // Clear auto-update schedule
    const interval = this.autoUpdateIntervals.get(groupId);
    if (interval) {
      clearInterval(interval);
      this.autoUpdateIntervals.delete(groupId);
    }
  }

  async getGenomicGroup(groupId: string): Promise<GenomicGroup | null> {
    // Try local cache first
    let group = this.genomicGroups.get(groupId);
    
    if (!group) {
      // Try service cache
      group = await this.cacheService.retrieve<GenomicGroup>(`genomic_group_${groupId}`);
      if (group) {
        this.genomicGroups.set(groupId, group);
      }
    }

    return group || null;
  }

  async getAllGenomicGroups(): Promise<GenomicGroup[]> {
    return Array.from(this.genomicGroups.values());
  }

  async getGenomicGroupsByRole(role: AnimalRole): Promise<GenomicGroup[]> {
    return Array.from(this.genomicGroups.values()).filter(group => group.role === role);
  }

  // ========================================
  // GROUP MEMBERSHIP MANAGEMENT
  // ========================================

  async updateGroupMembership(group: GenomicGroup): Promise<void> {
    try {
      // Get all animals
      const allAnimals = await animalService.getAnimals();
      
      // Filter animals based on criteria
      const eligibleAnimals = await this.filterAnimalsByCriteria(allAnimals, group.criteria);
      
      // Get genomic data for eligible animals
      const animalsWithGenomicData = await this.validateGenomicData(eligibleAnimals);
      
      // Update group membership
      const previousIds = new Set(group.animalIds);
      const newIds = new Set(animalsWithGenomicData.map(animal => animal.id));
      
      group.animalIds = Array.from(newIds);
      
      // Update animal roles
      await this.updateAnimalRoles(group, previousIds, newIds);
      
      // Update group performance metrics
      await this.updateGroupPerformanceMetrics(group);
      
      // Update cache
      await this.cacheService.updateAnimalGroup(group.id, group.animalIds);
      
      group.metadata.lastUpdated = new Date().toISOString();
      group.metadata.updateReason = 'Membership update';
      
    } catch (error) {
      console.error(`Failed to update group membership for ${group.id}:`, error);
      throw error;
    }
  }

  private async filterAnimalsByCriteria(
    animals: Animal[],
    criteria: GroupCriteria
  ): Promise<Animal[]> {
    let filtered = animals;

    // Filter by species
    if (criteria.species && criteria.species.length > 0) {
      filtered = filtered.filter(animal => criteria.species!.includes(animal.species));
    }

    // Filter by age
    if (criteria.maxAge !== undefined) {
      filtered = filtered.filter(animal => 
        animal.age !== undefined && animal.age <= criteria.maxAge!
      );
    }

    // Filter by genomic data requirement
    if (criteria.requiredGenomicData) {
      filtered = filtered.filter(animal => 
        animal.genomicData?.hasSNPData || animal.genomicData?.hasBeadChip
      );
    }

    // Exclude specific animals
    if (criteria.excludeAnimals && criteria.excludeAnimals.length > 0) {
      filtered = filtered.filter(animal => !criteria.excludeAnimals!.includes(animal.id));
    }

    // Apply custom filters
    if (criteria.customFilters) {
      for (const filter of criteria.customFilters) {
        filtered = this.applyCustomFilter(filtered, filter);
      }
    }

    return filtered;
  }

  private applyCustomFilter(
    animals: Animal[],
    filter: { field: string; operator: string; value: any }
  ): Animal[] {
    return animals.filter(animal => {
      const fieldValue = this.getFieldValue(animal, filter.field);
      
      switch (filter.operator) {
        case 'equals':
          return fieldValue === filter.value;
        case 'contains':
          return String(fieldValue).includes(String(filter.value));
        case 'greater_than':
          return Number(fieldValue) > Number(filter.value);
        case 'less_than':
          return Number(fieldValue) < Number(filter.value);
        case 'in':
          return Array.isArray(filter.value) && filter.value.includes(fieldValue);
        default:
          return true;
      }
    });
  }

  private getFieldValue(animal: Animal, field: string): any {
    const fieldParts = field.split('.');
    let value: any = animal;
    
    for (const part of fieldParts) {
      value = value?.[part];
      if (value === undefined) break;
    }
    
    return value;
  }

  private async validateGenomicData(animals: Animal[]): Promise<Animal[]> {
    const validated: Animal[] = [];
    
    for (const animal of animals) {
      // Check if animal has genomic data in cache
      const genotype = await this.cacheService.getGenotypes(animal.id);
      const qc = await this.cacheService.getQualityControl(animal.id);
      
      if (genotype && qc) {
        // Check quality thresholds
        const group = this.findGroupForAnimal(animal);
        if (group) {
          const meetsQuality = !group.criteria.minQualityScore || 
                              qc.callRate >= group.criteria.minQualityScore;
          const meetsCallRate = !group.criteria.minCallRate || 
                               genotype.callRate >= group.criteria.minCallRate;
          
          if (meetsQuality && meetsCallRate) {
            validated.push(animal);
          }
        }
      }
    }
    
    return validated;
  }

  private findGroupForAnimal(animal: Animal): GenomicGroup | null {
    // Find the group this animal should belong to based on its roles
    for (const group of this.genomicGroups.values()) {
      if (animal.roles?.some(role => role.role === group.role && role.isActive)) {
        return group;
      }
    }
    return null;
  }

  private async updateAnimalRoles(
    group: GenomicGroup,
    previousIds: Set<string>,
    newIds: Set<string>
  ): Promise<void> {
    const added = Array.from(newIds).filter(id => !previousIds.has(id));
    const removed = Array.from(previousIds).filter(id => !newIds.has(id));
    
    // Add role to new animals
    for (const animalId of added) {
      try {
        await animalService.addAnimalRole(animalId, {
          role: group.role,
          isActive: true,
          assignedDate: new Date().toISOString(),
          assignedBy: 'system',
          notes: `Added to genomic group: ${group.name}`
        });
      } catch (error) {
        console.error(`Failed to add role to animal ${animalId}:`, error);
      }
    }
    
    // Remove role from removed animals
    for (const animalId of removed) {
      try {
        await animalService.removeAnimalRole(animalId, group.role);
      } catch (error) {
        console.error(`Failed to remove role from animal ${animalId}:`, error);
      }
    }
  }

  private async updateGroupPerformanceMetrics(group: GenomicGroup): Promise<void> {
    if (group.animalIds.length === 0) {
      group.performance = {
        averageQuality: 0,
        averageCallRate: 0,
        totalSNPs: 0,
        coverageBySpecies: {}
      };
      return;
    }

    let totalQuality = 0;
    let totalCallRate = 0;
    let totalSNPs = 0;
    const speciesCount: { [species: string]: number } = {};
    let validAnimals = 0;

    for (const animalId of group.animalIds) {
      const genotype = await this.cacheService.getGenotypes(animalId);
      const qc = await this.cacheService.getQualityControl(animalId);
      
      if (genotype && qc) {
        totalQuality += qc.callRate;
        totalCallRate += genotype.callRate;
        totalSNPs += Object.keys(genotype.genotypes).length;
        
        speciesCount[genotype.species] = (speciesCount[genotype.species] || 0) + 1;
        validAnimals++;
      }
    }

    if (validAnimals > 0) {
      group.performance = {
        averageQuality: totalQuality / validAnimals,
        averageCallRate: totalCallRate / validAnimals,
        totalSNPs: Math.round(totalSNPs / validAnimals),
        coverageBySpecies: speciesCount
      };
    }
  }

  // ========================================
  // GROUP VALIDATION AND OPTIMIZATION
  // ========================================

  async validateGenomicGroup(groupId: string): Promise<GroupValidationResult> {
    const group = await this.getGenomicGroup(groupId);
    if (!group) {
      throw new Error(`Genomic group ${groupId} not found`);
    }

    // Check cache first
    const cached = this.groupValidationCache.get(groupId);
    if (cached && Date.now() - Date.parse(cached.groupId) < 60 * 60 * 1000) {
      return cached;
    }

    const result: GroupValidationResult = {
      groupId,
      isValid: true,
      issues: [],
      recommendations: [],
      score: 0,
      complianceLevel: 'excellent'
    };

    // Validate group size
    if (group.animalIds.length < 10) {
      result.issues.push({
        type: 'coverage',
        severity: 'warning',
        message: `Group has only ${group.animalIds.length} animals. Consider adding more for better representation.`,
        suggestedAction: 'Add more animals meeting the criteria'
      });
    }

    // Validate quality metrics
    if (group.performance.averageQuality < 0.9) {
      result.issues.push({
        type: 'quality',
        severity: 'critical',
        message: `Average quality score (${group.performance.averageQuality.toFixed(2)}) is below recommended threshold (0.9)`,
        suggestedAction: 'Increase quality criteria or remove low-quality animals'
      });
      result.isValid = false;
    }

    // Validate diversity
    const diversityMetrics = await this.calculateGroupDiversity(group);
    if (diversityMetrics.diversityIndex < 0.5) {
      result.issues.push({
        type: 'diversity',
        severity: 'warning',
        message: `Low genetic diversity detected (${diversityMetrics.diversityIndex.toFixed(2)})`,
        suggestedAction: 'Add animals from different genetic backgrounds'
      });
    }

    // Check for redundancy
    if (diversityMetrics.redundancyScore > 0.8) {
      result.issues.push({
        type: 'redundancy',
        severity: 'warning',
        message: `High redundancy detected (${diversityMetrics.redundancyScore.toFixed(2)})`,
        suggestedAction: 'Remove closely related animals'
      });
    }

    // Generate recommendations
    result.recommendations = await this.generateGroupRecommendations(group, result.issues);

    // Calculate overall score
    result.score = this.calculateValidationScore(result.issues);
    result.complianceLevel = this.getComplianceLevel(result.score);

    // Cache the result
    this.groupValidationCache.set(groupId, result);

    return result;
  }

  private async calculateGroupDiversity(group: GenomicGroup): Promise<{
    diversityIndex: number;
    redundancyScore: number;
    representativeness: number;
  }> {
    if (group.animalIds.length < 2) {
      return { diversityIndex: 0, redundancyScore: 1, representativeness: 0 };
    }

    // Get kinship matrix for the group
    const kinshipMatrix = await this.cacheService.getKinshipMatrix(group.animalIds);
    
    if (!kinshipMatrix) {
      return { diversityIndex: 0.5, redundancyScore: 0.5, representativeness: 0.5 };
    }

    // Calculate diversity metrics
    let totalKinship = 0;
    let comparisons = 0;
    let highKinshipPairs = 0;

    for (const animal1 of group.animalIds) {
      for (const animal2 of group.animalIds) {
        if (animal1 !== animal2 && kinshipMatrix[animal1]?.[animal2] !== undefined) {
          const kinship = kinshipMatrix[animal1][animal2];
          totalKinship += kinship;
          comparisons++;
          
          if (kinship > 0.5) {
            highKinshipPairs++;
          }
        }
      }
    }

    const averageKinship = comparisons > 0 ? totalKinship / comparisons : 0;
    const diversityIndex = Math.max(0, 1 - averageKinship);
    const redundancyScore = comparisons > 0 ? highKinshipPairs / comparisons : 0;
    const representativeness = Math.min(1, group.animalIds.length / 50); // Assume 50 is ideal

    return { diversityIndex, redundancyScore, representativeness };
  }

  private async generateGroupRecommendations(
    group: GenomicGroup,
    issues: GroupValidationResult['issues']
  ): Promise<GroupValidationResult['recommendations']> {
    const recommendations: GroupValidationResult['recommendations'] = [];

    // Recommend adding animals if group is too small
    if (group.animalIds.length < 20) {
      recommendations.push({
        action: 'add_animals',
        priority: 'medium',
        description: `Add ${20 - group.animalIds.length} more animals to improve group representation`,
        expectedImprovement: 0.2
      });
    }

    // Recommend quality improvements
    const qualityIssues = issues.filter(issue => issue.type === 'quality');
    if (qualityIssues.length > 0) {
      recommendations.push({
        action: 'update_criteria',
        priority: 'high',
        description: 'Increase quality thresholds to improve overall group quality',
        expectedImprovement: 0.3
      });
    }

    // Recommend diversity improvements
    const diversityIssues = issues.filter(issue => issue.type === 'diversity');
    if (diversityIssues.length > 0) {
      recommendations.push({
        action: 'add_animals',
        priority: 'medium',
        description: 'Add animals from different genetic backgrounds to improve diversity',
        expectedImprovement: 0.25
      });
    }

    return recommendations;
  }

  private calculateValidationScore(issues: GroupValidationResult['issues']): number {
    let score = 100;

    for (const issue of issues) {
      switch (issue.severity) {
        case 'critical':
          score -= 30;
          break;
        case 'warning':
          score -= 15;
          break;
        case 'info':
          score -= 5;
          break;
      }
    }

    return Math.max(0, score);
  }

  private getComplianceLevel(score: number): 'excellent' | 'good' | 'acceptable' | 'poor' {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'acceptable';
    return 'poor';
  }

  // ========================================
  // AUTO-UPDATE SCHEDULING
  // ========================================

  private startAutoUpdateScheduler(): void {
    // Check for groups that need updates every hour
    setInterval(async () => {
      for (const group of this.genomicGroups.values()) {
        if (group.autoUpdate && group.status === 'active') {
          const shouldUpdate = await this.shouldUpdateGroup(group);
          if (shouldUpdate) {
            await this.updateGroupMembership(group);
          }
        }
      }
    }, 60 * 60 * 1000); // 1 hour
  }

  private async shouldUpdateGroup(group: GenomicGroup): Promise<boolean> {
    const lastUpdate = new Date(group.metadata.lastUpdated);
    const now = new Date();
    const timeDiff = now.getTime() - lastUpdate.getTime();

    switch (group.updateFrequency) {
      case 'daily':
        return timeDiff > 24 * 60 * 60 * 1000;
      case 'weekly':
        return timeDiff > 7 * 24 * 60 * 60 * 1000;
      case 'monthly':
        return timeDiff > 30 * 24 * 60 * 60 * 1000;
      default:
        return false;
    }
  }

  private scheduleAutoUpdate(group: GenomicGroup): void {
    if (!group.autoUpdate) return;

    const interval = this.getUpdateInterval(group.updateFrequency);
    if (interval > 0) {
      const timeoutId = setInterval(async () => {
        await this.updateGroupMembership(group);
      }, interval);

      this.autoUpdateIntervals.set(group.id, timeoutId);
    }
  }

  private updateAutoUpdateSchedule(group: GenomicGroup): void {
    // Clear existing schedule
    const existingInterval = this.autoUpdateIntervals.get(group.id);
    if (existingInterval) {
      clearInterval(existingInterval);
      this.autoUpdateIntervals.delete(group.id);
    }

    // Set new schedule if auto-update is enabled
    if (group.autoUpdate) {
      this.scheduleAutoUpdate(group);
    }
  }

  private getUpdateInterval(frequency: 'daily' | 'weekly' | 'monthly' | 'manual'): number {
    switch (frequency) {
      case 'daily':
        return 24 * 60 * 60 * 1000;
      case 'weekly':
        return 7 * 24 * 60 * 60 * 1000;
      case 'monthly':
        return 30 * 24 * 60 * 60 * 1000;
      default:
        return 0;
    }
  }

  // ========================================
  // INTEGRATION WITH ANIMAL SERVICE
  // ========================================

  async getFilteredAnimalsForModule(
    moduleName: string,
    additionalFilters?: {
      groupIds?: string[];
      minQualityScore?: number;
      maxAge?: number;
    }
  ): Promise<Animal[]> {
    // Get base animals for module
    const baseAnimals = await animalService.getAnimalsForModule(moduleName);
    
    if (!additionalFilters) {
      return baseAnimals;
    }

    let filtered = baseAnimals;

    // Filter by genomic groups
    if (additionalFilters.groupIds && additionalFilters.groupIds.length > 0) {
      const groupAnimalIds = new Set<string>();
      
      for (const groupId of additionalFilters.groupIds) {
        const group = await this.getGenomicGroup(groupId);
        if (group) {
          group.animalIds.forEach(id => groupAnimalIds.add(id));
        }
      }
      
      filtered = filtered.filter(animal => groupAnimalIds.has(animal.id));
    }

    // Filter by quality score
    if (additionalFilters.minQualityScore !== undefined) {
      const qualityFiltered: Animal[] = [];
      
      for (const animal of filtered) {
        const qc = await this.cacheService.getQualityControl(animal.id);
        if (qc && qc.callRate >= additionalFilters.minQualityScore) {
          qualityFiltered.push(animal);
        }
      }
      
      filtered = qualityFiltered;
    }

    // Filter by age
    if (additionalFilters.maxAge !== undefined) {
      filtered = filtered.filter(animal => 
        animal.age === undefined || animal.age <= additionalFilters.maxAge!
      );
    }

    return filtered;
  }

  // ========================================
  // PUBLIC API
  // ========================================

  async getGroupPerformanceMetrics(groupId: string): Promise<GroupPerformanceMetrics> {
    const group = await this.getGenomicGroup(groupId);
    if (!group) {
      throw new Error(`Genomic group ${groupId} not found`);
    }

    const diversityMetrics = await this.calculateGroupDiversity(group);
    
    return {
      totalAnimals: group.animalIds.length,
      activeAnimals: group.animalIds.length, // Assume all are active
      qualityDistribution: await this.getQualityDistribution(group),
      speciesDistribution: group.performance.coverageBySpecies,
      averageKinshipWithinGroup: diversityMetrics.diversityIndex,
      diversityIndex: diversityMetrics.diversityIndex,
      redundancyScore: diversityMetrics.redundancyScore,
      representativeness: diversityMetrics.representativeness,
      lastAnalysisDate: group.metadata.lastUpdated
    };
  }

  private async getQualityDistribution(group: GenomicGroup): Promise<{ [range: string]: number }> {
    const distribution: { [range: string]: number } = {
      'excellent': 0,
      'good': 0,
      'fair': 0,
      'poor': 0
    };

    for (const animalId of group.animalIds) {
      const qc = await this.cacheService.getQualityControl(animalId);
      if (qc) {
        if (qc.callRate >= 0.95) distribution['excellent']++;
        else if (qc.callRate >= 0.9) distribution['good']++;
        else if (qc.callRate >= 0.8) distribution['fair']++;
        else distribution['poor']++;
      }
    }

    return distribution;
  }

  async exportGroupConfiguration(): Promise<{ [groupId: string]: GenomicGroup }> {
    const config: { [groupId: string]: GenomicGroup } = {};
    
    for (const [groupId, group] of this.genomicGroups.entries()) {
      config[groupId] = { ...group };
    }
    
    return config;
  }

  async importGroupConfiguration(config: { [groupId: string]: GenomicGroup }): Promise<void> {
    for (const [groupId, group] of Object.entries(config)) {
      this.genomicGroups.set(groupId, group);
      
      // Update cache
      await this.cacheService.store(
        `genomic_group_${groupId}`,
        'animal_groups',
        group,
        { persistent: true, ttl: 7 * 24 * 60 * 60 * 1000 }
      );
      
      // Set up auto-update if enabled
      if (group.autoUpdate) {
        this.scheduleAutoUpdate(group);
      }
    }
  }
}

export default AnimalGenomicGroupService;
export { GenomicGroup, GroupCriteria, GroupValidationResult, GroupPerformanceMetrics }; 