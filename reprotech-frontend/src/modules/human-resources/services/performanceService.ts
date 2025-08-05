import { 
  PerformanceReview, 
  KPI, 
  Goal, 
  PerformanceDashboard, 
  PerformanceMetrics, 
  DepartmentPerformance, 
  EmployeePerformanceProfile, 
  PerformanceBonusCalculation,
  PerformanceFilters,
  GoalFilters,
  PerformanceReviewForm,
  GoalForm,
  KPIForm,
  RatingDistribution,
  TopPerformer,
  ImprovementCandidate,
  UpcomingReview,
  GoalStatistics,
  KPIPerformance,
  DepartmentStats,
  PerformanceTrend,
  GoalCompletionTrend,
  ScoreDistribution,
  PerformanceGrade,
  GoalStatus,
  GoalPriority,
  GoalCategory,
  KPICategory,
  MeasurementType,
  ReviewStatus,
  RatingHistory,
  CareerGrowthRecord,
  Achievement,
  FeedbackRecord,
  DEFAULT_DEPARTMENTS,
  DEFAULT_KPI_TEMPLATES,
  DEFAULT_GOAL_TEMPLATES
} from '../types/performanceTypes';

class PerformanceService {
  private storageKey = 'reprotech_performance_data';
  private reviews: PerformanceReview[] = [];
  private goals: Goal[] = [];
  private kpis: KPI[] = [];
  private employeeMetrics: PerformanceMetrics[] = [];

  constructor() {
    this.loadFromStorage();
    if (this.reviews.length === 0) {
      this.generateMockData();
    }
  }

  private loadFromStorage(): void {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        this.reviews = data.reviews || [];
        this.goals = data.goals || [];
        this.kpis = data.kpis || [];
        this.employeeMetrics = data.employeeMetrics || [];
      } catch (error) {
        console.error('Error loading performance data from storage:', error);
      }
    }
  }

  private saveToStorage(): void {
    const data = {
      reviews: this.reviews,
      goals: this.goals,
      kpis: this.kpis,
      employeeMetrics: this.employeeMetrics
    };
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  private generateMockData(): void {
    // Mock employees
    const mockEmployees = [
      { id: 'emp-001', name: 'Dr. Sarah Johnson', department: 'Research & Development', position: 'Senior Researcher' },
      { id: 'emp-002', name: 'Ahmed Al-Rashid', department: 'Laboratory Operations', position: 'Lab Technician' },
      { id: 'emp-003', name: 'Maria Santos', department: 'Clinical Services', position: 'Veterinarian' },
      { id: 'emp-004', name: 'James Wilson', department: 'Sales & Marketing', position: 'Sales Manager' },
      { id: 'emp-005', name: 'Fatima Hassan', department: 'Quality Assurance', position: 'QA Specialist' },
      { id: 'emp-006', name: 'Robert Kim', department: 'IT & Technology', position: 'Software Developer' },
      { id: 'emp-007', name: 'Lisa Chen', department: 'Human Resources', position: 'HR Manager' },
      { id: 'emp-008', name: 'Omar Abdullah', department: 'Operations', position: 'Operations Manager' },
      { id: 'emp-009', name: 'Jennifer Martinez', department: 'Finance & Accounting', position: 'Financial Analyst' },
      { id: 'emp-010', name: 'Michael Thompson', department: 'Administration', position: 'Administrator' }
    ];

    // Mock reviewers
    const mockReviewers = [
      { id: 'rev-001', name: 'Dr. Michael Stevens', role: 'Department Head' },
      { id: 'rev-002', name: 'Sarah Williams', role: 'HR Director' },
      { id: 'rev-003', name: 'David Brown', role: 'Operations Director' },
      { id: 'rev-004', name: 'Linda Davis', role: 'Clinical Director' }
    ];

    // Generate mock KPIs
    const mockKPIs: KPI[] = DEFAULT_KPI_TEMPLATES.map((template, index) => ({
      id: `kpi-${String(index + 1).padStart(3, '0')}`,
      title: template.title!,
      description: `Key performance indicator for ${template.title}`,
      target: '90%',
      achieved: `${Math.floor(Math.random() * 20) + 80}%`,
      score: Math.floor(Math.random() * 30) + 70,
      weight: template.weight!,
      category: template.category!,
      measurementType: template.measurementType!,
      targetValue: 90,
      achievedValue: Math.floor(Math.random() * 20) + 80,
      unit: template.measurementType === 'Percentage' ? '%' : 'units',
      comments: 'Performance tracking comments'
    }));

    // Generate mock goals
    const mockGoals: Goal[] = DEFAULT_GOAL_TEMPLATES.map((template, index) => {
      const employee = mockEmployees[index % mockEmployees.length];
      const reviewer = mockReviewers[index % mockReviewers.length];
      return {
        id: `goal-${String(index + 1).padStart(3, '0')}`,
        employeeId: employee.id,
        employeeName: employee.name,
        title: template.title!,
        description: `Detailed description for ${template.title}`,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        priority: template.priority!,
        status: ['Not Started', 'In Progress', 'Completed', 'On Hold'][Math.floor(Math.random() * 4)] as GoalStatus,
        progress: Math.floor(Math.random() * 100),
        kpis: [`kpi-${String(index + 1).padStart(3, '0')}`],
        assignedBy: reviewer.id,
        assignedByName: reviewer.name,
        category: template.category!,
        department: employee.department,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        notes: 'Goal tracking notes'
      };
    });

    // Generate mock performance reviews
    const mockReviews: PerformanceReview[] = mockEmployees.map((employee, index) => {
      const reviewer = mockReviewers[index % mockReviewers.length];
      const overallScore = Math.floor(Math.random() * 4) + 6; // 6-10 range
      const grade = this.calculateGrade(overallScore);
      return {
        id: `review-${String(index + 1).padStart(3, '0')}`,
        employeeId: employee.id,
        employeeName: employee.name,
        reviewerId: reviewer.id,
        reviewerName: reviewer.name,
        reviewPeriod: '2024-Q1',
        reviewDate: '2024-03-15',
        dueDate: '2024-03-31',
        status: ['Draft', 'In Progress', 'Completed', 'Approved'][Math.floor(Math.random() * 4)] as ReviewStatus,
        goalsAchieved: [`goal-${String(index + 1).padStart(3, '0')}`],
        kpis: [mockKPIs[index % mockKPIs.length]],
        overallRating: Math.floor(Math.random() * 2) + 4, // 4-5 range
        comments: 'Overall performance has been excellent with strong technical skills and great team collaboration.',
        strengths: ['Technical expertise', 'Team collaboration', 'Problem-solving'],
        areasForImprovement: ['Time management', 'Communication', 'Leadership skills'],
        nextSteps: 'Focus on developing leadership skills and improving project management capabilities.',
        developmentPlan: 'Enroll in leadership development program and take on more project management responsibilities.',
        bonusRecommendation: Math.floor(Math.random() * 5000) + 1000,
        salaryAdjustment: Math.floor(Math.random() * 10) + 5,
        promotionRecommendation: Math.random() > 0.7,
        department: employee.department,
        position: employee.position,
        createdAt: '2024-03-01T00:00:00Z',
        updatedAt: '2024-03-15T00:00:00Z',
        reviewCycle: '2024-Q1',
        overallScore: overallScore,
        gradeLevel: grade,
        bonusPercentage: Math.floor(Math.random() * 10) + 5
      };
    });

    // Generate mock employee metrics
    const mockMetrics: PerformanceMetrics[] = mockEmployees.map((employee, index) => ({
      employeeId: employee.id,
      employeeName: employee.name,
      department: employee.department,
      position: employee.position,
      currentRating: Math.floor(Math.random() * 2) + 4,
      previousRating: Math.floor(Math.random() * 2) + 3,
      ratingTrend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)] as 'up' | 'down' | 'stable',
      goalsCompleted: Math.floor(Math.random() * 5) + 3,
      totalGoals: Math.floor(Math.random() * 3) + 8,
      goalCompletionRate: Math.floor(Math.random() * 30) + 70,
      averageKPIScore: Math.floor(Math.random() * 20) + 80,
      lastReviewDate: '2024-03-15',
      nextReviewDate: '2024-06-15',
      reviewsCount: Math.floor(Math.random() * 5) + 2,
      yearsWithCompany: Math.floor(Math.random() * 8) + 1
    }));

    this.reviews = mockReviews;
    this.goals = mockGoals;
    this.kpis = mockKPIs;
    this.employeeMetrics = mockMetrics;
    this.saveToStorage();
  }

  // Performance Review Methods
  async getAllReviews(filters?: PerformanceFilters): Promise<PerformanceReview[]> {
    let filtered = [...this.reviews];

    if (filters) {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(review => 
          review.employeeName.toLowerCase().includes(searchLower) ||
          review.reviewerName.toLowerCase().includes(searchLower) ||
          review.department.toLowerCase().includes(searchLower)
        );
      }

      if (filters.department) {
        filtered = filtered.filter(review => review.department === filters.department);
      }

      if (filters.status) {
        filtered = filtered.filter(review => review.status === filters.status);
      }

      if (filters.reviewPeriod) {
        filtered = filtered.filter(review => review.reviewPeriod === filters.reviewPeriod);
      }

      if (filters.rating) {
        filtered = filtered.filter(review => review.overallRating >= filters.rating);
      }

      if (filters.reviewer) {
        filtered = filtered.filter(review => review.reviewerId === filters.reviewer);
      }
    }

    return filtered;
  }

  async getReviewById(id: string): Promise<PerformanceReview | null> {
    return this.reviews.find(review => review.id === id) || null;
  }

  async getReviewsByEmployee(employeeId: string): Promise<PerformanceReview[]> {
    return this.reviews.filter(review => review.employeeId === employeeId);
  }

  async addPerformanceReview(reviewData: PerformanceReviewForm): Promise<PerformanceReview> {
    const newReview: PerformanceReview = {
      id: `review-${Date.now()}`,
      employeeId: reviewData.employeeId,
      employeeName: 'Employee Name', // Would come from employee lookup
      reviewerId: 'current-user-id',
      reviewerName: 'Current User',
      reviewPeriod: reviewData.reviewPeriod,
      reviewDate: reviewData.reviewDate,
      dueDate: reviewData.dueDate,
      status: 'Draft',
      goalsAchieved: reviewData.goalsAchieved,
      kpis: reviewData.kpis,
      overallRating: reviewData.overallRating,
      comments: reviewData.comments,
      strengths: reviewData.strengths,
      areasForImprovement: reviewData.areasForImprovement,
      nextSteps: reviewData.nextSteps,
      developmentPlan: reviewData.developmentPlan,
      bonusRecommendation: reviewData.bonusRecommendation,
      salaryAdjustment: reviewData.salaryAdjustment,
      promotionRecommendation: reviewData.promotionRecommendation,
      department: 'Department', // Would come from employee lookup
      position: 'Position', // Would come from employee lookup
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reviewCycle: reviewData.reviewPeriod,
      overallScore: this.calculateOverallScore(reviewData.kpis, reviewData.overallRating),
      gradeLevel: this.calculateGrade(reviewData.overallRating),
      bonusPercentage: reviewData.bonusRecommendation ? Math.floor(Math.random() * 10) + 5 : 0
    };

    this.reviews.push(newReview);
    this.saveToStorage();
    return newReview;
  }

  async updatePerformanceReview(id: string, reviewData: Partial<PerformanceReviewForm>): Promise<PerformanceReview | null> {
    const index = this.reviews.findIndex(review => review.id === id);
    if (index === -1) return null;

    const updatedReview = {
      ...this.reviews[index],
      ...reviewData,
      updatedAt: new Date().toISOString()
    };

    this.reviews[index] = updatedReview;
    this.saveToStorage();
    return updatedReview;
  }

  async deletePerformanceReview(id: string): Promise<boolean> {
    const index = this.reviews.findIndex(review => review.id === id);
    if (index === -1) return false;

    this.reviews.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  // Goal Management Methods
  async getAllGoals(filters?: GoalFilters): Promise<Goal[]> {
    let filtered = [...this.goals];

    if (filters) {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(goal => 
          goal.title.toLowerCase().includes(searchLower) ||
          goal.employeeName.toLowerCase().includes(searchLower) ||
          goal.description.toLowerCase().includes(searchLower)
        );
      }

      if (filters.department) {
        filtered = filtered.filter(goal => goal.department === filters.department);
      }

      if (filters.status) {
        filtered = filtered.filter(goal => goal.status === filters.status);
      }

      if (filters.priority) {
        filtered = filtered.filter(goal => goal.priority === filters.priority);
      }

      if (filters.category) {
        filtered = filtered.filter(goal => goal.category === filters.category);
      }

      if (filters.employee) {
        filtered = filtered.filter(goal => goal.employeeId === filters.employee);
      }
    }

    return filtered;
  }

  async getGoalById(id: string): Promise<Goal | null> {
    return this.goals.find(goal => goal.id === id) || null;
  }

  async getGoalsByEmployee(employeeId: string): Promise<Goal[]> {
    return this.goals.filter(goal => goal.employeeId === employeeId);
  }

  async addGoal(goalData: GoalForm): Promise<Goal> {
    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      employeeId: goalData.employeeId,
      employeeName: 'Employee Name', // Would come from employee lookup
      title: goalData.title,
      description: goalData.description,
      startDate: goalData.startDate,
      endDate: goalData.endDate,
      priority: goalData.priority,
      status: 'Not Started',
      progress: 0,
      kpis: goalData.kpis,
      assignedBy: 'current-user-id',
      assignedByName: 'Current User',
      category: goalData.category,
      department: 'Department', // Would come from employee lookup
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: goalData.notes
    };

    this.goals.push(newGoal);
    this.saveToStorage();
    return newGoal;
  }

  async updateGoal(id: string, goalData: Partial<GoalForm>): Promise<Goal | null> {
    const index = this.goals.findIndex(goal => goal.id === id);
    if (index === -1) return null;

    const updatedGoal = {
      ...this.goals[index],
      ...goalData,
      updatedAt: new Date().toISOString()
    };

    this.goals[index] = updatedGoal;
    this.saveToStorage();
    return updatedGoal;
  }

  async deleteGoal(id: string): Promise<boolean> {
    const index = this.goals.findIndex(goal => goal.id === id);
    if (index === -1) return false;

    this.goals.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  // KPI Management Methods
  async getAllKPIs(): Promise<KPI[]> {
    return [...this.kpis];
  }

  async getKPIById(id: string): Promise<KPI | null> {
    return this.kpis.find(kpi => kpi.id === id) || null;
  }

  async addKPI(kpiData: KPIForm): Promise<KPI> {
    const newKPI: KPI = {
      id: `kpi-${Date.now()}`,
      title: kpiData.title,
      description: kpiData.description,
      target: kpiData.target,
      achieved: '0%',
      score: 0,
      weight: kpiData.weight,
      category: kpiData.category,
      measurementType: kpiData.measurementType,
      targetValue: kpiData.targetValue,
      achievedValue: 0,
      unit: kpiData.unit,
      comments: ''
    };

    this.kpis.push(newKPI);
    this.saveToStorage();
    return newKPI;
  }

  async updateKPI(id: string, kpiData: Partial<KPIForm>): Promise<KPI | null> {
    const index = this.kpis.findIndex(kpi => kpi.id === id);
    if (index === -1) return null;

    const updatedKPI = {
      ...this.kpis[index],
      ...kpiData
    };

    this.kpis[index] = updatedKPI;
    this.saveToStorage();
    return updatedKPI;
  }

  async deleteKPI(id: string): Promise<boolean> {
    const index = this.kpis.findIndex(kpi => kpi.id === id);
    if (index === -1) return false;

    this.kpis.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  async setKPIsForEmployee(employeeId: string, kpiIds: string[]): Promise<boolean> {
    // Implementation would link KPIs to employee
    return true;
  }

  // Dashboard and Analytics Methods
  async getPerformanceSummary(period?: string): Promise<PerformanceDashboard> {
    const evaluations = this.reviews.filter(review => 
      !period || review.reviewPeriod === period
    );

    const goals = this.goals;

    // Calculate score distribution
    const scoreDistribution: ScoreDistribution[] = [
      { range: '9-10', count: 0, percentage: 0 },
      { range: '7-8', count: 0, percentage: 0 },
      { range: '5-6', count: 0, percentage: 0 },
      { range: '3-4', count: 0, percentage: 0 },
      { range: '0-2', count: 0, percentage: 0 }
    ];

    evaluations.forEach(evaluation => {
      const score = evaluation.overallScore;
      if (score >= 9) scoreDistribution[0].count++;
      else if (score >= 7) scoreDistribution[1].count++;
      else if (score >= 5) scoreDistribution[2].count++;
      else if (score >= 3) scoreDistribution[3].count++;
      else scoreDistribution[4].count++;
    });

    // Calculate percentages
    const totalEvals = evaluations.length;
    scoreDistribution.forEach(dist => {
      dist.percentage = totalEvals > 0 ? (dist.count / totalEvals) * 100 : 0;
    });

    // Department statistics
    const departmentStats: DepartmentStats[] = DEFAULT_DEPARTMENTS.map(dept => {
      const deptEmployees = this.employeeMetrics.filter(emp => emp.department === dept);
      const deptEvaluations = evaluations.filter(evaluation => evaluation.department === dept);
      
      const averageScore = deptEvaluations.length > 0 
        ? deptEvaluations.reduce((sum, evaluation) => sum + evaluation.overallScore, 0) / deptEvaluations.length
        : 0;

      return {
        department: dept,
        employeeCount: deptEmployees.length,
        averageScore,
        completedEvaluations: deptEvaluations.filter(evaluation => evaluation.status === 'Completed').length,
        pendingEvaluations: deptEvaluations.filter(evaluation => evaluation.status !== 'Completed').length,
        topGrade: this.getTopGradeInDepartment(deptEvaluations),
        improvementRate: 5.2, // Mock improvement rate
        goalCompletionRate: deptEmployees.length > 0 
          ? deptEmployees.reduce((sum, emp) => sum + emp.goalCompletionRate, 0) / deptEmployees.length
          : 0,
      };
    });

    // Top performers
    const topPerformers: TopPerformer[] = evaluations
      .filter(evaluation => evaluation.status === 'Completed')
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, 5)
      .map(evaluation => ({
        employeeId: evaluation.employeeId,
        employeeName: evaluation.employeeName,
        department: evaluation.department,
        position: evaluation.position,
        rating: evaluation.overallRating,
        score: evaluation.overallScore,
        improvementRate: 8.5, // Mock improvement rate
        reviewCount: this.reviews.filter(r => r.employeeId === evaluation.employeeId).length
      }));

    // Improvement candidates
    const improvementNeeded: ImprovementCandidate[] = evaluations
      .filter(evaluation => evaluation.status === 'Completed' && evaluation.overallScore < 6.0)
      .slice(0, 3)
      .map(evaluation => ({
        employeeId: evaluation.employeeId,
        employeeName: evaluation.employeeName,
        department: evaluation.department,
        position: evaluation.position,
        rating: evaluation.overallRating,
        score: evaluation.overallScore,
        riskLevel: evaluation.overallScore < 4 ? 'high' : evaluation.overallScore < 5 ? 'medium' : 'low',
        recommendedActions: ['Performance improvement plan', 'Additional training', 'Mentoring program']
      }));

    return {
      totalEmployees: this.employeeMetrics.length,
      completedReviews: evaluations.filter(evaluation => evaluation.status === 'Completed').length,
      pendingReviews: evaluations.filter(evaluation => evaluation.status !== 'Completed').length,
      overdueReviews: 0, // Mock
      averageRating: evaluations.length > 0 
        ? evaluations.reduce((sum, evaluation) => sum + evaluation.overallRating, 0) / evaluations.length
        : 0,
      ratingDistribution: this.calculateRatingDistribution(evaluations),
      departmentPerformance: this.calculateDepartmentPerformance(evaluations),
      topPerformers,
      improvementNeeded,
      recentReviews: evaluations.slice(0, 5),
      upcomingReviews: this.generateUpcomingReviews(),
      goalStatistics: this.calculateGoalStatistics(goals),
      kpiPerformance: this.calculateKPIPerformance(),
      period: period || 'current',
      periodLabel: period ? this.formatPeriodLabel(period) : 'Current Period',
      totalEvaluations: evaluations.length,
      completedEvaluations: evaluations.filter(evaluation => evaluation.status === 'Completed').length,
      pendingEvaluations: evaluations.filter(evaluation => evaluation.status !== 'Completed').length,
      overdueEvaluations: 0, // Mock
      averageScore: evaluations.length > 0
        ? evaluations.reduce((sum, evaluation) => sum + evaluation.overallScore, 0) / evaluations.length
        : 0,
      scoreDistribution,
      departmentStats,
      completedGoals: goals.filter(goal => goal.status === 'Completed').length,
      inProgressGoals: goals.filter(goal => goal.status === 'In Progress').length,
      overdueGoals: goals.filter(goal => goal.status === 'Behind Schedule').length,
      performanceTrends: this.generatePerformanceTrends(),
      goalCompletionTrends: this.generateGoalCompletionTrends(),
      totalBonusRecommendations: evaluations.reduce((sum, evaluation) => sum + (evaluation.bonusRecommendation || 0), 0),   
      averageBonusPercentage: evaluations.length > 0
        ? evaluations.reduce((sum, evaluation) => sum + (evaluation.bonusPercentage || 0), 0) / evaluations.length
        : 0,
      salaryAdjustmentRecommendations: evaluations.filter(evaluation => evaluation.salaryAdjustment && evaluation.salaryAdjustment > 0).length,
    };
  }

  // Integration with Payroll
  async generateBonusForPayroll(evaluationId: string, payrollPeriod: string): Promise<PerformanceBonusCalculation> {
    const evaluation = this.reviews.find(evaluation => evaluation.id === evaluationId);
    if (!evaluation) {
      throw new Error(`Evaluation not found: ${evaluationId}`);
    }

    const baseSalary = 18000; // Mock base salary
    const bonusPercentage = evaluation.bonusPercentage || 0;
    const bonusAmount = evaluation.bonusRecommendation || 0;

    const bonusCalculation: PerformanceBonusCalculation = {
      evaluationId: evaluationId,
      employeeId: evaluation.employeeId,
      employeeName: evaluation.employeeName,
      department: evaluation.department,
      baseSalary: baseSalary,
      baseScore: evaluation.overallScore,
      performanceScore: evaluation.overallScore,
      bonusPercentage: bonusPercentage,
      bonusAmount: bonusAmount,
      totalBonus: bonusAmount,
      salaryAdjustment: evaluation.salaryAdjustment || 0,
      effectiveDate: new Date().toISOString(),
      payrollPeriod: payrollPeriod,
      approvedBy: 'current-user-id',
      status: 'pending',
      processedInPayroll: false
    };

    return bonusCalculation;
  }

  // Missing methods for components
  async getAllEvaluations(period?: string): Promise<PerformanceReview[]> {
    return this.reviews.filter(review => 
      !period || review.reviewPeriod === period
    );
  }

  getDefaultMetrics(): EvaluationMetric[] {
    return [
      {
        id: 'quality',
        title: 'Quality of Work',
        description: 'Accuracy and thoroughness of work output',
        category: 'Performance',
        weight: 25,
        scale: 10,
        criteria: ['Accuracy', 'Attention to detail', 'Error rate', 'Meeting standards']
      },
      {
        id: 'productivity',
        title: 'Productivity',
        description: 'Efficiency and volume of work completed',
        category: 'Performance',
        weight: 20,
        scale: 10,
        criteria: ['Task completion rate', 'Meeting deadlines', 'Time management']
      },
      {
        id: 'communication',
        title: 'Communication',
        description: 'Effectiveness in verbal and written communication',
        category: 'Soft Skills',
        weight: 15,
        scale: 10,
        criteria: ['Clarity', 'Active listening', 'Presentation skills', 'Documentation']
      },
      {
        id: 'teamwork',
        title: 'Teamwork & Collaboration',
        description: 'Ability to work effectively with others',
        category: 'Soft Skills',
        weight: 15,
        scale: 10,
        criteria: ['Cooperation', 'Support to colleagues', 'Conflict resolution']
      },
      {
        id: 'initiative',
        title: 'Initiative & Innovation',
        description: 'Proactive approach and creative problem solving',
        category: 'Leadership',
        weight: 15,
        scale: 10,
        criteria: ['Proactivity', 'Creative solutions', 'Continuous improvement']
      },
      {
        id: 'knowledge',
        title: 'Technical Knowledge',
        description: 'Expertise in job-related skills and knowledge',
        category: 'Technical',
        weight: 10,
        scale: 10,
        criteria: ['Technical competency', 'Industry knowledge', 'Skill development']
      }
    ];
  }

  calculateOverallScore(metrics: MetricScore[]): number {
    if (metrics.length === 0) return 0;
    
    const totalWeightedScore = metrics.reduce((sum, metric) => 
      sum + (metric.score * metric.weight / 100), 0
    );
    
    return Math.min(Math.max(totalWeightedScore, 0), 10);
  }

  getPerformanceGrade(score: number): PerformanceGrade {
    if (score >= 9) return 'Outstanding';
    if (score >= 7) return 'Exceeds Expectations';
    if (score >= 5) return 'Meets Expectations';
    if (score >= 3) return 'Below Expectations';
    return 'Unsatisfactory';
  }

  async updateEvaluation(id: string, evaluation: EmployeeEvaluation): Promise<EmployeeEvaluation> {
    // Mock implementation - in real app this would update the database
    evaluation.updatedAt = new Date().toISOString();
    return evaluation;
  }

  async submitEvaluation(id: string): Promise<EmployeeEvaluation> {
    // Mock implementation - in real app this would submit for approval
    const evaluation = { 
      id,
      status: 'Under Review' as EvaluationStatus,
      updatedAt: new Date().toISOString()
    };
    return evaluation as EmployeeEvaluation;
  }

  calculateBonusRecommendation(score: number, baseSalary: number): { bonusAmount: number; bonusPercentage: number } {
    let bonusPercentage = 0;
    
    if (score >= 9) bonusPercentage = 15;
    else if (score >= 8) bonusPercentage = 12;
    else if (score >= 7) bonusPercentage = 8;
    else if (score >= 6) bonusPercentage = 5;
    else if (score >= 5) bonusPercentage = 2;
    
    const bonusAmount = (baseSalary * bonusPercentage) / 100;
    
    return { bonusAmount, bonusPercentage };
  }

  async getAllEmployees(): Promise<{ success: boolean; data: any[] }> {
    // Mock employee data
    const employees = [
      {
        employeeId: 'EMP-001',
        employeeName: 'Sarah Johnson',
        department: 'Research & Development',
        position: 'Research Scientist',
        baseSalary: 18000
      },
      {
        employeeId: 'EMP-002',
        employeeName: 'Dr. Ahmed Hassan',
        department: 'Clinical Operations',
        position: 'Clinical Manager',
        baseSalary: 22000
      },
      {
        employeeId: 'EMP-003',
        employeeName: 'Lisa Chen',
        department: 'Quality Assurance',
        position: 'QA Specialist',
        baseSalary: 16000
      },
      {
        employeeId: 'EMP-004',
        employeeName: 'Michael Rodriguez',
        department: 'IT Support',
        position: 'IT Specialist',
        baseSalary: 17000
      },
      {
        employeeId: 'EMP-005',
        employeeName: 'Emily Watson',
        department: 'Regulatory Affairs',
        position: 'Regulatory Specialist',
        baseSalary: 19000
      }
    ];

    return { success: true, data: employees };
  }

  // Employee Performance Profile
  async getEmployeePerformanceProfile(employeeId: string): Promise<EmployeePerformanceProfile | null> {
    const employeeMetrics = this.employeeMetrics.find(emp => emp.employeeId === employeeId);
    if (!employeeMetrics) return null;

    const employeeReviews = this.reviews.filter(review => review.employeeId === employeeId);
    const employeeGoals = this.goals.filter(goal => goal.employeeId === employeeId);

    const profile: EmployeePerformanceProfile = {
      employeeId: employeeId,
      employeeName: employeeMetrics.employeeName,
      department: employeeMetrics.department,
      position: employeeMetrics.position,
      joinDate: '2023-01-01', // Mock
      currentRating: employeeMetrics.currentRating,
      previousRating: employeeMetrics.previousRating,
      ratingHistory: this.generateRatingHistory(employeeReviews),
      goals: employeeGoals,
      completedGoals: employeeGoals.filter(goal => goal.status === 'Completed'),
      currentGoals: employeeGoals.filter(goal => goal.status === 'In Progress'),
      kpiPerformance: this.kpis.slice(0, 3), // Mock
      reviews: employeeReviews,
      strengths: ['Technical expertise', 'Team collaboration', 'Problem-solving'],
      developmentAreas: ['Leadership', 'Communication', 'Strategic thinking'],
      careerGrowth: this.generateCareerGrowth(employeeId),
      achievements: this.generateAchievements(employeeId),
      trainingCompleted: ['Safety Training', 'Technical Certification', 'Leadership Program'],
      certifications: ['ISO 9001', 'Laboratory Certification', 'Project Management'],
      feedback: this.generateFeedback(employeeId),
      potentialRating: ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)] as 'High' | 'Medium' | 'Low',
      riskLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)] as 'Low' | 'Medium' | 'High',
      recommendedActions: ['Continue current performance', 'Consider for promotion', 'Develop leadership skills']
    };

    return profile;
  }

  // Private helper methods
  private calculateOverallScore(kpis: KPI[], rating: number): number {
    if (kpis.length === 0) return rating;
    
    const kpiAverage = kpis.reduce((sum, kpi) => sum + kpi.score, 0) / kpis.length;
    return (kpiAverage / 10) * rating; // Normalize to rating scale
  }

  private calculateGrade(score: number): PerformanceGrade {
    if (score >= 9) return 'Outstanding';
    if (score >= 7) return 'Exceeds Expectations';
    if (score >= 5) return 'Meets Expectations';
    if (score >= 3) return 'Below Expectations';
    return 'Unsatisfactory';
  }

  private getTopGradeInDepartment(evaluations: PerformanceReview[]): PerformanceGrade {
    const gradeOrder: PerformanceGrade[] = ['Outstanding', 'Exceeds Expectations', 'Meets Expectations', 'Below Expectations', 'Unsatisfactory'];

    for (const grade of gradeOrder) {
      if (evaluations.some(evaluation => evaluation.gradeLevel === grade)) {
        return grade;
      }
    }
    return 'Meets Expectations';
  }

  private calculateRatingDistribution(evaluations: PerformanceReview[]): RatingDistribution[] {
    const distribution: RatingDistribution[] = [
      { rating: 5, count: 0, percentage: 0 },
      { rating: 4, count: 0, percentage: 0 },
      { rating: 3, count: 0, percentage: 0 },
      { rating: 2, count: 0, percentage: 0 },
      { rating: 1, count: 0, percentage: 0 }
    ];

    evaluations.forEach(evaluation => {
      const ratingIndex = distribution.findIndex(d => d.rating === evaluation.overallRating);
      if (ratingIndex !== -1) {
        distribution[ratingIndex].count++;
      }
    });

    const total = evaluations.length;
    distribution.forEach(d => {
      d.percentage = total > 0 ? (d.count / total) * 100 : 0;
    });

    return distribution;
  }

  private calculateDepartmentPerformance(evaluations: PerformanceReview[]): DepartmentPerformance[] {
    return DEFAULT_DEPARTMENTS.map(dept => {
      const deptEvaluations = evaluations.filter(evaluation => evaluation.department === dept);
      const deptEmployees = this.employeeMetrics.filter(emp => emp.department === dept);
      
      const averageRating = deptEvaluations.length > 0 
        ? deptEvaluations.reduce((sum, evaluation) => sum + evaluation.overallRating, 0) / deptEvaluations.length
        : 0;

      return {
        department: dept,
        employeeCount: deptEmployees.length,
        averageRating,
        completedReviews: deptEvaluations.filter(evaluation => evaluation.status === 'Completed').length,
        pendingReviews: deptEvaluations.filter(evaluation => evaluation.status !== 'Completed').length,
        topPerformers: deptEvaluations.filter(evaluation => evaluation.overallScore >= 8).length,
        improvementNeeded: deptEvaluations.filter(evaluation => evaluation.overallScore < 6).length,
        goalCompletionRate: deptEmployees.length > 0 
          ? deptEmployees.reduce((sum, emp) => sum + emp.goalCompletionRate, 0) / deptEmployees.length
          : 0,
        averageKPIScore: 85.5, // Mock
        topGrade: this.getTopGradeInDepartment(deptEvaluations),
        improvementRate: 7.8 // Mock
      };
    });
  }

  private generateUpcomingReviews(): UpcomingReview[] {
    return this.employeeMetrics.slice(0, 5).map(emp => ({
      employeeId: emp.employeeId,
      employeeName: emp.employeeName,
      department: emp.department,
      dueDate: emp.nextReviewDate,
      reviewType: 'Quarterly Review',
      priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high'
    }));
  }

  private calculateGoalStatistics(goals: Goal[]): GoalStatistics {
    const completedGoals = goals.filter(goal => goal.status === 'Completed').length;
    const inProgressGoals = goals.filter(goal => goal.status === 'In Progress').length;
    const overdueGoals = goals.filter(goal => goal.status === 'Behind Schedule').length;

    return {
      totalGoals: goals.length,
      completedGoals,
      inProgressGoals,
      overdueGoals,
      completionRate: goals.length > 0 ? (completedGoals / goals.length) * 100 : 0,
      averageProgress: goals.length > 0 
        ? goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length
        : 0
    };
  }

  private calculateKPIPerformance(): KPIPerformance[] {
    return this.kpis.map(kpi => ({
      kpiId: kpi.id,
      title: kpi.title,
      category: kpi.category,
      averageScore: kpi.score,
      topPerformers: Math.floor(Math.random() * 5) + 1,
      belowTarget: Math.floor(Math.random() * 3) + 1,
      trend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)] as 'up' | 'down' | 'stable'
    }));
  }

  private generatePerformanceTrends(): PerformanceTrend[] {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      averageRating: Math.floor(Math.random() * 2) + 3.5,
      reviewCount: Math.floor(Math.random() * 20) + 10,
      improvementRate: Math.floor(Math.random() * 10) + 5
    }));
  }

  private generateGoalCompletionTrends(): GoalCompletionTrend[] {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      completionRate: Math.floor(Math.random() * 30) + 70,
      totalGoals: Math.floor(Math.random() * 50) + 20,
      completedGoals: Math.floor(Math.random() * 35) + 15
    }));
  }

  private generateRatingHistory(reviews: PerformanceReview[]): RatingHistory[] {
    return reviews.map(review => ({
      date: review.reviewDate,
      rating: review.overallRating,
      reviewer: review.reviewerName,
      period: review.reviewPeriod,
      score: review.overallScore,
      grade: review.gradeLevel
    }));
  }

  private generateCareerGrowth(employeeId: string): CareerGrowthRecord[] {
    return [
      {
        date: '2023-01-01',
        action: 'New Role',
        from: 'Junior Position',
        to: 'Current Position',
        reason: 'Performance and skill development',
        performanceScore: 8.5
      }
    ];
  }

  private generateAchievements(employeeId: string): Achievement[] {
    return [
      {
        date: '2024-01-15',
        title: 'Project Excellence Award',
        description: 'Outstanding performance in laboratory automation project',
        category: 'Project',
        recognizedBy: 'Department Head',
        impact: 'Improved lab efficiency by 25%'
      }
    ];
  }

  private generateFeedback(employeeId: string): FeedbackRecord[] {
    return [
      {
        date: '2024-02-01',
        type: 'Manager Feedback',
        content: 'Excellent technical skills and team collaboration',
        rating: 4.5,
        feedbackProvider: 'Direct Manager',
        category: 'Strengths'
      }
    ];
  }

  private formatPeriodLabel(period: string): string {
    // Convert period format to readable label
    if (period.includes('Q')) {
      return period.replace('-', ' ');
    }
    return period;
  }

  // Utility methods for components
  async getEmployeeList(): Promise<{ id: string; name: string; department: string }[]> {
    return this.employeeMetrics.map(emp => ({
      id: emp.employeeId,
      name: emp.employeeName,
      department: emp.department
    }));
  }

  async getDepartmentList(): Promise<string[]> {
    return DEFAULT_DEPARTMENTS;
  }

  async getReviewerList(): Promise<{ id: string; name: string; role: string }[]> {
    return [
      { id: 'rev-001', name: 'Dr. Michael Stevens', role: 'Department Head' },
      { id: 'rev-002', name: 'Sarah Williams', role: 'HR Director' },
      { id: 'rev-003', name: 'David Brown', role: 'Operations Director' },
      { id: 'rev-004', name: 'Linda Davis', role: 'Clinical Director' }
    ];
  }
}

export const performanceService = new PerformanceService();
export default performanceService; 