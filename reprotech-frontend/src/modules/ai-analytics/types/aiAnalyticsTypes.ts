export interface AIAnalyticsData {
  id: string;
  type: 'reproductive' | 'genetic' | 'performance' | 'breeding' | 'health';
  data: any[];
  metadata: {
    species: string;
    dataSource: string;
    timestamp: string;
    quality: 'high' | 'medium' | 'low';
  };
}

export interface AIModelResults {
  id: string;
  modelId: string;
  results: {
    predictions: Array<{
      category: string;
      probability: number;
      confidence: number;
    }>;
    insights: string[];
  };
  confidence: number;
  timestamp: string;
}

export interface PatternAnalysis {
  id: string;
  patterns: Array<{
    name: string;
    type: 'temporal' | 'correlational' | 'causal' | 'seasonal';
    strength: number;
    description: string;
    occurrences: number;
  }>;
  anomalies: Array<{
    type: 'outlier' | 'trend_break' | 'seasonal_deviation';
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    timestamp: string;
  }>;
  confidence: number;
  timestamp: string;
}

export interface PredictiveInsights {
  id: string;
  predictions: Array<{
    metric: string;
    value: number;
    confidence: number;
    timeframe: string;
    trend: 'increasing' | 'decreasing' | 'stable';
  }>;
  recommendations: string[];
  confidence: number;
  timestamp: string;
}

export interface AIModel {
  id: string;
  name: string;
  type: 'regression' | 'classification' | 'ensemble' | 'neural_network';
  accuracy: number;
  status: 'active' | 'inactive' | 'training' | 'error';
  lastTrained: string;
  parameters: {
    learningRate?: number;
    epochs?: number;
    batchSize?: number;
    regularization?: number;
  };
  metrics: {
    precision: number;
    recall: number;
    f1Score: number;
    auc?: number;
  };
  trainingData: {
    size: number;
    features: number;
    lastUpdate: string;
  };
}

export interface TrainingSession {
  id: string;
  modelId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: string;
  endTime?: string;
  duration?: number;
  accuracy: number;
  loss: number;
  epochs: number;
  metrics: {
    precision: number;
    recall: number;
    f1Score: number;
  };
  configuration: {
    learningRate: number;
    batchSize: number;
    optimizer: string;
    lossFunction: string;
  };
  progress: {
    currentEpoch: number;
    totalEpochs: number;
    currentLoss: number;
    validationLoss: number;
  };
}

export interface ModelPerformance {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: number[][];
  rocAuc: number;
  trainingLoss: number[];
  validationLoss: number[];
  featureImportance: Array<{
    feature: string;
    importance: number;
  }>;
}

export interface RealTimeAnalytics {
  activeModels: number;
  currentPredictions: number;
  accuracy: number;
  systemLoad: number;
  lastUpdate: string;
  metrics: {
    predictionsPerHour: number;
    avgResponseTime: number;
    errorRate: number;
  };
  alerts: Array<{
    type: 'warning' | 'error' | 'info';
    message: string;
    timestamp: string;
  }>;
}

export interface AnalyticsHistory {
  date: string;
  predictions: number;
  accuracy: number;
  models: string[];
  performance: {
    successRate: number;
    averageConfidence: number;
    processingTime: number;
  };
}

export interface VisualizationData {
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'heatmap';
  title: string;
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    tension?: number;
  }>;
  options?: {
    responsive: boolean;
    maintainAspectRatio: boolean;
    scales?: any;
    plugins?: any;
  };
}

export interface AIAnalyticsConfig {
  models: {
    enabled: string[];
    defaultModel: string;
    autoRetrain: boolean;
    retrainThreshold: number;
  };
  dataProcessing: {
    batchSize: number;
    maxProcessingTime: number;
    enableRealTime: boolean;
  };
  visualization: {
    refreshInterval: number;
    maxDataPoints: number;
    defaultChartType: string;
  };
  alerts: {
    enabled: boolean;
    thresholds: {
      accuracy: number;
      confidence: number;
      errorRate: number;
    };
  };
}

export interface PredictionRequest {
  modelId: string;
  data: any[];
  options: {
    includeConfidence: boolean;
    includeInsights: boolean;
    outputFormat: 'json' | 'csv' | 'excel';
  };
}

export interface PredictionResponse {
  id: string;
  modelId: string;
  predictions: Array<{
    input: any;
    output: any;
    confidence: number;
    metadata: any;
  }>;
  summary: {
    totalPredictions: number;
    averageConfidence: number;
    processingTime: number;
  };
  timestamp: string;
}

export interface ModelTrainingData {
  features: Array<{
    name: string;
    type: 'numeric' | 'categorical' | 'text' | 'datetime';
    values: any[];
  }>;
  targets: Array<{
    name: string;
    type: 'numeric' | 'categorical';
    values: any[];
  }>;
  metadata: {
    size: number;
    quality: number;
    completeness: number;
    lastUpdate: string;
  };
}

export interface DataQualityReport {
  overall: {
    score: number;
    completeness: number;
    accuracy: number;
    consistency: number;
  };
  features: Array<{
    name: string;
    type: string;
    quality: number;
    issues: string[];
    statistics: {
      min?: number;
      max?: number;
      mean?: number;
      median?: number;
      mode?: any;
      nullCount: number;
      uniqueCount: number;
    };
  }>;
  recommendations: string[];
}

export interface AIInsight {
  id: string;
  type: 'prediction' | 'pattern' | 'anomaly' | 'trend';
  title: string;
  description: string;
  confidence: number;
  importance: 'low' | 'medium' | 'high' | 'critical';
  actionable: boolean;
  recommendations: string[];
  data: any;
  timestamp: string;
}

export interface ModelComparison {
  models: Array<{
    id: string;
    name: string;
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    trainingTime: number;
    predictionTime: number;
  }>;
  bestModel: {
    id: string;
    metric: string;
    value: number;
  };
  recommendation: string;
}

export interface AutoMLConfig {
  enabled: boolean;
  objectives: ('accuracy' | 'speed' | 'interpretability')[];
  timeLimit: number;
  algorithms: string[];
  preprocessing: {
    normalizeFeatures: boolean;
    handleMissingValues: boolean;
    featureSelection: boolean;
  };
  validation: {
    method: 'cross_validation' | 'holdout' | 'time_series';
    folds?: number;
    testSize?: number;
  };
}

export interface FeatureImportance {
  feature: string;
  importance: number;
  type: 'positive' | 'negative';
  description: string;
  examples: any[];
}

export interface ModelExplanation {
  modelId: string;
  globalExplanation: {
    featureImportance: FeatureImportance[];
    summary: string;
  };
  localExplanations?: Array<{
    inputId: string;
    prediction: any;
    explanation: string;
    contributingFactors: Array<{
      feature: string;
      contribution: number;
      value: any;
    }>;
  }>;
}

export interface AIAnalyticsReport {
  id: string;
  title: string;
  type: 'performance' | 'insights' | 'patterns' | 'predictions';
  period: {
    start: string;
    end: string;
  };
  sections: Array<{
    title: string;
    content: string;
    visualizations: VisualizationData[];
    insights: AIInsight[];
  }>;
  summary: {
    keyFindings: string[];
    recommendations: string[];
    nextSteps: string[];
  };
  generatedAt: string;
  generatedBy: string;
} 