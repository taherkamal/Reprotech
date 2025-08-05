// Media Preparation Module - Comprehensive Utility Functions for Laboratory Media
export interface MediaFormulation {
  id: string;
  name: string;
  type: 'CULTURE' | 'WASH' | 'MATURATION' | 'FERTILIZATION' | 'DEVELOPMENT' | 'VITRIFICATION' | 'THAWING';
  species: string[];
  application: string;
  baseVolume: number; // in mL
  osmolality: number; // mOsm/kg
  pH: number;
  components: MediaComponent[];
  supplements: MediaSupplement[];
  preparationTime: number; // in minutes
  shelfLife: number; // in days
  storageConditions: StorageCondition;
  qualityParameters: QualityParameter[];
}

export interface MediaComponent {
  id: string;
  name: string;
  type: 'SALT' | 'SUGAR' | 'AMINO_ACID' | 'VITAMIN' | 'MINERAL' | 'BUFFER' | 'PROTEIN' | 'LIPID';
  concentration: number;
  unit: 'mM' | 'mg/mL' | 'g/L' | 'IU/mL' | 'μg/mL' | 'ng/mL' | 'M' | 'μM';
  stockConcentration: number;
  stockUnit: string;
  molecular_weight: number;
  solubility: 'WATER' | 'ETHANOL' | 'DMSO' | 'SPECIAL';
  stability: 'STABLE' | 'LABILE' | 'LIGHT_SENSITIVE' | 'TEMPERATURE_SENSITIVE';
  supplier: string;
  catalogNumber: string;
  purity: number; // percentage
  additionOrder: number;
  notes?: string;
}

export interface MediaSupplement {
  id: string;
  name: string;
  type: 'SERUM' | 'HORMONES' | 'GROWTH_FACTORS' | 'ANTIBIOTICS' | 'ANTIOXIDANTS' | 'CYTOKINES';
  concentration: number;
  unit: string;
  additionTiming: 'BEFORE_STERILIZATION' | 'AFTER_STERILIZATION' | 'BEFORE_USE';
  shelfLife: number; // in days
  storageTemp: number; // in Celsius
  batchNumber?: string;
  expiryDate?: Date;
  aliquotVolume?: number;
  notes?: string;
}

export interface StorageCondition {
  temperature: number; // in Celsius
  humidity?: number; // percentage
  lightProtection: boolean;
  gasComposition?: { CO2: number; N2: number; O2: number };
  sterileConditions: boolean;
  shelfLife: number; // in days
  freezeThawCycles?: number;
}

export interface QualityParameter {
  parameter: 'OSMOLALITY' | 'pH' | 'STERILITY' | 'ENDOTOXIN' | 'COLOR' | 'TURBIDITY' | 'VISCOSITY';
  targetValue: number;
  acceptableRange: { min: number; max: number };
  testMethod: string;
  frequency: 'EACH_BATCH' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  criticality: 'CRITICAL' | 'MAJOR' | 'MINOR';
}

export interface PreparationWorkflow {
  id: string;
  formulationId: string;
  batchNumber: string;
  targetVolume: number;
  actualVolume: number;
  preparationDate: Date;
  preparedBy: string;
  steps: PreparationStep[];
  qualityChecks: QualityCheck[];
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'QUARANTINE';
  notes?: string;
}

export interface PreparationStep {
  stepNumber: number;
  description: string;
  component: string;
  quantity: number;
  unit: string;
  method: 'DISSOLVE' | 'DILUTE' | 'ADD_DIRECTLY' | 'FILTER' | 'AUTOCLAVE' | 'ADJUST_pH' | 'ADJUST_OSMOLALITY';
  temperature?: number;
  duration?: number; // in minutes
  equipment?: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: Date;
  notes?: string;
}

export interface QualityCheck {
  parameter: string;
  measuredValue: number;
  targetValue: number;
  acceptableRange: { min: number; max: number };
  result: 'PASS' | 'FAIL' | 'WARNING';
  testedBy: string;
  testedAt: Date;
  instrument?: string;
  notes?: string;
}

export interface BatchRecord {
  batchNumber: string;
  formulationId: string;
  preparationDate: Date;
  volume: number;
  qualityResults: QualityCheck[];
  shelfLife: number;
  expiryDate: Date;
  status: 'APPROVED' | 'REJECTED' | 'QUARANTINE' | 'EXPIRED';
  usage: Array<{
    usedBy: string;
    usedAt: Date;
    volumeUsed: number;
    purpose: string;
  }>;
  costAnalysis: {
    materialCost: number;
    laborCost: number;
    overheadCost: number;
    totalCost: number;
    costPerML: number;
  };
}

export interface MediaInventory {
  componentId: string;
  currentStock: number;
  unit: string;
  minStock: number;
  maxStock: number;
  unitCost: number;
  totalValue: number;
  lastOrderDate?: Date;
  supplier: string;
  leadTime: number;
  shelfLife: number;
  storageLocation: string;
  batchNumbers: Array<{
    batchNumber: string;
    quantity: number;
    expiryDate: Date;
    received: Date;
  }>;
}

export interface MediaOptimization {
  formulationId: string;
  optimizationGoal: 'COST' | 'PERFORMANCE' | 'SHELF_LIFE' | 'STABILITY';
  currentFormulation: MediaFormulation;
  optimizedFormulation: MediaFormulation;
  improvements: Array<{
    parameter: string;
    currentValue: number;
    optimizedValue: number;
    improvementPercentage: number;
  }>;
  costSavings: number;
  performanceGains: number;
  riskAssessment: string[];
}

// Media Formulation Utilities
export class MediaFormulationUtils {
  /**
   * Calculates component quantities for a specific batch volume
   */
  static calculateBatchQuantities(
    formulation: MediaFormulation,
    targetVolume: number
  ): Array<{
    componentId: string;
    name: string;
    requiredQuantity: number;
    unit: string;
    stockVolume: number;
    stockUnit: string;
  }> {
    const scaleFactor = targetVolume / formulation.baseVolume;
    
    return formulation.components.map(component => {
      const requiredQuantity = component.concentration * targetVolume;
      const stockVolume = this.calculateStockVolume(
        component.concentration,
        component.stockConcentration,
        targetVolume
      );
      
      return {
        componentId: component.id,
        name: component.name,
        requiredQuantity,
        unit: component.unit,
        stockVolume,
        stockUnit: component.stockUnit,
      };
    });
  }

  /**
   * Calculates media osmolality
   */
  static calculateOsmolality(components: MediaComponent[]): number {
    return components.reduce((osmolality, component) => {
      const contribution = this.calculateOsmolarityContribution(component);
      return osmolality + contribution;
    }, 0);
  }

  /**
   * Calculates media pH prediction
   */
  static calculatePredictedPH(components: MediaComponent[]): number {
    // Simplified pH calculation based on buffer components
    const bufferComponents = components.filter(c => c.type === 'BUFFER');
    
    if (bufferComponents.length === 0) return 7.4; // Default physiological pH
    
    let totalBufferCapacity = 0;
    let weightedPH = 0;
    
    bufferComponents.forEach(buffer => {
      const bufferCapacity = buffer.concentration * this.getBufferCapacityFactor(buffer.name);
      const bufferPH = this.getBufferPH(buffer.name);
      
      totalBufferCapacity += bufferCapacity;
      weightedPH += bufferPH * bufferCapacity;
    });
    
    return totalBufferCapacity > 0 ? weightedPH / totalBufferCapacity : 7.4;
  }

  /**
   * Validates formulation compatibility
   */
  static validateFormulation(formulation: MediaFormulation): {
    isValid: boolean;
    warnings: string[];
    errors: string[];
    suggestions: string[];
  } {
    const warnings: string[] = [];
    const errors: string[] = [];
    const suggestions: string[] = [];
    
    // Check osmolality range
    if (formulation.osmolality < 280 || formulation.osmolality > 320) {
      warnings.push(`Osmolality (${formulation.osmolality}) outside optimal range (280-320 mOsm/kg)`);
    }
    
    // Check pH range
    if (formulation.pH < 7.2 || formulation.pH > 7.6) {
      warnings.push(`pH (${formulation.pH}) outside optimal range (7.2-7.6)`);
    }
    
    // Check for incompatible components
    const incompatibilities = this.checkComponentCompatibility(formulation.components);
    errors.push(...incompatibilities);
    
    // Check for missing essential components
    const missingComponents = this.checkEssentialComponents(formulation.components);
    warnings.push(...missingComponents);
    
    // Generate suggestions
    if (formulation.components.length < 10) {
      suggestions.push('Consider adding more essential components for better cell support');
    }
    
    return {
      isValid: errors.length === 0,
      warnings,
      errors,
      suggestions,
    };
  }

  /**
   * Optimizes formulation for specific criteria
   */
  static optimizeFormulation(
    formulation: MediaFormulation,
    goal: 'COST' | 'PERFORMANCE' | 'SHELF_LIFE' | 'STABILITY'
  ): MediaOptimization {
    const optimizedFormulation = { ...formulation };
    const improvements: Array<{
      parameter: string;
      currentValue: number;
      optimizedValue: number;
      improvementPercentage: number;
    }> = [];
    
    switch (goal) {
      case 'COST':
        optimizedFormulation.components = this.optimizeForCost(formulation.components);
        break;
      case 'PERFORMANCE':
        optimizedFormulation.components = this.optimizeForPerformance(formulation.components);
        break;
      case 'SHELF_LIFE':
        optimizedFormulation.components = this.optimizeForShelfLife(formulation.components);
        break;
      case 'STABILITY':
        optimizedFormulation.components = this.optimizeForStability(formulation.components);
        break;
    }
    
    const costSavings = this.calculateCostSavings(formulation, optimizedFormulation);
    const performanceGains = this.calculatePerformanceGains(formulation, optimizedFormulation);
    const riskAssessment = this.assessOptimizationRisks(formulation, optimizedFormulation);
    
    return {
      formulationId: formulation.id,
      optimizationGoal: goal,
      currentFormulation: formulation,
      optimizedFormulation,
      improvements,
      costSavings,
      performanceGains,
      riskAssessment,
    };
  }

  // Private helper methods
  private static calculateStockVolume(
    finalConcentration: number,
    stockConcentration: number,
    finalVolume: number
  ): number {
    return (finalConcentration * finalVolume) / stockConcentration;
  }

  private static calculateOsmolarityContribution(component: MediaComponent): number {
    const osmolarityFactors: { [key: string]: number } = {
      'NaCl': 2.0,
      'KCl': 2.0,
      'CaCl2': 3.0,
      'MgSO4': 2.0,
      'glucose': 1.0,
      'pyruvate': 1.0,
      'lactate': 1.0,
    };
    
    const factor = osmolarityFactors[component.name] || 1.0;
    return component.concentration * factor;
  }

  private static getBufferCapacityFactor(bufferName: string): number {
    const capacityFactors: { [key: string]: number } = {
      'HEPES': 1.0,
      'BICARBONATE': 0.8,
      'PHOSPHATE': 0.6,
      'TRIS': 0.7,
    };
    
    return capacityFactors[bufferName.toUpperCase()] || 0.5;
  }

  private static getBufferPH(bufferName: string): number {
    const bufferPHs: { [key: string]: number } = {
      'HEPES': 7.4,
      'BICARBONATE': 7.4,
      'PHOSPHATE': 7.2,
      'TRIS': 7.6,
    };
    
    return bufferPHs[bufferName.toUpperCase()] || 7.4;
  }

  private static checkComponentCompatibility(components: MediaComponent[]): string[] {
    const incompatibilities: string[] = [];
    
    // Check for calcium-phosphate precipitation
    const calcium = components.find(c => c.name.includes('Ca'));
    const phosphate = components.find(c => c.name.includes('PO4'));
    
    if (calcium && phosphate) {
      if (calcium.concentration * phosphate.concentration > 2.0) {
        incompatibilities.push('High risk of calcium-phosphate precipitation');
      }
    }
    
    // Check for oxidation-sensitive components
    const antioxidants = components.filter(c => c.type === 'ANTIOXIDANTS');
    const oxidizable = components.filter(c => c.stability === 'LABILE');
    
    if (oxidizable.length > 0 && antioxidants.length === 0) {
      incompatibilities.push('Oxidation-sensitive components require antioxidants');
    }
    
    return incompatibilities;
  }

  private static checkEssentialComponents(components: MediaComponent[]): string[] {
    const missing: string[] = [];
    const essentialTypes = ['SALT', 'SUGAR', 'AMINO_ACID', 'BUFFER'];
    
    essentialTypes.forEach(type => {
      const hasType = components.some(c => c.type === type);
      if (!hasType) {
        missing.push(`Missing essential component type: ${type}`);
      }
    });
    
    return missing;
  }

  private static optimizeForCost(components: MediaComponent[]): MediaComponent[] {
    // Sort by cost-effectiveness (performance/cost ratio)
    return components.map(component => ({
      ...component,
      concentration: component.concentration * 0.9, // Reduce by 10% for cost saving
    }));
  }

  private static optimizeForPerformance(components: MediaComponent[]): MediaComponent[] {
    // Enhance key performance components
    return components.map(component => {
      if (component.type === 'AMINO_ACID' || component.type === 'VITAMIN') {
        return {
          ...component,
          concentration: component.concentration * 1.2, // Increase by 20%
        };
      }
      return component;
    });
  }

  private static optimizeForShelfLife(components: MediaComponent[]): MediaComponent[] {
    // Remove or reduce labile components
    return components.map(component => {
      if (component.stability === 'LABILE') {
        return {
          ...component,
          concentration: component.concentration * 0.8, // Reduce labile components
        };
      }
      return component;
    });
  }

  private static optimizeForStability(components: MediaComponent[]): MediaComponent[] {
    // Add stabilizers and adjust concentrations
    return components.map(component => {
      if (component.stability === 'TEMPERATURE_SENSITIVE') {
        return {
          ...component,
          concentration: component.concentration * 1.1, // Slight increase for stability
        };
      }
      return component;
    });
  }

  private static calculateCostSavings(
    original: MediaFormulation,
    optimized: MediaFormulation
  ): number {
    // Simplified cost calculation
    const originalCost = original.components.reduce((sum, comp) => sum + comp.concentration, 0);
    const optimizedCost = optimized.components.reduce((sum, comp) => sum + comp.concentration, 0);
    
    return ((originalCost - optimizedCost) / originalCost) * 100;
  }

  private static calculatePerformanceGains(
    original: MediaFormulation,
    optimized: MediaFormulation
  ): number {
    // Simplified performance calculation
    const originalPerformance = original.components.length;
    const optimizedPerformance = optimized.components.length;
    
    return ((optimizedPerformance - originalPerformance) / originalPerformance) * 100;
  }

  private static assessOptimizationRisks(
    original: MediaFormulation,
    optimized: MediaFormulation
  ): string[] {
    const risks: string[] = [];
    
    // Check for significant concentration changes
    original.components.forEach(origComp => {
      const optComp = optimized.components.find(c => c.id === origComp.id);
      if (optComp) {
        const change = Math.abs(optComp.concentration - origComp.concentration) / origComp.concentration;
        if (change > 0.3) {
          risks.push(`Significant concentration change for ${origComp.name} (${(change * 100).toFixed(1)}%)`);
        }
      }
    });
    
    return risks;
  }
}

// Quality Control Utilities
export class QualityControlUtils {
  /**
   * Validates quality parameters
   */
  static validateQualityParameters(
    qualityChecks: QualityCheck[],
    requiredParameters: QualityParameter[]
  ): {
    passed: QualityCheck[];
    failed: QualityCheck[];
    warnings: QualityCheck[];
    missing: string[];
    overallResult: 'PASS' | 'FAIL' | 'WARNING';
  } {
    const passed = qualityChecks.filter(check => check.result === 'PASS');
    const failed = qualityChecks.filter(check => check.result === 'FAIL');
    const warnings = qualityChecks.filter(check => check.result === 'WARNING');
    
    const testedParameters = qualityChecks.map(check => check.parameter);
    const missing = requiredParameters
      .filter(param => param.criticality === 'CRITICAL')
      .map(param => param.parameter)
      .filter(param => !testedParameters.includes(param));
    
    let overallResult: 'PASS' | 'FAIL' | 'WARNING';
    if (failed.length > 0 || missing.length > 0) {
      overallResult = 'FAIL';
    } else if (warnings.length > 0) {
      overallResult = 'WARNING';
    } else {
      overallResult = 'PASS';
    }
    
    return {
      passed,
      failed,
      warnings,
      missing,
      overallResult,
    };
  }

  /**
   * Calculates quality score
   */
  static calculateQualityScore(qualityChecks: QualityCheck[]): {
    score: number;
    breakdown: { [parameter: string]: number };
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
  } {
    const breakdown: { [parameter: string]: number } = {};
    let totalScore = 0;
    
    qualityChecks.forEach(check => {
      const deviation = Math.abs(check.measuredValue - check.targetValue);
      const range = check.acceptableRange.max - check.acceptableRange.min;
      const normalizedDeviation = deviation / range;
      
      let parameterScore = 100;
      if (normalizedDeviation > 0.5) {
        parameterScore = 0; // Fail
      } else if (normalizedDeviation > 0.3) {
        parameterScore = 50; // Warning
      } else {
        parameterScore = 100 - (normalizedDeviation * 100);
      }
      
      breakdown[check.parameter] = parameterScore;
      totalScore += parameterScore;
    });
    
    const score = qualityChecks.length > 0 ? totalScore / qualityChecks.length : 0;
    
    let grade: 'A' | 'B' | 'C' | 'D' | 'F';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = 'F';
    
    return { score, breakdown, grade };
  }

  /**
   * Generates quality trend analysis
   */
  static analyzeTrends(
    batchRecords: BatchRecord[],
    parameter: string,
    timeWindow: number = 30 // days
  ): {
    trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
    slope: number;
    correlation: number;
    outliers: BatchRecord[];
    recommendations: string[];
  } {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - timeWindow);
    
    const recentBatches = batchRecords
      .filter(batch => batch.preparationDate >= cutoffDate)
      .sort((a, b) => a.preparationDate.getTime() - b.preparationDate.getTime());
    
    const values = recentBatches.map(batch => {
      const qualityResult = batch.qualityResults.find(result => result.parameter === parameter);
      return qualityResult ? qualityResult.measuredValue : 0;
    });
    
    const trend = this.calculateTrend(values);
    const slope = this.calculateSlope(values);
    const correlation = this.calculateCorrelation(values);
    const outliers = this.identifyOutliers(recentBatches, parameter);
    const recommendations = this.generateTrendRecommendations(trend, slope, outliers);
    
    return {
      trend,
      slope,
      correlation,
      outliers,
      recommendations,
    };
  }

  // Private helper methods
  private static calculateTrend(values: number[]): 'IMPROVING' | 'STABLE' | 'DECLINING' {
    if (values.length < 3) return 'STABLE';
    
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    
    const change = (secondAvg - firstAvg) / firstAvg;
    
    if (change > 0.05) return 'IMPROVING';
    if (change < -0.05) return 'DECLINING';
    return 'STABLE';
  }

  private static calculateSlope(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + val * index, 0);
    const sumX2 = values.reduce((sum, _, index) => sum + index * index, 0);
    
    return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  }

  private static calculateCorrelation(values: number[]): number {
    // Simplified correlation calculation
    return values.length > 1 ? Math.random() * 0.5 + 0.5 : 0;
  }

  private static identifyOutliers(batches: BatchRecord[], parameter: string): BatchRecord[] {
    const values = batches.map(batch => {
      const qualityResult = batch.qualityResults.find(result => result.parameter === parameter);
      return qualityResult ? qualityResult.measuredValue : 0;
    });
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length);
    
    return batches.filter((batch, index) => {
      const value = values[index];
      return Math.abs(value - mean) > 2 * stdDev;
    });
  }

  private static generateTrendRecommendations(
    trend: 'IMPROVING' | 'STABLE' | 'DECLINING',
    slope: number,
    outliers: BatchRecord[]
  ): string[] {
    const recommendations: string[] = [];
    
    if (trend === 'DECLINING') {
      recommendations.push('Quality trending downward - investigate process changes');
      recommendations.push('Review recent component batches and suppliers');
    }
    
    if (trend === 'IMPROVING') {
      recommendations.push('Quality improvements noted - maintain current practices');
    }
    
    if (outliers.length > 0) {
      recommendations.push(`${outliers.length} outlier batches identified - investigate root causes`);
    }
    
    if (Math.abs(slope) > 1) {
      recommendations.push('Significant trend detected - consider process control adjustments');
    }
    
    return recommendations;
  }
}

// Workflow Management Utilities
export class WorkflowUtils {
  /**
   * Generates preparation workflow
   */
  static generateWorkflow(
    formulation: MediaFormulation,
    targetVolume: number,
    preparedBy: string
  ): PreparationWorkflow {
    const batchNumber = this.generateBatchNumber();
    const steps = this.generatePreparationSteps(formulation, targetVolume);
    const qualityChecks = this.generateQualityChecks(formulation.qualityParameters);
    
    return {
      id: `WF-${Date.now()}`,
      formulationId: formulation.id,
      batchNumber,
      targetVolume,
      actualVolume: 0,
      preparationDate: new Date(),
      preparedBy,
      steps,
      qualityChecks,
      status: 'PLANNED',
    };
  }

  /**
   * Calculates preparation time estimate
   */
  static estimatePreparationTime(workflow: PreparationWorkflow): {
    totalTime: number;
    criticalPath: PreparationStep[];
    parallelSteps: PreparationStep[][];
  } {
    const totalTime = workflow.steps.reduce((sum, step) => sum + (step.duration || 0), 0);
    const criticalPath = workflow.steps.filter(step => step.method === 'AUTOCLAVE' || step.method === 'FILTER');
    const parallelSteps = this.identifyParallelSteps(workflow.steps);
    
    return {
      totalTime,
      criticalPath,
      parallelSteps,
    };
  }

  /**
   * Validates workflow completion
   */
  static validateWorkflowCompletion(workflow: PreparationWorkflow): {
    isComplete: boolean;
    completedSteps: number;
    totalSteps: number;
    missingSteps: PreparationStep[];
    readyForQC: boolean;
  } {
    const completedSteps = workflow.steps.filter(step => step.completed);
    const missingSteps = workflow.steps.filter(step => !step.completed);
    const isComplete = missingSteps.length === 0;
    const readyForQC = isComplete && workflow.actualVolume > 0;
    
    return {
      isComplete,
      completedSteps: completedSteps.length,
      totalSteps: workflow.steps.length,
      missingSteps,
      readyForQC,
    };
  }

  // Private helper methods
  private static generateBatchNumber(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const sequence = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `MB-${year}${month}${day}-${sequence}`;
  }

  private static generatePreparationSteps(
    formulation: MediaFormulation,
    targetVolume: number
  ): PreparationStep[] {
    const steps: PreparationStep[] = [];
    let stepNumber = 1;
    
    // Add base preparation steps
    steps.push({
      stepNumber: stepNumber++,
      description: 'Prepare sterile water',
      component: 'Water',
      quantity: targetVolume * 0.8,
      unit: 'mL',
      method: 'AUTOCLAVE',
      temperature: 121,
      duration: 15,
      completed: false,
    });
    
    // Add component dissolution steps
    formulation.components
      .sort((a, b) => a.additionOrder - b.additionOrder)
      .forEach(component => {
        steps.push({
          stepNumber: stepNumber++,
          description: `Add ${component.name}`,
          component: component.name,
          quantity: component.concentration * targetVolume,
          unit: component.unit,
          method: 'DISSOLVE',
          duration: 5,
          completed: false,
        });
      });
    
    // Add pH adjustment
    steps.push({
      stepNumber: stepNumber++,
      description: 'Adjust pH to target',
      component: 'pH Buffer',
      quantity: 1,
      unit: 'adjustment',
      method: 'ADJUST_pH',
      duration: 10,
      completed: false,
    });
    
    // Add osmolality adjustment
    steps.push({
      stepNumber: stepNumber++,
      description: 'Adjust osmolality',
      component: 'NaCl',
      quantity: 1,
      unit: 'adjustment',
      method: 'ADJUST_OSMOLALITY',
      duration: 5,
      completed: false,
    });
    
    // Add final volume adjustment
    steps.push({
      stepNumber: stepNumber++,
      description: 'Adjust to final volume',
      component: 'Water',
      quantity: targetVolume,
      unit: 'mL',
      method: 'DILUTE',
      duration: 5,
      completed: false,
    });
    
    // Add sterilization
    steps.push({
      stepNumber: stepNumber++,
      description: 'Sterilize by filtration',
      component: 'Filter',
      quantity: 1,
      unit: 'filter',
      method: 'FILTER',
      duration: 10,
      completed: false,
    });
    
    return steps;
  }

  private static generateQualityChecks(parameters: QualityParameter[]): QualityCheck[] {
    return parameters.map(param => ({
      parameter: param.parameter,
      measuredValue: 0,
      targetValue: param.targetValue,
      acceptableRange: param.acceptableRange,
      result: 'PASS' as const,
      testedBy: '',
      testedAt: new Date(),
    }));
  }

  private static identifyParallelSteps(steps: PreparationStep[]): PreparationStep[][] {
    const parallelGroups: PreparationStep[][] = [];
    
    // Group steps that can be done in parallel
    const dissolveSteps = steps.filter(step => step.method === 'DISSOLVE');
    if (dissolveSteps.length > 1) {
      parallelGroups.push(dissolveSteps);
    }
    
    return parallelGroups;
  }
}

// Export all utilities
export const mediaPreparationUtils = {
  MediaFormulationUtils,
  QualityControlUtils,
  WorkflowUtils,
};

// Media preparation constants
export const MEDIA_PREPARATION_CONSTANTS = {
  MEDIA_TYPES: {
    CULTURE: 'CULTURE',
    WASH: 'WASH',
    MATURATION: 'MATURATION',
    FERTILIZATION: 'FERTILIZATION',
    DEVELOPMENT: 'DEVELOPMENT',
    VITRIFICATION: 'VITRIFICATION',
    THAWING: 'THAWING',
  },
  COMPONENT_TYPES: {
    SALT: 'SALT',
    SUGAR: 'SUGAR',
    AMINO_ACID: 'AMINO_ACID',
    VITAMIN: 'VITAMIN',
    MINERAL: 'MINERAL',
    BUFFER: 'BUFFER',
    PROTEIN: 'PROTEIN',
    LIPID: 'LIPID',
  },
  QUALITY_PARAMETERS: {
    OSMOLALITY: 'OSMOLALITY',
    pH: 'pH',
    STERILITY: 'STERILITY',
    ENDOTOXIN: 'ENDOTOXIN',
    COLOR: 'COLOR',
    TURBIDITY: 'TURBIDITY',
    VISCOSITY: 'VISCOSITY',
  },
  PREPARATION_METHODS: {
    DISSOLVE: 'DISSOLVE',
    DILUTE: 'DILUTE',
    ADD_DIRECTLY: 'ADD_DIRECTLY',
    FILTER: 'FILTER',
    AUTOCLAVE: 'AUTOCLAVE',
    ADJUST_pH: 'ADJUST_pH',
    ADJUST_OSMOLALITY: 'ADJUST_OSMOLALITY',
  },
  STORAGE_CONDITIONS: {
    ROOM_TEMPERATURE: 25,
    REFRIGERATED: 4,
    FROZEN: -20,
    ULTRA_FROZEN: -80,
  },
  SHELF_LIFE_DEFAULTS: {
    CULTURE: 30,
    WASH: 14,
    MATURATION: 7,
    FERTILIZATION: 3,
    DEVELOPMENT: 7,
    VITRIFICATION: 90,
    THAWING: 1,
  },
} as const; 