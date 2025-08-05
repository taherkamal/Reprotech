// Enhanced Biobank Types for Freezing & Storage Module
// Phase 1: Foundation & Architecture

import { Sample } from '../../sample-management/types/sampleTypes';

// ===== FREEZING WORKFLOW TYPES =====

export interface FreezingSession {
  id: string;
  sessionId: string; // Auto-generated FS-YYYY-NNNN
  sessionDate: string;
  technicianId: string;
  technicianName: string;
  sampleType: 'semen' | 'oocyte' | 'embryo' | 'fibroblast';
  protocolId: string;
  protocolName: string;
  batchSize: number;
  parentAnimalIds: string[];
  parentAnimalNames: string[];
  donorId?: string;
  donorName?: string;
  sireId?: string;
  sireName?: string;
  collectionDate: string;
  collectionMethod: string;
  storageLocationId: string;
  storageLocationName: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  qualityScores: {
    preFreezing?: number;
    postFreezing?: number;
    overall: number;
  };
  freezingDetails: {
    volumeCollected: number; // mL
    dilutionRatio: string; // e.g., "1:1", "1:2"
    finalVolume: number; // mL after dilution
    cryoprotectant: string;
    extender: string;
    finalConcentration?: number; // cells/mL
    freezingMethod: 'slow_freezing' | 'vitrification' | 'controlled_rate';
    coolingRate?: string; // e.g., "-1°C/min"
    finalTemperature: number; // -196°C
  };
  containerDetails: {
    containerType: 'straw_0.25ml' | 'straw_0.5ml' | 'vial_1ml' | 'vial_2ml' | 'cryotube' | 'goblet';
    volumePerUnit: number; // mL per straw/vial
    unitsToFreeze: number;
    batchCount: number;
  };
  unitsGenerated: FreezingUnit[];
  qrCodesGenerated: boolean;
  labelsGenerated: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FreezingUnit {
  id: string;
  unitId: string; // Auto-generated unique ID per unit
  freezingSessionId: string;
  sampleId: string; // Links to Sample Management
  unitNumber: number; // Sequential number within batch
  storagePosition: string; // e.g., "Tank-A-Canister-3-Goblet-5-Straw-15"
  containerType: 'straw_0.25ml' | 'straw_0.5ml' | 'vial_1ml' | 'vial_2ml' | 'cryotube' | 'goblet';
  volumeML: number;
  concentration?: number;
  qualityScore: number;
  viabilityStatus: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
  status: 'frozen' | 'thawed' | 'used' | 'transferred' | 'discarded';
  qrCode: string;
  labelPrinted: boolean;
  usageHistory: UnitUsageRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface UnitUsageRecord {
  id: string;
  unitId: string;
  usageDate: string;
  usageType: 'IVF' | 'ICSI' | 'ET' | 'AI' | 'research' | 'quality_control' | 'discard';
  recipientId?: string;
  recipientName?: string;
  procedureId?: string;
  procedureName?: string;
  technicianId: string;
  technicianName: string;
  thawingProtocolId?: string;
  thawingProtocolName?: string;
  postThawQuality?: {
    motility?: number;
    viability?: number;
    morphology?: number;
    concentration?: number;
  };
  outcome?: {
    successful: boolean;
    pregnancyAchieved?: boolean;
    notes?: string;
  };
  notes?: string;
  createdAt: string;
}

// ===== PROTOCOL MANAGEMENT TYPES =====

export interface FreezingProtocol {
  id: string;
  protocolName: string;
  version: string;
  sampleTypes: ('semen' | 'oocyte' | 'embryo' | 'fibroblast')[];
  species: string[];
  description: string;
  steps: ProtocolStep[];
  materials: ProtocolMaterial[];
  expectedOutcome: {
    survivalRate: number; // percentage
    pregnancyRate?: number; // percentage
    qualityScore: number; // 1-10
  };
  actualPerformance: {
    usageCount: number;
    averageSurvivalRate: number;
    averagePregnancyRate?: number;
    averageQualityScore: number;
    lastUpdated: string;
  };
  temperatureProfile: {
    startTemp: number;
    endTemp: number;
    coolingRate: string;
    equilibrationTime: number; // minutes
    holdingTime: number; // minutes
  };
  createdBy: string;
  createdByName: string;
  isActive: boolean;
  isRecommended: boolean;
  category: 'freezing' | 'thawing' | 'culture' | 'research';
  createdAt: string;
  updatedAt: string;
}

export interface ProtocolStep {
  stepNumber: number;
  stepName: string;
  description: string;
  duration: number; // minutes
  temperature?: number; // °C
  conditions: string;
  criticalPoint: boolean;
  notes?: string;
}

export interface ProtocolMaterial {
  materialName: string;
  quantity: string;
  unit: string;
  supplier?: string;
  catalogNumber?: string;
  expiryRequired: boolean;
  notes?: string;
}

// ===== STORAGE LAYOUT TYPES =====

export interface StorageLayout {
  id: string;
  layoutName: string;
  tankId: string;
  tankNumber: string;
  facilityLocation: string;
  configuration: StorageConfiguration;
  capacityPerLevel: {
    canistersPerTank: number;
    gobletsPerCanister: number;
    unitsPerGoblet: number;
    totalCapacity: number;
  };
  currentOccupancy: {
    unitsStored: number;
    utilizationPercentage: number;
    availablePositions: number;
  };
  visualMap: LayoutVisualMap;
  createdBy: string;
  createdByName: string;
  isActive: boolean;
  isTemplate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StorageConfiguration {
  tankType: 'LN2' | 'mechanical_freezer' | 'refrigerator';
  levels: StorageLevel[];
  naming: {
    tankPrefix: string;
    canisterPrefix: string;
    gobletPrefix: string;
    positionPrefix: string;
  };
  rules: {
    maxUnitsPerGoblet: number;
    allowMixedSampleTypes: boolean;
    reservedPositions: string[];
  };
}

export interface StorageLevel {
  levelNumber: number;
  levelName: string;
  canisters: StorageCanister[];
}

export interface StorageCanister {
  canisterNumber: number;
  canisterName: string;
  goblets: StorageGoblet[];
  isActive: boolean;
  maintenanceDate?: string;
}

export interface StorageGoblet {
  gobletNumber: number;
  gobletName: string;
  positions: StoragePosition[];
  capacity: number;
  currentOccupancy: number;
  sampleTypesAllowed: ('semen' | 'oocyte' | 'embryo' | 'fibroblast')[];
  temperatureZone: string;
  status: 'available' | 'partial' | 'full' | 'reserved' | 'maintenance';
}

export interface StoragePosition {
  positionNumber: number;
  positionName: string;
  fullAddress: string; // e.g., "Tank-A-Canister-3-Goblet-5-Position-15"
  isOccupied: boolean;
  unitId?: string;
  sampleType?: string;
  assignedDate?: string;
  reservedFor?: string;
  notes?: string;
}

export interface LayoutVisualMap {
  tankDimensions: {
    width: number;
    height: number;
    depth: number;
  };
  canisterPositions: CanisterPosition[];
  colorCoding: {
    available: string;
    occupied: string;
    reserved: string;
    maintenance: string;
  };
  visualStyle: '2D' | '3D' | 'schematic';
}

export interface CanisterPosition {
  canisterNumber: number;
  x: number;
  y: number;
  z?: number;
  rotation?: number;
  gobletLayout: GobletPosition[];
}

export interface GobletPosition {
  gobletNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  positionGrid: number[][]; // 2D array representing position layout
}

export interface StorageOccupancy {
  layoutId: string;
  totalCapacity: number;
  occupiedPositions: number;
  availablePositions: number;
  utilizationPercentage: number;
  lastUpdated: string;
  occupancyByContainer: Array<{
    containerId: string;
    containerType: string;
    capacity: number;
    occupied: number;
    utilizationPercentage: number;
    status: string;
  }>;
}

// ===== THAWING WORKFLOW TYPES =====

export interface ThawingSession {
  id: string;
  sessionId: string; // Auto-generated TS-YYYY-NNNN
  sessionDate: string;
  technicianId: string;
  technicianName: string;
  unitsToThaw: string[]; // Array of FreezingUnit IDs
  unitsThawed: ThawedUnit[];
  thawingProtocolId: string;
  thawingProtocolName: string;
  usageType: 'IVF' | 'ICSI' | 'ET' | 'AI' | 'research' | 'quality_control';
  recipientAssignments: RecipientAssignment[];
  qualityAssessment: ThawingQualityAssessment;
  outcomes: ThawingOutcome[];
  status: 'planning' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ThawedUnit {
  unitId: string;
  originalFreezingSessionId: string;
  thawingTime: string;
  thawingDuration: number; // minutes
  postThawVolume: number; // mL
  recoveryRate: number; // percentage
  qualityScores: {
    motility?: number;
    viability?: number;
    morphology?: number;
    concentration?: number;
  };
  usageAssigned: boolean;
  procedureId?: string;
  discarded: boolean;
  discardReason?: string;
}

export interface RecipientAssignment {
  recipientId: string;
  recipientName: string;
  animalType: 'donor' | 'recipient';
  species: string;
  unitsAssigned: string[];
  procedureScheduled: string;
  procedureType: string;
  notes?: string;
}

export interface ThawingQualityAssessment {
  overallSuccess: boolean;
  averageRecoveryRate: number;
  averageViability: number;
  averageMotility?: number;
  unitsLost: number;
  unitsDiscarded: number;
  qualityNotes?: string;
}

export interface ThawingOutcome {
  unitId: string;
  procedureCompleted: boolean;
  procedureDate?: string;
  procedureType: string;
  recipientId?: string;
  success: boolean;
  pregnancyAchieved?: boolean;
  followUpRequired: boolean;
  followUpDate?: string;
  outcomeNotes?: string;
}

// ===== ANALYTICS & REPORTING TYPES =====

export interface BiobankAnalytics {
  timeRange: {
    startDate: string;
    endDate: string;
    period: 'week' | 'month' | 'quarter' | 'year';
  };
  summaryMetrics: BiobankSummaryMetrics;
  protocolPerformance: ProtocolPerformance[];
  storageUtilization: StorageUtilizationAnalytics;
  usageAnalytics: UsageAnalytics;
  qualityTrends: QualityTrends;
  complianceMetrics: ComplianceMetrics;
  recommendations: AnalyticsRecommendation[];
  generatedAt: string;
}

export interface BiobankSummaryMetrics {
  totalFreezingSessions: number;
  totalUnitsGenerated: number;
  totalUnitsUsed: number;
  totalUnitsRemaining: number;
  averageSessionSize: number;
  averageQualityScore: number;
  overallSuccessRate: number;
  storageUtilizationRate: number;
  costPerUnit: number;
  costPerSuccessfulOutcome: number;
}

export interface ProtocolPerformance {
  protocolId: string;
  protocolName: string;
  usageCount: number;
  successRate: number;
  averageQualityScore: number;
  averageRecoveryRate: number;
  pregnancyRate?: number;
  costEfficiency: number;
  trend: 'improving' | 'declining' | 'stable';
  recommendation: string;
}

export interface StorageUtilizationAnalytics {
  totalCapacity: number;
  currentOccupancy: number;
  utilizationRate: number;
  capacityByType: {
    semen: { stored: number; capacity: number };
    oocyte: { stored: number; capacity: number };
    embryo: { stored: number; capacity: number };
    fibroblast: { stored: number; capacity: number };
  };
  tankUtilization: TankUtilization[];
  projectedCapacity: {
    daysToFull: number;
    recommendedAction: string;
  };
}

export interface TankUtilization {
  tankId: string;
  tankNumber: string;
  capacity: number;
  currentOccupancy: number;
  utilizationRate: number;
  status: 'optimal' | 'high' | 'critical' | 'maintenance';
  lastMaintenance: string;
  nextMaintenance: string;
}

export interface UsageAnalytics {
  totalUsageEvents: number;
  usageByType: {
    IVF: number;
    ICSI: number;
    ET: number;
    AI: number;
    research: number;
    quality_control: number;
  };
  usageSuccessRates: {
    IVF: number;
    ICSI: number;
    ET: number;
    AI: number;
    research: number;
    quality_control: number;
  };
  monthlyUsageTrends: MonthlyUsageTrend[];
  topPerformingDonors: DonorPerformance[];
  topPerformingTechnicians: TechnicianPerformance[];
}

export interface MonthlyUsageTrend {
  month: string;
  totalUsage: number;
  successRate: number;
  averageQuality: number;
  costPerUnit: number;
}

export interface DonorPerformance {
  donorId: string;
  donorName: string;
  totalUnitsGenerated: number;
  totalUnitsUsed: number;
  successRate: number;
  averageQuality: number;
  pregnancyRate?: number;
  recommendation: string;
}

export interface TechnicianPerformance {
  technicianId: string;
  technicianName: string;
  totalSessions: number;
  averageQuality: number;
  successRate: number;
  efficiency: number;
  recommendation: string;
}

export interface QualityTrends {
  overallTrend: 'improving' | 'declining' | 'stable';
  averageQualityByMonth: MonthlyQualityData[];
  qualityByProtocol: ProtocolQualityData[];
  qualityBySampleType: SampleTypeQualityData[];
  qualityByTechnician: TechnicianQualityData[];
}

export interface MonthlyQualityData {
  month: string;
  averageQuality: number;
  sampleCount: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ProtocolQualityData {
  protocolId: string;
  protocolName: string;
  averageQuality: number;
  sampleCount: number;
  trend: 'up' | 'down' | 'stable';
}

export interface SampleTypeQualityData {
  sampleType: string;
  averageQuality: number;
  sampleCount: number;
  trend: 'up' | 'down' | 'stable';
}

export interface TechnicianQualityData {
  technicianId: string;
  technicianName: string;
  averageQuality: number;
  sampleCount: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ComplianceMetrics {
  temperatureCompliance: {
    totalReadings: number;
    withinRange: number;
    complianceRate: number;
    violations: TemperatureViolation[];
  };
  chainOfCustody: {
    totalTransfers: number;
    properlyDocumented: number;
    documentationRate: number;
    violations: CustodyViolation[];
  };
  protocolCompliance: {
    totalProcedures: number;
    protocolFollowed: number;
    complianceRate: number;
    deviations: ProtocolDeviation[];
  };
  auditTrail: {
    totalActions: number;
    properlyLogged: number;
    loggingRate: number;
    missingEntries: number;
  };
}

export interface TemperatureViolation {
  tankId: string;
  tankNumber: string;
  violationDate: string;
  temperature: number;
  expectedRange: string;
  duration: number; // minutes
  samplesAffected: number;
  actionTaken: string;
  resolved: boolean;
}

export interface CustodyViolation {
  transferId: string;
  violationDate: string;
  violationType: string;
  description: string;
  samplesAffected: number;
  actionTaken: string;
  resolved: boolean;
}

export interface ProtocolDeviation {
  sessionId: string;
  deviationDate: string;
  protocolId: string;
  deviationType: string;
  description: string;
  samplesAffected: number;
  justification: string;
  approved: boolean;
  approvedBy?: string;
}

export interface AnalyticsRecommendation {
  category: 'protocol' | 'storage' | 'quality' | 'efficiency' | 'compliance';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  actionRequired: string;
  estimatedBenefit: string;
  implementationEffort: 'low' | 'medium' | 'high';
  deadline?: string;
}

// ===== FORM AND UI TYPES =====

export interface FreezingFormData {
  sessionDate: string;
  technicianId: string;
  sampleType: 'semen' | 'oocyte' | 'embryo' | 'fibroblast';
  protocolId: string;
  parentAnimalIds: string[];
  donorId?: string;
  sireId?: string;
  collectionDate: string;
  collectionMethod: string;
  volumeCollected: number;
  dilutionRatio: string;
  cryoprotectant: string;
  extender: string;
  containerType: string;
  volumePerUnit: number;
  unitsToFreeze: number;
  storageLocationId: string;
  notes?: string;
}

export interface ThawingFormData {
  sessionDate: string;
  technicianId: string;
  unitIds: string[];
  thawingProtocolId: string;
  usageType: 'IVF' | 'ICSI' | 'ET' | 'AI' | 'research' | 'quality_control';
  recipientAssignments: {
    recipientId: string;
    unitIds: string[];
    procedureType: string;
    procedureDate: string;
  }[];
  notes?: string;
}

export interface ProtocolFormData {
  protocolName: string;
  sampleTypes: string[];
  species: string[];
  description: string;
  category: 'freezing' | 'thawing' | 'culture' | 'research';
  steps: {
    stepName: string;
    description: string;
    duration: number;
    temperature?: number;
    conditions: string;
  }[];
  materials: {
    materialName: string;
    quantity: string;
    unit: string;
    supplier?: string;
  }[];
  temperatureProfile: {
    startTemp: number;
    endTemp: number;
    coolingRate: string;
    equilibrationTime: number;
    holdingTime: number;
  };
}

export interface StorageLayoutFormData {
  layoutName: string;
  tankId: string;
  facilityLocation: string;
  tankType: 'LN2' | 'mechanical_freezer' | 'refrigerator';
  canistersPerTank: number;
  gobletsPerCanister: number;
  unitsPerGoblet: number;
  allowMixedSampleTypes: boolean;
  visualStyle: '2D' | '3D' | 'schematic';
}

// ===== SEARCH AND FILTER TYPES =====

export interface BiobankSearchFilters {
  searchTerm: string;
  sampleType: string;
  status: string;
  dateFrom: string;
  dateTo: string;
  protocolId: string;
  technicianId: string;
  storageLocation: string;
  qualityRange: {
    min: number;
    max: number;
  };
  usageType: string;
  donorId: string;
  recipientId: string;
}

export interface BiobankSortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

// ===== API RESPONSE TYPES =====

export interface BiobankApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===== EXPORT TYPES =====

export interface BiobankExportData {
  exportType: 'sessions' | 'units' | 'protocols' | 'analytics' | 'compliance';
  format: 'csv' | 'xlsx' | 'pdf' | 'json';
  filters: BiobankSearchFilters;
  data: any[];
  metadata: {
    generatedAt: string;
    generatedBy: string;
    totalRecords: number;
    exportParams: any;
  };
}

// ===== NOTIFICATION TYPES =====

export interface BiobankNotification {
  id: string;
  type: 'temperature_alert' | 'capacity_warning' | 'protocol_update' | 'session_complete' | 'usage_reminder';
  severity: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: string;
  expiresAt?: string;
} 