// Media Performance Analytics Types
// Comprehensive type definitions for tracking media batch performance

export interface MediaPerformanceData {
  record_id: string;
  media_batch_id: string;
  media_name: string;
  procedure_type: 'IVF' | 'ICSI' | 'SCNT' | 'Flushing' | 'OPU';
  animal_id: string;
  embryo_id?: string;
  development_day: 'D3' | 'D5' | 'D7';
  embryo_quality: 'Grade A' | 'Grade B' | 'Grade C' | 'Morula' | 'Expanded' | 'Hatching';
  pregnancy_result: 'Positive' | 'Negative' | 'Lost' | 'Pending';
  pregnancy_day?: 'D14' | 'D30' | 'D45' | 'Delivery';
  lab_conditions: LabConditions;
  prepared_by: string;
  procedure_date: string;
  qc_status: 'Passed' | 'Failed' | 'Pending';
  storage_location: string;
  expiry_status: 'Fresh' | 'Near Expiry' | 'Expired';
  cost_per_procedure?: number;
  notes?: string;
}

export interface LabConditions {
  temperature: number;
  co2_percentage: number;
  humidity: number;
  incidents?: string;
  equipment_status?: 'Normal' | 'Maintenance' | 'Alert';
  environmental_alerts?: string[];
}

export interface MediaPerformanceMetrics {
  media_batch_id: string;
  media_name: string;
  media_type: 'Base' | 'Composite' | 'Specialized';
  total_procedures: number;
  fertilization_rate: number;
  cleavage_rate: number;
  blastocyst_rate: number;
  pregnancy_rate: number;
  grade_a_rate: number;
  confidence_score: number;
  cost_effectiveness: number;
  quality_trend: 'Improving' | 'Stable' | 'Declining';
  statistical_significance: boolean;
}

export interface PerformanceSummary {
  top_performing_media: MediaPerformanceMetrics[];
  underperforming_batches: MediaPerformanceMetrics[];
  overall_stats: OverallStatistics;
  trends: PerformanceTrend[];
  recommendations: PerformanceRecommendation[];
}

export interface OverallStatistics {
  total_procedures: number;
  avg_fertilization_rate: number;
  avg_cleavage_rate: number;
  avg_blastocyst_rate: number;
  avg_pregnancy_rate: number;
  total_media_batches: number;
  total_cost: number;
  avg_cost_per_procedure: number;
  quality_distribution: QualityDistribution;
}

export interface QualityDistribution {
  grade_a: number;
  grade_b: number;
  grade_c: number;
  morula: number;
  expanded: number;
  hatching: number;
}

export interface PerformanceTrend {
  metric: 'fertilization' | 'cleavage' | 'blastocyst' | 'pregnancy';
  trend_direction: 'up' | 'down' | 'stable';
  percentage_change: number;
  time_period: string;
  confidence_level: number;
}

export interface PerformanceRecommendation {
  type: 'improvement' | 'warning' | 'optimization';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  media_batch_ids: string[];
  expected_impact: string;
  implementation_effort: 'low' | 'medium' | 'high';
}

export interface MediaComparisonData {
  media_batch_id: string;
  media_name: string;
  procedures: number;
  success_rate: number;
  cost_per_success: number;
  quality_score: number;
  efficiency_rating: number;
}

export interface TechnicianPerformance {
  technician_name: string;
  total_procedures: number;
  avg_success_rate: number;
  preferred_media: string[];
  performance_consistency: number;
  improvement_areas: string[];
}

export interface MediaBatchAnalysis {
  batch_id: string;
  batch_name: string;
  preparation_date: string;
  prepared_by: string;
  qc_results: QCResults;
  usage_summary: UsageSummary;
  performance_metrics: MediaPerformanceMetrics;
  cost_analysis: CostAnalysis;
  storage_history: StorageEvent[];
}

export interface QCResults {
  ph_value: number;
  osmolarity: number;
  sterility_status: 'Passed' | 'Failed';
  clarity: 'Clear' | 'Cloudy';
  expiry_date: string;
  batch_volume: number;
  remaining_volume: number;
}

export interface UsageSummary {
  total_uses: number;
  procedures_by_type: Record<string, number>;
  volume_consumed: number;
  average_volume_per_use: number;
  usage_efficiency: number;
  wastage_percentage: number;
}

export interface CostAnalysis {
  preparation_cost: number;
  cost_per_ml: number;
  total_procedure_cost: number;
  cost_per_successful_outcome: number;
  roi_percentage: number;
  budget_variance: number;
}

export interface StorageEvent {
  event_date: string;
  event_type: 'Created' | 'Moved' | 'Temperature Alert' | 'Used' | 'Expired';
  location: string;
  temperature: number;
  notes?: string;
  performed_by: string;
}

export interface PerformanceFilter {
  procedure_type: string;
  media_name: string;
  development_day: string;
  pregnancy_result: string;
  date_range: string;
  technician: string;
  quality_grade: string;
  qc_status: string;
  cost_range: {
    min: number;
    max: number;
  };
}

export interface ChartData {
  mediaVsCleavage: Array<{
    media: string;
    cleavage_rate: number;
    procedures: number;
  }>;
  mediaVsPregnancy: Array<{
    media: string;
    pregnancy_rate: number;
    confidence: number;
  }>;
  qualityDistribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  trendAnalysis: Array<{
    date: string;
    fertilization_rate: number;
    pregnancy_rate: number;
    procedures: number;
  }>;
  costEffectiveness: Array<{
    media: string;
    cost_per_success: number;
    success_rate: number;
  }>;
}

export interface ExportOptions {
  format: 'csv' | 'pdf' | 'excel' | 'json';
  includeCharts: boolean;
  dateRange: {
    start: string;
    end: string;
  };
  selectedMetrics: string[];
  filterCriteria: PerformanceFilter;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: 'monthly' | 'quarterly' | 'annual' | 'custom';
  sections: ReportSection[];
  default_filters: Partial<PerformanceFilter>;
}

export interface ReportSection {
  id: string;
  title: string;
  type: 'chart' | 'table' | 'summary' | 'text';
  data_source: string;
  configuration: Record<string, any>;
}

export interface PredictiveInsight {
  prediction_type: 'success_rate' | 'optimal_media' | 'cost_optimization';
  confidence_level: number;
  predicted_value: number;
  factors: PredictionFactor[];
  recommendations: string[];
  model_version: string;
  last_updated: string;
}

export interface PredictionFactor {
  factor_name: string;
  importance_score: number;
  current_value: number;
  optimal_range: {
    min: number;
    max: number;
  };
}

export interface AnomalyDetection {
  anomaly_id: string;
  detection_date: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  anomaly_type: 'performance_drop' | 'cost_spike' | 'quality_decline' | 'usage_pattern';
  affected_media: string[];
  description: string;
  suggested_actions: string[];
  resolution_status: 'open' | 'investigating' | 'resolved' | 'false_positive';
}

export interface MediaOptimizationSuggestion {
  suggestion_id: string;
  optimization_type: 'formula_adjustment' | 'preparation_method' | 'storage_condition' | 'usage_protocol';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  expected_improvement: {
    metric: string;
    percentage: number;
  };
  implementation_steps: string[];
  estimated_cost: number;
  estimated_timeline: string;
}

// API Response Types
export interface MediaPerformanceResponse {
  data: MediaPerformanceData[];
  metrics: MediaPerformanceMetrics[];
  summary: PerformanceSummary;
  total_records: number;
  page: number;
  page_size: number;
}

export interface MediaAnalyticsRequest {
  filters: PerformanceFilter;
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  include_predictions?: boolean;
  include_anomalies?: boolean;
}

// Validation and Utility Types
export type MediaPerformanceStatus = 'excellent' | 'good' | 'average' | 'poor' | 'critical';
export type ConfidenceLevel = 'very_high' | 'high' | 'medium' | 'low' | 'insufficient_data';
export type TrendDirection = 'improving' | 'stable' | 'declining' | 'volatile';

export interface ValidationRule {
  field: keyof MediaPerformanceData;
  rule_type: 'required' | 'range' | 'enum' | 'custom';
  validation_criteria: any;
  error_message: string;
}

export interface MediaPerformanceConfig {
  performance_thresholds: {
    excellent: number;
    good: number;
    average: number;
    poor: number;
  };
  confidence_levels: {
    minimum_procedures: number;
    high_confidence_threshold: number;
    statistical_significance_threshold: number;
  };
  alert_settings: {
    enable_anomaly_detection: boolean;
    performance_drop_threshold: number;
    cost_spike_threshold: number;
    quality_decline_threshold: number;
  };
} 