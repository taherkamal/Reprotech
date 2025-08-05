// Performance Review System Types
export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewerId: string;
  reviewerName: string;
  reviewPeriod: string;
  reviewDate: string;
  dueDate: string;
  status: ReviewStatus;
  goalsAchieved: string[];
  kpis: KPI[];
  overallRating: number; // 1 to 5
  comments: string;
  strengths: string[];
  areasForImprovement: string[];
  nextSteps: string;
  developmentPlan: string;
  bonusRecommendation?: number;
  salaryAdjustment?: number;
  promotionRecommendation?: boolean;
  department: string;
  position: string;
  createdAt: string;
  updatedAt: string;
  reviewCycle: string;
  overallScore: number;
  gradeLevel: PerformanceGrade;
  bonusPercentage?: number;
}

export interface KPI {
  id: string;
  title: string;
  description: string;
  target: string;
  achieved: string;
  score: number; // 0–100%
  weight: number; // Weight in overall calculation
  category: KPICategory;
  measurementType: MeasurementType;
  targetValue?: number;
  achievedValue?: number;
  unit?: string;
  comments?: string;
}

export interface Goal {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number; // 0-100%
  kpis: string[]; // KPI IDs linked to this goal
  assignedBy: string;
  assignedByName: string;
  category: GoalCategory;
  department: string;
  createdAt: string;
  updatedAt: string;
  completionDate?: string;
  notes?: string;
}

export interface PerformanceMetrics {
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  currentRating: number;
  previousRating?: number;
  ratingTrend: 'up' | 'down' | 'stable';
  goalsCompleted: number;
  totalGoals: number;
  goalCompletionRate: number;
  averageKPIScore: number;
  lastReviewDate: string;
  nextReviewDate: string;
  reviewsCount: number;
  yearsWithCompany: number;
}

export interface DepartmentPerformance {
  department: string;
  employeeCount: number;
  averageRating: number;
  completedReviews: number;
  pendingReviews: number;
  topPerformers: number;
  improvementNeeded: number;
  goalCompletionRate: number;
  averageKPIScore: number;
  topGrade: PerformanceGrade;
  improvementRate: number;
}

export interface PerformanceDashboard {
  totalEmployees: number;
  completedReviews: number;
  pendingReviews: number;
  overdueReviews: number;
  averageRating: number;
  ratingDistribution: RatingDistribution[];
  departmentPerformance: DepartmentPerformance[];
  topPerformers: TopPerformer[];
  improvementNeeded: ImprovementCandidate[];
  recentReviews: PerformanceReview[];
  upcomingReviews: UpcomingReview[];
  goalStatistics: GoalStatistics;
  kpiPerformance: KPIPerformance[];
  period: string;
  periodLabel: string;
  totalEvaluations: number;
  completedEvaluations: number;
  pendingEvaluations: number;
  overdueEvaluations: number;
  averageScore: number;
  scoreDistribution: ScoreDistribution[];
  departmentStats: DepartmentStats[];
  completedGoals: number;
  inProgressGoals: number;
  overdueGoals: number;
  performanceTrends: PerformanceTrend[];
  goalCompletionTrends: GoalCompletionTrend[];
  totalBonusRecommendations: number;
  averageBonusPercentage: number;
  salaryAdjustmentRecommendations: number;
}

export interface RatingDistribution {
  rating: number;
  count: number;
  percentage: number;
}

export interface ScoreDistribution {
  range: string;
  count: number;
  percentage: number;
}

export interface TopPerformer {
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  rating: number;
  score: number;
  improvementRate: number;
  reviewCount: number;
}

export interface ImprovementCandidate {
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  rating: number;
  score: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendedActions: string[];
}

export interface UpcomingReview {
  employeeId: string;
  employeeName: string;
  department: string;
  dueDate: string;
  reviewType: string;
  priority: 'low' | 'medium' | 'high';
}

export interface GoalStatistics {
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  overdueGoals: number;
  completionRate: number;
  averageProgress: number;
}

export interface KPIPerformance {
  kpiId: string;
  title: string;
  category: KPICategory;
  averageScore: number;
  topPerformers: number;
  belowTarget: number;
  trend: 'up' | 'down' | 'stable';
}

export interface DepartmentStats {
  department: string;
  employeeCount: number;
  averageScore: number;
  completedEvaluations: number;
  pendingEvaluations: number;
  topGrade: PerformanceGrade;
  improvementRate: number;
  goalCompletionRate: number;
}

export interface PerformanceTrend {
  month: string;
  averageRating: number;
  reviewCount: number;
  improvementRate: number;
}

export interface GoalCompletionTrend {
  month: string;
  completionRate: number;
  totalGoals: number;
  completedGoals: number;
}

export interface PerformanceBonusCalculation {
  evaluationId?: string;
  employeeId: string;
  employeeName: string;
  department: string;
  baseSalary?: number;
  baseScore: number;
  performanceScore?: number;
  bonusPercentage: number;
  bonusAmount: number;
  totalBonus?: number;
  salaryAdjustment: number;
  effectiveDate: string;
  payrollPeriod: string;
  approvedBy: string;
  status: 'pending' | 'approved' | 'paid';
  processedInPayroll?: boolean;
}

// Enums and Types
export type ReviewStatus = 'Draft' | 'In Progress' | 'Completed' | 'Approved' | 'Archived';
export type PerformanceGrade = 'Outstanding' | 'Exceeds Expectations' | 'Meets Expectations' | 'Below Expectations' | 'Unsatisfactory';
export type GoalPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type GoalStatus = 'Not Started' | 'In Progress' | 'Completed' | 'On Hold' | 'Cancelled' | 'Behind Schedule';
export type GoalCategory = 'Professional Development' | 'Performance Improvement' | 'Skill Building' | 'Project Completion' | 'Leadership' | 'Innovation';
export type KPICategory = 'Quality' | 'Efficiency' | 'Customer Service' | 'Innovation' | 'Leadership' | 'Compliance' | 'Financial';
export type MeasurementType = 'Percentage' | 'Number' | 'Score' | 'Yes/No' | 'Rating';
export type EvaluationStatus = 'Draft' | 'In Progress' | 'Completed' | 'Under Review' | 'Approved' | 'Rejected' | 'Revised';
export type EvaluationType = 'Annual Review' | 'Quarterly Review' | 'Probation Review' | 'Project Review' | '360-Degree Review' | 'Self Assessment' | 'Promotion Review' | 'Ad-hoc Review';

// Form and Filter Types
export interface PerformanceReviewForm {
  employeeId: string;
  reviewPeriod: string;
  reviewDate: string;
  dueDate: string;
  goalsAchieved: string[];
  kpis: KPI[];
  overallRating: number;
  comments: string;
  strengths: string[];
  areasForImprovement: string[];
  nextSteps: string;
  developmentPlan: string;
  bonusRecommendation?: number;
  salaryAdjustment?: number;
  promotionRecommendation?: boolean;
}

export interface GoalForm {
  employeeId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  priority: GoalPriority;
  category: GoalCategory;
  kpis: string[];
  notes?: string;
}

export interface KPIForm {
  title: string;
  description: string;
  target: string;
  category: KPICategory;
  measurementType: MeasurementType;
  weight: number;
  targetValue?: number;
  unit?: string;
}

export interface PerformanceFilters {
  search: string;
  department: string;
  status: ReviewStatus | '';
  reviewPeriod: string;
  rating: number | '';
  reviewer: string;
  dateRange: {
    start: string;
    end: string;
  };
}

export interface GoalFilters {
  search: string;
  department: string;
  status: GoalStatus | '';
  priority: GoalPriority | '';
  category: GoalCategory | '';
  employee: string;
  dateRange: {
    start: string;
    end: string;
  };
}

// Employee Performance Profile
export interface EmployeePerformanceProfile {
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  joinDate: string;
  currentRating: number;
  previousRating?: number;
  ratingHistory: RatingHistory[];
  goals: Goal[];
  completedGoals: Goal[];
  currentGoals: Goal[];
  kpiPerformance: KPI[];
  reviews: PerformanceReview[];
  strengths: string[];
  developmentAreas: string[];
  careerGrowth: CareerGrowthRecord[];
  achievements: Achievement[];
  trainingCompleted: string[];
  certifications: string[];
  feedback: FeedbackRecord[];
  potentialRating: 'High' | 'Medium' | 'Low';
  riskLevel: 'Low' | 'Medium' | 'High';
  recommendedActions: string[];
}

export interface RatingHistory {
  date: string;
  rating: number;
  reviewer: string;
  period: string;
  score: number;
  grade: PerformanceGrade;
}

export interface CareerGrowthRecord {
  date: string;
  action: 'Promotion' | 'Lateral Move' | 'Salary Increase' | 'New Role';
  from: string;
  to: string;
  reason: string;
  performanceScore: number;
}

export interface Achievement {
  date: string;
  title: string;
  description: string;
  category: 'Project' | 'Innovation' | 'Leadership' | 'Customer Service' | 'Quality';
  recognizedBy: string;
  impact: string;
}

export interface FeedbackRecord {
  date: string;
  type: '360 Feedback' | 'Peer Review' | 'Self Assessment' | 'Manager Feedback';
  content: string;
  rating: number;
  feedbackProvider: string;
  category: 'Strengths' | 'Development Areas' | 'General';
}

// Evaluation System Types
export interface EmployeeEvaluation {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  period: string;
  periodLabel: string;
  evaluationType: EvaluationType;
  evaluator: string;
  evaluatorName: string;
  evaluatorRole: string;
  metrics: MetricScore[];
  overallScore: number;
  gradeLevel: PerformanceGrade;
  strengths: string[];
  improvementAreas: string[];
  status: EvaluationStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  version: number;
  bonusRecommendation?: number;
  bonusPercentage?: number;
  salaryAdjustment?: number;
  promotionRecommendation?: boolean;
  nextReviewDate?: string;
  reviewNotes?: string;
}

export interface EvaluationMetric {
  id: string;
  title: string;
  description: string;
  category: string;
  weight: number;
  scale: number;
  criteria: string[];
}

export interface MetricScore {
  metricId: string;
  metricTitle: string;
  score: number;
  maxScore: number;
  weight: number;
  comment: string;
}

// Constants
export const PERFORMANCE_GRADES: PerformanceGrade[] = [
  'Outstanding',
  'Exceeds Expectations', 
  'Meets Expectations',
  'Below Expectations',
  'Unsatisfactory'
];

export const GOAL_PRIORITIES: GoalPriority[] = ['Low', 'Medium', 'High', 'Critical'];
export const GOAL_STATUSES: GoalStatus[] = ['Not Started', 'In Progress', 'Completed', 'On Hold', 'Cancelled', 'Behind Schedule'];
export const GOAL_CATEGORIES: GoalCategory[] = ['Professional Development', 'Performance Improvement', 'Skill Building', 'Project Completion', 'Leadership', 'Innovation'];
export const KPI_CATEGORIES: KPICategory[] = ['Quality', 'Efficiency', 'Customer Service', 'Innovation', 'Leadership', 'Compliance', 'Financial'];
export const MEASUREMENT_TYPES: MeasurementType[] = ['Percentage', 'Number', 'Score', 'Yes/No', 'Rating'];
export const REVIEW_STATUSES: ReviewStatus[] = ['Draft', 'In Progress', 'Completed', 'Approved', 'Archived'];

export const EVALUATION_STATUS_OPTIONS = [
  { value: 'Draft', label: 'Draft', color: 'gray' },
  { value: 'In Progress', label: 'In Progress', color: 'blue' },
  { value: 'Completed', label: 'Completed', color: 'green' },
  { value: 'Under Review', label: 'Under Review', color: 'yellow' },
  { value: 'Approved', label: 'Approved', color: 'green' },
  { value: 'Rejected', label: 'Rejected', color: 'red' },
  { value: 'Revised', label: 'Revised', color: 'purple' }
];

export const GOAL_STATUS_OPTIONS = [
  { value: 'Not Started', label: 'Not Started', color: 'gray' },
  { value: 'In Progress', label: 'In Progress', color: 'blue' },
  { value: 'Completed', label: 'Completed', color: 'green' },
  { value: 'On Hold', label: 'On Hold', color: 'yellow' },
  { value: 'Cancelled', label: 'Cancelled', color: 'red' },
  { value: 'Behind Schedule', label: 'Behind Schedule', color: 'orange' }
];

export const GOAL_PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low', color: 'gray' },
  { value: 'Medium', label: 'Medium', color: 'blue' },
  { value: 'High', label: 'High', color: 'orange' },
  { value: 'Critical', label: 'Critical', color: 'red' }
];

export const GOAL_CATEGORY_OPTIONS = [
  { value: 'Professional Development', label: 'Professional Development', color: 'blue' },
  { value: 'Performance Improvement', label: 'Performance Improvement', color: 'green' },
  { value: 'Skill Building', label: 'Skill Building', color: 'purple' },
  { value: 'Project Completion', label: 'Project Completion', color: 'orange' },
  { value: 'Leadership', label: 'Leadership', color: 'red' },
  { value: 'Innovation', label: 'Innovation', color: 'pink' }
];

export const DEFAULT_DEPARTMENTS = [
  'Research & Development',
  'Laboratory Operations',
  'Clinical Services',
  'Sales & Marketing',
  'Administration',
  'Quality Assurance',
  'IT & Technology',
  'Human Resources',
  'Finance & Accounting',
  'Operations'
];

export const DEFAULT_KPI_TEMPLATES: Partial<KPI>[] = [
  { title: 'Lab Report Accuracy', category: 'Quality', measurementType: 'Percentage', weight: 20 },
  { title: 'Sample Processing Time', category: 'Efficiency', measurementType: 'Number', weight: 15 },
  { title: 'Customer Satisfaction', category: 'Customer Service', measurementType: 'Rating', weight: 25 },
  { title: 'Innovation Projects', category: 'Innovation', measurementType: 'Number', weight: 10 },
  { title: 'Team Leadership', category: 'Leadership', measurementType: 'Rating', weight: 15 },
  { title: 'Compliance Adherence', category: 'Compliance', measurementType: 'Percentage', weight: 15 }
];

export const DEFAULT_GOAL_TEMPLATES: Partial<Goal>[] = [
  { title: 'Complete Professional Certification', category: 'Professional Development', priority: 'High' },
  { title: 'Improve Lab Processing Efficiency', category: 'Performance Improvement', priority: 'Medium' },
  { title: 'Lead Team Training Program', category: 'Leadership', priority: 'High' },
  { title: 'Implement New Laboratory Technique', category: 'Innovation', priority: 'Medium' },
  { title: 'Achieve Quality Certification', category: 'Skill Building', priority: 'High' }
]; 