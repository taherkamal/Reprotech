import api from '@/services/api';
import {
  FormulatedMedia,
  FormulatedMediaIngredient,
  CreateFormulatedMediaRequest,
  FormulatedMediaResponse,
  FormulatedMediaListResponse,
  FormulatedMediaFilters,
  FormulatedMediaCalculation,
  OsmolarityContribution,
  CostContribution,
  QualityAssessment,
  QualityFactor,
  FormulatedMediaStatus
} from '../types/mediaTypes';
import { InventoryItem } from '@/modules/inventory/types/inventoryTypes';

// Formulated Media API Service
export const formulatedMediaApi = {
  // Get all formulated media with filters
  getFormulatedMedia: async (filters?: FormulatedMediaFilters, page = 1, limit = 10): Promise<FormulatedMediaListResponse> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.preparedBy) params.append('preparedBy', filters.preparedBy);
    if (filters?.formulationCode) params.append('formulationCode', filters.formulationCode);
    if (filters?.containsIngredient) params.append('containsIngredient', filters.containsIngredient);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.dateRange) {
      params.append('startDate', filters.dateRange.start.toISOString());
      params.append('endDate', filters.dateRange.end.toISOString());
    }
    if (filters?.osmolarityRange) {
      params.append('osmolarityMin', filters.osmolarityRange.min.toString());
      params.append('osmolarityMax', filters.osmolarityRange.max.toString());
    }
    if (filters?.costRange) {
      params.append('costMin', filters.costRange.min.toString());
      params.append('costMax', filters.costRange.max.toString());
    }
    if (filters?.qualityScoreRange) {
      params.append('qualityMin', filters.qualityScoreRange.min.toString());
      params.append('qualityMax', filters.qualityScoreRange.max.toString());
    }
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await api.get(`/media/formulated?${params.toString()}`);
    return response.data;
  },

  // Get single formulated media by ID
  getFormulatedMediaById: async (mediaId: string): Promise<FormulatedMediaResponse> => {
    const response = await api.get(`/media/formulated/${mediaId}`);
    return response.data;
  },

  // Create new formulated media
  createFormulatedMedia: async (data: CreateFormulatedMediaRequest): Promise<FormulatedMediaResponse> => {
    const response = await api.post('/media/formulated', data);
    return response.data;
  },

  // Update formulated media
  updateFormulatedMedia: async (mediaId: string, data: Partial<CreateFormulatedMediaRequest>): Promise<FormulatedMediaResponse> => {
    const response = await api.put(`/media/formulated/${mediaId}`, data);
    return response.data;
  },

  // Delete formulated media
  deleteFormulatedMedia: async (mediaId: string): Promise<{ success: boolean; message?: string }> => {
    const response = await api.delete(`/media/formulated/${mediaId}`);
    return response.data;
  },

  // Update status
  updateStatus: async (mediaId: string, status: FormulatedMediaStatus): Promise<FormulatedMediaResponse> => {
    const response = await api.patch(`/media/formulated/${mediaId}/status`, { status });
    return response.data;
  },

  // Get calculations for preview
  calculateFormulation: async (ingredients: { inventoryItemId: string; amountUsed: number; unit: string }[]): Promise<{ success: boolean; data: FormulatedMediaCalculation }> => {
    const response = await api.post('/media/formulated/calculate', { ingredients });
    return response.data;
  }
};

// Osmolarity Calculation Service
export class OsmolarityCalculationService {
  
  /**
   * Calculate total osmolarity from formulated media ingredients
   * Uses chemical properties from inventory items
   */
  static calculateTotalOsmolarity(ingredients: FormulatedMediaIngredient[], totalVolume: number): FormulatedMediaCalculation {
    let totalOsmolarity = 0;
    const osmolarityBreakdown: OsmolarityContribution[] = [];
    const costBreakdown: CostContribution[] = [];
    let totalCost = 0;
    const compatibilityWarnings: string[] = [];
    const preparationInstructions: string[] = [];

    ingredients.forEach(ingredient => {
      // Calculate osmolarity contribution for this ingredient
      const osmolarityContrib = this.calculateIngredientOsmolarity(ingredient, totalVolume);
      totalOsmolarity += osmolarityContrib;

      osmolarityBreakdown.push({
        ingredientName: ingredient.chemicalName,
        contribution: osmolarityContrib,
        percentage: 0 // Will be calculated after total is known
      });

      // Calculate cost contribution
      const ingredientCost = this.calculateIngredientCost(ingredient);
      totalCost += ingredientCost;

      costBreakdown.push({
        ingredientName: ingredient.chemicalName,
        cost: ingredientCost,
        percentage: 0 // Will be calculated after total is known
      });

      // Check for compatibility warnings
      const warnings = this.checkCompatibilityWarnings(ingredient, ingredients);
      compatibilityWarnings.push(...warnings);

      // Generate preparation instructions
      const instructions = this.generatePreparationInstructions(ingredient);
      preparationInstructions.push(...instructions);
    });

    // Calculate percentages
    osmolarityBreakdown.forEach(item => {
      item.percentage = totalOsmolarity > 0 ? (item.contribution / totalOsmolarity) * 100 : 0;
    });

    costBreakdown.forEach(item => {
      item.percentage = totalCost > 0 ? (item.cost / totalCost) * 100 : 0;
    });

    // Calculate quality assessment
    const qualityAssessment = this.calculateQualityAssessment(ingredients, totalOsmolarity);

    return {
      totalOsmolarity: Math.round(totalOsmolarity * 100) / 100,
      osmolarityBreakdown,
      totalCost: Math.round(totalCost * 100) / 100,
      costBreakdown,
      qualityAssessment,
      compatibilityWarnings: [...new Set(compatibilityWarnings)], // Remove duplicates
      preparationInstructions: [...new Set(preparationInstructions)] // Remove duplicates
    };
  }

  /**
   * Calculate osmolarity contribution for a single ingredient
   */
  private static calculateIngredientOsmolarity(ingredient: FormulatedMediaIngredient, totalVolume: number): number {
    if (!ingredient.molecularWeight || ingredient.molecularWeight <= 0) {
      console.warn(`No molecular weight available for ${ingredient.chemicalName}`);
      return 0;
    }

    // Convert amount to moles
    let amountInGrams = ingredient.amountUsed;
    
    // Convert to grams if needed
    switch (ingredient.unit.toLowerCase()) {
      case 'mg':
        amountInGrams = ingredient.amountUsed / 1000;
        break;
      case 'μg':
      case 'ug':
        amountInGrams = ingredient.amountUsed / 1000000;
        break;
      case 'kg':
        amountInGrams = ingredient.amountUsed * 1000;
        break;
      case 'g':
      default:
        amountInGrams = ingredient.amountUsed;
        break;
    }

    // Calculate moles
    const moles = amountInGrams / ingredient.molecularWeight;
    
    // Calculate molarity (moles per liter)
    const volumeInLiters = totalVolume / 1000; // Convert mL to L
    const molarity = moles / volumeInLiters;
    
    // Calculate osmolarity (assuming dissociation factor from osmolarityContribution field)
    // If osmolarityContribution is not set, assume 1 (no dissociation)
    const dissociationFactor = ingredient.osmolarityContribution || 1;
    const osmolarity = molarity * dissociationFactor * 1000; // Convert to mOsm/kg
    
    return osmolarity;
  }

  /**
   * Calculate cost for a single ingredient
   */
  private static calculateIngredientCost(ingredient: FormulatedMediaIngredient): number {
    // This would typically get cost from inventory item
    // For now, using a mock calculation based on amount and unit
    const baseCostPerGram = 0.50; // $0.50 per gram base cost
    
    let amountInGrams = ingredient.amountUsed;
    switch (ingredient.unit.toLowerCase()) {
      case 'mg':
        amountInGrams = ingredient.amountUsed / 1000;
        break;
      case 'μg':
      case 'ug':
        amountInGrams = ingredient.amountUsed / 1000000;
        break;
      case 'kg':
        amountInGrams = ingredient.amountUsed * 1000;
        break;
      case 'g':
      default:
        amountInGrams = ingredient.amountUsed;
        break;
    }

    return amountInGrams * baseCostPerGram;
  }

  /**
   * Check for compatibility warnings between ingredients
   */
  private static checkCompatibilityWarnings(ingredient: FormulatedMediaIngredient, allIngredients: FormulatedMediaIngredient[]): string[] {
    const warnings: string[] = [];

    // Check for hazardous combinations
    if (ingredient.hazardClass === 'flammable') {
      const hasOxidizer = allIngredients.some(ing => ing.hazardClass === 'toxic' && ing.ingredientId !== ingredient.ingredientId);
      if (hasOxidizer) {
        warnings.push(`WARNING: Flammable ingredient ${ingredient.chemicalName} combined with toxic substances - ensure proper safety protocols`);
      }
    }

    // Check for storage temperature conflicts
    if (ingredient.storageTemperature) {
      const conflictingTemps = allIngredients.filter(ing => 
        ing.storageTemperature && 
        ing.storageTemperature !== ingredient.storageTemperature &&
        ing.ingredientId !== ingredient.ingredientId
      );
      
      if (conflictingTemps.length > 0) {
        warnings.push(`NOTE: ${ingredient.chemicalName} requires ${ingredient.storageTemperature} storage - may need temperature optimization`);
      }
    }

    // Check for pH incompatibilities (simplified logic)
    if (ingredient.chemicalName.toLowerCase().includes('acid')) {
      const hasBase = allIngredients.some(ing => 
        ing.chemicalName.toLowerCase().includes('hydroxide') || 
        ing.chemicalName.toLowerCase().includes('carbonate')
      );
      if (hasBase) {
        warnings.push(`CAUTION: Acid-base reaction possible between ${ingredient.chemicalName} and basic compounds - check pH stability`);
      }
    }

    return warnings;
  }

  /**
   * Generate preparation instructions for an ingredient
   */
  private static generatePreparationInstructions(ingredient: FormulatedMediaIngredient): string[] {
    const instructions: string[] = [];

    // Storage temperature instructions
    if (ingredient.storageTemperature && ingredient.storageTemperature !== 'Room Temp') {
      instructions.push(`Equilibrate ${ingredient.chemicalName} to room temperature before use`);
    }

    // Hazard-specific instructions
    switch (ingredient.hazardClass) {
      case 'toxic':
        instructions.push(`Handle ${ingredient.chemicalName} in fume hood with appropriate PPE`);
        break;
      case 'corrosive':
        instructions.push(`Use acid-resistant gloves and eyewear when handling ${ingredient.chemicalName}`);
        break;
      case 'flammable':
        instructions.push(`Keep ${ingredient.chemicalName} away from heat sources and open flames`);
        break;
    }

    // Dissolution instructions based on amount
    if (ingredient.amountUsed > 1000 && ingredient.unit === 'mg') {
      instructions.push(`Dissolve ${ingredient.chemicalName} gradually while stirring to ensure complete dissolution`);
    }

    return instructions;
  }

  /**
   * Calculate overall quality assessment
   */
  private static calculateQualityAssessment(ingredients: FormulatedMediaIngredient[], totalOsmolarity: number): QualityAssessment {
    const factors: QualityFactor[] = [];

    // Osmolarity factor (target: 280-320 mOsm/kg for most media)
    const osmolarityScore = this.calculateOsmolarityScore(totalOsmolarity);
    factors.push({
      factor: 'Osmolarity Target',
      score: osmolarityScore,
      weight: 0.3,
      notes: `${totalOsmolarity.toFixed(1)} mOsm/kg (target: 280-320)`
    });

    // Ingredient quality factor
    const avgPurity = ingredients.reduce((sum, ing) => sum + (ing.purity || 95), 0) / ingredients.length;
    const purityScore = Math.min(10, avgPurity / 10);
    factors.push({
      factor: 'Ingredient Purity',
      score: purityScore,
      weight: 0.25,
      notes: `Average purity: ${avgPurity.toFixed(1)}%`
    });

    // Safety factor (based on hazard classes)
    const safetyScore = this.calculateSafetyScore(ingredients);
    factors.push({
      factor: 'Safety Profile',
      score: safetyScore,
      weight: 0.2,
      notes: `Based on ingredient hazard classifications`
    });

    // Stability factor (based on storage requirements)
    const stabilityScore = this.calculateStabilityScore(ingredients);
    factors.push({
      factor: 'Storage Stability',
      score: stabilityScore,
      weight: 0.25,
      notes: `Based on storage temperature requirements`
    });

    // Calculate weighted overall score
    const overallScore = factors.reduce((sum, factor) => sum + (factor.score * factor.weight), 0);

    const recommendations: string[] = [];
    if (osmolarityScore < 7) {
      recommendations.push('Consider adjusting ingredient concentrations to optimize osmolarity');
    }
    if (purityScore < 8) {
      recommendations.push('Consider using higher purity ingredients for better results');
    }
    if (safetyScore < 7) {
      recommendations.push('Review safety protocols for hazardous ingredients');
    }
    if (stabilityScore < 7) {
      recommendations.push('Consider storage conditions and shelf life limitations');
    }

    return {
      overallScore: Math.round(overallScore * 100) / 100,
      factors,
      recommendations
    };
  }

  private static calculateOsmolarityScore(osmolarity: number): number {
    // Optimal range: 280-320 mOsm/kg
    if (osmolarity >= 280 && osmolarity <= 320) return 10;
    if (osmolarity >= 270 && osmolarity <= 330) return 8;
    if (osmolarity >= 250 && osmolarity <= 350) return 6;
    if (osmolarity >= 200 && osmolarity <= 400) return 4;
    return 2;
  }

  private static calculateSafetyScore(ingredients: FormulatedMediaIngredient[]): number {
    const hazardCounts = {
      'non-hazardous': 0,
      'irritant': 0,
      'toxic': 0,
      'corrosive': 0,
      'flammable': 0,
      'biohazard': 0
    };

    ingredients.forEach(ing => {
      if (ing.hazardClass) {
        hazardCounts[ing.hazardClass]++;
      } else {
        hazardCounts['non-hazardous']++;
      }
    });

    const totalIngredients = ingredients.length;
    const safePercentage = (hazardCounts['non-hazardous'] + hazardCounts['irritant'] * 0.8) / totalIngredients;
    const hazardousPercentage = (hazardCounts['toxic'] + hazardCounts['corrosive'] + hazardCounts['biohazard']) / totalIngredients;

    if (hazardousPercentage === 0) return 10;
    if (hazardousPercentage < 0.2) return 8;
    if (hazardousPercentage < 0.4) return 6;
    if (hazardousPercentage < 0.6) return 4;
    return 2;
  }

  private static calculateStabilityScore(ingredients: FormulatedMediaIngredient[]): number {
    const tempRequirements = ingredients.map(ing => ing.storageTemperature || 'Room Temp');
    const uniqueTemps = [...new Set(tempRequirements)];

    // Score based on storage complexity
    if (uniqueTemps.length === 1 && uniqueTemps[0] === 'Room Temp') return 10;
    if (uniqueTemps.length === 1 && uniqueTemps[0] === '4°C') return 9;
    if (uniqueTemps.length <= 2) return 7;
    if (uniqueTemps.includes('LN2') || uniqueTemps.includes('-80°C')) return 5;
    return 6;
  }
}

// Utility functions
export const formulatedMediaUtils = {
  // Generate unique media ID
  generateMediaId: (): string => {
    return `FM-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
  },

  // Generate formulation code
  generateFormulationCode: (name: string): string => {
    const prefix = name.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    return `${prefix}-${timestamp}`;
  },

  // Generate batch number
  generateBatchNumber: (): string => {
    const year = new Date().getFullYear();
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    const day = new Date().getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `FM-${year}${month}${day}-${random}`;
  },

  // Calculate expiry date based on shortest ingredient expiry
  calculateExpiryDate: (ingredients: FormulatedMediaIngredient[], preparedDate: Date): Date => {
    const expiryDates = ingredients
      .map(ing => ing.expiryDate)
      .filter((date): date is Date => date !== undefined);

    if (expiryDates.length === 0) {
      // Default to 7 days if no ingredient expiry data
      const defaultExpiry = new Date(preparedDate);
      defaultExpiry.setDate(defaultExpiry.getDate() + 7);
      return defaultExpiry;
    }

    // Return the earliest expiry date
    return new Date(Math.min(...expiryDates.map(date => date.getTime())));
  },

  // Validate formulation before creation
  validateFormulation: (data: CreateFormulatedMediaRequest): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push('Media name is required');
    }

    if (!data.linkedIngredients || data.linkedIngredients.length === 0) {
      errors.push('At least one ingredient is required');
    }

    if (data.totalVolume <= 0) {
      errors.push('Total volume must be greater than 0');
    }

    data.linkedIngredients.forEach((ingredient, index) => {
      if (!ingredient.inventoryItemId) {
        errors.push(`Ingredient ${index + 1}: Inventory item is required`);
      }
      if (ingredient.amountUsed <= 0) {
        errors.push(`Ingredient ${index + 1}: Amount must be greater than 0`);
      }
      if (!ingredient.unit) {
        errors.push(`Ingredient ${index + 1}: Unit is required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

export default formulatedMediaApi; 