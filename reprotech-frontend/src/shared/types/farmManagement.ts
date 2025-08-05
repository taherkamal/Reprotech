// Farm Management System Types
// Enhanced with 4-level hierarchy: Farm → Facility → Yard → Pen

export type FarmType = 'FATTENING' | 'MILKING' | 'BREEDING' | 'QUARANTINE' | 'MIXED';
export type FacilityType = 'MILKING_PARLOR' | 'FATTENING_BARN' | 'BREEDING_FACILITY' | 'QUARANTINE_FACILITY' | 'MATERNITY_BARN' | 'FEED_STORAGE' | 'VETERINARY_CLINIC';
export type YardType = 'FATTENING' | 'MILKING' | 'BREEDING' | 'HOLDING' | 'QUARANTINE' | 'SICK_BAY' | 'MATERNITY';
export type PenType = 'INDIVIDUAL' | 'GROUP' | 'ISOLATION' | 'MATERNITY' | 'FEEDING';
export type AnimalAssignmentStatus = 'ASSIGNED' | 'TRANSFERRED' | 'SOLD' | 'DECEASED' | 'RETIRED';
export type TransferType = 'INTERNAL' | 'EXTERNAL' | 'FARM_TO_FARM' | 'YARD_TO_YARD' | 'SALE' | 'SLAUGHTER';

// ============================================================================
// ENHANCED HIERARCHY INTERFACES
// ============================================================================

export interface Facility {
  id: string;
  facilityId: string;                 // Unique facility identifier (FC-YYYY-XXX)
  name: string;
  farmId: string;
  facilityType: FacilityType;
  description?: string;
  
  // Capacity and specifications
  totalCapacity: number;
  currentOccupancy: number;
  maxCapacityPerSpecies: {
    [species: string]: number;
  };
  
  // Physical specifications
  area: number;                       // Square meters
  dimensions: {
    length: number;
    width: number;
    height?: number;
  };
  
  // Operational details
  operationalStatus: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'RENOVATION';
  managerId: string;
  managerName: string;
  
  // Environmental systems
  environmentalSystems: {
    climateControl: boolean;
    automaticFeeding: boolean;
    automaticWatering: boolean;
    ventilationSystem: string;
    lightingSystem: string;
    securitySystem: boolean;
  };
  
  // Maintenance and compliance
  lastInspectionDate: string;
  nextInspectionDate: string;
  complianceCertifications: string[];
  maintenanceSchedule: MaintenanceRecord[];
  
  // System metadata
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  notes?: string;
}

export interface Pen {
  id: string;
  penId: string;                      // Unique pen identifier (PN-YYYY-XXX)
  name: string;
  yardId: string;
  penType: PenType;
  description?: string;
  
  // Capacity management
  capacity: number;
  currentOccupancy: number;
  recommendedSpecies: string[];
  maxAnimalsPerSpecies: {
    [species: string]: number;
  };
  
  // Physical specifications
  area: number;                       // Square meters
  dimensions: {
    length: number;
    width: number;
    fencing: string;
    flooring: string;
    drainage: boolean;
  };
  
  // Feeding and watering
  feedingStations: number;
  wateringSystems: WaterSystem[];
  feedingSchedule: FeedingSchedule[];
  
  // Environmental monitoring
  environmentalConditions: {
    temperature: {
      min: number;
      max: number;
      current?: number;
      lastRecorded?: string;
    };
    humidity: {
      min: number;
      max: number;
      current?: number;
      lastRecorded?: string;
    };
    airQuality: {
      co2Level?: number;
      ammoniaLevel?: number;
      dustLevel?: number;
      lastMeasured?: string;
    };
  };
  
  // Health and safety
  quarantineCapability: boolean;
  isolationCapability: boolean;
  emergencyAccess: boolean;
  healthMonitoringEquipment: string[];
  
  // System metadata
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  lastCleaned?: string;
  nextMaintenanceDate?: string;
  notes?: string;
}

export interface MaintenanceRecord {
  id: string;
  maintenanceType: 'ROUTINE' | 'PREVENTIVE' | 'CORRECTIVE' | 'EMERGENCY';
  description: string;
  scheduledDate: string;
  completedDate?: string;
  technician: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  cost?: number;
  notes?: string;
}

// ============================================================================
// ENHANCED ANIMAL ASSIGNMENT WITH FULL HIERARCHY
// ============================================================================

export interface EnhancedAnimalAssignment {
  id: string;
  animalId: string;
  animalName: string;
  animalInternalNumber: string;
  species: string;
  
  // Full hierarchy assignment
  farmId: string;
  farmName: string;
  facilityId: string;
  facilityName: string;
  yardId: string;
  yardName: string;
  penId: string;
  penName: string;
  
  // Assignment details
  assignmentDate: string;
  expectedDuration?: number;          // Days
  assignmentPurpose: 'FATTENING' | 'MILKING' | 'BREEDING' | 'QUARANTINE' | 'RECOVERY' | 'HOLDING';
  managementPlan: AnimalManagementPlan;
  
  // Status and workflow
  status: AnimalAssignmentStatus;
  removalDate?: string;
  removalReason?: string;
  transferHistory: AnimalTransfer[];
  
  // Performance and monitoring
  performanceMetrics: AnimalPerformanceMetrics;
  dailyObservations: DailyObservation[];
  
  // System metadata
  assignedBy: string;
  assignedByName: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface DailyObservation {
  id: string;
  observationDate: string;
  observationType: 'HEALTH' | 'BEHAVIOR' | 'FEEDING' | 'WEIGHT' | 'MILK' | 'BREEDING';
  observation: string;
  observer: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  actionTaken?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
}

// ============================================================================
// SPECIES-SPECIFIC KPI CONFIGURATIONS
// ============================================================================

export interface SpeciesKPIConfig {
  species: string;
  fattening: {
    targetDailyGain: number;          // kg/day
    targetMonthlyGain: number;        // kg/month
    feedConversionTarget: number;     // FCR target
    marketWeightTarget: number;       // kg
    optimalSellingAge: number;        // months
  };
  milking: {
    targetDailyYield: number;         // liters/day
    lactationDuration: number;        // days
    qualityStandards: {
      somaticCellCount: number;       // cells/ml
      bacterialCount: number;         // cfu/ml
      proteinContent: number;         // %
      fatContent: number;             // %
    };
  };
  breeding: {
    breedingAge: number;              // months
    gestationPeriod: number;          // days
    calvingInterval: number;          // days
    expectedOffspring: number;        // per year
  };
}

export const SPECIES_KPI_CONFIGS: Record<string, SpeciesKPIConfig> = {
  'CAMEL': {
    species: 'CAMEL',
    fattening: {
      targetDailyGain: 1.0,           // 20-40kg/month ≈ 0.7-1.3kg/day
      targetMonthlyGain: 30,
      feedConversionTarget: 8.0,
      marketWeightTarget: 500,
      optimalSellingAge: 24
    },
    milking: {
      targetDailyYield: 12,           // 8-15 liters/day
      lactationDuration: 365,
      qualityStandards: {
        somaticCellCount: 400000,
        bacterialCount: 10000,
        proteinContent: 3.5,
        fatContent: 4.0
      }
    },
    breeding: {
      breedingAge: 36,
      gestationPeriod: 390,
      calvingInterval: 730,
      expectedOffspring: 0.5
    }
  },
  'BOVINE': {
    species: 'BOVINE',
    fattening: {
      targetDailyGain: 1.5,           // 1.2-1.8kg/day
      targetMonthlyGain: 45,
      feedConversionTarget: 6.5,
      marketWeightTarget: 600,
      optimalSellingAge: 18
    },
    milking: {
      targetDailyYield: 32,           // 25-40 liters/day
      lactationDuration: 305,
      qualityStandards: {
        somaticCellCount: 400000,
        bacterialCount: 10000,
        proteinContent: 3.2,
        fatContent: 3.5
      }
    },
    breeding: {
      breedingAge: 15,
      gestationPeriod: 283,
      calvingInterval: 365,
      expectedOffspring: 1.0
    }
  },
  'OVINE': {
    species: 'OVINE',
    fattening: {
      targetDailyGain: 0.3,           // 0.2-0.4kg/day
      targetMonthlyGain: 9,
      feedConversionTarget: 5.0,
      marketWeightTarget: 50,
      optimalSellingAge: 8
    },
    milking: {
      targetDailyYield: 2,            // 1-3 liters/day
      lactationDuration: 180,
      qualityStandards: {
        somaticCellCount: 1000000,
        bacterialCount: 15000,
        proteinContent: 5.5,
        fatContent: 6.0
      }
    },
    breeding: {
      breedingAge: 8,
      gestationPeriod: 150,
      calvingInterval: 240,
      expectedOffspring: 1.5
    }
  },
  'CAPRINE': {
    species: 'CAPRINE',
    fattening: {
      targetDailyGain: 0.25,          // 0.2-0.4kg/day
      targetMonthlyGain: 7.5,
      feedConversionTarget: 4.5,
      marketWeightTarget: 35,
      optimalSellingAge: 6
    },
    milking: {
      targetDailyYield: 2.5,          // 1-3 liters/day
      lactationDuration: 200,
      qualityStandards: {
        somaticCellCount: 1500000,
        bacterialCount: 15000,
        proteinContent: 3.0,
        fatContent: 3.5
      }
    },
    breeding: {
      breedingAge: 8,
      gestationPeriod: 150,
      calvingInterval: 210,
      expectedOffspring: 2.0
    }
  }
};

// ============================================================================
// ROLE-BASED ACCESS CONTROL
// ============================================================================

export interface FarmAccessControl {
  userId: string;
  role: 'FARM_MANAGER' | 'FACILITY_MANAGER' | 'YARD_SUPERVISOR' | 'TECHNICIAN' | 'VETERINARIAN' | 'OBSERVER';
  accessLevel: {
    farms: string[];                  // Farm IDs user can access
    facilities: string[];             // Facility IDs user can access
    yards: string[];                  // Yard IDs user can access
    pens: string[];                   // Pen IDs user can access
  };
  permissions: {
    canView: boolean;
    canEdit: boolean;
    canCreate: boolean;
    canDelete: boolean;
    canAssignAnimals: boolean;
    canTransferAnimals: boolean;
    canViewFinancials: boolean;
    canGenerateReports: boolean;
    canManageStaff: boolean;
  };
  specialPermissions: string[];       // Special access codes
  activeFrom: string;
  activeUntil?: string;
  lastLogin?: string;
}

// ============================================================================
// PREDICTIVE ANALYTICS INTERFACES
// ============================================================================

export interface PredictiveAnalytics {
  animalId: string;
  species: string;
  currentAge: number;
  currentWeight: number;
  
  // Yield predictions
  milkYieldForecasting: {
    nextWeekPrediction: number;
    nextMonthPrediction: number;
    lactationTotalPrediction: number;
    peakYieldDate: string;
    dryOffDate: string;
    confidence: number;
  };
  
  // Weight and selling predictions
  weightGainForecasting: {
    expectedMarketWeight: number;
    optimalSellingDate: string;
    expectedSellingPrice: number;
    profitMarginPrediction: number;
    confidence: number;
  };
  
  // Health risk predictions
  healthRiskAssessment: {
    overallRiskScore: number;         // 0-100
    specificRisks: {
      metabolicRisk: number;
      reproductiveRisk: number;
      respiratoryRisk: number;
      digestiveRisk: number;
    };
    recommendedActions: string[];
    nextVetCheckDate: string;
  };
  
  // Breeding predictions
  breedingForecasting?: {
    nextBreedingDate: string;
    expectedConceptionRate: number;
    expectedCalvingDate: string;
    expectedOffspringValue: number;
  };
  
  // Model metadata
  modelVersion: string;
  lastUpdated: string;
  dataQuality: number;               // 0-100
}

// ============================================================================
// COMPLIANCE AND QUALITY CONTROL
// ============================================================================

export interface ComplianceRecord {
  id: string;
  farmId: string;
  facilityId?: string;
  recordType: 'MILK_QUALITY' | 'MEAT_SAFETY' | 'ANIMAL_WELFARE' | 'ENVIRONMENTAL' | 'FEED_SAFETY';
  complianceDate: string;
  inspector: string;
  
  // Test results
  testResults: {
    parameter: string;
    result: number | string;
    unit: string;
    standard: number | string;
    status: 'PASS' | 'FAIL' | 'WARNING';
  }[];
  
  // Overall assessment
  overallStatus: 'COMPLIANT' | 'NON_COMPLIANT' | 'CONDITIONAL';
  score: number;                     // 0-100
  
  // Actions and follow-up
  nonComplianceIssues: string[];
  correctiveActions: string[];
  followUpDate?: string;
  
  // Documentation
  certificateNumber?: string;
  reportUrl?: string;
  notes?: string;
  
  // System metadata
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// EXISTING INTERFACES (ENHANCED)
// ============================================================================

export interface Farm {
  id: string;
  farmId: string;                     // Unique farm identifier (FM-YYYY-XXX)
  name: string;
  location: string;
  farmType: FarmType;
  description?: string;
  
  // Capacity and occupancy
  totalCapacity: number;
  currentOccupancy: number;
  maxCapacityPerSpecies: {
    [species: string]: number;
  };
  
  // Management information
  managerId: string;
  managerName: string;
  supervisorIds: string[];
  
  // Operational details
  establishedDate: string;
  operationalStatus: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'TEMPORARY_CLOSURE';
  
  // Location and facilities
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  facilities: FarmFacility[];
  
  // Performance metrics
  performanceMetrics: FarmPerformanceMetrics;
  
  // Integration with other modules
  linkedCustomers: string[];
  linkedVeterinarians: string[];
  
  // System metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
  notes?: string;
}

export interface FarmFacility {
  id: string;
  name: string;
  facilityType: 'BARN' | 'SHED' | 'MILKING_PARLOR' | 'FEED_STORAGE' | 'WATER_SYSTEM' | 'CLINIC' | 'OFFICE';
  capacity?: number;
  condition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'NEEDS_REPAIR';
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  equipment: FarmEquipment[];
}

export interface FarmEquipment {
  id: string;
  name: string;
  equipmentType: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  maintenanceSchedule?: string;
  operationalStatus: 'OPERATIONAL' | 'MAINTENANCE' | 'BROKEN' | 'RETIRED';
}

export interface Yard {
  id: string;
  yardId: string;                     // Unique yard identifier (YD-YYYY-XXX)
  name: string;
  farmId: string;
  yardType: YardType;
  description?: string;
  
  // Capacity management
  capacity: number;
  currentOccupancy: number;
  speciesRestrictions: string[];      // Which species can be housed here
  
  // Physical specifications
  area: number;                       // Square meters
  dimensions: {
    length: number;
    width: number;
    height?: number;
  };
  
  // Environmental conditions
  environmentalControls: {
    temperature: {
      min: number;
      max: number;
      current?: number;
    };
    humidity: {
      min: number;
      max: number;
      current?: number;
    };
    ventilation: 'NATURAL' | 'MECHANICAL' | 'CLIMATE_CONTROLLED';
  };
  
  // Feeding and watering
  feedingSchedule: FeedingSchedule[];
  waterSystems: WaterSystem[];
  
  // System metadata
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  notes?: string;
}

export interface FeedingSchedule {
  id: string;
  feedType: string;
  feedingTimes: string[];             // Time slots (e.g., "06:00", "12:00", "18:00")
  quantityPerAnimal: number;          // kg or liters
  specialInstructions?: string;
  isActive: boolean;
}

export interface WaterSystem {
  id: string;
  systemType: 'AUTOMATIC' | 'MANUAL' | 'TROUGH' | 'NIPPLE';
  capacity: number;                   // Liters
  qualityLastChecked?: string;
  maintenanceSchedule?: string;
  isOperational: boolean;
}

// ============================================================================
// ANIMAL ASSIGNMENT SYSTEM
// ============================================================================

export interface AnimalAssignment {
  id: string;
  animalId: string;
  animalName: string;
  animalInternalNumber: string;
  species: string;
  
  // Assignment details
  farmId: string;
  farmName: string;
  yardId: string;
  yardName: string;
  assignmentDate: string;
  expectedDuration?: number;          // Days
  
  // Assignment purpose and management
  assignmentPurpose: 'FATTENING' | 'MILKING' | 'BREEDING' | 'QUARANTINE' | 'RECOVERY' | 'HOLDING';
  managementPlan: AnimalManagementPlan;
  
  // Status tracking
  status: AnimalAssignmentStatus;
  removalDate?: string;
  removalReason?: string;
  
  // Performance tracking
  performanceMetrics: AnimalPerformanceMetrics;
  
  // System metadata
  assignedBy: string;
  assignedByName: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface AnimalManagementPlan {
  // Target metrics
  targetWeight?: number;
  targetDailyGain?: number;
  targetMilkProduction?: number;
  
  // Feeding plan
  feedingPlan: {
    feedType: string;
    dailyQuantity: number;
    feedingTimes: string[];
    supplements?: string[];
  };
  
  // Health monitoring
  healthPlan: {
    regularCheckups: string[];        // Scheduled checkup dates
    vaccinationSchedule?: string[];
    treatmentHistory?: string[];
  };
  
  // Breeding program (if applicable)
  breedingPlan?: {
    breedingObjectives: string[];
    expectedBreedingDate?: string;
    geneticGoals?: string[];
  };
  
  // Milking schedule (if applicable)
  milkingSchedule?: {
    milkingTimes: string[];
    targetYield: number;
    qualityStandards: string[];
  };
}

export interface AnimalPerformanceMetrics {
  // Weight tracking
  weightHistory: WeightRecord[];
  averageDailyGain?: number;
  
  // Milk production (if applicable)
  milkProduction?: MilkProductionRecord[];
  averageDailyMilk?: number;
  
  // Health metrics
  healthScore: number;                // 0-100
  diseaseEvents: string[];
  treatmentCosts: number;
  
  // Economic metrics
  feedCosts: number;
  veterinaryCosts: number;
  totalCosts: number;
  estimatedValue: number;
  profitability?: number;
  
  // Efficiency metrics
  feedConversionRatio?: number;
  costPerKg?: number;
  costPerLiter?: number;
}

export interface WeightRecord {
  id: string;
  date: string;
  weight: number;
  recordedBy: string;
  method: 'SCALE' | 'TAPE' | 'ESTIMATE';
  notes?: string;
}

export interface MilkProductionRecord {
  id: string;
  date: string;
  milkingTime: string;
  volume: number;                     // Liters
  quality: MilkQuality;
  recordedBy: string;
  notes?: string;
}

export interface MilkQuality {
  fatPercentage: number;
  proteinPercentage: number;
  lactosePercentage: number;
  somaticCellCount: number;
  bacterialCount: number;
  temperature: number;
  pH: number;
  grade: 'A' | 'B' | 'C' | 'REJECT';
}

// ============================================================================
// TRANSFER SYSTEM
// ============================================================================

export interface AnimalTransfer {
  id: string;
  transferId: string;                 // Unique transfer identifier (TR-YYYY-XXX)
  
  // Animal information
  animalId: string;
  animalName: string;
  animalInternalNumber: string;
  species: string;
  
  // Transfer details
  transferType: TransferType;
  transferDate: string;
  transferTime?: string;
  
  // Source location
  fromFarmId?: string;
  fromFarmName?: string;
  fromYardId?: string;
  fromYardName?: string;
  
  // Destination location
  toFarmId?: string;
  toFarmName?: string;
  toYardId?: string;
  toYardName?: string;
  
  // External transfer information
  externalDestination?: {
    company: string;
    address: string;
    contactPerson: string;
    contactPhone: string;
    transportCompany?: string;
    vehicleDetails?: string;
  };
  
  // Transfer management
  transferReason: string;
  approvedBy: string;
  approvedByName: string;
  executedBy: string;
  executedByName: string;
  
  // Documentation
  transferDocuments: TransferDocument[];
  healthCertificates: string[];
  
  // Status tracking
  status: 'PENDING' | 'APPROVED' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  
  // System metadata
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface TransferDocument {
  id: string;
  documentType: 'HEALTH_CERTIFICATE' | 'TRANSPORT_PERMIT' | 'SALE_AGREEMENT' | 'TRANSFER_ORDER';
  documentNumber: string;
  issueDate: string;
  expiryDate?: string;
  issuedBy: string;
  filePath?: string;
}

// ============================================================================
// PERFORMANCE METRICS
// ============================================================================

export interface FarmPerformanceMetrics {
  // Occupancy metrics
  occupancyRate: number;              // Percentage
  averageStayDuration: number;        // Days
  turnoverRate: number;               // Animals per month
  
  // Production metrics
  averageDailyGain: number;           // kg/day
  feedConversionRatio: number;
  mortalityRate: number;              // Percentage
  
  // Economic metrics
  revenuePerAnimal: number;
  costPerAnimal: number;
  profitMargin: number;
  
  // Efficiency metrics
  laborEfficiency: number;
  equipmentUtilization: number;
  feedEfficiency: number;
  
  // Quality metrics
  healthScore: number;                // 0-100
  qualityGrade: 'A' | 'B' | 'C' | 'D';
  customerSatisfaction: number;       // 0-100
  
  // Time-based metrics
  lastUpdated: string;
  reportingPeriod: string;
  trendAnalysis: TrendAnalysis;
}

export interface TrendAnalysis {
  weightGainTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  profitabilityTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  healthTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  efficiencyTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
}

// ============================================================================
// QUERY AND FILTER INTERFACES
// ============================================================================

export interface FarmQueryOptions {
  farmType?: FarmType;
  operationalStatus?: string;
  managerId?: string;
  location?: string;
  capacity?: {
    min: number;
    max: number;
  };
  occupancyRate?: {
    min: number;
    max: number;
  };
  establishedAfter?: string;
  establishedBefore?: string;
  sortBy?: 'name' | 'capacity' | 'occupancy' | 'performance';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface AnimalAssignmentQueryOptions {
  farmId?: string;
  yardId?: string;
  species?: string;
  assignmentPurpose?: string;
  status?: AnimalAssignmentStatus;
  assignedAfter?: string;
  assignedBefore?: string;
  performanceRange?: {
    min: number;
    max: number;
  };
  sortBy?: 'assignmentDate' | 'performance' | 'animalName';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface TransferQueryOptions {
  transferType?: TransferType;
  status?: string;
  fromFarmId?: string;
  toFarmId?: string;
  transferAfter?: string;
  transferBefore?: string;
  animalId?: string;
  approvedBy?: string;
  sortBy?: 'transferDate' | 'animalName' | 'transferType';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// ============================================================================
// RESPONSE INTERFACES
// ============================================================================

export interface FarmManagementResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface FarmStatistics {
  totalFarms: number;
  activeFarms: number;
  totalAnimals: number;
  occupancyRate: number;
  averagePerformance: number;
  topPerformingFarms: string[];
  lowPerformingFarms: string[];
  recentTransfers: number;
  pendingTransfers: number;
}

export interface YardStatistics {
  totalYards: number;
  activeYards: number;
  averageOccupancy: number;
  capacityUtilization: number;
  yardsByType: {
    [type: string]: number;
  };
  performanceByType: {
    [type: string]: number;
  };
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type FarmManagementModule = 'FARM' | 'YARD' | 'ASSIGNMENT' | 'TRANSFER' | 'PERFORMANCE';
export type FarmManagementAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'ASSIGN' | 'TRANSFER' | 'VIEW';
export type FarmManagementRole = 'FARM_MANAGER' | 'YARD_SUPERVISOR' | 'VETERINARIAN' | 'TECHNICIAN' | 'ADMIN';

export interface FarmManagementPermissions {
  module: FarmManagementModule;
  actions: FarmManagementAction[];
  restrictions?: {
    farmIds?: string[];
    yardIds?: string[];
    species?: string[];
  };
}

// ============================================================================
// INTEGRATION INTERFACES
// ============================================================================

export interface FarmIntegrationData {
  // Animal module integration
  animalProfiles: {
    [animalId: string]: {
      currentAssignment: AnimalAssignment;
      performanceHistory: AnimalPerformanceMetrics[];
      transferHistory: AnimalTransfer[];
    };
  };
  
  // Finance module integration
  economicData: {
    [farmId: string]: {
      totalRevenue: number;
      totalCosts: number;
      profitability: number;
      costBreakdown: {
        feed: number;
        veterinary: number;
        labor: number;
        maintenance: number;
        utilities: number;
      };
    };
  };
  
  // Inventory module integration
  inventoryData: {
    [farmId: string]: {
      feedInventory: {
        [feedType: string]: number;
      };
      medicationInventory: {
        [medication: string]: number;
      };
      equipmentInventory: {
        [equipment: string]: number;
      };
    };
  };
  
  // Reproduction module integration
  reproductionData: {
    [animalId: string]: {
      reproductiveStatus: string;
      breedingEvents: string[];
      pregnancyStatus: string;
      lastBreedingDate?: string;
    };
  };
} 