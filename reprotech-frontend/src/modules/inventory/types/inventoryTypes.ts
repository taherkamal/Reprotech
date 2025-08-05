// Enhanced Inventory Types with Image, Barcode Support, and Media Formulation

export interface InventoryItem {
  id: string;
  itemName: string;
  category: string;
  subCategory: string;
  unitOfMeasure: string;
  packageSize: number;
  modules: string[];
  preferredSupplier: string;
  minLevel: number;
  maxLevel: number;
  shelfLife: number;
  storageConditions: string;
  costPrice: number;
  salePrice?: number;
  barcode: string;
  qrCode?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
  
  // NEW: Enhanced Scientific Chemical Fields
  item_id?: string; // Unique ID for compatibility
  chemical_name?: string;
  cas_number?: string;
  molecular_weight?: number; // g/mol
  density?: number; // g/mL
  purity_percent?: number;
  stock_concentration?: {
    value: number;
    unit: string;
  };
  unit?: string; // Additional unit field for chemicals
  hazard_class?: 'Safe' | 'Toxic' | 'Irritant' | 'Corrosive' | 'Flammable' | 'Oxidizer';
  storage_temperature?: string;
  available_quantity?: number; // Real-time inventory
  is_base_media?: boolean;
  expiry_date?: string;
  
  // NEW: Additional Scientific Properties (as requested)
  molecularWeight?: number; // g/mol - standardized field name
  osmolarity?: number; // mOsm/kg
  concentration?: number; // numeric value
  unitType?: 'mg/mL' | 'g/L' | 'mol/L'; // concentration units
  hazardClass?: 'non-hazardous' | 'irritant' | 'toxic' | 'corrosive' | 'flammable' | 'biohazard'; // standardized options
  chemicalGroup?: string; // chemical classification
  casNumber?: string; // CAS registry number
  storageTemperature?: 'Room Temp' | '4°C' | '-20°C' | '-80°C' | 'LN2'; // specific storage options
  
  // Enhanced Chemical Properties
  is_media_ingredient?: boolean;
  solubility?: string;
  ph_range?: string;
  osmolarity_contribution?: number;
  compatibility_notes?: string;
  
  // Enhanced Image Support
  images: ItemImage[];
  primaryImageId?: string;
  
  // Enhanced Barcode Support
  barcodeFormat: BarcodeFormat;
  alternativeBarcodes: AlternativeBarcode[];
  
  // Additional Properties
  description?: string;
  specifications?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  tags: string[];
  notes?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
}

export interface ItemImage {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  thumbnailUrl: string;
  size: number;
  mimeType: string;
  width: number;
  height: number;
  isPrimary: boolean;
  description?: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface AlternativeBarcode {
  id: string;
  code: string;
  format: BarcodeFormat;
  type: 'INTERNAL' | 'SUPPLIER' | 'MANUFACTURER' | 'CUSTOM';
  description?: string;
  isActive: boolean;
}

export type BarcodeFormat = 
  | 'CODE128' 
  | 'EAN13' 
  | 'EAN8' 
  | 'QR_CODE' 
  | 'DATA_MATRIX' 
  | 'PDF417' 
  | 'AZTEC' 
  | 'UPC_A' 
  | 'UPC_E'
  | 'CODE39'
  | 'CODE93'
  | 'CODABAR';

export interface PrintableLabel {
  id: string;
  itemId: string;
  templateType: 'STANDARD' | 'COMPACT' | 'DETAILED' | 'CUSTOM';
  dimensions: LabelDimensions;
  content: LabelContent;
  settings: PrintSettings;
}

export interface LabelDimensions {
  width: number;
  height: number;
  unit: 'mm' | 'inch';
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface LabelContent {
  includeImage: boolean;
  includeBarcode: boolean;
  includeQRCode: boolean;
  includeName: boolean;
  includeCategory: boolean;
  includePrice: boolean;
  includeExpiry: boolean;
  includeSupplier: boolean;
  customFields: CustomField[];
  layout: 'HORIZONTAL' | 'VERTICAL' | 'GRID';
}

export interface CustomField {
  id: string;
  label: string;
  value: string;
  position: FieldPosition;
  styling: FieldStyling;
}

export interface FieldPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FieldStyling {
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  color: string;
  backgroundColor?: string;
  alignment: 'left' | 'center' | 'right';
}

export interface PrintSettings {
  copies: number;
  paperSize: 'A4' | 'Letter' | 'Label_2x1' | 'Label_4x2' | 'Custom';
  orientation: 'portrait' | 'landscape';
  quality: 'draft' | 'normal' | 'high';
  colorMode: 'color' | 'grayscale' | 'monochrome';
  labelsPerPage: number;
  spacing: {
    horizontal: number;
    vertical: number;
  };
}

export interface ViewSettings {
  viewType: 'LIST' | 'GRID' | 'CARD';
  itemsPerPage: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filters: InventoryFilter[];
  showImages: boolean;
  showBarcodes: boolean;
  gridColumns: number;
  cardSize: 'small' | 'medium' | 'large';
}

export interface InventoryFilter {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between';
  value: any;
  secondValue?: any;
}

// NEW: Chemical Inventory Item (extends InventoryItem for media formulation)
export interface ChemicalInventoryItem extends InventoryItem {
  chemical_name: string;
  casNumber: string; // Updated to use standardized field name
  molecularWeight: number; // Updated to use standardized field name
  hazardClass: 'non-hazardous' | 'irritant' | 'toxic' | 'corrosive' | 'flammable' | 'biohazard'; // Updated options
  is_media_ingredient: boolean;
  available_quantity: number;
  purity_percent: number;
  concentration: number; // Standardized field
  unitType: 'mg/mL' | 'g/L' | 'mol/L'; // Standardized units
  osmolarity: number; // New field
  chemicalGroup: string; // New field
  storageTemperature: 'Room Temp' | '4°C' | '-20°C' | '-80°C' | 'LN2'; // Updated options
  expiry_date: string;
}

// NEW: Enhanced Inventory Filters for Chemical Search
export interface ChemicalInventoryFilters {
  chemical_name?: string;
  casNumber?: string; // Updated field name
  hazardClass?: 'non-hazardous' | 'irritant' | 'toxic' | 'corrosive' | 'flammable' | 'biohazard'; // Updated options
  is_media_ingredient?: boolean;
  molecular_weight_range?: {
    min: number;
    max: number;
  };
  purity_range?: {
    min: number;
    max: number;
  };
  available_quantity_range?: {
    min: number;
    max: number;
  };
  // NEW: Additional filter fields
  concentration_range?: {
    min: number;
    max: number;
  };
  unitType?: 'mg/mL' | 'g/L' | 'mol/L';
  osmolarity_range?: {
    min: number;
    max: number;
  };
  chemicalGroup?: string;
  storageTemperature?: 'Room Temp' | '4°C' | '-20°C' | '-80°C' | 'LN2'; // Updated options
  expiry_status?: 'Active' | 'Near Expiry' | 'Expired';
  category?: string;
  search?: string;
}

export interface BarcodeGenerationRequest {
  code: string;
  format: BarcodeFormat;
  width: number;
  height: number;
  includeText: boolean;
  fontSize: number;
  margins: number;
  backgroundColor: string;
  foregroundColor: string;
}

export interface BarcodeGenerationResult {
  success: boolean;
  dataUrl?: string;
  svg?: string;
  error?: string;
  dimensions: {
    width: number;
    height: number;
  };
}

export interface ImageUploadRequest {
  file: File;
  itemId: string;
  description?: string;
  isPrimary?: boolean;
}

export interface ImageUploadResult {
  success: boolean;
  image?: ItemImage;
  error?: string;
}

export interface InventoryBatch {
  id: string;
  itemId: string;
  batchNumber: string;
  lotNumber?: string;
  supplier: string;
  quantityReceived: number;
  quantityInStock: number;
  unitOfMeasure: string;
  receivedDate: string;
  expiryDate?: string;
  daysUntilExpiry?: number;
  status: 'AVAILABLE' | 'LOW' | 'EXPIRED' | 'QUARANTINE' | 'RECALLED' | 'ASSIGNED_TO_BIOBANK';
  costPerUnit: number;
  totalCost: number;
  storageLocationId?: string;
  qcStatus?: 'PENDING' | 'PASSED' | 'FAILED' | 'NOT_REQUIRED';
  qcDate?: string;
  qcNotes?: string;
  images: ItemImage[];
  barcodes: AlternativeBarcode[];

  // NEW: Biobank Integration Fields (Step 3)
  linkedBiobankSample?: string; // Reference to biobank_samples ID (optional)
  isBiologicalSample: boolean;
  sampleType?: BiologicalSampleType; // Only required if isBiologicalSample is true
  viabilityStatus?: ViabilityStatus; // Only applicable to biological samples
  
  // Additional biobank-related fields
  biobankTransferId?: string; // Reference to transfer record
  biobankStoragePosition?: string; // Position in LN₂ tank (e.g., "Tank-A-Canister-3-Goblet-5-Position-15")
  biobankTransferDate?: string; // When transferred to biobank
  biobankTransferredBy?: string; // Who transferred to biobank
  temperatureAtTransfer?: number; // Temperature during transfer (-196°C for LN₂)
  qualityScoreAtTransfer?: number; // Quality score when transferred (1-10)
  biobankNotes?: string; // Special notes for biobank handling
}

// NEW: Biological Sample Types for Biobank Integration
export type BiologicalSampleType = 
  | 'Semen' 
  | 'Oocyte' 
  | 'Embryo' 
  | 'Fibroblast' 
  | 'DNA' 
  | 'RNA' 
  | 'Protein';

// NEW: Viability Status for Biological Samples
export type ViabilityStatus = 
  | 'viable' 
  | 'non-viable' 
  | 'unknown';

// NEW: Biobank Integration Status for tracking
export type BiobankIntegrationStatus = 
  | 'NOT_APPLICABLE'    // Non-biological samples
  | 'READY_FOR_TRANSFER' // Biological sample ready for biobank
  | 'TRANSFER_PENDING'   // Transfer initiated but not completed
  | 'IN_BIOBANK'        // Successfully transferred to biobank
  | 'TRANSFER_FAILED'   // Transfer attempt failed
  | 'RETRIEVED'         // Retrieved from biobank for use

export interface StorageLocation {
  id: string;
  locationCode: string;
  name: string;
  type: 'SITE' | 'BUILDING' | 'ROOM' | 'STORAGE_UNIT' | 'SHELF' | 'BIN';
  parentId?: string;
  conditions: string;
  capacity: number;
  currentOccupancy: number;
  temperature?: number;
  humidity?: number;
  status: 'ACTIVE' | 'MAINTENANCE' | 'OFFLINE';
  barcode?: string;
  qrCode?: string;
  images: ItemImage[];
}

export interface StockMovement {
  id: string;
  type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT' | 'TRANSFER' | 'WASTE' | 'CONSUMPTION';
  itemId: string;
  batchId?: string;
  quantity: number;
  unitOfMeasure: string;
  costPerUnit: number;
  totalCost: number;
  reference: string;
  linkedModule?: string;
  linkedProcedure?: string;
  linkedAnimalId?: string;
  fromLocationId?: string;
  toLocationId?: string;
  staffId: string;
  staffName: string;
  movementDate: string;
  notes?: string;
  reason?: string;
  approvedBy?: string;
  isAutomated: boolean;
  images: ItemImage[];
  attachments: DocumentAttachment[];
}

export interface DocumentAttachment {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  uploadedBy: string;
  description?: string;
}

export interface InventoryAnalytics {
  totalItems: number;
  totalValue: number;
  criticalAlerts: number;
  expiryWarnings: number;
  lowStockItems: number;
  reorderSuggestions: number;
  turnoverRate: number;
  accuracy: number;
  categoryDistribution: CategoryAnalytics[];
  valueDistribution: ValueDistribution[];
  movementTrends: MovementTrend[];
}

export interface CategoryAnalytics {
  category: string;
  itemCount: number;
  totalValue: number;
  percentage: number;
  averageTurnover: number;
  alertCount: number;
}

export interface ValueDistribution {
  range: string;
  itemCount: number;
  totalValue: number;
  percentage: number;
}

export interface MovementTrend {
  date: string;
  stockIn: number;
  stockOut: number;
  adjustments: number;
  value: number;
}

// Additional types for global search
export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: 'DRAFT' | 'SENT' | 'CONFIRMED' | 'RECEIVED' | 'CANCELLED';
  totalAmount: number;
  currency: string;
  items: PurchaseOrderItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  unitOfMeasure: string;
  specifications?: string;
}

export interface ThresholdAlert {
  id: string;
  itemId: string;
  itemName: string;
  alertType: 'LOW_STOCK' | 'EXPIRY_WARNING' | 'OVERSTOCK' | 'QUALITY_ISSUE';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  thresholdValue: number;
  currentValue: number;
  isActive: boolean;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

// Export all types
export type {
  InventoryItem,
  ChemicalInventoryItem,
  ChemicalInventoryFilters,
  ItemImage,
  AlternativeBarcode,
  BarcodeFormat,
  PrintableLabel,
  LabelDimensions,
  LabelContent,
  CustomField,
  FieldPosition,
  FieldStyling,
  PrintSettings,
  ViewSettings,
  InventoryFilter,
  BarcodeGenerationRequest,
  BarcodeGenerationResult,
  ImageUploadRequest,
  ImageUploadResult,
  InventoryBatch,
  StorageLocation,
  StockMovement,
  DocumentAttachment,
  InventoryAnalytics,
  CategoryAnalytics,
  ValueDistribution,
  MovementTrend
}; 
