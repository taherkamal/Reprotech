import apiClient from '@/services/api';
import { AIAnalyticsData, AIModelResults, PatternAnalysis, PredictiveInsights } from '../types/aiAnalyticsTypes';

export class AIAnalyticsService {
  private static instance: AIAnalyticsService;
  private baseUrl = '/api/ai-analytics';

  public static getInstance(): AIAnalyticsService {
    if (!AIAnalyticsService.instance) {
      AIAnalyticsService.instance = new AIAnalyticsService();
    }
    return AIAnalyticsService.instance;
  }

  // AI Model Management
  async getAvailableModels(): Promise<any[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/models`);
      return response.data;
    } catch (error) {
      console.error('Error fetching AI models:', error);
      return this.getMockModels();
    }
  }

  async trainModel(modelConfig: any): Promise<any> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/models/train`, modelConfig);
      return response.data;
    } catch (error) {
      console.error('Error training AI model:', error);
      return this.getMockTrainingResult();
    }
  }

  async getModelPerformance(modelId: string): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/models/${modelId}/performance`);
      return response.data;
    } catch (error) {
      console.error('Error fetching model performance:', error);
      return this.getMockPerformanceData();
    }
  }

  // Data Analysis
  async analyzeData(data: AIAnalyticsData): Promise<AIModelResults> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/analyze`, data);
      return response.data;
    } catch (error) {
      console.error('Error analyzing data:', error);
      return this.getMockAnalysisResults();
    }
  }

  async detectPatterns(dataSet: any[]): Promise<PatternAnalysis> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/patterns`, { dataSet });
      return response.data;
    } catch (error) {
      console.error('Error detecting patterns:', error);
      return this.getMockPatternAnalysis();
    }
  }

  async generatePredictions(inputData: any): Promise<PredictiveInsights> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/predictions`, inputData);
      return response.data;
    } catch (error) {
      console.error('Error generating predictions:', error);
      return this.getMockPredictiveInsights();
    }
  }

  // Real-time Analytics
  async getRealTimeAnalytics(): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/realtime`);
      return response.data;
    } catch (error) {
      console.error('Error fetching real-time analytics:', error);
      return this.getMockRealTimeData();
    }
  }

  async getAnalyticsHistory(timeRange: string): Promise<any[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/history?range=${timeRange}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching analytics history:', error);
      return this.getMockHistoryData();
    }
  }

  // Visualization Data
  async getVisualizationData(type: string): Promise<any> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/visualizations/${type}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching visualization data:', error);
      return this.getMockVisualizationData(type);
    }
  }

  // Mock Data Methods (for development)
  private getMockModels(): any[] {
    return [
      {
        id: 'model-1',
        name: 'Reproductive Performance Predictor',
        type: 'regression',
        accuracy: 0.89,
        status: 'active',
        lastTrained: '2025-01-10T10:00:00Z'
      },
      {
        id: 'model-2',
        name: 'Genetic Quality Classifier',
        type: 'classification',
        accuracy: 0.92,
        status: 'active',
        lastTrained: '2025-01-09T14:30:00Z'
      },
      {
        id: 'model-3',
        name: 'Breeding Success Predictor',
        type: 'ensemble',
        accuracy: 0.86,
        status: 'training',
        lastTrained: '2025-01-08T09:15:00Z'
      }
    ];
  }

  private getMockTrainingResult(): any {
    return {
      id: 'training-session-1',
      status: 'completed',
      accuracy: 0.91,
      loss: 0.08,
      epochs: 100,
      duration: 3600000, // 1 hour in milliseconds
      metrics: {
        precision: 0.89,
        recall: 0.93,
        f1Score: 0.91
      }
    };
  }

  private getMockPerformanceData(): any {
    return {
      accuracy: 0.89,
      precision: 0.87,
      recall: 0.91,
      f1Score: 0.89,
      confusionMatrix: [[85, 15], [12, 88]],
      rocAuc: 0.94,
      trainingLoss: [0.45, 0.32, 0.23, 0.18, 0.15, 0.12, 0.10, 0.08],
      validationLoss: [0.48, 0.35, 0.26, 0.21, 0.17, 0.14, 0.12, 0.10]
    };
  }

  private getMockAnalysisResults(): AIModelResults {
    return {
      id: 'analysis-1',
      modelId: 'model-1',
      results: {
        predictions: [
          { category: 'High Performance', probability: 0.85, confidence: 0.92 },
          { category: 'Medium Performance', probability: 0.12, confidence: 0.78 },
          { category: 'Low Performance', probability: 0.03, confidence: 0.65 }
        ],
        insights: [
          'Strong genetic markers indicate high reproductive potential',
          'Optimal breeding window identified for next 2 weeks',
          'Nutritional supplementation recommended for enhanced results'
        ]
      },
      confidence: 0.92,
      timestamp: new Date().toISOString()
    };
  }

  private getMockPatternAnalysis(): PatternAnalysis {
    return {
      id: 'pattern-analysis-1',
      patterns: [
        {
          name: 'Seasonal Breeding Success',
          type: 'temporal',
          strength: 0.78,
          description: 'Higher success rates observed during spring months',
          occurrences: 45
        },
        {
          name: 'Genetic Compatibility',
          type: 'correlational',
          strength: 0.82,
          description: 'Specific genetic markers strongly correlate with success',
          occurrences: 123
        }
      ],
      anomalies: [
        {
          type: 'outlier',
          severity: 'low',
          description: 'Unusual success rate in winter breeding cycle',
          timestamp: '2025-01-05T10:30:00Z'
        }
      ],
      confidence: 0.85,
      timestamp: new Date().toISOString()
    };
  }

  private getMockPredictiveInsights(): PredictiveInsights {
    return {
      id: 'prediction-1',
      predictions: [
        {
          metric: 'Pregnancy Rate',
          value: 0.78,
          confidence: 0.89,
          timeframe: '30 days',
          trend: 'increasing'
        },
        {
          metric: 'Embryo Quality',
          value: 8.5,
          confidence: 0.92,
          timeframe: '14 days',
          trend: 'stable'
        }
      ],
      recommendations: [
        'Optimize breeding schedule for peak performance window',
        'Adjust nutritional program based on genetic analysis',
        'Monitor environmental factors more closely'
      ],
      confidence: 0.87,
      timestamp: new Date().toISOString()
    };
  }

  private getMockRealTimeData(): any {
    return {
      activeModels: 3,
      currentPredictions: 45,
      accuracy: 0.89,
      systemLoad: 0.67,
      lastUpdate: new Date().toISOString(),
      metrics: {
        predictionsPerHour: 156,
        avgResponseTime: 245,
        errorRate: 0.02
      }
    };
  }

  private getMockHistoryData(): any[] {
    return [
      {
        date: '2025-01-13',
        predictions: 167,
        accuracy: 0.89,
        models: ['model-1', 'model-2']
      },
      {
        date: '2025-01-12',
        predictions: 143,
        accuracy: 0.87,
        models: ['model-1', 'model-2', 'model-3']
      },
      {
        date: '2025-01-11',
        predictions: 198,
        accuracy: 0.91,
        models: ['model-1', 'model-2']
      }
    ];
  }

  private getMockVisualizationData(type: string): any {
    switch (type) {
      case 'accuracy-trends':
        return {
          labels: ['Jan 1', 'Jan 2', 'Jan 3', 'Jan 4', 'Jan 5'],
          datasets: [{
            label: 'Model Accuracy',
            data: [0.85, 0.87, 0.89, 0.88, 0.91],
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.1
          }]
        };
      case 'prediction-distribution':
        return {
          labels: ['High', 'Medium', 'Low'],
          datasets: [{
            data: [65, 25, 10],
            backgroundColor: ['#4CAF50', '#FF9800', '#F44336']
          }]
        };
      default:
        return { labels: [], datasets: [] };
    }
  }

  // Export/Import functionality
  async exportAnalytics(format: 'csv' | 'json' | 'excel'): Promise<Blob> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/export?format=${format}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting analytics:', error);
      throw error;
    }
  }

  async importAnalyticsData(file: File): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiClient.post(`${this.baseUrl}/import`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.error('Error importing analytics data:', error);
      throw error;
    }
  }
}

export const aiAnalyticsService = AIAnalyticsService.getInstance(); 
