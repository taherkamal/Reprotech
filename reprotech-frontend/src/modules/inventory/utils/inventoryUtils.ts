// Inventory Module - Comprehensive Utility Functions for Veterinary Biotechnology
export interface StockItem {
  id: string;
  name: string;
  category: 'REAGENT' | 'EQUIPMENT' | 'CONSUMABLE' | 'MEDIA' | 'HORMONE' | 'CRYOGENIC' | 'SAFETY' | 'VETERINARY';
  currentStock: number;
  minStock: number;
  maxStock: number;
  optimalStock: number;
  unit: string;
  unitCost: number;
  totalValue: number;
  location: string;
  expiryDate?: Date;
  batchNumber?: string;
  supplier: string;
  lastOrderDate?: Date;
  leadTime: number; // days
  safetyStock: number;
}

export interface ProcurementCalculation {
  itemId: string;
  recommendedOrderQuantity: number;
  economicOrderQuantity: number;
  totalCost: number;
  annualHoldingCost: number;
  annualOrderingCost: number;
  orderPoint: number;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  daysUntilStockout: number;
  costSavings: number;
}

export interface InventoryOptimization {
  category: string;
  totalItems: number;
  totalValue: number;
  turnoverRate: number;
  daysOfStock: number;
  excessStock: number;
  stockoutRisk: number;
  optimizationScore: number;
  recommendations: string[];
}

export interface DemandForecasting {
  itemId: string;
  forecastPeriod: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  historicalDemand: number[];
  seasonalityFactor: number;
  trendFactor: number;
  forecastedDemand: number;
  confidenceInterval: { lower: number; upper: number };
  accuracy: number;
  method: 'MOVING_AVERAGE' | 'EXPONENTIAL_SMOOTHING' | 'LINEAR_REGRESSION' | 'SEASONAL_DECOMPOSITION';
}

export interface StockValuation {
  method: 'FIFO' | 'LIFO' | 'WEIGHTED_AVERAGE' | 'SPECIFIC_IDENTIFICATION';
  totalValue: number;
  costOfGoodsSold: number;
  endingInventory: number;
  grossMargin: number;
  turnoverRatio: number;
  daysInInventory: number;
}

export interface SupplierPerformance {
  supplierId: string;
  supplierName: string;
  deliveryReliability: number;
  qualityScore: number;
  priceCompetitiveness: number;
  leadTimeAverage: number;
  defectRate: number;
  fillRate: number;
  overallScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface ExpiryManagement {
  itemId: string;
  batchNumber: string;
  expiryDate: Date;
  daysUntilExpiry: number;
  quantity: number;
  value: number;
  actionRequired: 'NONE' | 'MONITOR' | 'DISCOUNT' | 'DISPOSE' | 'URGENT_USE';
  disposalCost: number;
  alternativeUse: string[];
}

export interface StorageOptimization {
  zoneId: string;
  zoneName: string;
  capacity: number;
  currentUtilization: number;
  utilizationRate: number;
  temperatureRange: { min: number; max: number };
  humidity: number;
  securityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'BIOHAZARD';
  accessFrequency: number;
  optimizationScore: number;
  recommendations: string[];
}

export interface QualityControlMetrics {
  itemId: string;
  testResults: {
    testType: string;
    result: 'PASS' | 'FAIL' | 'CONDITIONAL';
    value: number;
    acceptableRange: { min: number; max: number };
    testDate: Date;
  }[];
  overallQuality: number;
  defectRate: number;
  quarantineStatus: boolean;
  certificationStatus: 'CERTIFIED' | 'PENDING' | 'EXPIRED' | 'FAILED';
  complianceScore: number;
}

// Stock Management Utilities
export class StockManagementUtils {
  /**
   * Calculates optimal stock levels based on demand patterns
   */
  static calculateOptimalStock(
    averageDailyDemand: number,
    leadTime: number,
    serviceLevel: number = 0.95,
    demandVariability: number = 0.2
  ): { optimalStock: number; safetyStock: number; reorderPoint: number } {
    const demandDuringLeadTime = averageDailyDemand * leadTime;
    const standardDeviation = averageDailyDemand * demandVariability;
    
    // Z-score for service level (95% = 1.65, 99% = 2.33)
    const zScore = this.getZScore(serviceLevel);
    const safetyStock = Math.ceil(zScore * standardDeviation * Math.sqrt(leadTime));
    const reorderPoint = demandDuringLeadTime + safetyStock;
    const optimalStock = reorderPoint + (averageDailyDemand * 7); // 7-day buffer
    
    return {
      optimalStock,
      safetyStock,
      reorderPoint,
    };
  }

  /**
   * Calculates inventory turnover metrics
   */
  static calculateInventoryTurnover(
    costOfGoodsSold: number,
    averageInventoryValue: number,
    period: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' = 'ANNUAL'
  ): {
    turnoverRatio: number;
    daysInInventory: number;
    velocityRating: 'SLOW' | 'MODERATE' | 'FAST' | 'VERY_FAST';
    efficiency: number;
  } {
    const turnoverRatio = averageInventoryValue > 0 ? costOfGoodsSold / averageInventoryValue : 0;
    
    let daysInPeriod = 365;
    if (period === 'QUARTERLY') daysInPeriod = 90;
    if (period === 'MONTHLY') daysInPeriod = 30;
    
    const daysInInventory = turnoverRatio > 0 ? daysInPeriod / turnoverRatio : Infinity;
    
    let velocityRating: 'SLOW' | 'MODERATE' | 'FAST' | 'VERY_FAST';
    if (turnoverRatio < 2) velocityRating = 'SLOW';
    else if (turnoverRatio < 6) velocityRating = 'MODERATE';
    else if (turnoverRatio < 12) velocityRating = 'FAST';
    else velocityRating = 'VERY_FAST';
    
    const efficiency = Math.min(turnoverRatio / 12, 1) * 100; // 12 turns per year = 100%
    
    return {
      turnoverRatio,
      daysInInventory,
      velocityRating,
      efficiency,
    };
  }

  /**
   * Analyzes stock levels and identifies issues
   */
  static analyzeStockLevels(items: StockItem[]): {
    overstockedItems: StockItem[];
    understockedItems: StockItem[];
    criticalItems: StockItem[];
    expiringItems: StockItem[];
    recommendations: string[];
  } {
    const overstockedItems = items.filter(item => item.currentStock > item.maxStock);
    const understockedItems = items.filter(item => item.currentStock < item.minStock);
    const criticalItems = items.filter(item => item.currentStock <= item.safetyStock);
    
    const expiringItems = items.filter(item => {
      if (!item.expiryDate) return false;
      const daysUntilExpiry = this.calculateDaysUntilExpiry(item.expiryDate);
      return daysUntilExpiry <= 30; // 30 days threshold
    });

    const recommendations = this.generateStockRecommendations(
      overstockedItems,
      understockedItems,
      criticalItems,
      expiringItems
    );

    return {
      overstockedItems,
      understockedItems,
      criticalItems,
      expiringItems,
      recommendations,
    };
  }

  /**
   * Calculates ABC analysis for inventory categorization
   */
  static performABCAnalysis(items: StockItem[]): {
    categoryA: StockItem[];
    categoryB: StockItem[];
    categoryC: StockItem[];
    analysis: {
      categoryA: { count: number; percentage: number; value: number; valuePercentage: number };
      categoryB: { count: number; percentage: number; value: number; valuePercentage: number };
      categoryC: { count: number; percentage: number; value: number; valuePercentage: number };
    };
  } {
    const sortedItems = [...items].sort((a, b) => b.totalValue - a.totalValue);
    const totalValue = sortedItems.reduce((sum, item) => sum + item.totalValue, 0);
    
    let cumulativeValue = 0;
    const categoryA: StockItem[] = [];
    const categoryB: StockItem[] = [];
    const categoryC: StockItem[] = [];
    
    for (const item of sortedItems) {
      cumulativeValue += item.totalValue;
      const cumulativePercentage = (cumulativeValue / totalValue) * 100;
      
      if (cumulativePercentage <= 80) {
        categoryA.push(item);
      } else if (cumulativePercentage <= 95) {
        categoryB.push(item);
      } else {
        categoryC.push(item);
      }
    }

    return {
      categoryA,
      categoryB,
      categoryC,
      analysis: {
        categoryA: {
          count: categoryA.length,
          percentage: (categoryA.length / items.length) * 100,
          value: categoryA.reduce((sum, item) => sum + item.totalValue, 0),
          valuePercentage: (categoryA.reduce((sum, item) => sum + item.totalValue, 0) / totalValue) * 100,
        },
        categoryB: {
          count: categoryB.length,
          percentage: (categoryB.length / items.length) * 100,
          value: categoryB.reduce((sum, item) => sum + item.totalValue, 0),
          valuePercentage: (categoryB.reduce((sum, item) => sum + item.totalValue, 0) / totalValue) * 100,
        },
        categoryC: {
          count: categoryC.length,
          percentage: (categoryC.length / items.length) * 100,
          value: categoryC.reduce((sum, item) => sum + item.totalValue, 0),
          valuePercentage: (categoryC.reduce((sum, item) => sum + item.totalValue, 0) / totalValue) * 100,
        },
      },
    };
  }

  // Private helper methods
  private static getZScore(serviceLevel: number): number {
    const zScores: { [key: number]: number } = {
      0.90: 1.28,
      0.95: 1.65,
      0.99: 2.33,
      0.999: 3.09,
    };
    return zScores[serviceLevel] || 1.65;
  }

  private static calculateDaysUntilExpiry(expiryDate: Date): number {
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private static generateStockRecommendations(
    overstocked: StockItem[],
    understocked: StockItem[],
    critical: StockItem[],
    expiring: StockItem[]
  ): string[] {
    const recommendations: string[] = [];
    
    if (critical.length > 0) {
      recommendations.push(`${critical.length} items are at critical stock levels - immediate replenishment required`);
    }
    
    if (understocked.length > 0) {
      recommendations.push(`${understocked.length} items are below minimum stock levels - place orders soon`);
    }
    
    if (overstocked.length > 0) {
      recommendations.push(`${overstocked.length} items are overstocked - consider reducing orders or reallocating`);
    }
    
    if (expiring.length > 0) {
      recommendations.push(`${expiring.length} items are expiring within 30 days - prioritize usage or consider disposal`);
    }
    
    return recommendations;
  }
}

// Procurement Optimization Utilities
export class ProcurementUtils {
  /**
   * Calculates Economic Order Quantity (EOQ)
   */
  static calculateEOQ(
    annualDemand: number,
    orderingCost: number,
    holdingCostPerUnit: number
  ): ProcurementCalculation {
    const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCostPerUnit);
    const annualHoldingCost = (eoq / 2) * holdingCostPerUnit;
    const annualOrderingCost = (annualDemand / eoq) * orderingCost;
    const totalCost = annualHoldingCost + annualOrderingCost;
    
    return {
      itemId: `ITEM-${Date.now()}`,
      recommendedOrderQuantity: Math.ceil(eoq),
      economicOrderQuantity: eoq,
      totalCost,
      annualHoldingCost,
      annualOrderingCost,
      orderPoint: 0, // To be calculated separately
      urgencyLevel: 'MEDIUM',
      daysUntilStockout: 0,
      costSavings: 0,
    };
  }

  /**
   * Optimizes procurement schedule based on multiple constraints
   */
  static optimizeProcurementSchedule(
    items: StockItem[],
    budgetConstraint: number,
    storageConstraint: number,
    leadTimeConstraints: { [itemId: string]: number }
  ): {
    optimizedOrders: Array<{
      itemId: string;
      quantity: number;
      priority: number;
      estimatedCost: number;
      deliveryDate: Date;
    }>;
    totalCost: number;
    budgetUtilization: number;
    storageUtilization: number;
    recommendations: string[];
  } {
    const orders = items
      .filter(item => item.currentStock <= item.minStock)
      .map(item => {
        const quantity = Math.max(item.optimalStock - item.currentStock, 0);
        const cost = quantity * item.unitCost;
        const priority = this.calculatePriority(item);
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + (leadTimeConstraints[item.id] || item.leadTime));
        
        return {
          itemId: item.id,
          quantity,
          priority,
          estimatedCost: cost,
          deliveryDate,
        };
      })
      .sort((a, b) => b.priority - a.priority);

    let totalCost = 0;
    let totalVolume = 0;
    const optimizedOrders = [];
    
    for (const order of orders) {
      if (totalCost + order.estimatedCost <= budgetConstraint) {
        optimizedOrders.push(order);
        totalCost += order.estimatedCost;
        totalVolume += order.quantity;
      }
    }

    return {
      optimizedOrders,
      totalCost,
      budgetUtilization: (totalCost / budgetConstraint) * 100,
      storageUtilization: (totalVolume / storageConstraint) * 100,
      recommendations: this.generateProcurementRecommendations(optimizedOrders, totalCost, budgetConstraint),
    };
  }

  /**
   * Evaluates supplier performance
   */
  static evaluateSupplierPerformance(
    deliveryData: Array<{ onTime: boolean; leadTime: number; quality: number; price: number }>,
    benchmarkData: { averageLeadTime: number; averagePrice: number; qualityThreshold: number }
  ): SupplierPerformance {
    const deliveryReliability = (deliveryData.filter(d => d.onTime).length / deliveryData.length) * 100;
    const averageLeadTime = deliveryData.reduce((sum, d) => sum + d.leadTime, 0) / deliveryData.length;
    const averagePrice = deliveryData.reduce((sum, d) => sum + d.price, 0) / deliveryData.length;
    const averageQuality = deliveryData.reduce((sum, d) => sum + d.quality, 0) / deliveryData.length;
    
    const qualityScore = Math.min(averageQuality, 100);
    const priceCompetitiveness = ((benchmarkData.averagePrice - averagePrice) / benchmarkData.averagePrice) * 100;
    const defectRate = 100 - qualityScore;
    const fillRate = deliveryReliability;
    
    const overallScore = (deliveryReliability * 0.3) + (qualityScore * 0.3) + 
                        (Math.max(0, priceCompetitiveness) * 0.2) + (fillRate * 0.2);
    
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    if (overallScore >= 90) riskLevel = 'LOW';
    else if (overallScore >= 75) riskLevel = 'MEDIUM';
    else if (overallScore >= 60) riskLevel = 'HIGH';
    else riskLevel = 'CRITICAL';

    return {
      supplierId: `SUP-${Date.now()}`,
      supplierName: 'Supplier Name',
      deliveryReliability,
      qualityScore,
      priceCompetitiveness,
      leadTimeAverage: averageLeadTime,
      defectRate,
      fillRate,
      overallScore,
      riskLevel,
    };
  }

  // Private helper methods
  private static calculatePriority(item: StockItem): number {
    const stockRatio = item.currentStock / item.minStock;
    const criticalityWeight = item.category === 'VETERINARY' ? 2 : 1;
    const expiryWeight = item.expiryDate ? 1.5 : 1;
    
    return (1 / stockRatio) * criticalityWeight * expiryWeight;
  }

  private static generateProcurementRecommendations(
    orders: any[],
    totalCost: number,
    budget: number
  ): string[] {
    const recommendations: string[] = [];
    
    if (orders.length === 0) {
      recommendations.push('No urgent procurement needed at this time');
    } else {
      recommendations.push(`${orders.length} items recommended for procurement`);
    }
    
    if (totalCost >= budget * 0.9) {
      recommendations.push('Budget utilization is high - consider increasing budget or prioritizing orders');
    }
    
    const urgentOrders = orders.filter(o => o.priority > 2);
    if (urgentOrders.length > 0) {
      recommendations.push(`${urgentOrders.length} urgent orders identified - expedited shipping may be needed`);
    }
    
    return recommendations;
  }
}

// Demand Forecasting Utilities
export class DemandForecastingUtils {
  /**
   * Calculates moving average forecast
   */
  static calculateMovingAverage(
    historicalData: number[],
    periods: number = 3
  ): DemandForecasting {
    const recentData = historicalData.slice(-periods);
    const forecastedDemand = recentData.reduce((sum, value) => sum + value, 0) / periods;
    
    const accuracy = this.calculateAccuracy(historicalData, forecastedDemand);
    const confidence = this.calculateConfidenceInterval(historicalData, forecastedDemand);
    
    return {
      itemId: `ITEM-${Date.now()}`,
      forecastPeriod: 'MONTHLY',
      historicalDemand: historicalData,
      seasonalityFactor: 1,
      trendFactor: 1,
      forecastedDemand,
      confidenceInterval: confidence,
      accuracy,
      method: 'MOVING_AVERAGE',
    };
  }

  /**
   * Calculates exponential smoothing forecast
   */
  static calculateExponentialSmoothing(
    historicalData: number[],
    smoothingConstant: number = 0.3
  ): DemandForecasting {
    let forecast = historicalData[0];
    
    for (let i = 1; i < historicalData.length; i++) {
      forecast = smoothingConstant * historicalData[i] + (1 - smoothingConstant) * forecast;
    }
    
    const accuracy = this.calculateAccuracy(historicalData, forecast);
    const confidence = this.calculateConfidenceInterval(historicalData, forecast);
    
    return {
      itemId: `ITEM-${Date.now()}`,
      forecastPeriod: 'MONTHLY',
      historicalDemand: historicalData,
      seasonalityFactor: 1,
      trendFactor: 1,
      forecastedDemand: forecast,
      confidenceInterval: confidence,
      accuracy,
      method: 'EXPONENTIAL_SMOOTHING',
    };
  }

  /**
   * Detects seasonal patterns in demand
   */
  static detectSeasonality(
    historicalData: number[],
    seasonLength: number = 12
  ): { hasSeasonality: boolean; seasonalIndices: number[]; pattern: string } {
    if (historicalData.length < seasonLength * 2) {
      return { hasSeasonality: false, seasonalIndices: [], pattern: 'INSUFFICIENT_DATA' };
    }

    const seasonalSums = new Array(seasonLength).fill(0);
    const seasonalCounts = new Array(seasonLength).fill(0);
    
    for (let i = 0; i < historicalData.length; i++) {
      const seasonIndex = i % seasonLength;
      seasonalSums[seasonIndex] += historicalData[i];
      seasonalCounts[seasonIndex]++;
    }
    
    const seasonalAverages = seasonalSums.map((sum, index) => 
      seasonalCounts[index] > 0 ? sum / seasonalCounts[index] : 0
    );
    
    const overallAverage = seasonalAverages.reduce((sum, avg) => sum + avg, 0) / seasonLength;
    const seasonalIndices = seasonalAverages.map(avg => avg / overallAverage);
    
    // Check for significant seasonal variation
    const maxIndex = Math.max(...seasonalIndices);
    const minIndex = Math.min(...seasonalIndices);
    const hasSeasonality = (maxIndex - minIndex) > 0.2; // 20% variation threshold
    
    let pattern = 'STABLE';
    if (hasSeasonality) {
      const peakMonth = seasonalIndices.indexOf(maxIndex);
      const lowMonth = seasonalIndices.indexOf(minIndex);
      pattern = `PEAK_${peakMonth}_LOW_${lowMonth}`;
    }
    
    return { hasSeasonality, seasonalIndices, pattern };
  }

  // Private helper methods
  private static calculateAccuracy(historical: number[], forecast: number): number {
    if (historical.length === 0) return 0;
    
    const recent = historical.slice(-3);
    const avgHistorical = recent.reduce((sum, value) => sum + value, 0) / recent.length;
    const error = Math.abs(forecast - avgHistorical);
    const accuracy = Math.max(0, 100 - (error / avgHistorical) * 100);
    
    return accuracy;
  }

  private static calculateConfidenceInterval(
    historical: number[],
    forecast: number
  ): { lower: number; upper: number } {
    const variance = this.calculateVariance(historical);
    const standardError = Math.sqrt(variance);
    const margin = 1.96 * standardError;
    
    return {
      lower: Math.max(0, forecast - margin),
      upper: forecast + margin,
    };
  }

  private static calculateVariance(data: number[]): number {
    const mean = data.reduce((sum, value) => sum + value, 0) / data.length;
    const squaredDiffs = data.map(value => Math.pow(value - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / (data.length - 1);
  }
}

// Expiry Management Utilities
export class ExpiryManagementUtils {
  /**
   * Analyzes expiry risk and recommends actions
   */
  static analyzeExpiryRisk(items: StockItem[]): ExpiryManagement[] {
    return items
      .filter(item => item.expiryDate)
      .map(item => {
        const daysUntilExpiry = this.calculateDaysUntilExpiry(item.expiryDate!);
        const actionRequired = this.determineAction(daysUntilExpiry);
        const disposalCost = this.calculateDisposalCost(item);
        const alternativeUse = this.suggestAlternativeUse(item, daysUntilExpiry);
        
        return {
          itemId: item.id,
          batchNumber: item.batchNumber || 'N/A',
          expiryDate: item.expiryDate!,
          daysUntilExpiry,
          quantity: item.currentStock,
          value: item.totalValue,
          actionRequired,
          disposalCost,
          alternativeUse,
        };
      })
      .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  }

  /**
   * Calculates FEFO (First Expire, First Out) sequence
   */
  static calculateFEFOSequence(items: StockItem[]): {
    sequence: Array<{ itemId: string; priority: number; expiryDate: Date }>;
    urgentItems: number;
    totalValue: number;
  } {
    const itemsWithExpiry = items.filter(item => item.expiryDate);
    
    const sequence = itemsWithExpiry
      .map(item => ({
        itemId: item.id,
        priority: this.calculateExpiryPriority(item.expiryDate!),
        expiryDate: item.expiryDate!,
      }))
      .sort((a, b) => b.priority - a.priority);
    
    const urgentItems = sequence.filter(item => item.priority >= 8).length;
    const totalValue = itemsWithExpiry.reduce((sum, item) => sum + item.totalValue, 0);
    
    return { sequence, urgentItems, totalValue };
  }

  // Private helper methods
  private static calculateDaysUntilExpiry(expiryDate: Date): number {
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private static determineAction(daysUntilExpiry: number): 'NONE' | 'MONITOR' | 'DISCOUNT' | 'DISPOSE' | 'URGENT_USE' {
    if (daysUntilExpiry <= 0) return 'DISPOSE';
    if (daysUntilExpiry <= 7) return 'URGENT_USE';
    if (daysUntilExpiry <= 30) return 'DISCOUNT';
    if (daysUntilExpiry <= 90) return 'MONITOR';
    return 'NONE';
  }

  private static calculateDisposalCost(item: StockItem): number {
    const disposalRates = {
      'REAGENT': 0.15,
      'HORMONE': 0.20,
      'VETERINARY': 0.25,
      'CRYOGENIC': 0.30,
    };
    
    const rate = disposalRates[item.category as keyof typeof disposalRates] || 0.10;
    return item.totalValue * rate;
  }

  private static suggestAlternativeUse(item: StockItem, daysUntilExpiry: number): string[] {
    const suggestions: string[] = [];
    
    if (daysUntilExpiry <= 30) {
      suggestions.push('Consider for training purposes');
      suggestions.push('Use for quality control tests');
    }
    
    if (item.category === 'REAGENT') {
      suggestions.push('Check for non-critical applications');
    }
    
    if (item.category === 'VETERINARY') {
      suggestions.push('Consider for emergency use authorization');
    }
    
    return suggestions;
  }

  private static calculateExpiryPriority(expiryDate: Date): number {
    const daysUntilExpiry = this.calculateDaysUntilExpiry(expiryDate);
    
    if (daysUntilExpiry <= 0) return 10;
    if (daysUntilExpiry <= 7) return 9;
    if (daysUntilExpiry <= 14) return 8;
    if (daysUntilExpiry <= 30) return 7;
    if (daysUntilExpiry <= 60) return 6;
    if (daysUntilExpiry <= 90) return 5;
    return Math.max(1, 5 - Math.floor(daysUntilExpiry / 90));
  }
}

// Export all utilities
export const inventoryUtils = {
  StockManagementUtils,
  ProcurementUtils,
  DemandForecastingUtils,
  ExpiryManagementUtils,
};

// Inventory constants
export const INVENTORY_CONSTANTS = {
  STOCK_CATEGORIES: {
    REAGENT: 'REAGENT',
    EQUIPMENT: 'EQUIPMENT',
    CONSUMABLE: 'CONSUMABLE',
    MEDIA: 'MEDIA',
    HORMONE: 'HORMONE',
    CRYOGENIC: 'CRYOGENIC',
    SAFETY: 'SAFETY',
    VETERINARY: 'VETERINARY',
  },
  SERVICE_LEVELS: {
    CRITICAL: 0.99,
    HIGH: 0.95,
    MEDIUM: 0.90,
    LOW: 0.85,
  },
  REORDER_THRESHOLDS: {
    CRITICAL: 0.8,
    HIGH: 0.6,
    MEDIUM: 0.4,
    LOW: 0.2,
  },
  EXPIRY_ACTIONS: {
    NONE: 'NONE',
    MONITOR: 'MONITOR',
    DISCOUNT: 'DISCOUNT',
    DISPOSE: 'DISPOSE',
    URGENT_USE: 'URGENT_USE',
  },
  TURNOVER_BENCHMARKS: {
    VERY_FAST: 12,
    FAST: 6,
    MODERATE: 3,
    SLOW: 1,
  },
} as const; 