// Media Preparation Module Types

export interface MediaFormula {
  id: string;
  media_id: string;
  media_name: string;
  name: string;
  description: string;
  media_type: MediaType;
  application: ApplicationType;
  category: MediaCategory;
  version: string;
  default_volume: number;
  status: MediaStatus;
  sopReference?: string;
  media_sop_id?: string;
  preparationTime: number;
  shelfLife: number;
  storageConditions: StorageConditions;
  phTarget: {
    min: number;
    max: number;
  };
  osmolarityTarget: {
    min: number;
    max: number;
  };
  isActive: boolean;
  is_base_media: boolean;
  createdBy: string;
  created_by: string;
  createdAt: Date;
  updatedBy: string;
  updatedAt: Date;
  approved_by?: string;
  approved_at?: Date;
  notes?: string;
  ingredients: MediaFormulaIngredient[];
  linkedIngredients: LinkedIngredient[];
  estimatedCost: number;
  qualityScore?: number;
  usageCount?: number;
  lastUsed?: Date;
}

export interface LinkedIngredient {
  id: string;
  mediaFormulaId: string;
  inventory_item_id: string;
  chemical_name: string;
  concentration: number;
  unit: ConcentrationUnit;
  amount: number;
  molecular_weight?: number;
  density?: number;
  purity: number;
  hazard_class: HazardClass;
  isCritical: boolean;
  order: number;
  notes?: string;
  costContribution?: number;
  stockSufficient?: boolean;
  compatibilityWarnings?: string[];
  inventoryItem?: InventoryChemical;
}

export interface MediaFormulaIngredient {
  id: string;
  mediaFormulaId: string;
  inventoryItemId: string;
  concentration: number;
  unit: ConcentrationUnit;
  isCritical: boolean;
  order: number;
  notes?: string;
  inventoryItem?: InventoryItem;
}

export interface MediaBatch {
  id: string;
  batchNumber: string;
  mediaFormulaId: string;
  preparedBy: string;
  preparedAt: Date;
  expiryDate: Date;
  batchSize: number;
  unit: VolumeUnit;
  status: BatchStatus;
  storageLocation?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  mediaFormula?: MediaFormula;
  ingredients: MediaBatchIngredient[];
  qualityControl?: MediaQualityControl;
  usageRecords: MediaUsage[];
  totalCost: number;
}

export interface MediaBatchIngredient {
  id: string;
  mediaBatchId: string;
  inventoryItemId: string;
  lotNumber: string;
  quantityUsed: number;
  unit: string;
  expiryDate: Date;
  cost: number;
  inventoryItem?: InventoryItem;
}

export interface MediaQualityControl {
  id: string;
  mediaBatchId: string;
  testedBy: string;
  testedAt: Date;
  phValue?: number;
  osmolarityValue?: number;
  clarity: ClarityLevel;
  sterilityTest: TestResult;
  appearance: AppearanceStatus;
  notes?: string;
  overallResult: TestResult;
  approvedBy?: string;
  approvedAt?: Date;
  mediaBatch?: MediaBatch;
}

export interface MediaUsage {
  id: string;
  mediaBatchId: string;
  procedureType: ProcedureType;
  procedureId?: string;
  usedAt: Date;
  quantityUsed: number;
  unit: VolumeUnit;
  technicianId: string;
  outcome: UsageOutcome;
  notes?: string;
  mediaBatch?: MediaBatch;
}

export interface MediaPerformanceMetrics {
  id: string;
  mediaBatchId: string;
  procedureType: ProcedureType;
  fertilizationRate?: number;
  cleavageRate?: number;
  blastocystRate?: number;
  embryoQuality?: number;
  pregnancyRate?: number;
  dataSource: string;
  recordedAt: Date;
  mediaBatch?: MediaBatch;
}

export interface MediaSOP {
  id: string;
  mediaFormulaId: string;
  title: string;
  version: string;
  content: string;
  validationChecklist: ValidationChecklistItem[];
  safetyNotes?: string;
  createdBy: string;
  createdAt: Date;
  updatedBy: string;
  updatedAt: Date;
  mediaFormula?: MediaFormula;
}

export interface ValidationChecklistItem {
  id: string;
  step: string;
  isRequired: boolean;
  description: string;
}

// Supporting Types
export type MediaCategory = 'IVF' | 'ICSI' | 'SCNT' | 'Semen Processing' | 'Research' | 'General';

export type MediaType = 'Culture Medium' | 'Washing Medium' | 'Fertilization Medium' | 'Maturation Medium' | 'Capacitation Medium' | 'Freezing Medium' | 'Buffer Solution' | 'Stock Solution';

export type ApplicationType = 'Oocyte Collection' | 'Sperm Preparation' | 'IVF/ICSI' | 'Embryo Culture' | 'Embryo Transfer' | 'Cryopreservation' | 'Research' | 'Quality Control';

export type MediaStatus = 'Draft' | 'Under Review' | 'Approved' | 'Active' | 'Deprecated' | 'Discontinued';

export type HazardClass = 'Safe' | 'Irritant' | 'Corrosive' | 'Toxic' | 'Flammable' | 'Oxidizer';

export type ConcentrationUnit = 'mg/L' | 'mM' | 'μM' | '%' | 'μL/mL' | 'mL/L' | 'g/L' | 'mg/mL' | 'μg/mL' | 'units/mL';

export type VolumeUnit = 'mL' | 'L' | 'μL';

export type BatchStatus = 'Preparing' | 'QC_Pending' | 'QC_Passed' | 'QC_Failed' | 'Released' | 'Expired' | 'Discarded';

export type ClarityLevel = 'Clear' | 'Slightly Cloudy' | 'Cloudy';

export type TestResult = 'Pass' | 'Fail' | 'Pending';

export type AppearanceStatus = 'Normal' | 'Abnormal';

export type ProcedureType = 'IVF' | 'ICSI' | 'SCNT' | 'Semen Processing' | 'Embryo Culture' | 'Research';

export type UsageOutcome = 'Success' | 'Partial' | 'Failed';

export interface StorageConditions {
  temperature: {
    min: number;
    max: number;
    unit: 'Celsius' | 'Fahrenheit';
  };
  lightSensitive: boolean;
  humidity?: {
    min: number;
    max: number;
  };
  specialConditions?: string;
}

// Inventory Integration Types
export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  expiryDate?: Date;
  lotNumber?: string;
  cost: number;
  isAvailable: boolean;
}

// NEW: Enhanced Inventory Chemical for media preparation
export interface InventoryChemical {
  item_id: string;
  name: string;
  cas_no: string;
  molecular_weight: number;
  density?: number;
  stock_concentration?: number;
  available_quantity: number;
  hazard_class: HazardClass;
  unit: string;
  purity: number;
  storage_temp: string;
  supplier: string;
  lot_number: string;
  expiry_date: string;
  cost_per_unit: number;
  is_available: boolean;
  category: 'Buffer' | 'Salt' | 'Sugar' | 'Protein' | 'Vitamin' | 'Hormone' | 'Antibiotic' | 'Indicator' | 'Growth Factor';
  sub_category: string;
  specifications: string;
  solubility: string;
  ph_range?: string;
  osmolarity_contribution?: number;
}

// NEW: Formula validation interface
export interface FormulaValidationResult {
  isValid: boolean;
  totalCost: number;
  estimatedOsmolarity: number;
  estimatedPH: number;
  stockWarnings: string[];
  compatibilityWarnings: string[];
  hazardWarnings: string[];
  suggestions: string[];
}

// Analytics Types
export interface MediaAnalytics {
  totalFormulas: number;
  activeBatches: number;
  pendingQC: number;
  expiredBatches: number;
  totalUsage: number;
  successRate: number;
  performanceByFormula: FormulaPerformance[];
  performanceByBatch: BatchPerformance[];
  usageTrends: UsageTrend[];
  costAnalysis: CostAnalysis;
}

export interface FormulaPerformance {
  formulaId: string;
  formulaName: string;
  totalBatches: number;
  successRate: number;
  averageCost: number;
  averagePreparationTime: number;
  usageCount: number;
}

export interface BatchPerformance {
  batchId: string;
  batchNumber: string;
  formulaName: string;
  preparationDate: Date;
  successRate: number;
  totalUsage: number;
  cost: number;
}

export interface UsageTrend {
  date: Date;
  totalUsage: number;
  procedureType: ProcedureType;
  successRate: number;
}

export interface CostAnalysis {
  totalCost: number;
  averageCostPerBatch: number;
  costByFormula: { [formulaId: string]: number };
  costByMonth: { [month: string]: number };
}

// API Response Types
export interface MediaFormulaResponse {
  success: boolean;
  data: MediaFormula;
  message?: string;
}

export interface MediaBatchResponse {
  success: boolean;
  data: MediaBatch;
  message?: string;
}

export interface MediaListResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  message?: string;
}

export interface MediaAnalyticsResponse {
  success: boolean;
  data: MediaAnalytics;
  message?: string;
}

// Form Types
export interface CreateMediaFormulaRequest {
  media_id: string;
  media_name: string;
  name: string;
  description: string;
  media_type: MediaType;
  application: ApplicationType;
  category: MediaCategory;
  version: string;
  default_volume: number;
  sopReference?: string;
  media_sop_id?: string;
  preparationTime: number;
  shelfLife: number;
  storageConditions: StorageConditions;
  phTarget: { min: number; max: number };
  osmolarityTarget: { min: number; max: number };
  is_base_media: boolean;
  notes?: string;
  ingredients: Omit<MediaFormulaIngredient, 'id' | 'mediaFormulaId'>[];
  linkedIngredients: Omit<LinkedIngredient, 'id' | 'mediaFormulaId'>[];
}

export interface CreateMediaBatchRequest {
  mediaFormulaId: string;
  batchSize: number;
  unit: VolumeUnit;
  storageLocation?: string;
  notes?: string;
}

export interface QualityControlRequest {
  mediaBatchId: string;
  phValue?: number;
  osmolarityValue?: number;
  clarity: ClarityLevel;
  sterilityTest: TestResult;
  appearance: AppearanceStatus;
  notes?: string;
}

export interface MediaUsageRequest {
  mediaBatchId: string;
  procedureType: ProcedureType;
  procedureId?: string;
  quantityUsed: number;
  unit: VolumeUnit;
  outcome: UsageOutcome;
  notes?: string;
}

// Filter Types
export interface MediaFormulaFilters {
  category?: MediaCategory;
  media_type?: MediaType;
  application?: ApplicationType;
  status?: MediaStatus;
  isActive?: boolean;
  is_base_media?: boolean;
  search?: string;
  createdBy?: string;
  created_by?: string;
  approved_by?: string;
  hazard_level?: HazardClass;
  cost_range?: { min: number; max: number };
  usage_range?: { min: number; max: number };
}

export interface MediaBatchFilters {
  status?: BatchStatus;
  mediaFormulaId?: string;
  preparedBy?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  search?: string;
}

export interface QualityControlFilters {
  overallResult?: TestResult;
  testedBy?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface UsageFilters {
  procedureType?: ProcedureType;
  outcome?: UsageOutcome;
  technicianId?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// NEW: Export formats for enhanced functionality
export interface ExportOptions {
  format: 'CSV' | 'Excel' | 'PDF' | 'JSON';
  includeIngredients: boolean;
  includeCalculations: boolean;
  includeCosts: boolean;
  includeSOPs: boolean;
}

// NEW: Import validation
export interface ImportValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  duplicates: string[];
  importableCount: number;
  totalCount: number;
}

// NEW: FORMULATED MEDIA SYSTEM TYPES (Step 2: Inventory Integration)

export interface FormulatedMedia {
  mediaId: string; // UUID
  name: string;
  formulationCode: string;
  linkedIngredients: FormulatedMediaIngredient[]; // Array of references to inventory_items
  compositionPercentages: number[]; // Array of percentages corresponding to linkedIngredients
  batchPreparedDate: Date;
  osmolarityCalculated: number; // Calculated from inventory chemical properties
  preparedBy: string; // User ID/name
  notes?: string;
  
  // Additional calculated fields
  totalVolume: number; // Total batch volume in mL
  costPerML: number; // Calculated cost per mL
  expiryDate: Date; // Calculated from preparation date + shortest ingredient shelf life
  status: FormulatedMediaStatus;
  qualityScore?: number; // 0-10 based on ingredient quality and calculations
  
  // Audit fields
  createdAt: Date;
  updatedAt: Date;
  lastModifiedBy: string;
  
  // Integration fields
  sourceFormulaId?: string; // Link to MediaFormula if based on existing formula
  batchNumber: string; // Unique batch identifier
  storageLocation?: string;
  temperatureLog?: TemperatureLogEntry[];
}

export interface FormulatedMediaIngredient {
  ingredientId: string;
  inventoryItemId: string; // Reference to inventory_items table
  chemicalName: string; // From inventory item
  amountUsed: number; // Actual amount used in preparation
  unit: string; // Unit of measurement (mg, mL, g, etc.)
  percentageByWeight: number; // Calculated percentage by weight
  percentageByVolume?: number; // For liquid ingredients
  
  // Chemical properties (from inventory)
  molecularWeight?: number;
  osmolarityContribution: number; // Calculated contribution to total osmolarity
  hazardClass?: 'non-hazardous' | 'irritant' | 'toxic' | 'corrosive' | 'flammable' | 'biohazard';
  storageTemperature?: 'Room Temp' | '4°C' | '-20°C' | '-80°C' | 'LN2';
  
  // Batch tracking
  lotNumber?: string;
  expiryDate?: Date;
  supplierBatch?: string;
  
  // Quality data
  purity?: number; // Percentage purity
  actualConcentration?: number; // Verified concentration
  qualityNotes?: string;
}

export type FormulatedMediaStatus = 
  | 'Preparing'
  | 'QC_Pending' 
  | 'QC_Passed'
  | 'QC_Failed'
  | 'In_Use'
  | 'Expired'
  | 'Discarded';

export interface TemperatureLogEntry {
  timestamp: Date;
  temperature: number;
  location: string;
  recordedBy: string;
  notes?: string;
}

export interface FormulatedMediaCalculation {
  totalOsmolarity: number;
  osmolarityBreakdown: OsmolarityContribution[];
  totalCost: number;
  costBreakdown: CostContribution[];
  qualityAssessment: QualityAssessment;
  compatibilityWarnings: string[];
  preparationInstructions: string[];
}

export interface OsmolarityContribution {
  ingredientName: string;
  contribution: number; // mOsm/kg
  percentage: number; // Percentage of total osmolarity
}

export interface CostContribution {
  ingredientName: string;
  cost: number; // Cost in currency
  percentage: number; // Percentage of total cost
}

export interface QualityAssessment {
  overallScore: number; // 0-10
  factors: QualityFactor[];
  recommendations: string[];
}

export interface QualityFactor {
  factor: string;
  score: number; // 0-10
  weight: number; // Importance weight
  notes?: string;
}

// API Request/Response types for Formulated Media
export interface CreateFormulatedMediaRequest {
  name: string;
  formulationCode?: string;
  linkedIngredients: {
    inventoryItemId: string;
    amountUsed: number;
    unit: string;
  }[];
  totalVolume: number;
  notes?: string;
  sourceFormulaId?: string;
  storageLocation?: string;
}

export interface FormulatedMediaResponse {
  success: boolean;
  data: FormulatedMedia;
  calculations?: FormulatedMediaCalculation;
  message?: string;
}

export interface FormulatedMediaListResponse {
  success: boolean;
  data: FormulatedMedia[];
  total: number;
  page: number;
  limit: number;
  message?: string;
}

export interface FormulatedMediaFilters {
  status?: FormulatedMediaStatus;
  preparedBy?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  osmolarityRange?: {
    min: number;
    max: number;
  };
  costRange?: {
    min: number;
    max: number;
  };
  qualityScoreRange?: {
    min: number;
    max: number;
  };
  containsIngredient?: string; // Search by ingredient name
  formulationCode?: string;
  search?: string;
}

// STOCK MEDIA SYSTEM TYPES

// Stock Media Status enum
export type StockMediaStatus = 
  | 'Available' 
  | 'Used' 
  | 'Expired' 
  | 'Discarded';

// QC Status enum
export type QCStatus = 
  | 'Passed' 
  | 'Failed' 
  | 'Pending' 
  | 'N/A';

// Ingredient Type enum
export type IngredientType = 'chemical' | 'media';

// Storage Location Structure
export interface StorageLocation {
  compartment: string; // e.g., "Freezer A"
  rack?: string; // e.g., "Rack 1"
  box?: string; // e.g., "Box 3"
  position?: string; // e.g., "Position A1"
  temperature?: number;
  full_location: string; // e.g., "Freezer A > Rack 1 > Box 3 > Position A1"
}

// Main Stock Media Entity
export interface StockMedia {
  stock_media_id: string;
  media_id: string; // Links to Media Master
  batch_id: string; // Links to MediaCreation Table
  prepared_volume: number;
  remaining_volume: number;
  status: StockMediaStatus;
  storage_location: StorageLocation;
  expiration_date: Date;
  prepared_date: Date;
  prepared_by: string;
  qc_status: QCStatus;
  notes?: string;
  is_base_media: boolean;
  is_aliquoted: boolean;
  aliquot_details?: AliquotDetails;
  barcode?: string;
  qr_code?: string;
  media_formula?: MediaFormula;
  usage_history: MediaUsageLog[];
  created_at: Date;
  updated_at: Date;
}

// Aliquot Details for subdivided batches
export interface AliquotDetails {
  total_aliquots: number;
  volume_per_aliquot: number;
  unit: VolumeUnit;
  container_type: string; // e.g., "5 mL vials", "15 mL tubes"
  used_aliquots: number;
  remaining_aliquots: number;
}

// Media Usage Logging System
export interface MediaUsageLog {
  usage_id: string;
  linked_stock_media_id: string;
  used_in_batch_id: string;
  volume_used: number;
  unit: VolumeUnit;
  date_used: Date;
  used_by: string;
  purpose: string; // e.g., "Ingredient in IVF Medium Batch MED-20241204-001"
  linked_batch_details?: MediaBatchCreation;
  created_at: Date;
}

// Enhanced Media Batch Creation for Stock Integration
export interface MediaBatchCreation {
  batch_id: string;
  media_id: string;
  batch_volume: number;
  unit: string;
  prepared_by: string;
  preparation_date: string;
  status: BatchStatus;
  notes: string;
  is_base_media: boolean;
  formula?: MediaFormula;
  ingredients: BatchIngredient[];
  media_ingredients: StockMediaIngredient[]; // NEW: For stock media ingredients
  total_cost: number;
  estimated_ph?: number;
  estimated_osmolarity?: number;
  estimated_stability_days?: number;
}

// Stock Media as Ingredient
export interface StockMediaIngredient {
  stock_media_id: string;
  media_name: string;
  volume_required: number;
  volume_available: number;
  unit: VolumeUnit;
  expiration_date: Date;
  qc_status: QCStatus;
  storage_location: string;
  sufficient_stock: boolean;
  is_expired: boolean;
  cost_per_ml: number;
  total_cost: number;
  stock_media?: StockMedia;
}

// Enhanced BatchIngredient with ingredient type
export interface BatchIngredient {
  ingredient_type: IngredientType;
  // For chemical ingredients
  chemical_name?: string;
  inventory_item_id?: string;
  amount_required?: number;
  unit?: string;
  stock_available?: number;
  unit_cost?: number;
  total_cost: number;
  hazard_class?: HazardClass;
  sufficient_stock: boolean;
  molecular_weight?: number;
  cas_no?: string;
  supplier?: string;
  lot_number?: string;
  expiry_date?: string;
  // For media ingredients
  stock_media_id?: string;
  media_name?: string;
  volume_required?: number;
  volume_available?: number;
  qc_status?: QCStatus;
  storage_location?: string;
  is_expired?: boolean;
}

// Storage Management
export interface StorageCompartment {
  id: string;
  name: string;
  type: 'Freezer' | 'Fridge' | 'Room Temperature' | 'Incubator';
  temperature: number;
  capacity: number;
  current_usage: number;
  racks: StorageRack[];
}

export interface StorageRack {
  id: string;
  compartment_id: string;
  name: string;
  boxes: StorageBox[];
}

export interface StorageBox {
  id: string;
  rack_id: string;
  name: string;
  positions: StoragePosition[];
}

export interface StoragePosition {
  id: string;
  box_id: string;
  position: string; // e.g., "A1", "B3"
  is_occupied: boolean;
  stock_media_id?: string;
}

// Traceability and Reporting
export interface StockMediaTraceability {
  stock_media_id: string;
  media_name: string;
  batch_chain: TraceabilityNode[];
  downstream_usage: TraceabilityNode[];
  quality_chain: QCTraceability[];
  total_usage_volume: number;
  creation_cost: number;
  cost_per_ml: number;
}

export interface TraceabilityNode {
  batch_id: string;
  batch_type: 'source' | 'destination';
  media_name: string;
  volume: number;
  date: Date;
  technician: string;
  purpose: string;
}

export interface QCTraceability {
  qc_date: Date;
  qc_technician: string;
  qc_result: QCStatus;
  qc_notes?: string;
  parameters_tested: string[];
}

// Export and Reporting Types
export interface UsageCertificate {
  stock_media_id: string;
  media_name: string;
  batch_details: StockMedia;
  usage_summary: UsageSummary;
  qc_history: QCTraceability[];
  downstream_batches: TraceabilityNode[];
  generated_by: string;
  generated_at: Date;
}

export interface UsageSummary {
  total_prepared: number;
  total_used: number;
  remaining: number;
  usage_efficiency: number;
  number_of_batches_created: number;
  average_volume_per_batch: number;
}

// Filters for Stock Media
export interface StockMediaFilters {
  media_type?: MediaType;
  status?: StockMediaStatus;
  qc_status?: QCStatus;
  expiration_status?: 'Active' | 'Near Expiry' | 'Expired';
  storage_compartment?: string;
  is_base_media?: boolean;
  prepared_by?: string;
  date_range?: {
    start: Date;
    end: Date;
  };
  search?: string;
  volume_range?: {
    min: number;
    max: number;
  };
}

// API Response Types for Stock Media
export interface StockMediaResponse {
  success: boolean;
  data: StockMedia;
  message?: string;
}

export interface StockMediaListResponse {
  success: boolean;
  data: StockMedia[];
  total: number;
  page: number;
  limit: number;
  message?: string;
}

export interface UsageLogResponse {
  success: boolean;
  data: MediaUsageLog[];
  message?: string;
}

// Batch Split Operation
export interface BatchSplitRequest {
  source_stock_media_id: string;
  split_operations: SplitOperation[];
  reason: string;
  performed_by: string;
}

export interface SplitOperation {
  volume: number;
  new_storage_location: StorageLocation;
  aliquot_details?: AliquotDetails;
  notes?: string;
}

export interface BatchSplitResult {
  success: boolean;
  original_batch: StockMedia;
  new_batches: StockMedia[];
  message?: string;
}

// SYSTEM REPAIR AND INTEGRITY TYPES

export interface SystemScanResult {
  scan_id: string;
  scan_date: Date;
  scanned_by: string;
  total_records_scanned: number;
  issues_found: number;
  orphaned_records: OrphanedRecord[];
  broken_relationships: BrokenRelationship[];
  data_integrity_issues: DataIntegrityIssue[];
  auto_fixable_count: number;
  manual_review_count: number;
  status: 'In Progress' | 'Completed' | 'Failed';
}

export interface OrphanedRecord {
  record_type: 'MediaBatch' | 'MediaFormula' | 'QualityControl' | 'MediaUsage' | 'StockMedia' | 'MediaBatchIngredient';
  record_id: string;
  record_name?: string;
  orphan_reason: string;
  missing_parent_type: string;
  missing_parent_id: string;
  suggested_fix: 'Archive' | 'Auto-Link' | 'Manual Review';
  auto_fixable: boolean;
  suggested_parent?: SuggestedParent;
  created_date: Date;
  last_modified: Date;
}

export interface BrokenRelationship {
  relationship_type: 'Formula-Batch' | 'Batch-QC' | 'Batch-Usage' | 'Formula-Ingredient' | 'Stock-Batch' | 'Batch-StockIngredient';
  parent_id: string;
  parent_type: string;
  child_id: string;
  child_type: string;
  break_reason: string;
  suggested_fix: 'Remove Reference' | 'Update Reference' | 'Archive Child' | 'Manual Review';
  auto_fixable: boolean;
  confidence_score: number; // 0-100
  suggested_replacement?: SuggestedReplacement;
}

export interface DataIntegrityIssue {
  issue_type: 'Invalid Date' | 'Negative Volume' | 'Missing Critical Field' | 'Duplicate Record' | 'Invalid Status' | 'Circular Reference';
  record_type: string;
  record_id: string;
  field_name?: string;
  current_value?: any;
  suggested_value?: any;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  auto_fixable: boolean;
  fix_description: string;
}

export interface SuggestedParent {
  parent_id: string;
  parent_type: string;
  parent_name: string;
  confidence_score: number;
  match_criteria: string[];
}

export interface SuggestedReplacement {
  replacement_id: string;
  replacement_type: string;
  replacement_name: string;
  confidence_score: number;
  match_criteria: string[];
}

export interface RepairAction {
  action_id: string;
  action_type: 'Fix' | 'Archive' | 'Skip';
  target_record_type: string;
  target_record_id: string;
  fix_type: 'Auto-Link' | 'Update-Reference' | 'Archive-Record' | 'Fix-Data' | 'Remove-Reference';
  fix_parameters: { [key: string]: any };
  applied: boolean;
  applied_at?: Date;
  applied_by?: string;
  result?: 'Success' | 'Failed' | 'Partial';
  error_message?: string;
}

export interface RepairExecutionResult {
  execution_id: string;
  scan_id: string;
  total_actions: number;
  successful_fixes: number;
  failed_fixes: number;
  skipped_actions: number;
  execution_time_ms: number;
  completed_at: Date;
  actions_performed: RepairAction[];
  summary_report: RepairSummaryReport;
}

export interface RepairSummaryReport {
  orphaned_records_fixed: number;
  relationships_repaired: number;
  data_issues_resolved: number;
  records_archived: number;
  total_records_affected: number;
  cost_impact?: number;
  quality_score_improvement?: number;
}

export interface ArchivedRecord {
  archive_id: string;
  original_record_type: string;
  original_record_id: string;
  original_data: any;
  archive_reason: string;
  archived_by: string;
  archived_at: Date;
  scan_id: string;
  recovery_possible: boolean;
  retention_period_days: number;
}

export interface SystemHealthScore {
  overall_score: number; // 0-100
  data_integrity_score: number;
  relationship_integrity_score: number;
  orphaned_records_score: number;
  last_scan_date: Date;
  issues_trend: 'Improving' | 'Stable' | 'Degrading';
  recommendations: string[];
}

// API Request/Response Types for System Repair
export interface SystemScanRequest {
  scan_types: ('OrphanedRecords' | 'BrokenRelationships' | 'DataIntegrity')[];
  include_tables: string[];
  date_range?: {
    start: Date;
    end: Date;
  };
  auto_fix_safe_issues: boolean;
}

export interface RepairExecutionRequest {
  scan_id: string;
  selected_actions: string[]; // Array of action IDs
  auto_fix_threshold: number; // Confidence score threshold for auto-fixing
  archive_irreparable: boolean;
  create_backup: boolean;
}

export interface SystemScanResponse {
  success: boolean;
  data: SystemScanResult;
  message?: string;
}

export interface RepairExecutionResponse {
  success: boolean;
  data: RepairExecutionResult;
  message?: string;
}

export interface SystemHealthResponse {
  success: boolean;
  data: SystemHealthScore;
  message?: string;
}

export interface RepairCSVExport {
  scan_id: string;
  execution_id?: string;
  include_sections: ('Issues' | 'Actions' | 'Results' | 'Archived')[];
  format: 'CSV' | 'Excel';
}

// Repair Configuration
export interface RepairConfiguration {
  auto_fix_confidence_threshold: number; // 0-100
  archive_retention_days: number;
  enable_auto_linking: boolean;
  enable_data_correction: boolean;
  enable_archiving: boolean;
  notification_recipients: string[];
  backup_before_repair: boolean;
  max_records_per_scan: number;
}

export interface RepairAuditLog {
  log_id: string;
  timestamp: Date;
  action_type: 'Scan' | 'Repair' | 'Archive' | 'Restore';
  performed_by: string;
  affected_records: number;
  scan_id?: string;
  execution_id?: string;
  details: string;
  success: boolean;
}

// NEW: Step 9 - Final Hardening: Enhanced Audit Logging & Performance Optimization

// Enhanced Audit Logging System
export interface MediaAuditLog {
  action_id: string; // AUD-{timestamp}-{sequential}
  user_id: string;
  action_type: 'CREATE' | 'UPDATE' | 'DELETE' | 'QC_RESULT_CHANGE' | 'USAGE_LOG' | 'STATUS_CHANGE' | 'APPROVAL' | 'BATCH_SPLIT' | 'FORMULA_UPDATE';
  affected_module: 'MediaPreparation' | 'UsageLog' | 'QualityControl' | 'StockMedia' | 'MediaFormula' | 'MediaBatch' | 'SystemIntegrity';
  target_record_type: string; // e.g., 'MediaBatch', 'MediaFormula', 'QualityControl'
  target_record_id: string;
  timestamp: Date;
  old_value?: any; // JSON serialized previous state
  new_value?: any; // JSON serialized new state
  changed_fields?: string[]; // Array of field names that changed
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  action_source: 'USER_INTERFACE' | 'API_CALL' | 'SYSTEM_AUTOMATED' | 'BATCH_OPERATION' | 'SYSTEM_REPAIR';
  session_id?: string;
  ip_address?: string;
  user_agent?: string;
  notes?: string;
  is_system_generated: boolean;
  compliance_flags?: string[]; // e.g., ['GMP', 'FDA_21CFR11', 'ISO_15189']
  immutable_hash: string; // SHA-256 hash for tamper detection
  created_at: Date;
}

// Audit Trail Query Interface
export interface AuditTrailFilters {
  target_record_id?: string;
  target_record_type?: string;
  action_type?: MediaAuditLog['action_type'];
  affected_module?: MediaAuditLog['affected_module'];
  user_id?: string;
  severity?: MediaAuditLog['severity'];
  date_range?: {
    start: Date;
    end: Date;
  };
  changed_fields?: string[];
  action_source?: MediaAuditLog['action_source'];
  search_term?: string;
}

export interface AuditTrailResponse {
  success: boolean;
  data: MediaAuditLog[];
  total: number;
  page: number;
  limit: number;
  summary: AuditSummary;
  message?: string;
}

export interface AuditSummary {
  total_actions: number;
  actions_by_type: { [key in MediaAuditLog['action_type']]: number };
  actions_by_user: { [user_id: string]: number };
  actions_by_severity: { [key in MediaAuditLog['severity']]: number };
  most_active_module: string;
  time_period: {
    start: Date;
    end: Date;
  };
}

// Formula Caching System
export interface MediaFormulaCacheEntry {
  cache_key: string; // formula_id or search_pattern
  formula_data: MediaFormula;
  usage_count: number;
  last_accessed: Date;
  cache_created: Date;
  cache_expires: Date;
  is_hot: boolean; // Frequently accessed formulas
  access_frequency_score: number; // Calculated based on access pattern
}

export interface FormulaCacheConfiguration {
  max_cache_size: number; // Default: 10 formulas
  refresh_interval_hours: number; // Default: 6 hours
  eviction_policy: 'LRU' | 'LFU' | 'TTL';
  enable_preloading: boolean; // Preload top 5 formulas on startup
  hot_threshold: number; // Access count threshold for "hot" designation
  cache_statistics_enabled: boolean;
}

export interface CacheStatistics {
  cache_hit_rate: number; // Percentage of cache hits vs total requests
  total_requests: number;
  cache_hits: number;
  cache_misses: number;
  evictions: number;
  current_cache_size: number;
  max_cache_size: number;
  average_access_time_ms: number;
  most_accessed_formulas: Array<{
    formula_id: string;
    formula_name: string;
    access_count: number;
    last_accessed: Date;
  }>;
  cache_efficiency_score: number; // 0-100 based on hit rate and performance
  last_reset: Date;
}

// System Validator Enhanced Types
export interface SystemValidatorConfiguration {
  auto_run_schedule: 'DISABLED' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  auto_run_time?: string; // e.g., "02:00" for 2 AM
  enable_email_notifications: boolean;
  notification_recipients: string[];
  auto_fix_threshold: number; // 0-100 confidence score
  max_auto_fixes_per_run: number;
  enable_performance_monitoring: boolean;
  export_format_preferences: ('JSON' | 'CSV' | 'PDF')[];
}

export interface ValidatorExecutionResult {
  execution_id: string;
  execution_type: 'MANUAL' | 'SCHEDULED' | 'API_TRIGGERED';
  started_at: Date;
  completed_at: Date;
  duration_ms: number;
  total_checks_performed: number;
  issues_found: number;
  auto_fixes_applied: number;
  manual_review_required: number;
  overall_health_score: number; // 0-100
  health_improvement: number; // Change from previous run
  modules_scanned: string[];
  performance_metrics: ValidationPerformanceMetrics;
  recommendations: ValidationRecommendation[];
  export_files: ExportFileInfo[];
  status: 'COMPLETED' | 'PARTIAL' | 'FAILED' | 'CANCELLED';
  error_message?: string;
}

export interface ValidationPerformanceMetrics {
  database_response_time_ms: number;
  total_records_processed: number;
  processing_rate_per_second: number;
  memory_usage_mb: number;
  cpu_usage_percent: number;
  cache_hit_rate: number;
  query_optimization_suggestions: string[];
}

export interface ValidationRecommendation {
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'PERFORMANCE' | 'DATA_INTEGRITY' | 'SECURITY' | 'COMPLIANCE' | 'OPTIMIZATION';
  title: string;
  description: string;
  impact_assessment: string;
  estimated_effort: 'LOW' | 'MEDIUM' | 'HIGH';
  implementation_steps: string[];
  affected_modules: string[];
  deadline_recommendation?: Date;
}

export interface ExportFileInfo {
  file_id: string;
  filename: string;
  format: 'JSON' | 'CSV' | 'PDF';
  size_bytes: number;
  created_at: Date;
  download_url: string;
  expires_at: Date;
  content_summary: string;
}

// Developer Tools Interface
export interface DeveloperToolsAccess {
  user_id: string;
  user_role: 'ADMIN' | 'DEVELOPER' | 'SUPER_USER';
  granted_permissions: DeveloperPermission[];
  access_granted_by: string;
  access_granted_at: Date;
  access_expires_at?: Date;
  is_active: boolean;
}

export type DeveloperPermission = 
  | 'SYSTEM_REVALIDATION'
  | 'AUDIT_LOG_ACCESS'
  | 'CACHE_MANAGEMENT'
  | 'PERFORMANCE_MONITORING'
  | 'DATA_EXPORT'
  | 'SYSTEM_CONFIGURATION'
  | 'EMERGENCY_FIXES';

export interface SystemRevalidationRequest {
  requested_by: string;
  reason: string;
  scope: 'FULL_SYSTEM' | 'SPECIFIC_MODULES' | 'INTEGRITY_ONLY' | 'PERFORMANCE_ONLY';
  target_modules?: string[];
  include_auto_fixes: boolean;
  include_cache_refresh: boolean;
  include_audit_verification: boolean;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'EMERGENCY';
  notification_settings: {
    notify_on_completion: boolean;
    notify_on_critical_issues: boolean;
    recipients: string[];
  };
}

// Enhanced Performance Monitoring
export interface SystemPerformanceSnapshot {
  snapshot_id: string;
  timestamp: Date;
  duration_ms: number;
  api_response_times: { [endpoint: string]: number };
  database_metrics: DatabaseMetrics;
  cache_metrics: CacheStatistics;
  memory_usage: MemoryUsageInfo;
  concurrent_users: number;
  active_sessions: number;
  error_rate: number;
  throughput_requests_per_minute: number;
  health_indicators: HealthIndicator[];
}

export interface DatabaseMetrics {
  total_queries: number;
  average_query_time_ms: number;
  slow_queries_count: number;
  connection_pool_usage: number;
  deadlocks_detected: number;
  table_sizes: { [table_name: string]: number };
  index_usage_stats: { [index_name: string]: number };
}

export interface MemoryUsageInfo {
  heap_used_mb: number;
  heap_total_mb: number;
  external_mb: number;
  array_buffers_mb: number;
  gc_frequency: number;
  memory_pressure_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface HealthIndicator {
  component: string;
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'UNKNOWN';
  value: number;
  threshold: number;
  unit: string;
  message: string;
  last_checked: Date;
}

// Formula Performance Intelligence
export interface FormulaPerformanceProfile {
  formula_id: string;
  formula_name: string;
  usage_analytics: FormulaUsageAnalytics;
  performance_metrics: FormulaPerformanceMetrics;
  optimization_suggestions: OptimizationSuggestion[];
  trend_analysis: TrendAnalysis;
  cost_efficiency_score: number; // 0-100
  success_rate_score: number; // 0-100
  overall_performance_rating: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'NEEDS_IMPROVEMENT' | 'POOR';
}

export interface FormulaUsageAnalytics {
  total_batches_created: number;
  total_volume_prepared: number;
  average_batch_size: number;
  usage_frequency_per_month: number;
  most_active_users: string[];
  preferred_usage_contexts: ProcedureType[];
  seasonal_usage_patterns: SeasonalPattern[];
}

export interface FormulaPerformanceMetrics {
  average_preparation_time_minutes: number;
  qc_pass_rate: number;
  batch_success_rate: number;
  average_cost_per_batch: number;
  waste_percentage: number;
  expiry_rate: number;
  ingredient_availability_score: number;
}

export interface OptimizationSuggestion {
  type: 'COST_REDUCTION' | 'TIME_OPTIMIZATION' | 'QUALITY_IMPROVEMENT' | 'WASTE_REDUCTION' | 'INGREDIENT_SUBSTITUTION';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  title: string;
  description: string;
  estimated_savings: {
    cost_reduction_percent?: number;
    time_saved_minutes?: number;
    quality_improvement_percent?: number;
  };
  implementation_complexity: 'EASY' | 'MODERATE' | 'COMPLEX';
  requires_validation: boolean;
}

export interface TrendAnalysis {
  period_start: Date;
  period_end: Date;
  usage_trend: 'INCREASING' | 'DECREASING' | 'STABLE';
  performance_trend: 'IMPROVING' | 'DECLINING' | 'STABLE';
  cost_trend: 'INCREASING' | 'DECREASING' | 'STABLE';
  key_changes: TrendChange[];
}

export interface TrendChange {
  change_date: Date;
  change_type: 'USAGE_SPIKE' | 'PERFORMANCE_DROP' | 'COST_INCREASE' | 'QUALITY_ISSUE';
  impact_magnitude: 'LOW' | 'MEDIUM' | 'HIGH';
  probable_cause: string;
  corrective_action_taken?: string;
}

export interface SeasonalPattern {
  month: number; // 1-12
  average_usage: number;
  usage_variation_percent: number;
  peak_days: number[];
  typical_batch_sizes: number[];
}

// Integration Health Monitoring
export interface IntegrationHealthStatus {
  service_name: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE' | 'MAINTENANCE';
  response_time_ms: number;
  success_rate_percent: number;
  last_successful_call: Date;
  last_failed_call?: Date;
  error_rate_last_hour: number;
  dependency_status: DependencyStatus[];
  health_check_url?: string;
  monitoring_enabled: boolean;
}

export interface DependencyStatus {
  dependency_name: string;
  status: 'AVAILABLE' | 'UNAVAILABLE' | 'UNKNOWN';
  last_checked: Date;
  response_time_ms?: number;
  error_message?: string;
} 