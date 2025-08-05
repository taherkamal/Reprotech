// Laboratory Service - Comprehensive Lab Management
export interface LabTest {
  id: string;
  testId: string;
  testName: string;
  testType: 'BLOOD' | 'URINE' | 'TISSUE' | 'GENETIC' | 'HORMONAL' | 'BIOCHEMICAL' | 'MICROBIOLOGICAL' | 'PATHOLOGICAL';
  category: 'CLINICAL' | 'RESEARCH' | 'SCREENING' | 'DIAGNOSTIC' | 'MONITORING';
  sampleId: string;
  animalId: string;
  requestedBy: string;
  performedBy: string;
  requestDate: string;
  collectionDate: string;
  receivedDate: string;
  processingDate: string;
  completedDate?: string;
  priority: 'ROUTINE' | 'URGENT' | 'STAT' | 'RESEARCH';
  status: 'REQUESTED' | 'COLLECTED' | 'RECEIVED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED' | 'DELAYED';
  methodology: string;
  equipment: string[];
  reagents: LabReagent[];
  qualityControl: QualityControlResult;
  results: LabTestResult[];
  interpretation: string;
  clinicalSignificance: string;
  referenceRanges: ReferenceRange[];
  flags: TestFlag[];
  technicalNotes: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reportedAt?: string;
  turnaroundTime: number; // in hours
  cost: number;
  currency: string;
  attachments: string[];
}

export interface LabTestResult {
  id: string;
  parameterId: string;
  parameterName: string;
  value: number | string | boolean;
  unit: string;
  method: string;
  resultType: 'NUMERIC' | 'TEXT' | 'BOOLEAN' | 'ENUMERATED';
  status: 'NORMAL' | 'ABNORMAL' | 'CRITICAL' | 'PENDING';
  flags: ResultFlag[];
  confidence: number;
  repeatCount: number;
  qualityScore: number;
  technicalComment?: string;
  measuredAt: string;
  measuredBy: string;
  instrument: string;
  calibration: CalibrationData;
}

export interface ReferenceRange {
  parameterId: string;
  species: string;
  breed?: string;
  ageRange?: { min: number; max: number };
  sex?: 'MALE' | 'FEMALE';
  reproductiveStatus?: string;
  normalRange: { min: number; max: number };
  unit: string;
  method: string;
  source: string;
  validFrom: string;
  validTo?: string;
}

export interface TestFlag {
  id: string;
  type: 'CRITICAL' | 'ABNORMAL' | 'TECHNICAL' | 'QUALITY' | 'ALERT';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  parameterId?: string;
  actionRequired: boolean;
  notificationSent: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
}

export interface ResultFlag {
  type: 'HIGH' | 'LOW' | 'CRITICAL_HIGH' | 'CRITICAL_LOW' | 'ABNORMAL' | 'DELTA' | 'PANIC';
  description: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

export interface CalibrationData {
  calibrationId: string;
  calibrationDate: string;
  calibrationStatus: 'VALID' | 'EXPIRED' | 'FAILED';
  calibrationValues: { [parameter: string]: number };
  drift: number;
  accuracy: number;
  precision: number;
  nextCalibrationDue: string;
}

export interface LabReagent {
  id: string;
  name: string;
  lotNumber: string;
  manufacturer: string;
  expiryDate: string;
  storageConditions: string;
  quantityUsed: number;
  unit: string;
  cost: number;
  qualityChecked: boolean;
  qualityCheckDate?: string;
  qualityCheckResults?: string;
}

export interface QualityControlResult {
  id: string;
  qcType: 'NORMAL' | 'ABNORMAL' | 'BLANK' | 'DUPLICATE' | 'SPIKE' | 'REFERENCE';
  qcLevel: 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3';
  runDate: string;
  runBy: string;
  parameters: QCParameter[];
  passed: boolean;
  comments: string;
  correctiveAction?: string;
  nextQCDue: string;
}

export interface QCParameter {
  parameterId: string;
  parameterName: string;
  expectedValue: number;
  measuredValue: number;
  unit: string;
  tolerance: number;
  withinRange: boolean;
  deviation: number;
  bias: number;
  coefficient: number;
}

export interface LabEquipment {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  manufacturer: string;
  category: 'ANALYZER' | 'MICROSCOPE' | 'CENTRIFUGE' | 'INCUBATOR' | 'REFRIGERATOR' | 'AUTOCLAVE' | 'SPECTROPHOTOMETER' | 'PCRMACHINE';
  location: string;
  status: 'OPERATIONAL' | 'MAINTENANCE' | 'CALIBRATION' | 'OUT_OF_SERVICE' | 'RETIRED';
  installationDate: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  calibrationStatus: 'VALID' | 'DUE' | 'OVERDUE' | 'FAILED';
  lastCalibrationDate: string;
  nextCalibrationDate: string;
  utilizationRate: number;
  downtime: number;
  efficiency: number;
  maintenanceHistory: MaintenanceRecord[];
  calibrationHistory: CalibrationRecord[];
  specifications: EquipmentSpecification[];
  alerts: EquipmentAlert[];
}

export interface MaintenanceRecord {
  id: string;
  type: 'ROUTINE' | 'PREVENTIVE' | 'CORRECTIVE' | 'EMERGENCY';
  date: string;
  performedBy: string;
  duration: number;
  description: string;
  partsReplaced: string[];
  cost: number;
  downtime: number;
  outcome: 'SUCCESSFUL' | 'PARTIAL' | 'FAILED';
  nextMaintenanceDate: string;
  notes: string;
}

export interface CalibrationRecord {
  id: string;
  date: string;
  performedBy: string;
  calibrationType: 'INITIAL' | 'ROUTINE' | 'VERIFICATION' | 'ADJUSTMENT';
  standards: CalibrationStandard[];
  results: CalibrationResult[];
  passed: boolean;
  adjustmentsMade: string[];
  certificateNumber: string;
  validUntil: string;
  traceability: string;
}

export interface CalibrationStandard {
  id: string;
  name: string;
  lotNumber: string;
  expiryDate: string;
  certifiedValue: number;
  uncertainty: number;
  unit: string;
  traceability: string;
}

export interface CalibrationResult {
  parameterId: string;
  parameterName: string;
  expectedValue: number;
  measuredValue: number;
  unit: string;
  error: number;
  withinTolerance: boolean;
  adjustmentMade: boolean;
  finalValue: number;
}

export interface EquipmentSpecification {
  parameter: string;
  value: string;
  unit: string;
  tolerance: string;
  testMethod: string;
  verificationFrequency: string;
}

export interface EquipmentAlert {
  id: string;
  type: 'MAINTENANCE_DUE' | 'CALIBRATION_DUE' | 'MALFUNCTION' | 'TEMPERATURE' | 'PRESSURE' | 'QUALITY';
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'EMERGENCY';
  message: string;
  triggeredAt: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  actionTaken?: string;
}

export interface LabWorkflow {
  id: string;
  name: string;
  description: string;
  testTypes: string[];
  steps: WorkflowStep[];
  estimatedDuration: number;
  requiredEquipment: string[];
  requiredReagents: string[];
  qualityControls: string[];
  capacity: number;
  activeTests: number;
  efficiency: number;
  bottlenecks: string[];
  optimizationSuggestions: string[];
}

export interface WorkflowStep {
  id: string;
  stepNumber: number;
  name: string;
  description: string;
  estimatedDuration: number;
  requiredSkills: string[];
  dependencies: string[];
  equipment: string[];
  reagents: string[];
  qualityCheckpoints: string[];
  automationLevel: 'MANUAL' | 'SEMI_AUTOMATED' | 'FULLY_AUTOMATED';
  criticalControlPoints: string[];
}

export interface LabAnalytics {
  testVolume: {
    total: number;
    daily: number;
    weekly: number;
    monthly: number;
    byTestType: { [testType: string]: number };
    byPriority: { [priority: string]: number };
  };
  turnaroundTime: {
    average: number;
    median: number;
    percentile95: number;
    byTestType: { [testType: string]: number };
    byPriority: { [priority: string]: number };
  };
  qualityMetrics: {
    accuracy: number;
    precision: number;
    qcPassRate: number;
    errorRate: number;
    criticalValueRate: number;
    repeatTestRate: number;
  };
  equipmentUtilization: {
    overall: number;
    byEquipment: { [equipmentId: string]: number };
    downtime: number;
    efficiency: number;
  };
  costAnalysis: {
    totalCost: number;
    costPerTest: number;
    reagentCost: number;
    laborCost: number;
    equipmentCost: number;
    overheadCost: number;
  };
  staffProductivity: {
    testsPerTechnician: number;
    hoursPerTest: number;
    errorRateByTechnician: { [technicianId: string]: number };
    trainingNeeds: string[];
  };
}

export interface LabReport {
  id: string;
  reportType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'CUSTOM';
  generatedAt: string;
  generatedBy: string;
  period: { start: string; end: string };
  summary: {
    totalTests: number;
    completedTests: number;
    pendingTests: number;
    averageTurnaroundTime: number;
    qualityScore: number;
    criticalFindings: number;
  };
  analytics: LabAnalytics;
  qualityIndicators: QualityIndicator[];
  recommendations: string[];
  attachments: string[];
}

export interface QualityIndicator {
  id: string;
  name: string;
  description: string;
  targetValue: number;
  actualValue: number;
  unit: string;
  status: 'MEETING_TARGET' | 'BELOW_TARGET' | 'ABOVE_TARGET';
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  actionRequired: boolean;
  improvementPlan?: string;
}

class LaboratoryService {
  private baseUrl = '/api/laboratory';
  private cache = new Map<string, any>();
  private cacheExpiry = 10 * 60 * 1000; // 10 minutes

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

  // Lab Test Management
  async createLabTest(test: Omit<LabTest, 'id' | 'testId'>): Promise<LabTest> {
    const result = await this.apiCall<LabTest>('/tests', {
      method: 'POST',
      body: JSON.stringify(test),
    });
    this.cache.clear();
    return result;
  }

  async getLabTests(filter?: {
    animalId?: string;
    testType?: string;
    status?: string;
    priority?: string;
    dateRange?: { start: string; end: string };
    category?: string;
  }): Promise<LabTest[]> {
    const cacheKey = this.getCacheKey('getLabTests', filter);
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

    const result = await this.apiCall<LabTest[]>(`/tests?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getLabTestById(id: string): Promise<LabTest> {
    const cacheKey = this.getCacheKey('getLabTestById', { id });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<LabTest>(`/tests/${id}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async updateLabTest(id: string, updates: Partial<LabTest>): Promise<LabTest> {
    const result = await this.apiCall<LabTest>(`/tests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    this.cache.clear();
    return result;
  }

  async deleteLabTest(id: string): Promise<void> {
    await this.apiCall<void>(`/tests/${id}`, { method: 'DELETE' });
    this.cache.clear();
  }

  async addTestResult(testId: string, result: Omit<LabTestResult, 'id'>): Promise<LabTestResult> {
    const testResult = await this.apiCall<LabTestResult>(`/tests/${testId}/results`, {
      method: 'POST',
      body: JSON.stringify(result),
    });
    this.cache.clear();
    return testResult;
  }

  async updateTestResult(testId: string, resultId: string, updates: Partial<LabTestResult>): Promise<LabTestResult> {
    const result = await this.apiCall<LabTestResult>(`/tests/${testId}/results/${resultId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    this.cache.clear();
    return result;
  }

  // Equipment Management
  async getEquipment(filter?: {
    category?: string;
    status?: string;
    location?: string;
    maintenanceDue?: boolean;
    calibrationDue?: boolean;
  }): Promise<LabEquipment[]> {
    const cacheKey = this.getCacheKey('getEquipment', filter);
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

    const result = await this.apiCall<LabEquipment[]>(`/equipment?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getEquipmentById(id: string): Promise<LabEquipment> {
    const cacheKey = this.getCacheKey('getEquipmentById', { id });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<LabEquipment>(`/equipment/${id}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async updateEquipment(id: string, updates: Partial<LabEquipment>): Promise<LabEquipment> {
    const result = await this.apiCall<LabEquipment>(`/equipment/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    this.cache.clear();
    return result;
  }

  async addMaintenanceRecord(equipmentId: string, record: Omit<MaintenanceRecord, 'id'>): Promise<MaintenanceRecord> {
    const result = await this.apiCall<MaintenanceRecord>(`/equipment/${equipmentId}/maintenance`, {
      method: 'POST',
      body: JSON.stringify(record),
    });
    this.cache.clear();
    return result;
  }

  async addCalibrationRecord(equipmentId: string, record: Omit<CalibrationRecord, 'id'>): Promise<CalibrationRecord> {
    const result = await this.apiCall<CalibrationRecord>(`/equipment/${equipmentId}/calibration`, {
      method: 'POST',
      body: JSON.stringify(record),
    });
    this.cache.clear();
    return result;
  }

  async getEquipmentAlerts(equipmentId?: string): Promise<EquipmentAlert[]> {
    const cacheKey = this.getCacheKey('getEquipmentAlerts', { equipmentId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = equipmentId ? `?equipmentId=${equipmentId}` : '';
    const result = await this.apiCall<EquipmentAlert[]>(`/equipment/alerts${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async acknowledgeAlert(alertId: string, acknowledgedBy: string): Promise<void> {
    await this.apiCall<void>(`/equipment/alerts/${alertId}/acknowledge`, {
      method: 'POST',
      body: JSON.stringify({ acknowledgedBy }),
    });
    this.cache.clear();
  }

  async resolveAlert(alertId: string, resolvedBy: string, actionTaken: string): Promise<void> {
    await this.apiCall<void>(`/equipment/alerts/${alertId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ resolvedBy, actionTaken }),
    });
    this.cache.clear();
  }

  // Quality Control
  async performQualityControl(testId: string, qcData: Omit<QualityControlResult, 'id'>): Promise<QualityControlResult> {
    const result = await this.apiCall<QualityControlResult>(`/tests/${testId}/qc`, {
      method: 'POST',
      body: JSON.stringify(qcData),
    });
    this.cache.clear();
    return result;
  }

  async getQualityControlResults(filter?: {
    testId?: string;
    qcType?: string;
    dateRange?: { start: string; end: string };
    passed?: boolean;
  }): Promise<QualityControlResult[]> {
    const cacheKey = this.getCacheKey('getQualityControlResults', filter);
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

    const result = await this.apiCall<QualityControlResult[]>(`/quality-control?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Workflow Management
  async getWorkflows(): Promise<LabWorkflow[]> {
    const cacheKey = this.getCacheKey('getWorkflows', {});
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<LabWorkflow[]>('/workflows');
    this.setCache(cacheKey, result);
    return result;
  }

  async getWorkflowById(id: string): Promise<LabWorkflow> {
    const cacheKey = this.getCacheKey('getWorkflowById', { id });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<LabWorkflow>(`/workflows/${id}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async optimizeWorkflow(workflowId: string): Promise<{ 
    recommendations: string[];
    estimatedImprovement: number;
    implementationCost: number;
    expectedROI: number;
  }> {
    const result = await this.apiCall<{ 
      recommendations: string[];
      estimatedImprovement: number;
      implementationCost: number;
      expectedROI: number;
    }>(`/workflows/${workflowId}/optimize`, {
      method: 'POST',
    });
    return result;
  }

  // Analytics and Reporting
  async getAnalytics(dateRange?: { start: string; end: string }): Promise<LabAnalytics> {
    const cacheKey = this.getCacheKey('getAnalytics', dateRange);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = dateRange ? `?start=${dateRange.start}&end=${dateRange.end}` : '';
    const result = await this.apiCall<LabAnalytics>(`/analytics${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async generateReport(
    reportType: LabReport['reportType'],
    period: { start: string; end: string },
    generatedBy: string
  ): Promise<LabReport> {
    const result = await this.apiCall<LabReport>('/reports', {
      method: 'POST',
      body: JSON.stringify({ reportType, period, generatedBy }),
    });
    return result;
  }

  async getReports(filter?: {
    reportType?: string;
    dateRange?: { start: string; end: string };
  }): Promise<LabReport[]> {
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

    const result = await this.apiCall<LabReport[]>(`/reports?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getQualityIndicators(): Promise<QualityIndicator[]> {
    const cacheKey = this.getCacheKey('getQualityIndicators', {});
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<QualityIndicator[]>('/quality-indicators');
    this.setCache(cacheKey, result);
    return result;
  }

  // Sample Management
  async getSamplesByAnimal(animalId: string): Promise<{
    id: string;
    sampleType: string;
    collectionDate: string;
    status: string;
    tests: LabTest[];
  }[]> {
    const cacheKey = this.getCacheKey('getSamplesByAnimal', { animalId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<{
      id: string;
      sampleType: string;
      collectionDate: string;
      status: string;
      tests: LabTest[];
    }[]>(`/samples/animal/${animalId}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getTestsByAnimal(animalId: string): Promise<LabTest[]> {
    const cacheKey = this.getCacheKey('getTestsByAnimal', { animalId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<LabTest[]>(`/tests/animal/${animalId}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Mock Data for Development
  async getMockData(): Promise<{
    tests: LabTest[];
    equipment: LabEquipment[];
    analytics: LabAnalytics;
    qualityIndicators: QualityIndicator[];
  }> {
    const now = new Date();
    const mockTest: LabTest = {
      id: 'test-001',
      testId: 'LAB-2025-001',
      testName: 'Complete Blood Count',
      testType: 'BLOOD',
      category: 'CLINICAL',
      sampleId: 'SAMPLE-001',
      animalId: 'ANIMAL-001',
      requestedBy: 'Dr. Smith',
      performedBy: 'Lab Tech Johnson',
      requestDate: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      collectionDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      receivedDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      processingDate: now.toISOString(),
      completedDate: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      priority: 'ROUTINE',
      status: 'COMPLETED',
      methodology: 'Flow Cytometry',
      equipment: ['ANALYZER-001', 'MICROSCOPE-001'],
      reagents: [],
      qualityControl: {
        id: 'qc-001',
        qcType: 'NORMAL',
        qcLevel: 'LEVEL_1',
        runDate: now.toISOString(),
        runBy: 'Lab Tech Johnson',
        parameters: [],
        passed: true,
        comments: 'All QC parameters within acceptable range',
        nextQCDue: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
      },
      results: [
        {
          id: 'result-001',
          parameterId: 'WBC',
          parameterName: 'White Blood Cell Count',
          value: 8.5,
          unit: 'x10^9/L',
          method: 'Flow Cytometry',
          resultType: 'NUMERIC',
          status: 'NORMAL',
          flags: [],
          confidence: 0.95,
          repeatCount: 1,
          qualityScore: 9.2,
          measuredAt: now.toISOString(),
          measuredBy: 'Lab Tech Johnson',
          instrument: 'ANALYZER-001',
          calibration: {
            calibrationId: 'CAL-001',
            calibrationDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            calibrationStatus: 'VALID',
            calibrationValues: { WBC: 8.5 },
            drift: 0.1,
            accuracy: 98.5,
            precision: 97.8,
            nextCalibrationDue: new Date(now.getTime() + 23 * 24 * 60 * 60 * 1000).toISOString(),
          },
        },
      ],
      interpretation: 'Normal white blood cell count',
      clinicalSignificance: 'No signs of infection or immune response',
      referenceRanges: [
        {
          parameterId: 'WBC',
          species: 'BOVINE',
          normalRange: { min: 4.0, max: 12.0 },
          unit: 'x10^9/L',
          method: 'Flow Cytometry',
          source: 'Laboratory Reference Manual',
          validFrom: '2024-01-01T00:00:00Z',
        },
      ],
      flags: [],
      technicalNotes: 'Sample processed without complications',
      reviewedBy: 'Dr. Wilson',
      reviewedAt: new Date(now.getTime() + 1 * 60 * 60 * 1000).toISOString(),
      reportedAt: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      turnaroundTime: 48,
      cost: 25.50,
      currency: 'USD',
      attachments: [],
    };

    const mockEquipment: LabEquipment = {
      id: 'equipment-001',
      name: 'Automated Hematology Analyzer',
      model: 'HC-3000',
      serialNumber: 'HC3000-2024-001',
      manufacturer: 'MedTech Instruments',
      category: 'ANALYZER',
      location: 'Laboratory Room 1',
      status: 'OPERATIONAL',
      installationDate: '2024-01-15T00:00:00Z',
      lastMaintenanceDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      nextMaintenanceDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      calibrationStatus: 'VALID',
      lastCalibrationDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      nextCalibrationDate: new Date(now.getTime() + 23 * 24 * 60 * 60 * 1000).toISOString(),
      utilizationRate: 78.5,
      downtime: 2.3,
      efficiency: 94.2,
      maintenanceHistory: [],
      calibrationHistory: [],
      specifications: [
        {
          parameter: 'Temperature',
          value: '18-25°C',
          unit: '°C',
          tolerance: '±1°C',
          testMethod: 'Digital thermometer',
          verificationFrequency: 'Daily',
        },
      ],
      alerts: [],
    };

    const mockAnalytics: LabAnalytics = {
      testVolume: {
        total: 1250,
        daily: 45,
        weekly: 285,
        monthly: 1250,
        byTestType: {
          'BLOOD': 580,
          'URINE': 325,
          'TISSUE': 180,
          'GENETIC': 95,
          'HORMONAL': 70,
        },
        byPriority: {
          'ROUTINE': 950,
          'URGENT': 245,
          'STAT': 45,
          'RESEARCH': 10,
        },
      },
      turnaroundTime: {
        average: 18.5,
        median: 16.0,
        percentile95: 32.0,
        byTestType: {
          'BLOOD': 12.0,
          'URINE': 8.0,
          'TISSUE': 48.0,
          'GENETIC': 120.0,
          'HORMONAL': 24.0,
        },
        byPriority: {
          'ROUTINE': 24.0,
          'URGENT': 8.0,
          'STAT': 2.0,
          'RESEARCH': 72.0,
        },
      },
      qualityMetrics: {
        accuracy: 96.8,
        precision: 94.2,
        qcPassRate: 98.5,
        errorRate: 1.2,
        criticalValueRate: 0.8,
        repeatTestRate: 2.1,
      },
      equipmentUtilization: {
        overall: 82.3,
        byEquipment: {
          'ANALYZER-001': 78.5,
          'MICROSCOPE-001': 85.2,
          'CENTRIFUGE-001': 92.1,
        },
        downtime: 3.2,
        efficiency: 91.5,
      },
      costAnalysis: {
        totalCost: 45250.00,
        costPerTest: 36.20,
        reagentCost: 18500.00,
        laborCost: 21750.00,
        equipmentCost: 3200.00,
        overheadCost: 1800.00,
      },
      staffProductivity: {
        testsPerTechnician: 156.25,
        hoursPerTest: 0.85,
        errorRateByTechnician: {
          'TECH-001': 0.8,
          'TECH-002': 1.2,
          'TECH-003': 1.5,
        },
        trainingNeeds: ['Advanced microscopy', 'Quality control procedures'],
      },
    };

    const mockQualityIndicators: QualityIndicator[] = [
      {
        id: 'qi-001',
        name: 'Turnaround Time',
        description: 'Average time from sample receipt to result reporting',
        targetValue: 24.0,
        actualValue: 18.5,
        unit: 'hours',
        status: 'MEETING_TARGET',
        trend: 'IMPROVING',
        actionRequired: false,
      },
      {
        id: 'qi-002',
        name: 'QC Pass Rate',
        description: 'Percentage of quality control tests passing',
        targetValue: 95.0,
        actualValue: 98.5,
        unit: '%',
        status: 'ABOVE_TARGET',
        trend: 'STABLE',
        actionRequired: false,
      },
      {
        id: 'qi-003',
        name: 'Error Rate',
        description: 'Percentage of tests with errors',
        targetValue: 2.0,
        actualValue: 1.2,
        unit: '%',
        status: 'MEETING_TARGET',
        trend: 'IMPROVING',
        actionRequired: false,
      },
    ];

    return {
      tests: [mockTest],
      equipment: [mockEquipment],
      analytics: mockAnalytics,
      qualityIndicators: mockQualityIndicators,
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

export const laboratoryService = new LaboratoryService();
export default laboratoryService; 