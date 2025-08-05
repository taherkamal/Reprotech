// Finance Module - Comprehensive Utility Functions
export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  decimals: number;
  thousandsSeparator: string;
  decimalSeparator: string;
}

export interface TaxCalculation {
  subtotal: number;
  taxAmount: number;
  taxRate: number;
  total: number;
  breakdown: { [taxType: string]: number };
}

export interface PaymentTerms {
  type: 'NET' | 'COD' | 'PREPAID' | 'CUSTOM';
  days: number;
  discountRate?: number;
  discountDays?: number;
  lateFeeRate?: number;
  description: string;
}

export interface FinancialMetrics {
  revenue: number;
  expenses: number;
  profit: number;
  profitMargin: number;
  growthRate: number;
  operatingRatio: number;
  returnOnInvestment: number;
  cashFlow: number;
  accountsReceivable: number;
  accountsPayable: number;
  inventory: number;
  assets: number;
  liabilities: number;
  equity: number;
}

export interface BudgetAnalysis {
  budgeted: number;
  actual: number;
  variance: number;
  variancePercentage: number;
  status: 'UNDER_BUDGET' | 'ON_BUDGET' | 'OVER_BUDGET';
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
}

export interface CostCenter {
  id: string;
  name: string;
  budget: number;
  actual: number;
  allocated: number;
  remaining: number;
  utilizationRate: number;
}

export interface DepreciationCalculation {
  method: 'STRAIGHT_LINE' | 'DECLINING_BALANCE' | 'SUM_OF_YEARS' | 'UNITS_OF_PRODUCTION';
  assetCost: number;
  salvageValue: number;
  usefulLife: number;
  depreciationRate: number;
  annualDepreciation: number;
  accumulatedDepreciation: number;
  bookValue: number;
}

// Currency and Formatting Utilities
export class CurrencyUtils {
  private static currencies: { [code: string]: CurrencyInfo } = {
    USD: { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2, thousandsSeparator: ',', decimalSeparator: '.' },
    EUR: { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2, thousandsSeparator: '.', decimalSeparator: ',' },
    GBP: { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2, thousandsSeparator: ',', decimalSeparator: '.' },
    SAR: { code: 'SAR', symbol: 'ر.س', name: 'Saudi Riyal', decimals: 2, thousandsSeparator: ',', decimalSeparator: '.' },
    AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', decimals: 2, thousandsSeparator: ',', decimalSeparator: '.' },
    CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', decimals: 2, thousandsSeparator: ',', decimalSeparator: '.' },
    AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimals: 2, thousandsSeparator: ',', decimalSeparator: '.' },
  };

  /**
   * Formats amount in specified currency
   */
  static formatCurrency(amount: number, currencyCode: string = 'USD', showSymbol: boolean = true): string {
    const currency = this.currencies[currencyCode] || this.currencies.USD;
    const formatted = this.formatNumber(Math.abs(amount), currency.decimals, currency.thousandsSeparator, currency.decimalSeparator);
    const sign = amount < 0 ? '-' : '';
    
    if (showSymbol) {
      return `${sign}${currency.symbol}${formatted}`;
    }
    return `${sign}${formatted} ${currencyCode}`;
  }

  /**
   * Formats number with specified separators
   */
  static formatNumber(
    value: number,
    decimals: number = 2,
    thousandsSeparator: string = ',',
    decimalSeparator: string = '.'
  ): string {
    const factor = Math.pow(10, decimals);
    const rounded = Math.round(value * factor) / factor;
    const parts = rounded.toFixed(decimals).split('.');
    
    // Add thousands separators
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);
    
    return parts.join(decimalSeparator);
  }

  /**
   * Parses currency string to number
   */
  static parseCurrency(value: string, currencyCode: string = 'USD'): number {
    const currency = this.currencies[currencyCode] || this.currencies.USD;
    
    // Remove currency symbol and non-numeric characters except separators
    let cleaned = value.replace(new RegExp(`[${currency.symbol}]`, 'g'), '');
    cleaned = cleaned.replace(/[^\d\-.,]/g, '');
    
    // Handle different decimal separators
    if (currency.decimalSeparator === ',') {
      // European style: 1.234,56
      const lastComma = cleaned.lastIndexOf(',');
      const lastDot = cleaned.lastIndexOf('.');
      
      if (lastComma > lastDot) {
        // Comma is decimal separator
        cleaned = cleaned.replace(/\./g, '').replace(',', '.');
      }
    }
    
    return parseFloat(cleaned) || 0;
  }

  /**
   * Converts currency
   */
  static convertCurrency(amount: number, fromCode: string, toCode: string, exchangeRate: number): number {
    if (fromCode === toCode) return amount;
    return amount * exchangeRate;
  }

  /**
   * Gets currency info
   */
  static getCurrencyInfo(code: string): CurrencyInfo | undefined {
    return this.currencies[code];
  }

  /**
   * Gets all available currencies
   */
  static getAllCurrencies(): CurrencyInfo[] {
    return Object.values(this.currencies);
  }
}

// Tax Calculation Utilities
export class TaxUtils {
  /**
   * Calculates tax on amount
   */
  static calculateTax(
    amount: number,
    taxRate: number,
    taxType: 'INCLUSIVE' | 'EXCLUSIVE' = 'EXCLUSIVE'
  ): TaxCalculation {
    let subtotal: number;
    let taxAmount: number;
    let total: number;

    if (taxType === 'INCLUSIVE') {
      // Tax is included in the amount
      total = amount;
      taxAmount = (amount * taxRate) / (1 + taxRate);
      subtotal = amount - taxAmount;
    } else {
      // Tax is added to the amount
      subtotal = amount;
      taxAmount = amount * taxRate;
      total = amount + taxAmount;
    }

    return {
      subtotal: this.roundToTwoDecimals(subtotal),
      taxAmount: this.roundToTwoDecimals(taxAmount),
      taxRate,
      total: this.roundToTwoDecimals(total),
      breakdown: {
        'Standard Tax': this.roundToTwoDecimals(taxAmount),
      },
    };
  }

  /**
   * Calculates multiple taxes
   */
  static calculateMultipleTaxes(
    amount: number,
    taxes: { name: string; rate: number; type: 'INCLUSIVE' | 'EXCLUSIVE' }[]
  ): TaxCalculation {
    let subtotal = amount;
    let totalTaxAmount = 0;
    const breakdown: { [taxType: string]: number } = {};

    for (const tax of taxes) {
      const taxCalc = this.calculateTax(subtotal, tax.rate, tax.type);
      breakdown[tax.name] = taxCalc.taxAmount;
      totalTaxAmount += taxCalc.taxAmount;
      
      if (tax.type === 'INCLUSIVE') {
        subtotal = taxCalc.subtotal;
      }
    }

    return {
      subtotal: this.roundToTwoDecimals(subtotal),
      taxAmount: this.roundToTwoDecimals(totalTaxAmount),
      taxRate: totalTaxAmount / subtotal,
      total: this.roundToTwoDecimals(subtotal + totalTaxAmount),
      breakdown,
    };
  }

  /**
   * Calculates VAT
   */
  static calculateVAT(amount: number, vatRate: number, inclusive: boolean = false): TaxCalculation {
    return this.calculateTax(amount, vatRate, inclusive ? 'INCLUSIVE' : 'EXCLUSIVE');
  }

  /**
   * Rounds to two decimal places
   */
  private static roundToTwoDecimals(value: number): number {
    return Math.round(value * 100) / 100;
  }
}

// Payment and Invoice Utilities
export class PaymentUtils {
  /**
   * Calculates payment due date
   */
  static calculateDueDate(invoiceDate: Date, paymentTerms: PaymentTerms): Date {
    const dueDate = new Date(invoiceDate);
    
    switch (paymentTerms.type) {
      case 'NET':
        dueDate.setDate(dueDate.getDate() + paymentTerms.days);
        break;
      case 'COD':
        // Cash on delivery - due immediately
        break;
      case 'PREPAID':
        // Payment before delivery - already paid
        dueDate.setDate(dueDate.getDate() - 1);
        break;
      case 'CUSTOM':
        dueDate.setDate(dueDate.getDate() + paymentTerms.days);
        break;
    }

    return dueDate;
  }

  /**
   * Calculates early payment discount
   */
  static calculateEarlyPaymentDiscount(
    amount: number,
    paymentDate: Date,
    invoiceDate: Date,
    paymentTerms: PaymentTerms
  ): { discountAmount: number; finalAmount: number } {
    if (!paymentTerms.discountRate || !paymentTerms.discountDays) {
      return { discountAmount: 0, finalAmount: amount };
    }

    const daysSinceInvoice = Math.floor((paymentDate.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceInvoice <= paymentTerms.discountDays) {
      const discountAmount = amount * paymentTerms.discountRate;
      return {
        discountAmount: Math.round(discountAmount * 100) / 100,
        finalAmount: Math.round((amount - discountAmount) * 100) / 100,
      };
    }

    return { discountAmount: 0, finalAmount: amount };
  }

  /**
   * Calculates late payment fees
   */
  static calculateLateFees(
    amount: number,
    dueDate: Date,
    paymentDate: Date,
    paymentTerms: PaymentTerms
  ): { lateFeeAmount: number; totalAmount: number; daysLate: number } {
    if (paymentDate <= dueDate || !paymentTerms.lateFeeRate) {
      return { lateFeeAmount: 0, totalAmount: amount, daysLate: 0 };
    }

    const daysLate = Math.floor((paymentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    const lateFeeAmount = amount * paymentTerms.lateFeeRate * (daysLate / 30); // Monthly rate
    
    return {
      lateFeeAmount: Math.round(lateFeeAmount * 100) / 100,
      totalAmount: Math.round((amount + lateFeeAmount) * 100) / 100,
      daysLate,
    };
  }

  /**
   * Validates payment terms
   */
  static validatePaymentTerms(terms: PaymentTerms): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (terms.days < 0) {
      errors.push('Payment days cannot be negative');
    }

    if (terms.discountRate && (terms.discountRate < 0 || terms.discountRate > 1)) {
      errors.push('Discount rate must be between 0 and 1');
    }

    if (terms.discountDays && terms.discountDays > terms.days) {
      errors.push('Discount days cannot exceed payment days');
    }

    if (terms.lateFeeRate && (terms.lateFeeRate < 0 || terms.lateFeeRate > 1)) {
      errors.push('Late fee rate must be between 0 and 1');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Generates payment reference number
   */
  static generatePaymentReference(prefix: string = 'PAY'): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}-${timestamp.substr(-6)}-${random}`;
  }
}

// Financial Analysis Utilities
export class FinancialAnalysisUtils {
  /**
   * Calculates profitability ratios
   */
  static calculateProfitabilityRatios(
    revenue: number,
    expenses: number,
    grossProfit: number,
    operatingIncome: number,
    netIncome: number
  ): {
    grossProfitMargin: number;
    operatingMargin: number;
    netProfitMargin: number;
    returnOnRevenue: number;
  } {
    return {
      grossProfitMargin: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
      operatingMargin: revenue > 0 ? (operatingIncome / revenue) * 100 : 0,
      netProfitMargin: revenue > 0 ? (netIncome / revenue) * 100 : 0,
      returnOnRevenue: revenue > 0 ? (netIncome / revenue) * 100 : 0,
    };
  }

  /**
   * Calculates liquidity ratios
   */
  static calculateLiquidityRatios(
    currentAssets: number,
    currentLiabilities: number,
    quickAssets: number,
    cash: number
  ): {
    currentRatio: number;
    quickRatio: number;
    cashRatio: number;
  } {
    return {
      currentRatio: currentLiabilities > 0 ? currentAssets / currentLiabilities : 0,
      quickRatio: currentLiabilities > 0 ? quickAssets / currentLiabilities : 0,
      cashRatio: currentLiabilities > 0 ? cash / currentLiabilities : 0,
    };
  }

  /**
   * Calculates efficiency ratios
   */
  static calculateEfficiencyRatios(
    revenue: number,
    totalAssets: number,
    inventory: number,
    accountsReceivable: number,
    costOfGoodsSold: number
  ): {
    assetTurnover: number;
    inventoryTurnover: number;
    receivablesTurnover: number;
    daysInInventory: number;
    daysInReceivables: number;
  } {
    const inventoryTurnover = inventory > 0 ? costOfGoodsSold / inventory : 0;
    const receivablesTurnover = accountsReceivable > 0 ? revenue / accountsReceivable : 0;

    return {
      assetTurnover: totalAssets > 0 ? revenue / totalAssets : 0,
      inventoryTurnover,
      receivablesTurnover,
      daysInInventory: inventoryTurnover > 0 ? 365 / inventoryTurnover : 0,
      daysInReceivables: receivablesTurnover > 0 ? 365 / receivablesTurnover : 0,
    };
  }

  /**
   * Performs budget variance analysis
   */
  static analyzeBudgetVariance(budgeted: number, actual: number): BudgetAnalysis {
    const variance = actual - budgeted;
    const variancePercentage = budgeted > 0 ? (variance / budgeted) * 100 : 0;
    
    let status: 'UNDER_BUDGET' | 'ON_BUDGET' | 'OVER_BUDGET';
    if (Math.abs(variancePercentage) <= 5) {
      status = 'ON_BUDGET';
    } else if (variance < 0) {
      status = 'UNDER_BUDGET';
    } else {
      status = 'OVER_BUDGET';
    }

    return {
      budgeted,
      actual,
      variance,
      variancePercentage,
      status,
      trend: 'STABLE', // This would be calculated based on historical data
    };
  }

  /**
   * Calculates return on investment
   */
  static calculateROI(gain: number, investment: number): number {
    return investment > 0 ? ((gain - investment) / investment) * 100 : 0;
  }

  /**
   * Calculates net present value
   */
  static calculateNPV(cashFlows: number[], discountRate: number): number {
    let npv = 0;
    
    for (let i = 0; i < cashFlows.length; i++) {
      npv += cashFlows[i] / Math.pow(1 + discountRate, i);
    }
    
    return npv;
  }

  /**
   * Calculates internal rate of return (approximate)
   */
  static calculateIRR(cashFlows: number[], initialGuess: number = 0.1): number {
    const tolerance = 0.00001;
    const maxIterations = 100;
    let rate = initialGuess;
    
    for (let i = 0; i < maxIterations; i++) {
      const npv = this.calculateNPV(cashFlows, rate);
      
      if (Math.abs(npv) < tolerance) {
        return rate;
      }
      
      // Newton-Raphson method approximation
      const derivative = this.calculateNPVDerivative(cashFlows, rate);
      if (Math.abs(derivative) < tolerance) {
        break;
      }
      
      rate = rate - npv / derivative;
      
      if (rate < -1) rate = -0.99;
      if (rate > 10) rate = 10;
    }
    
    return rate;
  }

  /**
   * Calculates NPV derivative for IRR calculation
   */
  private static calculateNPVDerivative(cashFlows: number[], rate: number): number {
    let derivative = 0;
    
    for (let i = 1; i < cashFlows.length; i++) {
      derivative -= (i * cashFlows[i]) / Math.pow(1 + rate, i + 1);
    }
    
    return derivative;
  }

  /**
   * Calculates break-even point
   */
  static calculateBreakEven(fixedCosts: number, pricePerUnit: number, variableCostPerUnit: number): {
    breakEvenUnits: number;
    breakEvenRevenue: number;
    contributionMargin: number;
    contributionMarginRatio: number;
  } {
    const contributionMargin = pricePerUnit - variableCostPerUnit;
    const contributionMarginRatio = pricePerUnit > 0 ? contributionMargin / pricePerUnit : 0;
    const breakEvenUnits = contributionMargin > 0 ? fixedCosts / contributionMargin : 0;
    const breakEvenRevenue = breakEvenUnits * pricePerUnit;

    return {
      breakEvenUnits,
      breakEvenRevenue,
      contributionMargin,
      contributionMarginRatio,
    };
  }
}

// Asset and Depreciation Utilities
export class AssetUtils {
  /**
   * Calculates straight-line depreciation
   */
  static calculateStraightLineDepreciation(
    assetCost: number,
    salvageValue: number,
    usefulLife: number,
    periodsElapsed: number = 1
  ): DepreciationCalculation {
    const depreciableAmount = assetCost - salvageValue;
    const annualDepreciation = usefulLife > 0 ? depreciableAmount / usefulLife : 0;
    const accumulatedDepreciation = Math.min(annualDepreciation * periodsElapsed, depreciableAmount);
    const bookValue = assetCost - accumulatedDepreciation;

    return {
      method: 'STRAIGHT_LINE',
      assetCost,
      salvageValue,
      usefulLife,
      depreciationRate: usefulLife > 0 ? 1 / usefulLife : 0,
      annualDepreciation,
      accumulatedDepreciation,
      bookValue,
    };
  }

  /**
   * Calculates declining balance depreciation
   */
  static calculateDecliningBalanceDepreciation(
    assetCost: number,
    salvageValue: number,
    usefulLife: number,
    periodsElapsed: number = 1,
    factor: number = 2
  ): DepreciationCalculation {
    const depreciationRate = factor / usefulLife;
    let bookValue = assetCost;
    let accumulatedDepreciation = 0;

    for (let i = 0; i < periodsElapsed; i++) {
      const periodDepreciation = Math.min(bookValue * depreciationRate, bookValue - salvageValue);
      accumulatedDepreciation += periodDepreciation;
      bookValue -= periodDepreciation;

      if (bookValue <= salvageValue) {
        break;
      }
    }

    return {
      method: 'DECLINING_BALANCE',
      assetCost,
      salvageValue,
      usefulLife,
      depreciationRate,
      annualDepreciation: accumulatedDepreciation / periodsElapsed,
      accumulatedDepreciation,
      bookValue,
    };
  }

  /**
   * Calculates sum of years digits depreciation
   */
  static calculateSumOfYearsDepreciation(
    assetCost: number,
    salvageValue: number,
    usefulLife: number,
    currentYear: number
  ): DepreciationCalculation {
    const depreciableAmount = assetCost - salvageValue;
    const sumOfYears = (usefulLife * (usefulLife + 1)) / 2;
    const remainingLife = Math.max(0, usefulLife - currentYear + 1);
    const annualDepreciation = depreciableAmount * (remainingLife / sumOfYears);
    
    let accumulatedDepreciation = 0;
    for (let year = 1; year <= currentYear; year++) {
      const yearRemainingLife = usefulLife - year + 1;
      accumulatedDepreciation += depreciableAmount * (yearRemainingLife / sumOfYears);
    }

    const bookValue = assetCost - accumulatedDepreciation;

    return {
      method: 'SUM_OF_YEARS',
      assetCost,
      salvageValue,
      usefulLife,
      depreciationRate: remainingLife / sumOfYears,
      annualDepreciation,
      accumulatedDepreciation,
      bookValue,
    };
  }
}

// Cost Center Management Utilities
export class CostCenterUtils {
  /**
   * Allocates costs to cost centers
   */
  static allocateCosts(
    totalCost: number,
    costCenters: { id: string; allocationKey: number }[]
  ): { [costCenterId: string]: number } {
    const totalAllocationKey = costCenters.reduce((sum, cc) => sum + cc.allocationKey, 0);
    const allocation: { [costCenterId: string]: number } = {};

    if (totalAllocationKey > 0) {
      costCenters.forEach(cc => {
        allocation[cc.id] = (totalCost * cc.allocationKey) / totalAllocationKey;
      });
    }

    return allocation;
  }

  /**
   * Calculates cost center performance
   */
  static calculatePerformanceMetrics(costCenter: CostCenter): {
    budgetVariance: number;
    budgetVariancePercentage: number;
    utilizationRate: number;
    efficiency: number;
    status: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR';
  } {
    const budgetVariance = costCenter.actual - costCenter.budget;
    const budgetVariancePercentage = costCenter.budget > 0 ? (budgetVariance / costCenter.budget) * 100 : 0;
    const utilizationRate = costCenter.budget > 0 ? (costCenter.actual / costCenter.budget) * 100 : 0;
    const efficiency = costCenter.allocated > 0 ? (costCenter.actual / costCenter.allocated) * 100 : 0;

    let status: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR';
    if (utilizationRate <= 95 && efficiency >= 95) {
      status = 'EXCELLENT';
    } else if (utilizationRate <= 105 && efficiency >= 90) {
      status = 'GOOD';
    } else if (utilizationRate <= 115 && efficiency >= 80) {
      status = 'AVERAGE';
    } else {
      status = 'POOR';
    }

    return {
      budgetVariance,
      budgetVariancePercentage,
      utilizationRate,
      efficiency,
      status,
    };
  }
}

// Utility function exports
export const financeUtils = {
  CurrencyUtils,
  TaxUtils,
  PaymentUtils,
  FinancialAnalysisUtils,
  AssetUtils,
  CostCenterUtils,
};

// Common financial constants
export const FINANCIAL_CONSTANTS = {
  DEFAULT_CURRENCY: 'USD',
  DEFAULT_TAX_RATE: 0.15,
  DEFAULT_PAYMENT_TERMS: 30,
  DEFAULT_DISCOUNT_RATE: 0.02,
  DEFAULT_LATE_FEE_RATE: 0.015,
  ROUNDING_PRECISION: 2,
  VAT_RATES: {
    STANDARD: 0.15,
    REDUCED: 0.05,
    ZERO: 0.00,
  },
  DEPRECIATION_METHODS: [
    'STRAIGHT_LINE',
    'DECLINING_BALANCE',
    'SUM_OF_YEARS',
    'UNITS_OF_PRODUCTION',
  ],
} as const; 

// Veterinary Biotechnology Specific Interfaces
export interface VeterinaryServicePricing {
  serviceId: string;
  baseCost: number;
  laborCost: number;
  materialCost: number;
  overheadCost: number;
  profitMargin: number;
  totalPrice: number;
  pricePerUnit: number;
  species: string;
  complexity: 'ROUTINE' | 'COMPLEX' | 'ADVANCED' | 'RESEARCH';
  duration: number; // in minutes
}

export interface BreedingProgramFinancials {
  programId: string;
  initialInvestment: number;
  recurringCosts: number;
  expectedRevenue: number;
  netPresentValue: number;
  paybackPeriod: number;
  riskAdjustedReturn: number;
  geneticValue: number;
  marketPremium: number;
  successProbability: number;
}

export interface LaboratoryCostAllocation {
  testType: string;
  directCosts: number;
  indirectCosts: number;
  equipmentCosts: number;
  technicalLaborCosts: number;
  qualityControlCosts: number;
  overheadAllocation: number;
  totalCostPerTest: number;
  volumeDiscount: number;
  finalPrice: number;
}

export interface ResearchGrantFinancials {
  grantId: string;
  totalAward: number;
  directCosts: number;
  indirectCosts: number;
  personnelCosts: number;
  equipmentCosts: number;
  supplyCosts: number;
  travelCosts: number;
  overheadRate: number;
  remainingBudget: number;
  burnRate: number;
  projectedCompletion: Date;
}

export interface RevenueForecasting {
  timeframe: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  baseRevenue: number;
  growthRate: number;
  seasonalityFactor: number;
  marketTrendFactor: number;
  competitionFactor: number;
  forecastedRevenue: number;
  confidenceInterval: { lower: number; upper: number };
  riskFactors: string[];
}

export interface ContractFinancials {
  contractId: string;
  totalValue: number;
  milestonePayments: { milestone: string; amount: number; dueDate: Date }[];
  performanceBonuses: number;
  penalties: number;
  retentionAmount: number;
  paymentSchedule: 'MONTHLY' | 'QUARTERLY' | 'MILESTONE' | 'COMPLETION';
  currencyRisk: number;
  netPresentValue: number;
}

export interface InsuranceCalculation {
  coverageType: 'EQUIPMENT' | 'LIVESTOCK' | 'PROFESSIONAL' | 'RESEARCH' | 'GENERAL';
  assetValue: number;
  riskCategory: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  deductible: number;
  premiumRate: number;
  annualPremium: number;
  claimHistory: number;
  adjustmentFactor: number;
  finalPremium: number;
}

export interface ComplianceCostTracking {
  regulatoryBody: string;
  complianceType: 'INSPECTION' | 'CERTIFICATION' | 'AUDIT' | 'TRAINING' | 'DOCUMENTATION';
  directCosts: number;
  staffTimeCosts: number;
  consultingCosts: number;
  systemUpgradeCosts: number;
  totalComplianceCost: number;
  frequency: 'ANNUAL' | 'BIANNUAL' | 'QUARTERLY' | 'MONTHLY';
  nextDueDate: Date;
}

// Enhanced Financial Analysis for Veterinary Biotechnology
export class VeterinaryFinanceUtils {
  /**
   * Calculates veterinary service pricing with species-specific adjustments
   */
  static calculateServicePricing(
    baseCost: number,
    laborHours: number,
    hourlyRate: number,
    materials: number,
    overheadRate: number,
    profitMargin: number,
    species: string,
    complexity: 'ROUTINE' | 'COMPLEX' | 'ADVANCED' | 'RESEARCH'
  ): VeterinaryServicePricing {
    const laborCost = laborHours * hourlyRate;
    const overheadCost = (baseCost + laborCost + materials) * overheadRate;
    const totalCost = baseCost + laborCost + materials + overheadCost;
    
    // Species complexity multiplier
    const speciesMultiplier = this.getSpeciesMultiplier(species);
    
    // Complexity multiplier
    const complexityMultiplier = this.getComplexityMultiplier(complexity);
    
    const adjustedCost = totalCost * speciesMultiplier * complexityMultiplier;
    const profit = adjustedCost * profitMargin;
    const totalPrice = adjustedCost + profit;

    return {
      serviceId: `SVC-${Date.now()}`,
      baseCost,
      laborCost,
      materialCost: materials,
      overheadCost,
      profitMargin,
      totalPrice,
      pricePerUnit: totalPrice,
      species,
      complexity,
      duration: laborHours * 60, // Convert to minutes
    };
  }

  /**
   * Analyzes breeding program financial viability
   */
  static analyzeBreedingProgram(
    initialInvestment: number,
    annualCosts: number,
    expectedAnnualRevenue: number,
    programDuration: number,
    discountRate: number,
    successProbability: number
  ): BreedingProgramFinancials {
    const cashFlows = [-initialInvestment];
    for (let year = 1; year <= programDuration; year++) {
      cashFlows.push(expectedAnnualRevenue - annualCosts);
    }

    const npv = FinancialAnalysisUtils.calculateNPV(cashFlows, discountRate);
    const paybackPeriod = this.calculatePaybackPeriod(initialInvestment, expectedAnnualRevenue - annualCosts);
    const riskAdjustedReturn = npv * successProbability;

    return {
      programId: `BP-${Date.now()}`,
      initialInvestment,
      recurringCosts: annualCosts,
      expectedRevenue: expectedAnnualRevenue,
      netPresentValue: npv,
      paybackPeriod,
      riskAdjustedReturn,
      geneticValue: expectedAnnualRevenue * 0.3, // Estimated genetic value contribution
      marketPremium: expectedAnnualRevenue * 0.15, // Market premium for quality
      successProbability,
    };
  }

  /**
   * Calculates laboratory cost allocation per test
   */
  static calculateLaboratoryCosts(
    testType: string,
    directCosts: number,
    indirectCosts: number,
    equipmentDepreciation: number,
    laborHours: number,
    hourlyRate: number,
    qcPercentage: number,
    overheadRate: number,
    volume: number
  ): LaboratoryCostAllocation {
    const technicalLaborCosts = laborHours * hourlyRate;
    const qualityControlCosts = directCosts * qcPercentage;
    const overheadAllocation = (directCosts + technicalLaborCosts) * overheadRate;
    
    const totalCostPerTest = (
      directCosts +
      indirectCosts +
      equipmentDepreciation +
      technicalLaborCosts +
      qualityControlCosts +
      overheadAllocation
    ) / volume;

    // Volume discount calculation
    const volumeDiscount = this.calculateVolumeDiscount(volume);
    const finalPrice = totalCostPerTest * (1 - volumeDiscount);

    return {
      testType,
      directCosts,
      indirectCosts,
      equipmentCosts: equipmentDepreciation,
      technicalLaborCosts,
      qualityControlCosts,
      overheadAllocation,
      totalCostPerTest,
      volumeDiscount,
      finalPrice,
    };
  }

  /**
   * Tracks research grant financial performance
   */
  static trackResearchGrant(
    grantId: string,
    totalAward: number,
    spentToDate: number,
    monthsElapsed: number,
    totalDuration: number,
    costBreakdown: {
      personnel: number;
      equipment: number;
      supplies: number;
      travel: number;
      other: number;
    },
    overheadRate: number
  ): ResearchGrantFinancials {
    const directCosts = Object.values(costBreakdown).reduce((sum, cost) => sum + cost, 0);
    const indirectCosts = directCosts * overheadRate;
    const totalCosts = directCosts + indirectCosts;
    
    const remainingBudget = totalAward - spentToDate;
    const burnRate = spentToDate / monthsElapsed;
    const projectedCompletion = new Date();
    projectedCompletion.setMonth(projectedCompletion.getMonth() + (remainingBudget / burnRate));

    return {
      grantId,
      totalAward,
      directCosts,
      indirectCosts,
      personnelCosts: costBreakdown.personnel,
      equipmentCosts: costBreakdown.equipment,
      supplyCosts: costBreakdown.supplies,
      travelCosts: costBreakdown.travel,
      overheadRate,
      remainingBudget,
      burnRate,
      projectedCompletion,
    };
  }

  /**
   * Generates revenue forecasting with biotechnology factors
   */
  static forecastRevenue(
    currentRevenue: number,
    historicalData: number[],
    marketFactors: {
      growthRate: number;
      seasonality: number;
      marketTrend: number;
      competition: number;
    },
    timeframe: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL'
  ): RevenueForecasting {
    const baseRevenue = currentRevenue;
    const trendAnalysis = this.analyzeTrend(historicalData);
    
    const adjustedGrowthRate = marketFactors.growthRate * marketFactors.marketTrend;
    const forecastedRevenue = baseRevenue * 
      (1 + adjustedGrowthRate) * 
      (1 + marketFactors.seasonality) * 
      (1 - marketFactors.competition);

    const confidence = this.calculateConfidenceInterval(forecastedRevenue, historicalData);

    return {
      timeframe,
      baseRevenue,
      growthRate: adjustedGrowthRate,
      seasonalityFactor: marketFactors.seasonality,
      marketTrendFactor: marketFactors.marketTrend,
      competitionFactor: marketFactors.competition,
      forecastedRevenue,
      confidenceInterval: confidence,
      riskFactors: this.identifyRiskFactors(marketFactors),
    };
  }

  /**
   * Calculates insurance premiums for veterinary assets
   */
  static calculateInsurancePremium(
    assetValue: number,
    assetType: 'EQUIPMENT' | 'LIVESTOCK' | 'PROFESSIONAL' | 'RESEARCH' | 'GENERAL',
    riskCategory: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
    deductible: number,
    claimHistory: number,
    location: string
  ): InsuranceCalculation {
    const basePremiumRate = this.getBasePremiumRate(assetType, riskCategory);
    const locationFactor = this.getLocationFactor(location);
    const claimAdjustment = this.getClaimAdjustment(claimHistory);
    
    const adjustmentFactor = locationFactor * claimAdjustment;
    const adjustedRate = basePremiumRate * adjustmentFactor;
    const annualPremium = assetValue * adjustedRate;
    
    // Deductible discount
    const deductibleDiscount = this.getDeductibleDiscount(deductible, assetValue);
    const finalPremium = annualPremium * (1 - deductibleDiscount);

    return {
      coverageType: assetType,
      assetValue,
      riskCategory,
      deductible,
      premiumRate: adjustedRate,
      annualPremium,
      claimHistory,
      adjustmentFactor,
      finalPremium,
    };
  }

  // Private helper methods
  private static getSpeciesMultiplier(species: string): number {
    const multipliers: { [key: string]: number } = {
      'BOVINE': 1.0,
      'EQUINE': 1.3,
      'CAMEL': 1.2,
      'OVINE': 0.8,
      'CAPRINE': 0.8,
      'PORCINE': 0.9,
    };
    return multipliers[species.toUpperCase()] || 1.0;
  }

  private static getComplexityMultiplier(complexity: string): number {
    const multipliers = {
      'ROUTINE': 1.0,
      'COMPLEX': 1.3,
      'ADVANCED': 1.6,
      'RESEARCH': 2.0,
    };
    return multipliers[complexity] || 1.0;
  }

  private static calculatePaybackPeriod(initialInvestment: number, annualCashFlow: number): number {
    return annualCashFlow > 0 ? initialInvestment / annualCashFlow : Infinity;
  }

  private static calculateVolumeDiscount(volume: number): number {
    if (volume >= 1000) return 0.15;
    if (volume >= 500) return 0.10;
    if (volume >= 100) return 0.05;
    return 0;
  }

  private static analyzeTrend(data: number[]): { trend: 'INCREASING' | 'DECREASING' | 'STABLE'; strength: number } {
    if (data.length < 2) return { trend: 'STABLE', strength: 0 };
    
    const changes = data.slice(1).map((value, index) => value - data[index]);
    const avgChange = changes.reduce((sum, change) => sum + change, 0) / changes.length;
    
    if (Math.abs(avgChange) < 0.05) return { trend: 'STABLE', strength: 0 };
    return {
      trend: avgChange > 0 ? 'INCREASING' : 'DECREASING',
      strength: Math.abs(avgChange),
    };
  }

  private static calculateConfidenceInterval(
    forecast: number,
    historicalData: number[]
  ): { lower: number; upper: number } {
    const variance = this.calculateVariance(historicalData);
    const standardError = Math.sqrt(variance);
    const margin = 1.96 * standardError; // 95% confidence interval
    
    return {
      lower: forecast - margin,
      upper: forecast + margin,
    };
  }

  private static calculateVariance(data: number[]): number {
    const mean = data.reduce((sum, value) => sum + value, 0) / data.length;
    const squaredDiffs = data.map(value => Math.pow(value - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / (data.length - 1);
  }

  private static identifyRiskFactors(marketFactors: any): string[] {
    const risks: string[] = [];
    if (marketFactors.competition > 0.2) risks.push('High competition');
    if (marketFactors.marketTrend < 0.9) risks.push('Declining market');
    if (marketFactors.seasonality > 0.3) risks.push('High seasonality');
    return risks;
  }

  private static getBasePremiumRate(assetType: string, riskCategory: string): number {
    const rates: { [key: string]: { [key: string]: number } } = {
      'EQUIPMENT': { 'LOW': 0.005, 'MEDIUM': 0.01, 'HIGH': 0.02, 'CRITICAL': 0.04 },
      'LIVESTOCK': { 'LOW': 0.02, 'MEDIUM': 0.04, 'HIGH': 0.08, 'CRITICAL': 0.15 },
      'PROFESSIONAL': { 'LOW': 0.01, 'MEDIUM': 0.02, 'HIGH': 0.04, 'CRITICAL': 0.08 },
      'RESEARCH': { 'LOW': 0.015, 'MEDIUM': 0.03, 'HIGH': 0.06, 'CRITICAL': 0.12 },
      'GENERAL': { 'LOW': 0.008, 'MEDIUM': 0.015, 'HIGH': 0.03, 'CRITICAL': 0.06 },
    };
    return rates[assetType]?.[riskCategory] || 0.02;
  }

  private static getLocationFactor(location: string): number {
    const factors: { [key: string]: number } = {
      'URBAN': 1.0,
      'SUBURBAN': 0.9,
      'RURAL': 0.8,
      'REMOTE': 1.2,
    };
    return factors[location.toUpperCase()] || 1.0;
  }

  private static getClaimAdjustment(claimHistory: number): number {
    if (claimHistory === 0) return 0.9; // No claims discount
    if (claimHistory <= 2) return 1.0;
    if (claimHistory <= 5) return 1.2;
    return 1.5; // High claims penalty
  }

  private static getDeductibleDiscount(deductible: number, assetValue: number): number {
    const deductibleRatio = deductible / assetValue;
    if (deductibleRatio >= 0.1) return 0.2;
    if (deductibleRatio >= 0.05) return 0.15;
    if (deductibleRatio >= 0.02) return 0.1;
    return 0.05;
  }
}

// Export enhanced utilities
export const veterinaryFinanceUtils = {
  VeterinaryFinanceUtils,
};

// Updated financial constants with veterinary-specific values
export const VETERINARY_FINANCIAL_CONSTANTS = {
  ...FINANCIAL_CONSTANTS,
  SPECIES_MULTIPLIERS: {
    BOVINE: 1.0,
    EQUINE: 1.3,
    CAMEL: 1.2,
    OVINE: 0.8,
    CAPRINE: 0.8,
    PORCINE: 0.9,
  },
  COMPLEXITY_MULTIPLIERS: {
    ROUTINE: 1.0,
    COMPLEX: 1.3,
    ADVANCED: 1.6,
    RESEARCH: 2.0,
  },
  VOLUME_DISCOUNTS: {
    TIER_1: { threshold: 100, discount: 0.05 },
    TIER_2: { threshold: 500, discount: 0.10 },
    TIER_3: { threshold: 1000, discount: 0.15 },
  },
  RISK_CATEGORIES: {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    CRITICAL: 'CRITICAL',
  },
} as const; 