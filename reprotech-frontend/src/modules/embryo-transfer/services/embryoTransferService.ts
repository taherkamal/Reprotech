// Embryo Transfer Service - Comprehensive Transfer Management
import { 
  TransferRecord, 
  TransferStatus
} from '../types/transferTypes';

// Define missing types locally
export type TransferMethod = 'SURGICAL' | 'NON_SURGICAL_CERVICAL' | 'NON_SURGICAL_TRANSCERVICAL';
export type EmbryoGrade = 'GRADE_A' | 'GRADE_B' | 'GRADE_C' | 'GRADE_D';
export type PregnancyStatus = 'PREGNANT' | 'NOT_PREGNANT' | 'QUESTIONABLE' | 'EMBRYONIC_LOSS';

export interface EmbryoTransferProcedure {
  id: string;
  transferId: string;
  embryoId: string;
  recipientId: string;
  donorId: string;
  sireId?: string;
  transferDate: string;
  transferMethod: TransferMethod;
  embryoGrade: EmbryoGrade;
  embryoStage: 'MORULA' | 'BLASTOCYST' | 'HATCHED' | 'EXPANDED';
  procedureDetails: ProcedureDetails;
  recipientPreparation: RecipientPreparation;
  transferOutcome: TransferOutcome;
  followUpSchedule: FollowUpSchedule;
  status: TransferStatus;
  performedBy: string;
  assistedBy?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcedureDetails {
  anesthesiaType: 'LOCAL' | 'EPIDURAL' | 'GENERAL' | 'NONE';
  transferDevice: 'CATHETER' | 'PIPETTE' | 'STRAW' | 'CUSTOM';
  cervicalDilatation: boolean;
  uterinePosition: 'IPSILATERAL' | 'CONTRALATERAL' | 'BIFURCATION';
  embryoPlacement: 'UTERINE_HORN' | 'UTERINE_BODY' | 'CERVIX';
  fluidVolume: number; // in ml
  transferDuration: number; // in minutes
  complications: Complication[];
  qualityScore: number; // 1-10
  confidence: number; // 0-1
}

export interface Complication {
  id: string;
  type: 'TECHNICAL' | 'BIOLOGICAL' | 'EQUIPMENT' | 'PROCEDURAL';
  severity: 'MINOR' | 'MODERATE' | 'MAJOR' | 'CRITICAL';
  description: string;
  resolution: string;
  impact: 'NONE' | 'MINIMAL' | 'MODERATE' | 'SIGNIFICANT';
  preventable: boolean;
  reportedBy: string;
  reportedAt: string;
}

export interface RecipientPreparation {
  synchronizationProtocol: SynchronizationProtocol;
  bodyConditionScore: number;
  reproductiveStatus: 'CYCLING' | 'ESTRUS' | 'DIESTRUS' | 'ANESTRUS';
  lastExamination: {
    date: string;
    findings: string[];
    clPresence: 'LEFT' | 'RIGHT' | 'BOTH' | 'NONE';
    uterineScore: number;
    cervicalScore: number;
  };
  medications: MedicationRecord[];
  readinessScore: number; // 1-10
  riskFactors: string[];
  contraindications: string[];
}

export interface SynchronizationProtocol {
  id: string;
  protocolName: string;
  startDate: string;
  endDate: string;
  medications: {
    drug: string;
    dosage: string;
    administrationRoute: string;
    schedule: string[];
  }[];
  expectedEstrus: string;
  synchronizationSuccess: boolean;
  notes: string;
}

export interface MedicationRecord {
  id: string;
  drugName: string;
  dosage: string;
  route: 'ORAL' | 'IM' | 'IV' | 'SC' | 'TOPICAL';
  frequency: string;
  startDate: string;
  endDate?: string;
  purpose: string;
  administeredBy: string;
  sideEffects?: string[];
}

export interface TransferOutcome {
  immediate: {
    success: boolean;
    embryoRetained: boolean;
    bleeding: 'NONE' | 'MINIMAL' | 'MODERATE' | 'SEVERE';
    cervicalTear: boolean;
    uterineContraction: boolean;
    animalResponse: 'CALM' | 'AGITATED' | 'STRESSED' | 'NORMAL';
  };
  shortTerm: {
    day7Check?: PregnancyCheck;
    day14Check?: PregnancyCheck;
    earlyPregnancyLoss?: boolean;
    complications?: string[];
  };
  longTerm: {
    finalPregnancyStatus: PregnancyStatus;
    pregnancyDuration?: number;
    birthOutcome?: BirthOutcome;
    conception: boolean;
    calving?: CalvingRecord;
  };
}

export interface PregnancyCheck {
  date: string;
  method: 'ULTRASOUND' | 'PALPATION' | 'BLOOD_TEST' | 'HORMONE_ASSAY';
  result: 'POSITIVE' | 'NEGATIVE' | 'QUESTIONABLE' | 'INCONCLUSIVE';
  confidence: number;
  heartbeatDetected?: boolean;
  fetalViability?: boolean;
  embryonicVesicleSize?: number;
  progesteroneLevel?: number;
  performedBy: string;
  notes: string;
}

export interface BirthOutcome {
  calvingDate: string;
  gestationLength: number;
  birthWeight: number;
  calvingEase: 'EASY' | 'MODERATE' | 'DIFFICULT' | 'CESAREAN';
  offspringViability: 'LIVE' | 'STILLBORN' | 'DIED_WITHIN_24H' | 'DIED_WITHIN_7D';
  offspringId?: string;
  complications: string[];
  postCalvingHealth: string;
}

export interface CalvingRecord {
  id: string;
  date: string;
  duration: number;
  assistanceRequired: boolean;
  assistedBy?: string;
  complications: string[];
  offspringCount: number;
  offspring: {
    id: string;
    sex: 'MALE' | 'FEMALE';
    weight: number;
    viability: 'LIVE' | 'STILLBORN' | 'WEAK';
    abnormalities: string[];
  }[];
  placentalRetention: boolean;
  postCalvingTreatment: string[];
}

export interface FollowUpSchedule {
  pregnancyChecks: {
    day7: { scheduled: string; completed?: string; result?: string };
    day14: { scheduled: string; completed?: string; result?: string };
    day30: { scheduled: string; completed?: string; result?: string };
    day45: { scheduled: string; completed?: string; result?: string };
    day60: { scheduled: string; completed?: string; result?: string };
    day90: { scheduled: string; completed?: string; result?: string };
  };
  additionalChecks: {
    date: string;
    type: string;
    reason: string;
    scheduled: boolean;
    completed?: boolean;
    result?: string;
  }[];
  alerts: {
    id: string;
    type: 'PREGNANCY_CHECK' | 'MEDICATION' | 'FOLLOW_UP' | 'EMERGENCY';
    message: string;
    dueDate: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    resolved: boolean;
  }[];
}

export interface TransferAnalytics {
  totalTransfers: number;
  successRate: number;
  pregnancyRate: number;
  calvingRate: number;
  averageGestationLength: number;
  embryoGradeDistribution: { [grade: string]: number };
  methodSuccessRates: { [method: string]: number };
  recipientAgeGroups: { [ageGroup: string]: number };
  monthlyTrends: {
    month: string;
    transfers: number;
    pregnancies: number;
    calvings: number;
  }[];
  topPerformingTechnicians: {
    id: string;
    name: string;
    transfers: number;
    successRate: number;
  }[];
}

export interface TransferReport {
  id: string;
  reportType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  generatedAt: string;
  generatedBy: string;
  period: { start: string; end: string };
  summary: {
    totalTransfers: number;
    pregnancyRate: number;
    calvingRate: number;
    complications: number;
    averageQualityScore: number;
  };
  analytics: TransferAnalytics;
  recommendations: string[];
  attachments: string[];
}

export interface QualityMetrics {
  embryoSurvivalRate: number;
  transferSuccessRate: number;
  pregnancyMaintenanceRate: number;
  calvingSuccessRate: number;
  complicationRate: number;
  averageTransferDuration: number;
  recipientReadinessScore: number;
  techniqueConsistency: number;
  equipmentReliability: number;
  protocolAdherence: number;
}

class EmbryoTransferService {
  private baseUrl = '/api/reproduction/embryo-transfers';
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

  // Transfer Procedure Management
  async createTransferProcedure(procedure: Omit<EmbryoTransferProcedure, 'id' | 'createdAt' | 'updatedAt'>): Promise<EmbryoTransferProcedure> {
    const result = await this.apiCall<EmbryoTransferProcedure>('/procedures', {
      method: 'POST',
      body: JSON.stringify(procedure),
    });
    this.cache.clear();
    return result;
  }

  async getTransferProcedures(filter?: {
    recipientId?: string;
    donorId?: string;
    dateRange?: { start: string; end: string };
    status?: TransferStatus;
    method?: TransferMethod;
  }): Promise<EmbryoTransferProcedure[]> {
    const cacheKey = this.getCacheKey('getTransferProcedures', filter);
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

    const result = await this.apiCall<EmbryoTransferProcedure[]>(`/procedures?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getTransferProcedureById(id: string): Promise<EmbryoTransferProcedure> {
    const cacheKey = this.getCacheKey('getTransferProcedureById', { id });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<EmbryoTransferProcedure>(`/procedures/${id}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async updateTransferProcedure(id: string, updates: Partial<EmbryoTransferProcedure>): Promise<EmbryoTransferProcedure> {
    const result = await this.apiCall<EmbryoTransferProcedure>(`/procedures/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    this.cache.clear();
    return result;
  }

  async deleteTransferProcedure(id: string): Promise<void> {
    await this.apiCall<void>(`/procedures/${id}`, { method: 'DELETE' });
    this.cache.clear();
  }

  // Recipient Management
  async evaluateRecipient(recipientId: string): Promise<{
    readinessScore: number;
    recommendations: string[];
    contraindications: string[];
    synchronizationRequired: boolean;
    estimatedOptimalDate: string;
  }> {
    const cacheKey = this.getCacheKey('evaluateRecipient', { recipientId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<{
      readinessScore: number;
      recommendations: string[];
      contraindications: string[];
      synchronizationRequired: boolean;
      estimatedOptimalDate: string;
    }>(`/recipients/${recipientId}/evaluate`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getRecipientHistory(recipientId: string): Promise<{
    transfers: EmbryoTransferProcedure[];
    pregnancies: number;
    calvings: number;
    complications: string[];
    averageSuccessRate: number;
  }> {
    const cacheKey = this.getCacheKey('getRecipientHistory', { recipientId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<{
      transfers: EmbryoTransferProcedure[];
      pregnancies: number;
      calvings: number;
      complications: string[];
      averageSuccessRate: number;
    }>(`/recipients/${recipientId}/history`);
    this.setCache(cacheKey, result);
    return result;
  }

  async createSynchronizationProtocol(protocol: Omit<SynchronizationProtocol, 'id'>): Promise<SynchronizationProtocol> {
    const result = await this.apiCall<SynchronizationProtocol>('/synchronization', {
      method: 'POST',
      body: JSON.stringify(protocol),
    });
    this.cache.clear();
    return result;
  }

  async getSynchronizationProtocols(recipientId?: string): Promise<SynchronizationProtocol[]> {
    const cacheKey = this.getCacheKey('getSynchronizationProtocols', { recipientId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = recipientId ? `?recipientId=${recipientId}` : '';
    const result = await this.apiCall<SynchronizationProtocol[]>(`/synchronization${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Pregnancy Monitoring
  async recordPregnancyCheck(transferId: string, check: Omit<PregnancyCheck, 'id'>): Promise<PregnancyCheck> {
    const result = await this.apiCall<PregnancyCheck>(`/procedures/${transferId}/pregnancy-checks`, {
      method: 'POST',
      body: JSON.stringify(check),
    });
    this.cache.clear();
    return result;
  }

  async getPregnancyChecks(transferId: string): Promise<PregnancyCheck[]> {
    const cacheKey = this.getCacheKey('getPregnancyChecks', { transferId });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<PregnancyCheck[]>(`/procedures/${transferId}/pregnancy-checks`);
    this.setCache(cacheKey, result);
    return result;
  }

  async updatePregnancyStatus(transferId: string, status: PregnancyStatus, notes?: string): Promise<void> {
    await this.apiCall<void>(`/procedures/${transferId}/pregnancy-status`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    });
    this.cache.clear();
  }

  // Birth and Calving Management
  async recordBirthOutcome(transferId: string, outcome: Omit<BirthOutcome, 'id'>): Promise<BirthOutcome> {
    const result = await this.apiCall<BirthOutcome>(`/procedures/${transferId}/birth`, {
      method: 'POST',
      body: JSON.stringify(outcome),
    });
    this.cache.clear();
    return result;
  }

  async recordCalving(transferId: string, calving: Omit<CalvingRecord, 'id'>): Promise<CalvingRecord> {
    const result = await this.apiCall<CalvingRecord>(`/procedures/${transferId}/calving`, {
      method: 'POST',
      body: JSON.stringify(calving),
    });
    this.cache.clear();
    return result;
  }

  // Analytics and Reporting
  async getTransferAnalytics(filter?: {
    dateRange?: { start: string; end: string };
    technician?: string;
    method?: TransferMethod;
  }): Promise<TransferAnalytics> {
    const cacheKey = this.getCacheKey('getTransferAnalytics', filter);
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

    const result = await this.apiCall<TransferAnalytics>(`/analytics?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async generateTransferReport(
    reportType: TransferReport['reportType'],
    period: { start: string; end: string },
    generatedBy: string
  ): Promise<TransferReport> {
    const result = await this.apiCall<TransferReport>('/reports', {
      method: 'POST',
      body: JSON.stringify({ reportType, period, generatedBy }),
    });
    return result;
  }

  async getQualityMetrics(dateRange?: { start: string; end: string }): Promise<QualityMetrics> {
    const cacheKey = this.getCacheKey('getQualityMetrics', dateRange);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const params = dateRange ? `?start=${dateRange.start}&end=${dateRange.end}` : '';
    const result = await this.apiCall<QualityMetrics>(`/quality-metrics${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Scheduling and Notifications
  async getScheduledTransfers(date: string): Promise<EmbryoTransferProcedure[]> {
    const cacheKey = this.getCacheKey('getScheduledTransfers', { date });
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<EmbryoTransferProcedure[]>(`/schedule/${date}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async getUpcomingPregnancyChecks(dateRange: { start: string; end: string }): Promise<{
    transferId: string;
    recipientId: string;
    checkType: string;
    scheduledDate: string;
    daysSinceTransfer: number;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
  }[]> {
    const cacheKey = this.getCacheKey('getUpcomingPregnancyChecks', dateRange);
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.apiCall<{
      transferId: string;
      recipientId: string;
      checkType: string;
      scheduledDate: string;
      daysSinceTransfer: number;
      priority: 'LOW' | 'MEDIUM' | 'HIGH';
    }[]>(`/pregnancy-checks/upcoming?start=${dateRange.start}&end=${dateRange.end}`);
    this.setCache(cacheKey, result);
    return result;
  }

  // Embryo Management
  async getAvailableEmbryos(filter?: {
    grade?: EmbryoGrade;
    stage?: string;
    donorId?: string;
    collectionDate?: string;
  }): Promise<{
    id: string;
    grade: EmbryoGrade;
    stage: string;
    donorId: string;
    collectionDate: string;
    viability: number;
    morphologyScore: number;
    available: boolean;
  }[]> {
    const cacheKey = this.getCacheKey('getAvailableEmbryos', filter);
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

    const result = await this.apiCall<{
      id: string;
      grade: EmbryoGrade;
      stage: string;
      donorId: string;
      collectionDate: string;
      viability: number;
      morphologyScore: number;
      available: boolean;
    }[]>(`/embryos/available?${params}`);
    this.setCache(cacheKey, result);
    return result;
  }

  async reserveEmbryo(embryoId: string, reservedBy: string, reservedFor: string): Promise<void> {
    await this.apiCall<void>(`/embryos/${embryoId}/reserve`, {
      method: 'POST',
      body: JSON.stringify({ reservedBy, reservedFor }),
    });
    this.cache.clear();
  }

  async releaseEmbryo(embryoId: string): Promise<void> {
    await this.apiCall<void>(`/embryos/${embryoId}/release`, {
      method: 'POST',
    });
    this.cache.clear();
  }

  // Mock Data for Development
  async getMockData(): Promise<{
    procedures: EmbryoTransferProcedure[];
    analytics: TransferAnalytics;
    qualityMetrics: QualityMetrics;
  }> {
    const now = new Date();
    const mockProcedure: EmbryoTransferProcedure = {
      id: 'transfer-001',
      transferId: 'TF-2025-001',
      embryoId: 'EMB-2025-001',
      recipientId: 'REC-2025-001',
      donorId: 'DON-2025-001',
      sireId: 'SIRE-2025-001',
      transferDate: now.toISOString(),
      transferMethod: 'TRANSCERVICAL',
      embryoGrade: 'GRADE_A',
      embryoStage: 'BLASTOCYST',
      procedureDetails: {
        anesthesiaType: 'EPIDURAL',
        transferDevice: 'CATHETER',
        cervicalDilatation: false,
        uterinePosition: 'IPSILATERAL',
        embryoPlacement: 'UTERINE_HORN',
        fluidVolume: 0.5,
        transferDuration: 15,
        complications: [],
        qualityScore: 9,
        confidence: 0.95,
      },
      recipientPreparation: {
        synchronizationProtocol: {
          id: 'sync-001',
          protocolName: 'Ovsynch',
          startDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: now.toISOString(),
          medications: [],
          expectedEstrus: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          synchronizationSuccess: true,
          notes: 'Successful synchronization',
        },
        bodyConditionScore: 7,
        reproductiveStatus: 'DIESTRUS',
        lastExamination: {
          date: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
          findings: ['Normal reproductive tract'],
          clPresence: 'RIGHT',
          uterineScore: 8,
          cervicalScore: 7,
        },
        medications: [],
        readinessScore: 9,
        riskFactors: [],
        contraindications: [],
      },
      transferOutcome: {
        immediate: {
          success: true,
          embryoRetained: true,
          bleeding: 'MINIMAL',
          cervicalTear: false,
          uterineContraction: false,
          animalResponse: 'CALM',
        },
        shortTerm: {},
        longTerm: {
          finalPregnancyStatus: 'PREGNANT',
          conception: true,
        },
      },
      followUpSchedule: {
        pregnancyChecks: {
          day7: { 
            scheduled: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            result: 'POSITIVE'
          },
          day14: { 
            scheduled: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString()
          },
          day30: { 
            scheduled: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
          },
          day45: { 
            scheduled: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString()
          },
          day60: { 
            scheduled: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString()
          },
          day90: { 
            scheduled: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString()
          },
        },
        additionalChecks: [],
        alerts: [],
      },
      status: 'COMPLETED',
      performedBy: 'Dr. Smith',
      assistedBy: 'Tech Johnson',
      notes: 'Successful transfer with excellent embryo quality',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    const mockAnalytics: TransferAnalytics = {
      totalTransfers: 156,
      successRate: 78.5,
      pregnancyRate: 67.3,
      calvingRate: 89.2,
      averageGestationLength: 283,
      embryoGradeDistribution: {
        'GRADE_A': 45,
        'GRADE_B': 67,
        'GRADE_C': 33,
        'GRADE_D': 11,
      },
      methodSuccessRates: {
        'TRANSCERVICAL': 82.1,
        'SURGICAL': 76.8,
        'LAPAROSCOPIC': 74.2,
      },
      recipientAgeGroups: {
        '2-3 years': 23,
        '4-5 years': 45,
        '6-7 years': 67,
        '8+ years': 21,
      },
      monthlyTrends: [
        { month: 'Jan', transfers: 12, pregnancies: 8, calvings: 7 },
        { month: 'Feb', transfers: 15, pregnancies: 11, calvings: 9 },
        { month: 'Mar', transfers: 18, pregnancies: 13, calvings: 11 },
      ],
      topPerformingTechnicians: [
        { id: 'tech-001', name: 'Dr. Smith', transfers: 45, successRate: 84.4 },
        { id: 'tech-002', name: 'Dr. Johnson', transfers: 38, successRate: 81.6 },
      ],
    };

    const mockQualityMetrics: QualityMetrics = {
      embryoSurvivalRate: 94.2,
      transferSuccessRate: 78.5,
      pregnancyMaintenanceRate: 91.7,
      calvingSuccessRate: 89.2,
      complicationRate: 5.8,
      averageTransferDuration: 18.5,
      recipientReadinessScore: 8.1,
      techniqueConsistency: 92.3,
      equipmentReliability: 97.8,
      protocolAdherence: 95.6,
    };

    return {
      procedures: [mockProcedure],
      analytics: mockAnalytics,
      qualityMetrics: mockQualityMetrics,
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

export const embryoTransferService = new EmbryoTransferService();
export default embryoTransferService; 
