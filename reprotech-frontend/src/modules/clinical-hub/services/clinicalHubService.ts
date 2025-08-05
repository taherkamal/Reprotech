// Clinical Hub Service - Comprehensive Clinical Workflow Management
import { 
  WorkflowTemplate, 
  EnhancedClinicalAnimal, 
  DailyInjection, 
  NextDayExam, 
  ActiveWorkflow,
  DailyOperationsOverview,
  WorkflowFilter,
  BulkWorkflowAssignment 
} from '../types/workflowTypes';

export interface ClinicalDecision {
  id: string;
  animalId: string;
  decisionType: 'PROTOCOL_CHANGE' | 'MEDICATION_ADJUSTMENT' | 'FOLLOW_UP_REQUIRED' | 'EMERGENCY_ALERT';
  recommendation: string;
  confidence: number;
  reasoning: string[];
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  createdBy: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'IMPLEMENTED';
  implementedAt?: string;
  implementedBy?: string;
  outcome?: string;
}

export interface ClinicalExamination {
  id: string;
  animalId: string;
  examType: 'ROUTINE' | 'FOLLOW_UP' | 'EMERGENCY' | 'DIAGNOSTIC';
  examinerId: string;
  examDate: string;
  findings: ClinicalFinding[];
  vitals: VitalSigns;
  diagnosis: string;
  treatment: TreatmentPlan;
  followUpRequired: boolean;
  followUpDate?: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  notes: string;
}

export interface ClinicalFinding {
  id: string;
  category: 'OBSERVATION' | 'MEASUREMENT' | 'SYMPTOM' | 'ABNORMALITY';
  description: string;
  severity: 'NORMAL' | 'MILD' | 'MODERATE' | 'SEVERE';
  location?: string;
  measurement?: {
    value: number;
    unit: string;
    normalRange: { min: number; max: number };
  };
}

export interface VitalSigns {
  temperature: number;
  heartRate: number;
  respiratoryRate: number;
  bloodPressure?: { systolic: number; diastolic: number };
  bodyConditionScore: number;
  weight?: number;
  recordedAt: string;
  recordedBy: string;
}

export interface TreatmentPlan {
  id: string;
  diagnosis: string;
  medications: Medication[];
  procedures: ClinicalProcedure[];
  restrictions: string[];
  monitoring: MonitoringSchedule;
  expectedDuration: number;
  createdAt: string;
  createdBy: string;
  status: 'ACTIVE' | 'COMPLETED' | 'MODIFIED' | 'DISCONTINUED';
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  route: 'ORAL' | 'INJECTION' | 'TOPICAL' | 'INTRAVENOUS';
  startDate: string;
  endDate?: string;
  instructions: string;
  prescribedBy: string;
}

export interface ClinicalProcedure {
  id: string;
  name: string;
  description: string;
  scheduledDate: string;
  performedBy?: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  results?: string;
  complications?: string[];
}

export interface MonitoringSchedule {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'AS_NEEDED';
  parameters: string[];
  alertThresholds: { [parameter: string]: { min?: number; max?: number } };
  nextCheckDate: string;
  assignedTo: string;
}

export interface ClinicalAlert {
  id: string;
  animalId: string;
  alertType: 'MEDICATION_DUE' | 'EXAM_OVERDUE' | 'VITAL_ABNORMAL' | 'EMERGENCY' | 'PROTOCOL_VIOLATION';
  message: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface ClinicalReport {
  id: string;
  reportType: 'DAILY_SUMMARY' | 'WEEKLY_OVERVIEW' | 'MONTHLY_ANALYSIS' | 'ANNUAL_REPORT';
  generatedAt: string;
  generatedBy: string;
  dateRange: { start: string; end: string };
  summary: {
    totalExaminations: number;
    emergencyCases: number;
    activeAlerts: number;
    completedTreatments: number;
    pendingFollowUps: number;
  };
  findings: ReportFinding[];
  recommendations: string[];
  attachments: string[];
}

export interface ReportFinding {
  category: string;
  description: string;
  statistics: { [key: string]: number };
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  significance: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface ClinicalMetrics {
  totalAnimals: number;
  activeWorkflows: number;
  completedExaminations: number;
  pendingAlerts: number;
  averageExamDuration: number;
  diagnosticAccuracy: number;
  treatmentSuccessRate: number;
  emergencyResponseTime: number;
  patientSatisfaction: number;
  staffUtilization: number;
}

class ClinicalHubService {
  private baseUrl = '/api/clinical-hub';
  private cache = new Map<string, any>();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes

  private async apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  private getCacheKey(method: string, params: any): string {
    return `${method}_${JSON.stringify(params)}`;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private getCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  // Clinical Examination Management
  async createExamination(examination: Omit<ClinicalExamination, 'id'>): Promise<ClinicalExamination> {
    const result = await this.apiCall<ClinicalExamination>('/examinations', {
      method: 'POST',
      body: JSON.stringify(examination),
    });
    this.cache.clear(); // Clear cache after write operation
    return result;
  }

  async getExaminations(filter?: { 
    animalId?: string; 
    examType?: string; 
    status?: string; 
    dateRange?: { start: string; end: string };
  }): Promise<ClinicalExamination[]> {
    const cacheKey = this.getCacheKey('getExaminations', filter);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
        }
      });
    }

    const result = await this.apiCall<ClinicalExamination[]>(`/examinations?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getExaminationById(id: string): Promise<ClinicalExamination> {
    const cacheKey = this.getCacheKey('getExaminationById', { id });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<ClinicalExamination>(`/examinations/${id}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async updateExamination(id: string, updates: Partial<ClinicalExamination>): Promise<ClinicalExamination> {
    const result = await this.apiCall<ClinicalExamination>(`/examinations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    this.cache.clear(); // Clear cache after write operation
    return result;
  }

  async deleteExamination(id: string): Promise<void> {
    await this.apiCall<void>(`/examinations/${id}`, { method: 'DELETE' });
    this.cache.clear(); // Clear cache after write operation
  }

  // Clinical Decision Support
  async createDecision(decision: Omit<ClinicalDecision, 'id'>): Promise<ClinicalDecision> {
    const result = await this.apiCall<ClinicalDecision>('/decisions', {
      method: 'POST',
      body: JSON.stringify(decision),
    });
    this.cache.clear();
    return result;
  }

  async getDecisions(filter?: { 
    animalId?: string; 
    decisionType?: string; 
    status?: string; 
    urgency?: string;
  }): Promise<ClinicalDecision[]> {
    const cacheKey = this.getCacheKey('getDecisions', filter);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value));
        }
      });
    }

    const result = await this.apiCall<ClinicalDecision[]>(`/decisions?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async approveDecision(id: string, implementedBy: string): Promise<ClinicalDecision> {
    const result = await this.apiCall<ClinicalDecision>(`/decisions/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ implementedBy }),
    });
    this.cache.clear();
    return result;
  }

  async rejectDecision(id: string, reason: string): Promise<ClinicalDecision> {
    const result = await this.apiCall<ClinicalDecision>(`/decisions/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    this.cache.clear();
    return result;
  }

  // Treatment Plan Management
  async createTreatmentPlan(plan: Omit<TreatmentPlan, 'id'>): Promise<TreatmentPlan> {
    const result = await this.apiCall<TreatmentPlan>('/treatment-plans', {
      method: 'POST',
      body: JSON.stringify(plan),
    });
    this.cache.clear();
    return result;
  }

  async getTreatmentPlans(animalId?: string): Promise<TreatmentPlan[]> {
    const cacheKey = this.getCacheKey('getTreatmentPlans', { animalId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = animalId ? `?animalId=${animalId}` : '';
    const result = await this.apiCall<TreatmentPlan[]>(`/treatment-plans${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async updateTreatmentPlan(id: string, updates: Partial<TreatmentPlan>): Promise<TreatmentPlan> {
    const result = await this.apiCall<TreatmentPlan>(`/treatment-plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    this.cache.clear();
    return result;
  }

  // Clinical Alerts Management
  async createAlert(alert: Omit<ClinicalAlert, 'id'>): Promise<ClinicalAlert> {
    const result = await this.apiCall<ClinicalAlert>('/alerts', {
      method: 'POST',
      body: JSON.stringify(alert),
    });
    this.cache.clear();
    return result;
  }

  async getAlerts(filter?: { 
    animalId?: string; 
    alertType?: string; 
    severity?: string; 
    resolved?: boolean;
  }): Promise<ClinicalAlert[]> {
    const cacheKey = this.getCacheKey('getAlerts', filter);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value));
        }
      });
    }

    const result = await this.apiCall<ClinicalAlert[]>(`/alerts?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async acknowledgeAlert(id: string, acknowledgedBy: string): Promise<ClinicalAlert> {
    const result = await this.apiCall<ClinicalAlert>(`/alerts/${id}/acknowledge`, {
      method: 'POST',
      body: JSON.stringify({ acknowledgedBy }),
    });
    this.cache.clear();
    return result;
  }

  async resolveAlert(id: string, resolvedBy: string, resolution: string): Promise<ClinicalAlert> {
    const result = await this.apiCall<ClinicalAlert>(`/alerts/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ resolvedBy, resolution }),
    });
    this.cache.clear();
    return result;
  }

  // Clinical Reporting
  async generateReport(
    reportType: ClinicalReport['reportType'],
    dateRange: { start: string; end: string },
    generatedBy: string
  ): Promise<ClinicalReport> {
    const result = await this.apiCall<ClinicalReport>('/reports', {
      method: 'POST',
      body: JSON.stringify({ reportType, dateRange, generatedBy }),
    });
    return result;
  }

  async getReports(filter?: { 
    reportType?: string; 
    dateRange?: { start: string; end: string };
  }): Promise<ClinicalReport[]> {
    const cacheKey = this.getCacheKey('getReports', filter);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
        }
      });
    }

    const result = await this.apiCall<ClinicalReport[]>(`/reports?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Clinical Metrics
  async getMetrics(dateRange?: { start: string; end: string }): Promise<ClinicalMetrics> {
    const cacheKey = this.getCacheKey('getMetrics', dateRange);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = dateRange ? `?start=${dateRange.start}&end=${dateRange.end}` : '';
    const result = await this.apiCall<ClinicalMetrics>(`/metrics${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Workflow Integration
  async getWorkflowStatus(animalId: string): Promise<ActiveWorkflow | null> {
    const cacheKey = this.getCacheKey('getWorkflowStatus', { animalId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      const result = await this.apiCall<ActiveWorkflow>(`/workflows/animal/${animalId}`);
      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      // Return null if no active workflow found
      return null;
    }
  }

  async assignWorkflow(animalId: string, workflowId: string, assignedBy: string): Promise<ActiveWorkflow> {
    const result = await this.apiCall<ActiveWorkflow>('/workflows/assign', {
      method: 'POST',
      body: JSON.stringify({ animalId, workflowId, assignedBy }),
    });
    this.cache.clear();
    return result;
  }

  async bulkAssignWorkflows(assignments: BulkWorkflowAssignment): Promise<{ 
    successful: string[]; 
    failed: { animalId: string; reason: string }[] 
  }> {
    const result = await this.apiCall<{ 
      successful: string[]; 
      failed: { animalId: string; reason: string }[] 
    }>('/workflows/bulk-assign', {
      method: 'POST',
      body: JSON.stringify(assignments),
    });
    this.cache.clear();
    return result;
  }

  // Daily Operations
  async getDailyOperationsOverview(): Promise<DailyOperationsOverview> {
    const cacheKey = this.getCacheKey('getDailyOperationsOverview', {});
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<DailyOperationsOverview>('/daily-operations');
    this.setCache(cacheKey, result);
    return result;
  }

  async getScheduledExaminations(date: string): Promise<NextDayExam[]> {
    const cacheKey = this.getCacheKey('getScheduledExaminations', { date });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<NextDayExam[]>(`/examinations/scheduled/${date}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getScheduledInjections(date: string): Promise<DailyInjection[]> {
    const cacheKey = this.getCacheKey('getScheduledInjections', { date });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<DailyInjection[]>(`/injections/scheduled/${date}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Utility Methods
  async searchAnimals(query: string): Promise<EnhancedClinicalAnimal[]> {
    const cacheKey = this.getCacheKey('searchAnimals', { query });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<EnhancedClinicalAnimal[]>(`/animals/search?q=${encodeURIComponent(query)}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getAnimalHistory(animalId: string): Promise<{
    examinations: ClinicalExamination[];
    treatments: TreatmentPlan[];
    decisions: ClinicalDecision[];
    alerts: ClinicalAlert[];
  }> {
    const cacheKey = this.getCacheKey('getAnimalHistory', { animalId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<{
      examinations: ClinicalExamination[];
      treatments: TreatmentPlan[];
      decisions: ClinicalDecision[];
      alerts: ClinicalAlert[];
    }>(`/animals/${animalId}/history`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Mock Data for Development
  async getMockData(): Promise<{
    examinations: ClinicalExamination[];
    decisions: ClinicalDecision[];
    alerts: ClinicalAlert[];
    treatmentPlans: TreatmentPlan[];
    metrics: ClinicalMetrics;
  }> {
    // Return mock data for development
    return {
      examinations: [
        {
          id: 'exam-001',
          animalId: 'animal-001',
          examType: 'ROUTINE',
          examinerId: 'vet-001',
          examDate: new Date().toISOString(),
          findings: [
            {
              id: 'finding-001',
              category: 'OBSERVATION',
              description: 'Normal behavior and appetite',
              severity: 'NORMAL',
            },
          ],
          vitals: {
            temperature: 38.5,
            heartRate: 72,
            respiratoryRate: 20,
            bodyConditionScore: 7,
            recordedAt: new Date().toISOString(),
            recordedBy: 'vet-001',
          },
          diagnosis: 'Healthy',
          treatment: {
            id: 'treatment-001',
            diagnosis: 'Healthy',
            medications: [],
            procedures: [],
            restrictions: [],
            monitoring: {
              frequency: 'MONTHLY',
              parameters: ['weight', 'body_condition'],
              alertThresholds: {},
              nextCheckDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              assignedTo: 'vet-001',
            },
            expectedDuration: 0,
            createdAt: new Date().toISOString(),
            createdBy: 'vet-001',
            status: 'ACTIVE',
          },
          followUpRequired: false,
          status: 'COMPLETED',
          notes: 'Routine examination completed successfully',
        },
      ],
      decisions: [
        {
          id: 'decision-001',
          animalId: 'animal-001',
          decisionType: 'PROTOCOL_CHANGE',
          recommendation: 'Adjust feeding schedule',
          confidence: 0.85,
          reasoning: ['Animal showing signs of optimal growth', 'Current protocol is effective'],
          urgency: 'LOW',
          createdAt: new Date().toISOString(),
          createdBy: 'ai-system',
          status: 'PENDING',
        },
      ],
      alerts: [
        {
          id: 'alert-001',
          animalId: 'animal-001',
          alertType: 'MEDICATION_DUE',
          message: 'Vaccination due in 3 days',
          severity: 'WARNING',
          createdAt: new Date().toISOString(),
          resolved: false,
        },
      ],
      treatmentPlans: [
        {
          id: 'treatment-001',
          diagnosis: 'Healthy',
          medications: [],
          procedures: [],
          restrictions: [],
          monitoring: {
            frequency: 'MONTHLY',
            parameters: ['weight', 'body_condition'],
            alertThresholds: {},
            nextCheckDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            assignedTo: 'vet-001',
          },
          expectedDuration: 0,
          createdAt: new Date().toISOString(),
          createdBy: 'vet-001',
          status: 'ACTIVE',
        },
      ],
      metrics: {
        totalAnimals: 125,
        activeWorkflows: 45,
        completedExaminations: 89,
        pendingAlerts: 12,
        averageExamDuration: 45,
        diagnosticAccuracy: 94.5,
        treatmentSuccessRate: 87.3,
        emergencyResponseTime: 15,
        patientSatisfaction: 4.2,
        staffUtilization: 78.5,
      },
    };
  }

  // Cache Management
  clearCache(): void {
    this.cache.clear();
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

export const clinicalHubService = new ClinicalHubService();
export default clinicalHubService; 