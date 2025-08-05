export interface UltrasoundExam {
  id: string;
  animalId: string;
  examinationDate: string;
  technician: string;
  veterinarian: string;
  examType: 'pregnancy' | 'reproductive' | 'general' | 'embryo_monitoring' | 'ovarian_assessment';
  pregnancyStatus: 'pregnant' | 'open' | 'inconclusive';
  gestationalAge?: number; // in days
  findings: UltrasoundFindings;
  images: UltrasoundImage[];
  measurements: UltrasoundMeasurement[];
  notes: string;
  recommendations: string[];
  followUpDate?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  createdAt: string;
  updatedAt: string;
  
  // Enhanced reproduction control fields
  injection?: {
    medication: string;
    dosage: string;
    route: 'IM' | 'IV' | 'SC';
    administeredBy: string;
    administeredAt: string;
    status: 'scheduled' | 'administered' | 'missed' | 'cancelled';
    notes?: string;
  };
  nextExamDate?: string;
  nextScanType?: 'FOLLICULAR_MONITORING' | 'PREGNANCY_CHECK' | 'POST_PROCEDURE' | 'BASELINE_ASSESSMENT' | 'PROBLEM_INVESTIGATION';
}

export interface UltrasoundFindings {
  uterus: {
    size: 'normal' | 'enlarged' | 'reduced';
    contents: 'empty' | 'fluid' | 'conceptus' | 'debris';
    tone: 'normal' | 'atonic' | 'hypertonic';
    position: 'normal' | 'deviated';
    abnormalities: string[];
  };
  ovaries: {
    left: OvaryFindings;
    right: OvaryFindings;
  };
  cervix: {
    position: 'normal' | 'deviated';
    tone: 'tight' | 'relaxed' | 'intermediate';
    abnormalities: string[];
  };
  pregnancy?: PregnancyFindings;
  pathology: string[];
}

export interface OvaryFindings {
  size: 'normal' | 'enlarged' | 'reduced' | 'absent';
  structure: 'normal' | 'cystic' | 'polycystic' | 'atrophic';
  follicles: FollicleData[];
  corporaLutea: CorpusLuteumData[];
  abnormalities: string[];
}

export interface FollicleData {
  id: string;
  size: number; // in mm
  position: string;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  maturity: 'immature' | 'mature' | 'ovulated';
  type: 'primary' | 'secondary' | 'tertiary' | 'graafian';
}

export interface CorpusLuteumData {
  id: string;
  size: number; // in mm
  echogenicity: 'hyperechoic' | 'hypoechoic' | 'mixed';
  vascularity: 'high' | 'moderate' | 'low' | 'absent';
  age: 'fresh' | 'mature' | 'regressing';
  quality: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface PregnancyFindings {
  confirmed: boolean;
  gestationalAge: number; // in days
  fetusCount: number;
  viability: 'viable' | 'non_viable' | 'questionable';
  heartbeat: boolean;
  movement: boolean;
  position: 'normal' | 'breech' | 'transverse';
  placentaStatus: 'normal' | 'abnormal' | 'detached';
  fluidLevels: 'normal' | 'polyhydramnios' | 'oligohydramnios';
  estimatedDueDate: string;
  complications: string[];
}

export interface UltrasoundImage {
  id: string;
  examId: string;
  filename: string;
  url: string;
  type: 'uterus' | 'ovary_left' | 'ovary_right' | 'cervix' | 'fetus' | 'general';
  annotations: ImageAnnotation[];
  measurements: ImageMeasurement[];
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  timestamp: string;
  description: string;
}

export interface ImageAnnotation {
  id: string;
  type: 'arrow' | 'circle' | 'rectangle' | 'freehand' | 'text';
  coordinates: number[];
  text?: string;
  color: string;
  thickness: number;
}

export interface ImageMeasurement {
  id: string;
  type: 'length' | 'area' | 'circumference' | 'volume';
  value: number;
  unit: 'mm' | 'cm' | 'cm2' | 'cm3';
  coordinates: number[];
  label: string;
}

export interface UltrasoundMeasurement {
  id: string;
  type: 'crown_rump_length' | 'biparietal_diameter' | 'abdominal_circumference' | 'femur_length' | 'follicle_diameter' | 'corpus_luteum_diameter' | 'uterine_diameter';
  value: number;
  unit: 'mm' | 'cm';
  location: string;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  timestamp: string;
}

export interface UltrasoundEquipment {
  id: string;
  name: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  probeType: 'linear' | 'convex' | 'endocavitary' | 'microconvex';
  frequency: string; // e.g., "5-10 MHz"
  status: 'active' | 'maintenance' | 'retired';
  lastMaintenance: string;
  nextMaintenance: string;
  location: string;
  calibrationDate: string;
  specifications: EquipmentSpecifications;
}

export interface EquipmentSpecifications {
  penetrationDepth: string;
  resolution: string;
  displaySize: string;
  imagingModes: string[];
  dopplerCapability: boolean;
  storageCapacity: string;
  connectivity: string[];
}

export interface UltrasoundProtocol {
  id: string;
  name: string;
  species: 'bovine' | 'equine' | 'ovine' | 'caprine' | 'porcine' | 'camel' | 'all';
  purpose: 'pregnancy_diagnosis' | 'reproductive_status' | 'ovarian_monitoring' | 'embryo_monitoring' | 'general_health';
  steps: ProtocolStep[];
  duration: number; // in minutes
  requirements: string[];
  contraindications: string[];
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProtocolStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  duration: number; // in minutes
  requiredImages: string[];
  measurements: string[];
  notes: string;
  isOptional: boolean;
}

export interface UltrasoundReport {
  id: string;
  examId: string;
  type: 'standard' | 'detailed' | 'summary';
  format: 'pdf' | 'word' | 'html';
  content: ReportContent;
  generatedAt: string;
  generatedBy: string;
  status: 'draft' | 'final' | 'approved';
  approvedBy?: string;
  approvedAt?: string;
}

export interface ReportContent {
  header: {
    facilityName: string;
    facilityAddress: string;
    reportDate: string;
    reportId: string;
  };
  animalInfo: {
    id: string;
    name: string;
    species: string;
    breed: string;
    age: number;
    owner: string;
  };
  examinationInfo: {
    date: string;
    technician: string;
    veterinarian: string;
    equipment: string;
    protocol: string;
  };
  findings: {
    summary: string;
    detailed: string;
    measurements: UltrasoundMeasurement[];
    images: string[];
  };
  conclusion: {
    diagnosis: string;
    recommendations: string[];
    followUp: string;
    prognosis: string;
  };
  signature: {
    veterinarian: string;
    date: string;
    license: string;
  };
}

export interface UltrasoundSchedule {
  id: string;
  animalId: string;
  scheduledDate: string;
  estimatedDuration: number; // in minutes
  examType: string;
  technician: string;
  veterinarian: string;
  protocol: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rescheduled';
  notes: string;
  reminders: ReminderSettings[];
  createdAt: string;
  updatedAt: string;
}

export interface ReminderSettings {
  id: string;
  type: 'email' | 'sms' | 'push';
  timing: number; // minutes before appointment
  recipients: string[];
  message: string;
  isActive: boolean;
}

export interface UltrasoundAnalytics {
  totalExams: number;
  examsByType: { [key: string]: number };
  pregnancyRate: number;
  averageExamDuration: number;
  equipmentUtilization: { [key: string]: number };
  technicianPerformance: TechnicianStats[];
  monthlyTrends: MonthlyTrend[];
  qualityMetrics: QualityMetrics;
}

export interface TechnicianStats {
  id: string;
  name: string;
  totalExams: number;
  averageQuality: number;
  pregnancyDetectionRate: number;
  averageDuration: number;
  specializations: string[];
}

export interface MonthlyTrend {
  month: string;
  totalExams: number;
  pregnancyRate: number;
  averageQuality: number;
  equipmentDowntime: number;
}

export interface QualityMetrics {
  overallScore: number;
  imageQuality: number;
  diagnosticAccuracy: number;
  reportCompleteness: number;
  timelyReporting: number;
  customerSatisfaction: number;
}

export interface UltrasoundConfiguration {
  defaultProtocol: string;
  imageStorageLocation: string;
  reportTemplate: string;
  qualityThresholds: {
    minimum: number;
    target: number;
    excellent: number;
  };
  autoBackup: boolean;
  reminderSettings: {
    enabled: boolean;
    defaultTiming: number;
    methods: string[];
  };
  integrations: {
    animalManagement: boolean;
    laboratory: boolean;
    breeding: boolean;
    calendar: boolean;
  };
}

export interface UltrasoundValidation {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion: string;
}

export interface UltrasoundFilter {
  dateRange?: {
    start: string;
    end: string;
  };
  animalIds?: string[];
  technicianIds?: string[];
  veterinarianIds?: string[];
  examTypes?: string[];
  pregnancyStatus?: string[];
  quality?: string[];
  status?: string[];
  species?: string[];
}

export interface UltrasoundExport {
  format: 'csv' | 'excel' | 'pdf' | 'json';
  includeImages: boolean;
  includeReports: boolean;
  dateRange: {
    start: string;
    end: string;
  };
  filters: UltrasoundFilter;
  fields: string[];
} 

// Dropdown Options with Add Functionality
export interface DropdownOption {
  value: string;
  label: string;
  isCustom?: boolean;
}

// Dropdown Options State
export interface DropdownOptions {
  uterusStatus: DropdownOption[];
  uterineTone: DropdownOption[];
  uterineEdema: DropdownOption[];
  injectionRoute: DropdownOption[];
  reasonForNextExam: DropdownOption[];
}

// Form Data Interface
export interface UltrasoundFormData {
  animalId?: string;
  animalInternalNumber?: string;
  animalName?: string;
  examinationDate?: string;
  examinationTime?: string;
  clLeft?: boolean;
  clRight?: boolean;
  follicularDiameterLeft?: number;
  follicularDiameterRight?: number;
  uterusStatus?: string;
  uterineTone?: string;
  uterineEdema?: string;
  injectionMedication?: string;
  injectionDosage?: string;
  injectionRoute?: string;
  injectionAdministeredBy?: string;
  nextExamDate?: string;
  reasonForNextExam?: string;
  notes?: string;
}

// Default dropdown options
export const DEFAULT_DROPDOWN_OPTIONS: DropdownOptions = {
  uterusStatus: [
    { value: 'Normal', label: 'Normal' },
    { value: 'Endometritis', label: 'Endometritis' },
    { value: 'Pyometra', label: 'Pyometra' },
    { value: 'Cystic', label: 'Cystic' },
    { value: 'Atrophic', label: 'Atrophic' }
  ],
  uterineTone: [
    { value: 'Normal', label: 'Normal' },
    { value: 'Hypertonic', label: 'Hypertonic' },
    { value: 'Atonic', label: 'Atonic' },
    { value: 'Spastic', label: 'Spastic' }
  ],
  uterineEdema: [
    { value: 'None', label: 'None' },
    { value: 'Mild', label: 'Mild' },
    { value: 'Moderate', label: 'Moderate' },
    { value: 'Severe', label: 'Severe' }
  ],
  injectionRoute: [
    { value: 'IM', label: 'Intramuscular (IM)' },
    { value: 'IV', label: 'Intravenous (IV)' },
    { value: 'SC', label: 'Subcutaneous (SC)' }
  ],
  reasonForNextExam: [
    { value: 'Follicular Monitoring', label: 'Follicular Monitoring' },
    { value: 'Pregnancy Check', label: 'Pregnancy Check' },
    { value: 'Post-Procedure Follow-up', label: 'Post-Procedure Follow-up' },
    { value: 'Problem Investigation', label: 'Problem Investigation' },
    { value: 'Routine Check', label: 'Routine Check' }
  ]
}; 
