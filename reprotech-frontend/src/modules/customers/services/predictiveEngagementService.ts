import { Customer } from '@/shared/types';
import { CustomerProfile, InteractionRecord, CustomerAnalytics } from '../types/crmTypes';

// Predictive Engagement Types
export interface EngagementScore {
  overall: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  category: 'high' | 'medium' | 'low' | 'at_risk';
  confidence: number;
  factors: EngagementFactor[];
}

export interface EngagementFactor {
  factor: string;
  impact: number;
  trend: 'positive' | 'negative' | 'neutral';
  description: string;
}

export interface PredictiveInsight {
  id: string;
  type: 'engagement' | 'churn_risk' | 'growth_opportunity' | 'service_recommendation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  recommendedActions: RecommendedAction[];
  predictedOutcome: string;
  timeframe: string;
  metrics: { [key: string]: number };
}

export interface RecommendedAction {
  action: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  expectedImpact: string;
  effort: 'high' | 'medium' | 'low';
  category: 'communication' | 'service' | 'relationship' | 'technical';
}

export interface EngagementTrend {
  date: string;
  score: number;
  portalActivity: number;
  communicationFrequency: number;
  serviceUtilization: number;
  satisfactionScore: number;
  churnRisk: number;
}

export interface CustomerEngagementProfile {
  customerId: string;
  lastUpdated: string;
  engagementScore: EngagementScore;
  trends: EngagementTrend[];
  insights: PredictiveInsight[];
  behaviorPatterns: BehaviorPattern[];
  nextBestActions: RecommendedAction[];
}

export interface BehaviorPattern {
  pattern: string;
  frequency: number;
  impact: string;
  category: 'communication' | 'portal' | 'service' | 'financial';
  lastOccurrence: string;
}

export interface ProactiveRecommendation {
  id: string;
  customerId: string;
  title: string;
  description: string;
  category: 'retention' | 'expansion' | 'engagement' | 'satisfaction';
  urgency: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  predictedImpact: {
    revenueChange: number;
    engagementChange: number;
    satisfactionChange: number;
  };
  suggestedActions: string[];
  triggerEvent: string;
  createdAt: string;
}

class PredictiveEngagementService {
  private static instance: PredictiveEngagementService;
  private engagementCache: Map<string, CustomerEngagementProfile> = new Map();

  static getInstance(): PredictiveEngagementService {
    if (!PredictiveEngagementService.instance) {
      PredictiveEngagementService.instance = new PredictiveEngagementService();
    }
    return PredictiveEngagementService.instance;
  }

  // Calculate engagement score based on multiple factors
  async calculateEngagementScore(customerId: string): Promise<EngagementScore> {
    try {
      // Mock API call - in production, this would use ML models
      const factors = await this.analyzeEngagementFactors(customerId);
      
      // Calculate weighted score
      const portalWeight = 0.3;
      const communicationWeight = 0.25;
      const serviceWeight = 0.25;
      const satisfactionWeight = 0.2;
      
      const portalScore = this.calculatePortalEngagement(customerId);
      const communicationScore = this.calculateCommunicationEngagement(customerId);
      const serviceScore = this.calculateServiceEngagement(customerId);
      const satisfactionScore = this.calculateSatisfactionScore(customerId);
      
      const overallScore = (
        portalScore * portalWeight +
        communicationScore * communicationWeight +
        serviceScore * serviceWeight +
        satisfactionScore * satisfactionWeight
      );
      
      const trend = this.calculateTrend(customerId);
      const category = this.categorizeEngagement(overallScore);
      
      return {
        overall: Math.round(overallScore * 100) / 100,
        trend,
        category,
        confidence: this.calculateConfidence(factors),
        factors
      };
    } catch (error) {
      console.error('Error calculating engagement score:', error);
      throw error;
    }
  }

  private async analyzeEngagementFactors(customerId: string): Promise<EngagementFactor[]> {
    // Mock engagement factor analysis
    return [
      {
        factor: 'Portal Activity',
        impact: 0.85,
        trend: 'positive',
        description: 'Customer has increased portal login frequency by 35% in the last 30 days'
      },
      {
        factor: 'Communication Responsiveness',
        impact: 0.92,
        trend: 'positive',
        description: 'Customer responds to communications within 2 hours on average'
      },
      {
        factor: 'Service Utilization',
        impact: 0.78,
        trend: 'neutral',
        description: 'Consistent service usage with slight increase in advanced services'
      },
      {
        factor: 'Payment Behavior',
        impact: 0.95,
        trend: 'positive',
        description: 'Payments are consistently made early with no overdue amounts'
      },
      {
        factor: 'Feedback Sentiment',
        impact: 0.88,
        trend: 'positive',
        description: 'Recent feedback shows high satisfaction with service quality'
      }
    ];
  }

  private calculatePortalEngagement(customerId: string): number {
    // Mock portal engagement calculation
    const mockData = {
      loginFrequency: 0.85,
      sessionDuration: 0.75,
      featureUsage: 0.90,
      documentDownloads: 0.70
    };
    
    return (mockData.loginFrequency * 0.3 + 
            mockData.sessionDuration * 0.25 + 
            mockData.featureUsage * 0.3 + 
            mockData.documentDownloads * 0.15);
  }

  private calculateCommunicationEngagement(customerId: string): number {
    // Mock communication engagement calculation
    const mockData = {
      responseRate: 0.92,
      responseTime: 0.85,
      initiatedContacts: 0.78,
      satisfactionRatings: 0.88
    };
    
    return (mockData.responseRate * 0.3 + 
            mockData.responseTime * 0.25 + 
            mockData.initiatedContacts * 0.2 + 
            mockData.satisfactionRatings * 0.25);
  }

  private calculateServiceEngagement(customerId: string): number {
    // Mock service engagement calculation
    const mockData = {
      serviceUtilization: 0.82,
      newServiceAdoption: 0.75,
      serviceExpansion: 0.68,
      serviceCompletion: 0.95
    };
    
    return (mockData.serviceUtilization * 0.3 + 
            mockData.newServiceAdoption * 0.25 + 
            mockData.serviceExpansion * 0.2 + 
            mockData.serviceCompletion * 0.25);
  }

  private calculateSatisfactionScore(customerId: string): number {
    // Mock satisfaction score calculation
    return 0.87; // Based on surveys, feedback, and interaction quality
  }

  private calculateTrend(customerId: string): 'increasing' | 'decreasing' | 'stable' {
    // Mock trend calculation
    const trendValue = Math.random();
    if (trendValue > 0.6) return 'increasing';
    if (trendValue < 0.4) return 'decreasing';
    return 'stable';
  }

  private categorizeEngagement(score: number): 'high' | 'medium' | 'low' | 'at_risk' {
    if (score >= 0.8) return 'high';
    if (score >= 0.6) return 'medium';
    if (score >= 0.4) return 'low';
    return 'at_risk';
  }

  private calculateConfidence(factors: EngagementFactor[]): number {
    // Calculate confidence based on data quality and factor consistency
    const avgImpact = factors.reduce((sum, factor) => sum + factor.impact, 0) / factors.length;
    const dataQuality = 0.92; // Mock data quality score
    
    return Math.min(avgImpact * dataQuality, 1.0);
  }

  // Generate predictive insights
  async generatePredictiveInsights(customerId: string): Promise<PredictiveInsight[]> {
    try {
      const engagementScore = await this.calculateEngagementScore(customerId);
      const insights: PredictiveInsight[] = [];

      // Engagement trend insight
      if (engagementScore.trend === 'decreasing') {
        insights.push({
          id: 'engagement_decline',
          type: 'engagement',
          title: 'Declining Engagement Detected',
          description: 'Customer engagement has decreased by 15% over the past 30 days, indicating potential dissatisfaction or reduced interest.',
          impact: 'high',
          confidence: 0.85,
          recommendedActions: [
            {
              action: 'Schedule proactive customer check-in call',
              priority: 'high',
              expectedImpact: 'Improve engagement by 20-30%',
              effort: 'medium',
              category: 'communication'
            },
            {
              action: 'Offer personalized service recommendations',
              priority: 'medium',
              expectedImpact: 'Increase service utilization by 15%',
              effort: 'low',
              category: 'service'
            }
          ],
          predictedOutcome: 'Without intervention, engagement may decline further by 25% in next 60 days',
          timeframe: '30-60 days',
          metrics: {
            currentEngagement: engagementScore.overall,
            predictedEngagement: engagementScore.overall * 0.75,
            interventionImpact: engagementScore.overall * 1.15
          }
        });
      }

      // Churn risk insight
      if (engagementScore.category === 'at_risk') {
        insights.push({
          id: 'churn_risk',
          type: 'churn_risk',
          title: 'High Churn Risk Identified',
          description: 'Customer shows multiple risk indicators including reduced portal activity, delayed payments, and decreased service utilization.',
          impact: 'high',
          confidence: 0.78,
          recommendedActions: [
            {
              action: 'Immediate account manager intervention',
              priority: 'urgent',
              expectedImpact: 'Reduce churn probability by 60%',
              effort: 'high',
              category: 'relationship'
            },
            {
              action: 'Offer service package discount or incentive',
              priority: 'high',
              expectedImpact: 'Improve retention by 40%',
              effort: 'medium',
              category: 'service'
            }
          ],
          predictedOutcome: 'Customer has 65% probability of churning within 90 days without intervention',
          timeframe: '60-90 days',
          metrics: {
            churnProbability: 0.65,
            retentionImpact: 0.40,
            revenueAtRisk: 25000
          }
        });
      }

      // Growth opportunity insight
      if (engagementScore.category === 'high') {
        insights.push({
          id: 'growth_opportunity',
          type: 'growth_opportunity',
          title: 'Expansion Opportunity Identified',
          description: 'High engagement customer shows strong potential for service expansion and increased investment.',
          impact: 'medium',
          confidence: 0.82,
          recommendedActions: [
            {
              action: 'Present premium service packages',
              priority: 'medium',
              expectedImpact: 'Increase revenue by 30-50%',
              effort: 'low',
              category: 'service'
            },
            {
              action: 'Introduce referral program',
              priority: 'low',
              expectedImpact: 'Generate 2-3 new customer leads',
              effort: 'low',
              category: 'relationship'
            }
          ],
          predictedOutcome: 'Customer likely to invest additional 35% in expanded services',
          timeframe: '90-180 days',
          metrics: {
            expansionProbability: 0.72,
            revenueGrowth: 0.35,
            referralPotential: 2.5
          }
        });
      }

      // Service recommendation insight
      insights.push({
        id: 'service_recommendation',
        type: 'service_recommendation',
        title: 'Personalized Service Recommendations',
        description: 'Based on customer profile and behavior patterns, advanced genomic services would be highly valuable.',
        impact: 'medium',
        confidence: 0.75,
        recommendedActions: [
          {
            action: 'Propose genomic analysis upgrade',
            priority: 'medium',
            expectedImpact: 'Increase service value by 25%',
            effort: 'low',
            category: 'service'
          },
          {
            action: 'Schedule technical demonstration',
            priority: 'medium',
            expectedImpact: 'Improve service understanding and adoption',
            effort: 'medium',
            category: 'technical'
          }
        ],
        predictedOutcome: 'High probability of service upgrade within 6 months',
        timeframe: '3-6 months',
        metrics: {
          adoptionProbability: 0.68,
          valueIncrease: 0.25,
          satisfactionImpact: 0.15
        }
      });

      return insights;
    } catch (error) {
      console.error('Error generating predictive insights:', error);
      throw error;
    }
  }

  // Generate engagement trends
  async generateEngagementTrends(customerId: string, days: number = 90): Promise<EngagementTrend[]> {
    try {
      const trends: EngagementTrend[] = [];
      const today = new Date();
      
      for (let i = days; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        // Mock trend data with some realistic variation
        const baseScore = 0.75 + Math.sin(i * 0.1) * 0.15;
        const variation = (Math.random() - 0.5) * 0.1;
        
        trends.push({
          date: date.toISOString().split('T')[0],
          score: Math.max(0, Math.min(1, baseScore + variation)),
          portalActivity: Math.max(0, Math.min(1, baseScore + variation + 0.05)),
          communicationFrequency: Math.max(0, Math.min(1, baseScore + variation - 0.03)),
          serviceUtilization: Math.max(0, Math.min(1, baseScore + variation + 0.02)),
          satisfactionScore: Math.max(0, Math.min(1, baseScore + variation + 0.08)),
          churnRisk: Math.max(0, Math.min(1, 0.3 - baseScore * 0.4 + Math.abs(variation)))
        });
      }
      
      return trends;
    } catch (error) {
      console.error('Error generating engagement trends:', error);
      throw error;
    }
  }

  // Generate behavior patterns
  async analyzeBehaviorPatterns(customerId: string): Promise<BehaviorPattern[]> {
    try {
      return [
        {
          pattern: 'Portal access on weekday mornings',
          frequency: 0.85,
          impact: 'Consistent engagement with business operations',
          category: 'portal',
          lastOccurrence: new Date(Date.now() - 86400000).toISOString()
        },
        {
          pattern: 'Rapid response to service notifications',
          frequency: 0.92,
          impact: 'High engagement with service updates',
          category: 'communication',
          lastOccurrence: new Date(Date.now() - 172800000).toISOString()
        },
        {
          pattern: 'Regular document downloads',
          frequency: 0.78,
          impact: 'Active utilization of provided resources',
          category: 'service',
          lastOccurrence: new Date(Date.now() - 259200000).toISOString()
        },
        {
          pattern: 'Early payment submissions',
          frequency: 0.95,
          impact: 'Excellent financial relationship',
          category: 'financial',
          lastOccurrence: new Date(Date.now() - 604800000).toISOString()
        }
      ];
    } catch (error) {
      console.error('Error analyzing behavior patterns:', error);
      throw error;
    }
  }

  // Generate proactive recommendations
  async generateProactiveRecommendations(customerId: string): Promise<ProactiveRecommendation[]> {
    try {
      const engagementScore = await this.calculateEngagementScore(customerId);
      const recommendations: ProactiveRecommendation[] = [];

      // Engagement-based recommendations
      if (engagementScore.trend === 'decreasing') {
        recommendations.push({
          id: 'engagement_recovery',
          customerId,
          title: 'Engagement Recovery Program',
          description: 'Customer engagement has declined. Implement targeted re-engagement strategy.',
          category: 'engagement',
          urgency: 'high',
          confidence: 0.85,
          predictedImpact: {
            revenueChange: 0.15,
            engagementChange: 0.25,
            satisfactionChange: 0.20
          },
          suggestedActions: [
            'Schedule personalized consultation call',
            'Offer exclusive service trial',
            'Provide dedicated account support'
          ],
          triggerEvent: 'Engagement score decline detected',
          createdAt: new Date().toISOString()
        });
      }

      // Retention-focused recommendations
      if (engagementScore.category === 'at_risk') {
        recommendations.push({
          id: 'retention_intervention',
          customerId,
          title: 'Urgent Retention Intervention',
          description: 'Customer shows high churn risk. Immediate action required.',
          category: 'retention',
          urgency: 'critical',
          confidence: 0.78,
          predictedImpact: {
            revenueChange: -0.60,
            engagementChange: 0.40,
            satisfactionChange: 0.35
          },
          suggestedActions: [
            'Executive-level customer meeting',
            'Service package restructuring',
            'Immediate issue resolution'
          ],
          triggerEvent: 'High churn risk indicators detected',
          createdAt: new Date().toISOString()
        });
      }

      // Expansion opportunities
      if (engagementScore.category === 'high') {
        recommendations.push({
          id: 'expansion_opportunity',
          customerId,
          title: 'Service Expansion Opportunity',
          description: 'High engagement customer ready for service expansion.',
          category: 'expansion',
          urgency: 'medium',
          confidence: 0.82,
          predictedImpact: {
            revenueChange: 0.35,
            engagementChange: 0.10,
            satisfactionChange: 0.15
          },
          suggestedActions: [
            'Present premium service options',
            'Introduce advanced features',
            'Offer volume discounts'
          ],
          triggerEvent: 'High engagement and satisfaction scores',
          createdAt: new Date().toISOString()
        });
      }

      return recommendations;
    } catch (error) {
      console.error('Error generating proactive recommendations:', error);
      throw error;
    }
  }

  // Get complete customer engagement profile
  async getCustomerEngagementProfile(customerId: string): Promise<CustomerEngagementProfile> {
    try {
      // Check cache first
      if (this.engagementCache.has(customerId)) {
        const cached = this.engagementCache.get(customerId)!;
        const cacheAge = Date.now() - new Date(cached.lastUpdated).getTime();
        
        // Return cached data if less than 1 hour old
        if (cacheAge < 3600000) {
          return cached;
        }
      }

      // Generate fresh profile
      const [engagementScore, trends, insights, behaviorPatterns, recommendations] = await Promise.all([
        this.calculateEngagementScore(customerId),
        this.generateEngagementTrends(customerId),
        this.generatePredictiveInsights(customerId),
        this.analyzeBehaviorPatterns(customerId),
        this.generateProactiveRecommendations(customerId)
      ]);

      const profile: CustomerEngagementProfile = {
        customerId,
        lastUpdated: new Date().toISOString(),
        engagementScore,
        trends,
        insights,
        behaviorPatterns,
        nextBestActions: recommendations.map(r => ({
          action: r.title,
          priority: r.urgency as any,
          expectedImpact: r.description,
          effort: 'medium' as const,
          category: r.category as any
        }))
      };

      // Cache the profile
      this.engagementCache.set(customerId, profile);

      return profile;
    } catch (error) {
      console.error('Error getting customer engagement profile:', error);
      throw error;
    }
  }

  // Clear cache
  clearCache(customerId?: string): void {
    if (customerId) {
      this.engagementCache.delete(customerId);
    } else {
      this.engagementCache.clear();
    }
  }
}

export const predictiveEngagementService = PredictiveEngagementService.getInstance();
export default predictiveEngagementService; 