// Usage Analytics Service for Biobank Module
// Phase 4: Thawing & Usage Management

import {
  UnitUsageRecord,
  ThawingSession,
  UsageAnalytics,
  ProtocolPerformance,
  DonorPerformance,
  TechnicianPerformance,
  MonthlyUsageTrend,
  QualityTrends,
  BiobankApiResponse
} from '../types/biobankTypes';

export interface UsageMetrics {
  totalUnitsUsed: number;
  successRate: number;
  pregnancyRate: number;
  birthRate: number;
  averageQualityScore: number;
  costPerSuccessfulOutcome: number;
  monthlyGrowthRate: number;
  topUsageTypes: Array<{ type: string; count: number; successRate: number }>;
}

export interface ProcedureAnalytics {
  procedureType: string;
  totalUsage: number;
  successRate: number;
  pregnancyRate: number;
  averageQuality: number;
  averageCost: number;
  monthlyTrends: Array<{
    month: string;
    usage: number;
    success: number;
    cost: number;
  }>;
  topPerformers: Array<{
    technicianId: string;
    technicianName: string;
    successRate: number;
    totalProcedures: number;
  }>;
}

export interface RecipientAnalytics {
  recipientId: string;
  recipientName: string;
  species: string;
  breed: string;
  totalProcedures: number;
  successRate: number;
  pregnancyRate: number;
  birthRate: number;
  averageQuality: number;
  lastProcedureDate: string;
  reproductiveHistory: Array<{
    date: string;
    procedureType: string;
    outcome: string;
    pregnancyAchieved: boolean;
    qualityScore: number;
  }>;
  predictedSuccess: number;
  recommendations: string[];
}

export interface TechnicianAnalytics {
  technicianId: string;
  technicianName: string;
  role: string;
  totalProcedures: number;
  successRate: number;
  pregnancyRate: number;
  averageQuality: number;
  specialties: string[];
  monthlyPerformance: Array<{
    month: string;
    procedures: number;
    successRate: number;
    avgQuality: number;
  }>;
  procedureBreakdown: Array<{
    procedureType: string;
    count: number;
    successRate: number;
  }>;
  improvementAreas: string[];
  strengths: string[];
}

export interface QualityTrendAnalysis {
  timeRange: { start: string; end: string };
  overallTrend: 'improving' | 'declining' | 'stable';
  trendPercentage: number;
  qualityFactors: Array<{
    factor: string;
    impact: number;
    correlation: number;
    recommendation: string;
  }>;
  monthlyData: Array<{
    month: string;
    averageQuality: number;
    sampleCount: number;
    topQuality: number;
    lowQuality: number;
  }>;
  protocolComparison: Array<{
    protocolId: string;
    protocolName: string;
    averageQuality: number;
    improvement: number;
    usage: number;
  }>;
}

export interface PredictiveAnalytics {
  successPrediction: {
    unitId: string;
    predictedSuccessRate: number;
    confidenceLevel: number;
    factors: Array<{
      factor: string;
      weight: number;
      value: number;
      impact: 'positive' | 'negative' | 'neutral';
    }>;
    recommendations: string[];
  };
  demandForecast: {
    nextMonth: number;
    nextQuarter: number;
    seasonalTrends: Array<{
      month: string;
      predictedUsage: number;
      confidence: number;
    }>;
  };
  resourceOptimization: {
    recommendedStaffing: Array<{
      role: string;
      recommended: number;
      current: number;
      utilization: number;
    }>;
    equipmentNeeds: Array<{
      equipment: string;
      currentCapacity: number;
      projectedNeed: number;
      recommendation: string;
    }>;
  };
}

class UsageAnalyticsService {
  private baseUrl = '/api/biobank/usage-analytics';

  // ===== USAGE METRICS =====

  /**
   * Get comprehensive usage metrics
   */
  async getUsageMetrics(timeRange?: { start: string; end: string }): Promise<UsageMetrics> {
    try {
      // Mock comprehensive usage metrics
      return {
        totalUnitsUsed: 1247,
        successRate: 74.2,
        pregnancyRate: 68.5,
        birthRate: 62.8,
        averageQualityScore: 8.3,
        costPerSuccessfulOutcome: 485.75,
        monthlyGrowthRate: 5.2,
        topUsageTypes: [
          { type: 'IVF', count: 456, successRate: 82.5 },
          { type: 'AI', count: 389, successRate: 71.2 },
          { type: 'ICSI', count: 234, successRate: 78.9 },
          { type: 'ET', count: 168, successRate: 69.8 }
        ]
      };
    } catch (error) {
      console.error('Error fetching usage metrics:', error);
      throw error;
    }
  }

  /**
   * Get procedure-specific analytics
   */
  async getProcedureAnalytics(procedureType: string): Promise<ProcedureAnalytics> {
    try {
      // Mock procedure analytics based on type
      const baseData = {
        IVF: {
          totalUsage: 456,
          successRate: 82.5,
          pregnancyRate: 78.2,
          averageQuality: 8.5,
          averageCost: 425.50
        },
        AI: {
          totalUsage: 389,
          successRate: 71.2,
          pregnancyRate: 65.8,
          averageQuality: 7.8,
          averageCost: 185.25
        },
        ICSI: {
          totalUsage: 234,
          successRate: 78.9,
          pregnancyRate: 72.4,
          averageQuality: 8.2,
          averageCost: 575.00
        },
        ET: {
          totalUsage: 168,
          successRate: 69.8,
          pregnancyRate: 63.2,
          averageQuality: 7.9,
          averageCost: 295.75
        }
      };

      const data = baseData[procedureType as keyof typeof baseData] || baseData.IVF;

      return {
        procedureType,
        ...data,
        monthlyTrends: [
          { month: 'Jan', usage: Math.floor(data.totalUsage * 0.15), success: data.successRate + 2, cost: data.averageCost * 0.95 },
          { month: 'Feb', usage: Math.floor(data.totalUsage * 0.18), success: data.successRate + 1, cost: data.averageCost * 0.98 },
          { month: 'Mar', usage: Math.floor(data.totalUsage * 0.22), success: data.successRate - 1, cost: data.averageCost * 1.02 },
          { month: 'Apr', usage: Math.floor(data.totalUsage * 0.25), success: data.successRate + 3, cost: data.averageCost * 1.05 },
          { month: 'May', usage: Math.floor(data.totalUsage * 0.20), success: data.successRate, cost: data.averageCost }
        ],
        topPerformers: [
          {
            technicianId: 'dr-smith',
            technicianName: 'Dr. Smith',
            successRate: data.successRate + 5,
            totalProcedures: Math.floor(data.totalUsage * 0.35)
          },
          {
            technicianId: 'dr-jones',
            technicianName: 'Dr. Jones',
            successRate: data.successRate + 2,
            totalProcedures: Math.floor(data.totalUsage * 0.28)
          },
          {
            technicianId: 'dr-williams',
            technicianName: 'Dr. Williams',
            successRate: data.successRate - 1,
            totalProcedures: Math.floor(data.totalUsage * 0.22)
          }
        ]
      };
    } catch (error) {
      console.error('Error fetching procedure analytics:', error);
      throw error;
    }
  }

  /**
   * Get recipient-specific analytics
   */
  async getRecipientAnalytics(recipientId: string): Promise<RecipientAnalytics> {
    try {
      // Mock recipient analytics
      return {
        recipientId,
        recipientName: 'Cow Recipient Alpha',
        species: 'bovine',
        breed: 'Holstein',
        totalProcedures: 12,
        successRate: 78.5,
        pregnancyRate: 73.2,
        birthRate: 68.9,
        averageQuality: 8.4,
        lastProcedureDate: '2025-01-26',
        reproductiveHistory: [
          {
            date: '2025-01-26',
            procedureType: 'IVF',
            outcome: 'successful',
            pregnancyAchieved: true,
            qualityScore: 8.5
          },
          {
            date: '2024-12-15',
            procedureType: 'AI',
            outcome: 'successful',
            pregnancyAchieved: false,
            qualityScore: 7.8
          },
          {
            date: '2024-11-02',
            procedureType: 'IVF',
            outcome: 'successful',
            pregnancyAchieved: true,
            qualityScore: 8.9
          }
        ],
        predictedSuccess: 82.3,
        recommendations: [
          'Excellent breeding candidate for premium genetics',
          'Consider increasing procedure frequency during optimal reproductive windows',
          'Monitor closely for any reproductive health changes',
          'Ideal for advanced reproductive technologies'
        ]
      };
    } catch (error) {
      console.error('Error fetching recipient analytics:', error);
      throw error;
    }
  }

  /**
   * Get technician-specific analytics
   */
  async getTechnicianAnalytics(technicianId: string): Promise<TechnicianAnalytics> {
    try {
      // Mock technician analytics
      return {
        technicianId,
        technicianName: 'Dr. Smith',
        role: 'Senior Veterinarian',
        totalProcedures: 328,
        successRate: 78.5,
        pregnancyRate: 72.8,
        averageQuality: 8.2,
        specialties: ['IVF', 'ICSI', 'ET'],
        monthlyPerformance: [
          { month: 'Jan', procedures: 45, successRate: 82.2, avgQuality: 8.5 },
          { month: 'Feb', procedures: 52, successRate: 78.8, avgQuality: 8.1 },
          { month: 'Mar', procedures: 48, successRate: 75.0, avgQuality: 7.9 },
          { month: 'Apr', procedures: 58, successRate: 81.0, avgQuality: 8.4 },
          { month: 'May', procedures: 42, successRate: 79.8, avgQuality: 8.3 }
        ],
        procedureBreakdown: [
          { procedureType: 'IVF', count: 156, successRate: 84.6 },
          { procedureType: 'ICSI', count: 89, successRate: 79.8 },
          { procedureType: 'ET', count: 83, successRate: 71.1 }
        ],
        improvementAreas: [
          'ET procedure success rates could be improved',
          'Consider additional training in advanced embryo handling',
          'Focus on quality control during peak workload periods'
        ],
        strengths: [
          'Exceptional IVF procedure expertise',
          'Consistent high-quality outcomes',
          'Strong leadership and training capabilities',
          'Excellent client communication skills'
        ]
      };
    } catch (error) {
      console.error('Error fetching technician analytics:', error);
      throw error;
    }
  }

  // ===== QUALITY ANALYSIS =====

  /**
   * Analyze quality trends over time
   */
  async getQualityTrendAnalysis(timeRange: { start: string; end: string }): Promise<QualityTrendAnalysis> {
    try {
      return {
        timeRange,
        overallTrend: 'improving',
        trendPercentage: 5.2,
        qualityFactors: [
          {
            factor: 'Protocol Selection',
            impact: 25.5,
            correlation: 0.87,
            recommendation: 'Continue using Protocol v3.1 for optimal results'
          },
          {
            factor: 'Technician Experience',
            impact: 18.3,
            correlation: 0.72,
            recommendation: 'Provide advanced training for junior staff'
          },
          {
            factor: 'Sample Age',
            impact: 15.8,
            correlation: -0.65,
            recommendation: 'Prioritize usage of newer frozen samples'
          },
          {
            factor: 'Storage Conditions',
            impact: 12.4,
            correlation: 0.58,
            recommendation: 'Maintain consistent temperature monitoring'
          }
        ],
        monthlyData: [
          { month: 'Jan', averageQuality: 8.1, sampleCount: 45, topQuality: 9.5, lowQuality: 6.8 },
          { month: 'Feb', averageQuality: 8.3, sampleCount: 52, topQuality: 9.2, lowQuality: 7.1 },
          { month: 'Mar', averageQuality: 8.0, sampleCount: 48, topQuality: 9.1, lowQuality: 6.9 },
          { month: 'Apr', averageQuality: 8.5, sampleCount: 58, topQuality: 9.4, lowQuality: 7.3 },
          { month: 'May', averageQuality: 8.4, sampleCount: 42, topQuality: 9.3, lowQuality: 7.2 }
        ],
        protocolComparison: [
          {
            protocolId: 'TP-001',
            protocolName: 'Standard Bovine Semen Thawing v2.1',
            averageQuality: 8.5,
            improvement: 3.2,
            usage: 156
          },
          {
            protocolId: 'TP-002',
            protocolName: 'Oocyte Warming Protocol v1.5',
            averageQuality: 7.8,
            improvement: 1.8,
            usage: 89
          },
          {
            protocolId: 'TP-003',
            protocolName: 'Embryo Warming Protocol v3.0',
            averageQuality: 8.2,
            improvement: 2.5,
            usage: 83
          }
        ]
      };
    } catch (error) {
      console.error('Error fetching quality trend analysis:', error);
      throw error;
    }
  }

  // ===== PREDICTIVE ANALYTICS =====

  /**
   * Get AI-powered predictive analytics
   */
  async getPredictiveAnalytics(dataInputs: {
    unitId?: string;
    recipientId?: string;
    procedureType?: string;
    forecastPeriod?: number;
  }): Promise<PredictiveAnalytics> {
    try {
      return {
        successPrediction: {
          unitId: dataInputs.unitId || 'FS-2025-0001-U001',
          predictedSuccessRate: 84.7,
          confidenceLevel: 0.92,
          factors: [
            {
              factor: 'Sample Quality Score',
              weight: 0.35,
              value: 8.5,
              impact: 'positive'
            },
            {
              factor: 'Recipient History',
              weight: 0.25,
              value: 78.5,
              impact: 'positive'
            },
            {
              factor: 'Technician Experience',
              weight: 0.20,
              value: 85.2,
              impact: 'positive'
            },
            {
              factor: 'Protocol Effectiveness',
              weight: 0.15,
              value: 89.2,
              impact: 'positive'
            },
            {
              factor: 'Storage Duration',
              weight: 0.05,
              value: 45,
              impact: 'neutral'
            }
          ],
          recommendations: [
            'Excellent success probability - proceed with confidence',
            'Consider using this unit for premium breeding program',
            'Schedule procedure during optimal recipient cycle',
            'Ensure Dr. Smith performs the procedure for best results'
          ]
        },
        demandForecast: {
          nextMonth: 68,
          nextQuarter: 195,
          seasonalTrends: [
            { month: 'Jun', predictedUsage: 65, confidence: 0.88 },
            { month: 'Jul', predictedUsage: 72, confidence: 0.85 },
            { month: 'Aug', predictedUsage: 58, confidence: 0.91 },
            { month: 'Sep', predictedUsage: 69, confidence: 0.87 },
            { month: 'Oct', predictedUsage: 74, confidence: 0.89 }
          ]
        },
        resourceOptimization: {
          recommendedStaffing: [
            {
              role: 'Senior Veterinarian',
              recommended: 3,
              current: 2,
              utilization: 0.85
            },
            {
              role: 'Lab Technician',
              recommended: 4,
              current: 4,
              utilization: 0.78
            },
            {
              role: 'Assistant',
              recommended: 2,
              current: 3,
              utilization: 0.62
            }
          ],
          equipmentNeeds: [
            {
              equipment: 'Thawing Stations',
              currentCapacity: 6,
              projectedNeed: 8,
              recommendation: 'Add 2 stations to meet growing demand'
            },
            {
              equipment: 'Microscopes',
              currentCapacity: 4,
              projectedNeed: 4,
              recommendation: 'Current capacity adequate'
            },
            {
              equipment: 'Incubators',
              currentCapacity: 3,
              projectedNeed: 5,
              recommendation: 'Consider adding 2 incubators for peak periods'
            }
          ]
        }
      };
    } catch (error) {
      console.error('Error fetching predictive analytics:', error);
      throw error;
    }
  }

  // ===== COMPARATIVE ANALYSIS =====

  /**
   * Compare performance across different dimensions
   */
  async getComparativeAnalysis(comparison: {
    type: 'technician' | 'protocol' | 'recipient' | 'procedure';
    ids: string[];
    metrics: string[];
  }): Promise<any> {
    try {
      // Mock comparative analysis
      const results = {
        comparisonType: comparison.type,
        entities: comparison.ids,
        metrics: comparison.metrics,
        results: comparison.ids.map((id, index) => ({
          id,
          name: `${comparison.type.charAt(0).toUpperCase() + comparison.type.slice(1)} ${index + 1}`,
          metrics: comparison.metrics.reduce((acc, metric) => {
            acc[metric] = Math.random() * 100;
            return acc;
          }, {} as Record<string, number>),
          ranking: index + 1,
          strengths: [`Strong in ${comparison.metrics[0]}`, `Good ${comparison.metrics[1]} performance`],
          improvementAreas: [`Could improve ${comparison.metrics[2]}`]
        })),
        summary: {
          topPerformer: comparison.ids[0],
          keyInsights: [
            'Significant variation in performance across entities',
            'Training opportunities identified for lower performers',
            'Best practices should be shared from top performers'
          ],
          recommendations: [
            'Implement peer-to-peer learning programs',
            'Focus on data-driven improvement initiatives',
            'Regular performance reviews and feedback sessions'
          ]
        },
        generatedAt: new Date().toISOString()
      };

      return results;
    } catch (error) {
      console.error('Error fetching comparative analysis:', error);
      throw error;
    }
  }

  // ===== EXPORT AND REPORTING =====

  /**
   * Generate comprehensive usage report
   */
  async generateUsageReport(parameters: {
    timeRange: { start: string; end: string };
    includeMetrics: string[];
    format: 'pdf' | 'excel' | 'csv';
    includeCharts: boolean;
  }): Promise<any> {
    try {
      // Mock report generation
      return {
        reportId: `USAGE-REPORT-${Date.now()}`,
        parameters,
        generatedAt: new Date().toISOString(),
        downloadUrl: `/api/biobank/reports/usage-${Date.now()}.${parameters.format}`,
        summary: {
          totalRecords: 1247,
          timeRange: parameters.timeRange,
          keyFindings: [
            'Overall success rate increased by 5.2% compared to previous period',
            'IVF procedures show highest success rates at 82.5%',
            'Quality scores are trending upward with average of 8.3/10',
            'Cost per successful outcome decreased by 3.8%'
          ]
        }
      };
    } catch (error) {
      console.error('Error generating usage report:', error);
      throw error;
    }
  }

  // ===== HELPER METHODS =====

  private calculateTrend(data: number[]): { trend: 'improving' | 'declining' | 'stable'; percentage: number } {
    if (data.length < 2) return { trend: 'stable', percentage: 0 };

    const firstHalf = data.slice(0, Math.floor(data.length / 2));
    const secondHalf = data.slice(Math.floor(data.length / 2));

    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    const percentage = ((secondAvg - firstAvg) / firstAvg) * 100;

    if (Math.abs(percentage) < 2) return { trend: 'stable', percentage: 0 };
    return { trend: percentage > 0 ? 'improving' : 'declining', percentage: Math.abs(percentage) };
  }

  private generateId(): string {
    return `analytics-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const usageAnalyticsService = new UsageAnalyticsService();
export default usageAnalyticsService; 