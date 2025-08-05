// Farm Operations Type Definitions
// Comprehensive types for farm management, fattening, milking, and animal assignments

export interface Farm {
  id: string;
  farmId: string; // Unique farm identifier (FARM-YYYY-XXXX)
  name: string;
  nameAr?: string;
  type: FarmType;
  status: FarmStatus;
  
  // Location & Infrastructure
  location: FarmLocation;
  infrastructure: FarmInfrastructure;
  
  // Management
  managementInfo: FarmManagement;
  
  // Operational Data
  operations: FarmOperations;
  
  // Financial Data
  financials: FarmFinancials;
  
  // Compliance & Certification
  compliance: FarmCompliance;
  
  // Analytics & Performance
  analytics: FarmAnalytics;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

export type FarmType = 
  | 'DAIRY' 
  | 'FATTENING' 
  | 'BREEDING' 
  | 'MIXED' 
  | 'RESEARCH' 
  | 'QUARANTINE';

export type FarmStatus = 
  | 'ACTIVE' 
  | 'INACTIVE' 
  | 'MAINTENANCE' 
  | 'EXPANSION' 
  | 'SUSPENDED';

export interface FarmLocation {
  address: string;
  addressAr?: string;
  city: string;
  region: string;
  country: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  climate: ClimateType;
  elevation: number; // meters
  totalArea: number; // hectares
  usableArea: number; // hectares
}

export type ClimateType = 
  | 'ARID' 
  | 'SEMI_ARID' 
  | 'TEMPERATE' 
  | 'TROPICAL' 
  | 'MEDITERRANEAN';

export interface FarmInfrastructure {
  facilities: Facility[];
  equipment: Equipment[];
  utilities: Utilities;
  storage: StorageFacilities;
  biosecurity: BiosecurityMeasures;
}

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  capacity: number;
  currentOccupancy: number;
  status: 'OPERATIONAL' | 'MAINTENANCE' | 'OFFLINE';
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: 'METERS' | 'FEET';
  };
  features: string[];
  maintenanceSchedule: MaintenanceSchedule;
  location: {
    zone: string;
    gpsCoordinates?: {
      latitude: number;
      longitude: number;
    };
  };
}

export type FacilityType = 
  | 'BARN' 
  | 'PEN' 
  | 'MILKING_PARLOR' 
  | 'FEED_STORAGE' 
  | 'QUARANTINE_AREA' 
  | 'HOSPITAL_PEN' 
  | 'BREEDING_AREA' 
  | 'CALF_HUTCH' 
  | 'OFFICE' 
  | 'LABORATORY';

export interface Equipment {
  id: string;
  name: string;
  type: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  purchaseDate: Date;
  warrantyExpiry?: Date;
  status: 'OPERATIONAL' | 'MAINTENANCE' | 'REPAIR' | 'RETIRED';
  location: string;
  maintenanceHistory: MaintenanceRecord[];
  specifications: Record<string, any>;
}

export interface Utilities {
  electricity: {
    provider: string;
    capacity: number; // kW
    backupGenerator: boolean;
    solarPanels?: {
      capacity: number; // kW
      batteryStorage: number; // kWh
    };
  };
  water: {
    sources: WaterSource[];
    storageCapacity: number; // liters
    dailyConsumption: number; // liters
    treatmentSystem: boolean;
  };
  waste: {
    managementSystem: string;
    biogasPlant?: boolean;
    compostingFacility?: boolean;
    wasteWaterTreatment?: boolean;
  };
}

export interface WaterSource {
  type: 'WELL' | 'MUNICIPAL' | 'RIVER' | 'RAINWATER';
  capacity: number; // liters/day
  quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  treatmentRequired: boolean;
}

export interface StorageFacilities {
  feed: {
    silos: number;
    totalCapacity: number; // tons
    currentStock: number; // tons
  };
  milk?: {
    tanks: number;
    totalCapacity: number; // liters
    coolingSystem: string;
  };
  equipment: {
    warehouses: number;
    area: number; // square meters
  };
}

export interface BiosecurityMeasures {
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  protocols: string[];
  accessControl: boolean;
  disinfectionStations: number;
  quarantineCapacity: number;
  lastInspection: Date;
  certifications: string[];
}

export interface FarmManagement {
  manager: {
    id: string;
    name: string;
    contact: ContactInfo;
    qualifications: string[];
    experienceYears: number;
  };
  staff: StaffMember[];
  veterinarian: {
    id: string;
    name: string;
    licenseNumber: string;
    contact: ContactInfo;
    visitSchedule: string;
  };
  consultants: Consultant[];
}

export interface StaffMember {
  id: string;
  employeeId: string;
  name: string;
  role: StaffRole;
  department: string;
  shift: 'MORNING' | 'EVENING' | 'NIGHT' | 'ROTATING';
  contact: ContactInfo;
  skills: string[];
  certifications: string[];
  assignedAreas: string[];
  performance: {
    rating: number; // 1-5
    lastReview: Date;
  };
}

export type StaffRole = 
  | 'FARM_MANAGER' 
  | 'ASSISTANT_MANAGER' 
  | 'VETERINARIAN' 
  | 'VET_TECHNICIAN' 
  | 'HERDSMAN' 
  | 'MILKER' 
  | 'FEEDER' 
  | 'MAINTENANCE' 
  | 'SECURITY' 
  | 'ADMINISTRATIVE';

export interface ContactInfo {
  phone: string;
  mobile?: string;
  email?: string;
  address?: string;
}

export interface Consultant {
  id: string;
  name: string;
  specialty: string;
  company?: string;
  contact: ContactInfo;
  contractType: 'REGULAR' | 'ON_CALL' | 'PROJECT_BASED';
}

export interface FarmOperations {
  animalCapacity: {
    total: number;
    byCategory: Record<string, number>;
  };
  currentAnimals: {
    total: number;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
  };
  
  production: {
    type: 'MILK' | 'MEAT' | 'BREEDING' | 'MIXED';
    dailyMilkProduction?: number; // liters
    monthlyMeatProduction?: number; // kg
    annualBreedingTarget?: number;
  };
  
  feeding: {
    system: 'TMR' | 'PASTURE' | 'MIXED' | 'INTENSIVE';
    feedTypes: FeedType[];
    dailyFeedConsumption: number; // kg
    feedEfficiency: number; // kg milk/kg feed or kg gain/kg feed
  };
  
  health: {
    vaccinationProgram: VaccinationProgram;
    diseasePrevalence: DiseaseRecord[];
    mortalityRate: number; // percentage
    veterinaryVisits: VetVisit[];
  };
  
  reproduction: {
    breedingProgram: 'AI' | 'NATURAL' | 'EMBRYO_TRANSFER' | 'MIXED';
    pregnancyRate: number; // percentage
    calvingInterval: number; // days
    fertilityRate: number; // percentage
  };
}

export interface FeedType {
  name: string;
  category: 'ROUGHAGE' | 'CONCENTRATE' | 'SUPPLEMENT' | 'MINERAL';
  supplier: string;
  cost: number; // per kg
  nutritionalValue: {
    protein: number; // percentage
    energy: number; // MJ/kg
    fiber: number; // percentage
  };
}

export interface VaccinationProgram {
  vaccines: Vaccine[];
  schedule: 'ANNUAL' | 'BIANNUAL' | 'QUARTERLY' | 'CUSTOM';
  compliance: number; // percentage
  nextScheduledDate: Date;
}

export interface Vaccine {
  name: string;
  disease: string;
  manufacturer: string;
  frequency: string;
  lastAdministered: Date;
  coverage: number; // percentage of herd
}

export interface DiseaseRecord {
  disease: string;
  cases: number;
  period: string;
  treatment: string;
  outcome: 'RECOVERED' | 'ONGOING' | 'MORTALITY';
}

export interface VetVisit {
  date: Date;
  veterinarian: string;
  purpose: 'ROUTINE' | 'EMERGENCY' | 'VACCINATION' | 'CONSULTATION';
  findings: string;
  recommendations: string[];
  followUpRequired: boolean;
}

export interface FarmFinancials {
  revenue: {
    monthly: number;
    annual: number;
    sources: RevenueSource[];
  };
  expenses: {
    monthly: number;
    annual: number;
    categories: ExpenseCategory[];
  };
  profitability: {
    grossMargin: number; // percentage
    netMargin: number; // percentage
    roi: number; // percentage
  };
  assets: {
    land: number;
    buildings: number;
    equipment: number;
    livestock: number;
    total: number;
  };
  budget: {
    annual: number;
    utilized: number; // percentage
    projectedEndYear: number;
  };
}

export interface RevenueSource {
  type: 'MILK' | 'MEAT' | 'BREEDING' | 'MANURE' | 'OTHER';
  amount: number;
  percentage: number;
  trend: 'INCREASING' | 'STABLE' | 'DECREASING';
}

export interface ExpenseCategory {
  category: 'FEED' | 'LABOR' | 'VETERINARY' | 'UTILITIES' | 'MAINTENANCE' | 'OTHER';
  amount: number;
  percentage: number;
  trend: 'INCREASING' | 'STABLE' | 'DECREASING';
}

export interface FarmCompliance {
  licenses: License[];
  certifications: Certification[];
  inspections: Inspection[];
  environmentalCompliance: EnvironmentalCompliance;
  animalWelfare: AnimalWelfareCompliance;
}

export interface License {
  type: string;
  number: string;
  issuedBy: string;
  issueDate: Date;
  expiryDate: Date;
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';
}

export interface Certification {
  type: 'ORGANIC' | 'HALAL' | 'ISO' | 'GLOBAL_GAP' | 'OTHER';
  certifyingBody: string;
  certificateNumber: string;
  validFrom: Date;
  validTo: Date;
  scope: string[];
}

export interface Inspection {
  date: Date;
  type: 'ROUTINE' | 'COMPLIANCE' | 'CERTIFICATION' | 'COMPLAINT';
  inspector: string;
  authority: string;
  findings: string[];
  rating: 'PASS' | 'CONDITIONAL_PASS' | 'FAIL';
  correctiveActions: string[];
  followUpDate?: Date;
}

export interface EnvironmentalCompliance {
  wasteManagementPlan: boolean;
  emissionsMonitoring: boolean;
  waterUsagePermit: boolean;
  environmentalImpactAssessment: boolean;
  lastAudit: Date;
  complianceScore: number; // 0-100
}

export interface AnimalWelfareCompliance {
  standards: string[];
  spacingRequirements: 'COMPLIANT' | 'NON_COMPLIANT';
  housingConditions: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  feedingProtocols: boolean;
  healthProtocols: boolean;
  lastAssessment: Date;
  score: number; // 0-100
}

export interface FarmAnalytics {
  kpis: FarmKPI[];
  trends: FarmTrend[];
  benchmarks: Benchmark[];
  predictions: Prediction[];
  alerts: FarmAlert[];
}

export interface FarmKPI {
  metric: string;
  value: number;
  unit: string;
  target: number;
  status: 'ABOVE_TARGET' | 'ON_TARGET' | 'BELOW_TARGET';
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
}

export interface FarmTrend {
  metric: string;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  data: {
    date: Date;
    value: number;
  }[];
}

export interface Benchmark {
  metric: string;
  farmValue: number;
  regionalAverage: number;
  nationalAverage: number;
  topPerformers: number;
  percentile: number;
}

export interface Prediction {
  type: 'PRODUCTION' | 'REVENUE' | 'COST' | 'HEALTH';
  metric: string;
  period: string;
  predictedValue: number;
  confidence: number; // percentage
  factors: string[];
}

export interface FarmAlert {
  id: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  category: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
}

// Animal Assignment Types
export interface AnimalAssignment {
  id: string;
  assignmentId: string; // ASSIGN-YYYY-XXXX
  
  // Animal Information
  animalId: string;
  animalInternalNumber: string;
  animalName: string;
  species: string;
  breed: string;
  
  // Assignment Details
  farmId: string;
  farmName: string;
  facilityId: string;
  facilityName: string;
  facilityType: FacilityType;
  
  // Location Details
  pen?: string;
  position?: string; // Specific position within pen
  group?: string;
  zone?: string;
  
  // Assignment Metadata
  assignmentType: AssignmentType;
  purpose: AssignmentPurpose;
  status: AssignmentStatus;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  
  // Dates
  assignedDate: Date;
  expectedDuration?: number; // days
  plannedEndDate?: Date;
  actualEndDate?: Date;
  
  // Staff Assignment
  primaryCaretaker: string;
  secondaryCaretaker?: string;
  veterinarian?: string;
  
  // Special Requirements
  specialCare: SpecialCareRequirement[];
  feedingProgram?: string;
  healthProtocol?: string;
  
  // Movement Restrictions
  movementRestrictions: MovementRestriction[];
  
  // History
  previousAssignments: PreviousAssignment[];
  transferHistory: TransferRecord[];
  
  // Notes & Documentation
  notes?: string;
  documents: Document[];
  
  // Metadata
  createdBy: string;
  createdAt: Date;
  lastModifiedBy: string;
  lastModifiedAt: Date;
}

export type AssignmentType = 
  | 'PERMANENT' 
  | 'TEMPORARY' 
  | 'QUARANTINE' 
  | 'MEDICAL' 
  | 'BREEDING' 
  | 'RESEARCH';

export type AssignmentPurpose = 
  | 'PRODUCTION' 
  | 'BREEDING' 
  | 'FATTENING' 
  | 'QUARANTINE' 
  | 'MEDICAL_CARE' 
  | 'RESEARCH' 
  | 'SHOW' 
  | 'TRAINING';

export type AssignmentStatus = 
  | 'ACTIVE' 
  | 'PENDING' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'TRANSFERRED';

export interface SpecialCareRequirement {
  type: 'MEDICAL' | 'DIETARY' | 'BEHAVIORAL' | 'ENVIRONMENTAL';
  description: string;
  startDate: Date;
  endDate?: Date;
  frequency?: string;
  responsible: string;
}

export interface MovementRestriction {
  type: 'QUARANTINE' | 'MEDICAL' | 'BREEDING' | 'ADMINISTRATIVE';
  reason: string;
  startDate: Date;
  endDate?: Date;
  authorizedBy: string;
}

export interface PreviousAssignment {
  farmId: string;
  farmName: string;
  facilityId: string;
  facilityName: string;
  startDate: Date;
  endDate: Date;
  reason: string;
}

export interface TransferRecord {
  id: string;
  fromFarm: string;
  toFarm: string;
  fromFacility: string;
  toFacility: string;
  transferDate: Date;
  reason: string;
  transportMethod: string;
  distance: number; // km
  duration: number; // hours
  healthCheckBeforeTransfer: boolean;
  healthCheckAfterTransfer: boolean;
  authorizedBy: string;
  documents: string[];
}

export interface Document {
  id: string;
  type: 'HEALTH_CERTIFICATE' | 'TRANSFER_PERMIT' | 'QUARANTINE_REPORT' | 'OTHER';
  name: string;
  url: string;
  uploadedBy: string;
  uploadedAt: Date;
}

// Maintenance Types
export interface MaintenanceSchedule {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  lastMaintenance: Date;
  nextScheduled: Date;
  tasks: MaintenanceTask[];
}

export interface MaintenanceTask {
  name: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedDuration: number; // minutes
  requiredSkills: string[];
  spareParts?: string[];
}

export interface MaintenanceRecord {
  id: string;
  date: Date;
  type: 'PREVENTIVE' | 'CORRECTIVE' | 'EMERGENCY';
  description: string;
  performedBy: string;
  duration: number; // minutes
  cost: number;
  partsReplaced?: string[];
  nextMaintenanceDate?: Date;
  notes?: string;
}

// Farm Dashboard Types
export interface FarmDashboard {
  overview: FarmOverview;
  realTimeMetrics: RealTimeMetrics;
  alerts: DashboardAlert[];
  activities: RecentActivity[];
  weather: WeatherInfo;
}

export interface FarmOverview {
  totalFarms: number;
  activeFarms: number;
  totalAnimals: number;
  totalStaff: number;
  totalCapacity: number;
  utilizationRate: number; // percentage
  overallHealth: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

export interface RealTimeMetrics {
  temperature: {
    average: number;
    min: number;
    max: number;
    alerts: number;
  };
  humidity: {
    average: number;
    optimal: boolean;
  };
  feedConsumption: {
    today: number;
    trend: 'NORMAL' | 'HIGH' | 'LOW';
  };
  waterConsumption: {
    today: number;
    trend: 'NORMAL' | 'HIGH' | 'LOW';
  };
  milkProduction?: {
    today: number;
    quality: 'A' | 'B' | 'C';
    temperature: number;
  };
}

export interface DashboardAlert {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  type: string;
  message: string;
  farmId: string;
  farmName: string;
  timestamp: Date;
  acknowledged: boolean;
  actions: string[];
}

export interface RecentActivity {
  id: string;
  type: string;
  description: string;
  farmId: string;
  farmName: string;
  performedBy: string;
  timestamp: Date;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'FAILED';
}

export interface WeatherInfo {
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    conditions: string;
  };
  forecast: WeatherForecast[];
  alerts: WeatherAlert[];
}

export interface WeatherForecast {
  date: Date;
  tempMin: number;
  tempMax: number;
  humidity: number;
  precipitation: number;
  conditions: string;
}

export interface WeatherAlert {
  type: 'HEAT_WAVE' | 'COLD_SNAP' | 'STORM' | 'DROUGHT';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  startDate: Date;
  endDate: Date;
  recommendations: string[];
} 