// Carrier Matrix Type Definitions for Risk Matrix Visualization

import { CarrierStatus, GeneticRisk, AnimalRiskProfile } from './geneticRisk';

export interface CarrierMatrix {
  matrixId: string;
  matrixName: string;
  description: string;
  
  // Matrix dimensions
  animals: CarrierMatrixAnimal[];
  snps: CarrierMatrixSNP[];
  
  // Matrix data
  carrierData: CarrierMatrixCell[][];
  
  // Matrix metadata
  species: string;
  breed?: string;
  populationId?: string;
  
  // Generation info
  generatedAt: string;
  generatedBy: string;
  lastUpdated: string;
  
  // Quality metrics
  completeness: number; // 0-1
  dataQuality: number; // 0-1
  coverage: {
    totalCells: number;
    testedCells: number;
    missingCells: number;
    unknownCells: number;
  };
  
  // Summary statistics
  summaryStats: {
    totalAnimals: number;
    totalSNPs: number;
    clearCount: number;
    carrierCount: number;
    affectedCount: number;
    unknownCount: number;
    
    // By status
    statusDistribution: {
      status: 'Clear' | 'Carrier' | 'Affected' | 'Unknown';
      count: number;
      percentage: number;
    }[];
    
    // Risk levels
    riskDistribution: {
      level: 'Low' | 'Moderate' | 'High' | 'Critical';
      count: number;
      percentage: number;
    }[];
  };
  
  // Filtering and sorting
  appliedFilters: CarrierMatrixFilters;
  sortConfig: {
    column: 'animal' | 'snp' | 'risk_score';
    direction: 'asc' | 'desc';
  };
  
  // Display configuration
  displayConfig: CarrierMatrixDisplayConfig;
}

export interface CarrierMatrixAnimal {
  animalId: string;
  internalNumber: string;
  animalName: string;
  species: string;
  breed?: string;
  sex: 'Male' | 'Female';
  birthDate: string;
  age: number;
  
  // Family information
  sireId?: string;
  sireName?: string;
  damId?: string;
  damName?: string;
  generation?: number;
  
  // Risk summary
  overallRiskScore: number; // 0-100
  riskCategory: 'Low' | 'Moderate' | 'High' | 'Critical';
  carrierCount: number;
  affectedCount: number;
  clearCount: number;
  unknownCount: number;
  
  // Matrix position
  matrixRow: number;
  isSelected: boolean;
  isHighlighted: boolean;
  
  // Additional metadata
  tags: string[];
  notes?: string;
  lastTested?: string;
}

export interface CarrierMatrixSNP {
  snpId: string;
  rsId?: string;
  chromosome: string;
  position: number;
  geneSymbol?: string;
  
  // Risk information
  riskType: 'Deleterious' | 'Disease_susceptibility' | 'Performance_impact' | 'Fertility_impact' | 'Structural_defect';
  traitAffected: string;
  diseaseName?: string;
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Lethal';
  inheritancePattern: 'Recessive' | 'Dominant' | 'X_linked' | 'Complex' | 'Unknown';
  
  // Allele information
  riskAllele: string;
  normalAllele: string;
  riskAlleleFrequency: number;
  
  // Matrix statistics for this SNP
  columnStats: {
    totalTested: number;
    clearCount: number;
    carrierCount: number;
    affectedCount: number;
    unknownCount: number;
    carrierFrequency: number;
    affectedFrequency: number;
  };
  
  // Matrix position
  matrixColumn: number;
  isSelected: boolean;
  isHighlighted: boolean;
  
  // Display properties
  color: string;
  priority: number;
  isVisible: boolean;
}

export interface CarrierMatrixCell {
  animalId: string;
  snpId: string;
  
  // Carrier status
  status: 'Clear' | 'Carrier' | 'Affected' | 'Unknown';
  genotype: string;
  allele1: string;
  allele2: string;
  
  // Quality metrics
  confidence: number; // 0-1
  callQuality: number;
  depth: number;
  
  // Risk assessment
  riskScore: number; // 0-100
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  
  // Visual properties
  backgroundColor: string;
  textColor: string;
  icon: string;
  tooltip: string;
  
  // Interaction states
  isSelected: boolean;
  isHighlighted: boolean;
  isHovered: boolean;
  
  // Additional data
  testDate?: string;
  testMethod?: string;
  laboratory?: string;
  
  // Validation
  isValidated: boolean;
  needsConfirmation: boolean;
  
  // Inheritance information
  inheritanceSource?: 'Sire' | 'Dam' | 'Both' | 'Unknown';
  parentalGenotypes?: {
    sire?: string;
    dam?: string;
  };
}

export interface CarrierMatrixFilters {
  // Animal filters
  animalIds?: string[];
  sexes?: ('Male' | 'Female')[];
  ageRange?: {
    min: number;
    max: number;
  };
  breeds?: string[];
  riskCategories?: ('Low' | 'Moderate' | 'High' | 'Critical')[];
  
  // SNP filters
  snpIds?: string[];
  chromosomes?: string[];
  riskTypes?: string[];
  severityLevels?: ('Mild' | 'Moderate' | 'Severe' | 'Lethal')[];
  inheritancePatterns?: string[];
  traitCategories?: string[];
  
  // Status filters
  carrierStatuses?: ('Clear' | 'Carrier' | 'Affected' | 'Unknown')[];
  riskScoreRange?: {
    min: number;
    max: number;
  };
  confidenceRange?: {
    min: number;
    max: number;
  };
  
  // Quality filters
  minCallQuality?: number;
  requireValidation?: boolean;
  excludeUnknown?: boolean;
  
  // Temporal filters
  testDateRange?: {
    start: string;
    end: string;
  };
  
  // Family filters
  includeFamily?: boolean;
  generations?: number[];
  familyIds?: string[];
  
  // Text search
  searchTerm?: string;
  searchFields?: ('animalName' | 'internalNumber' | 'snpId' | 'geneSymbol' | 'traitAffected')[];
}

export interface CarrierMatrixDisplayConfig {
  // Matrix appearance
  cellSize: 'Small' | 'Medium' | 'Large';
  showGrid: boolean;
  showTooltips: boolean;
  showIcons: boolean;
  
  // Color scheme
  colorScheme: 'Default' | 'Colorblind_friendly' | 'High_contrast' | 'Grayscale';
  colorMapping: {
    clear: string;
    carrier: string;
    affected: string;
    unknown: string;
    selected: string;
    highlighted: string;
  };
  
  // Row display
  showAnimalImages: boolean;
  showAnimalDetails: boolean;
  showRiskScores: boolean;
  animalSortBy: 'Name' | 'Internal_number' | 'Risk_score' | 'Age' | 'Carrier_count';
  
  // Column display
  showSNPDetails: boolean;
  showGeneNames: boolean;
  showFrequencies: boolean;
  snpSortBy: 'Chromosome' | 'Position' | 'Risk_type' | 'Severity' | 'Carrier_frequency';
  
  // Matrix interactions
  enableSelection: boolean;
  enableMultiSelect: boolean;
  enableHover: boolean;
  enableDragSelect: boolean;
  
  // Export settings
  includeInExport: {
    animalDetails: boolean;
    snpDetails: boolean;
    qualityMetrics: boolean;
    statistics: boolean;
  };
  
  // Performance settings
  virtualScrolling: boolean;
  lazyLoading: boolean;
  maxVisibleRows: number;
  maxVisibleColumns: number;
}

export interface CarrierMatrixSelection {
  selectedAnimals: Set<string>;
  selectedSNPs: Set<string>;
  selectedCells: Set<string>; // "animalId_snpId"
  
  selectionStats: {
    animalCount: number;
    snpCount: number;
    cellCount: number;
    
    statusCounts: {
      clear: number;
      carrier: number;
      affected: number;
      unknown: number;
    };
    
    riskCounts: {
      low: number;
      moderate: number;
      high: number;
      critical: number;
    };
  };
  
  lastAction: 'select' | 'deselect' | 'clear' | 'select_all';
  actionTimestamp: string;
}

export interface CarrierMatrixExport {
  exportId: string;
  format: 'CSV' | 'Excel' | 'PDF' | 'Image' | 'JSON';
  
  // Export scope
  includeAllData: boolean;
  includeSelection: boolean;
  applyFilters: boolean;
  
  // Data options
  includeAnimalMetadata: boolean;
  includeSNPMetadata: boolean;
  includeQualityMetrics: boolean;
  includeStatistics: boolean;
  includeVisualization: boolean;
  
  // Formatting options
  orientation: 'Portrait' | 'Landscape';
  paperSize: 'A4' | 'Letter' | 'Legal' | 'A3';
  fontSize: number;
  includeHeader: boolean;
  includeFooter: boolean;
  includeTimestamp: boolean;
  
  // Visual options
  colorMode: 'Color' | 'Grayscale' | 'Black_white';
  resolution: 'Low' | 'Medium' | 'High' | 'Print';
  includeGrid: boolean;
  includeLegend: boolean;
  
  // Content customization
  title?: string;
  subtitle?: string;
  notes?: string;
  watermark?: string;
  
  // File options
  compression: boolean;
  passwordProtect: boolean;
  password?: string;
  
  // Export metadata
  requestedBy: string;
  requestedAt: string;
  estimatedSize: number;
  estimatedTime: number;
}

export interface CarrierMatrixStats {
  // Overall statistics
  totalAnimals: number;
  totalSNPs: number;
  totalCells: number;
  completeness: number;
  
  // Status distribution
  statusDistribution: {
    status: 'Clear' | 'Carrier' | 'Affected' | 'Unknown';
    count: number;
    percentage: number;
    animalIds: string[];
  }[];
  
  // Risk distribution
  riskDistribution: {
    level: 'Low' | 'Moderate' | 'High' | 'Critical';
    count: number;
    percentage: number;
    animalIds: string[];
  }[];
  
  // Top risk animals
  topRiskAnimals: {
    animalId: string;
    animalName: string;
    riskScore: number;
    carrierCount: number;
    affectedCount: number;
  }[];
  
  // Top risk SNPs
  topRiskSNPs: {
    snpId: string;
    traitAffected: string;
    carrierFrequency: number;
    affectedFrequency: number;
    severity: string;
  }[];
  
  // Inheritance patterns
  inheritanceStats: {
    pattern: string;
    count: number;
    percentage: number;
    averageCarrierFreq: number;
  }[];
  
  // Quality metrics
  qualityMetrics: {
    averageConfidence: number;
    averageCallQuality: number;
    validatedPercentage: number;
    needsConfirmationCount: number;
  };
  
  // Population genetics
  populationMetrics: {
    expectedCarrierFreq: number;
    observedCarrierFreq: number;
    hardyWeinbergDeviations: number;
    inbreedingCoefficient: number;
  };
  
  // Temporal trends
  trends: {
    timePoint: string;
    carrierCount: number;
    affectedCount: number;
    averageRiskScore: number;
  }[];
}

export interface CarrierMatrixAlert {
  alertId: string;
  alertType: 'High_risk_carrier' | 'New_affected' | 'Matrix_inconsistency' | 'Quality_concern' | 'Population_threshold';
  severity: 'Info' | 'Warning' | 'Critical';
  
  // Alert details
  title: string;
  description: string;
  affectedCells: string[]; // "animalId_snpId"
  
  // Recommendations
  recommendations: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  
  // Alert metadata
  createdAt: string;
  status: 'New' | 'Acknowledged' | 'Resolved' | 'Dismissed';
  assignedTo?: string;
  
  // Related data
  relatedAnimals: string[];
  relatedSNPs: string[];
  relatedAlerts: string[];
}

export interface CarrierMatrixValidation {
  validationId: string;
  matrixId: string;
  
  // Validation scope
  validationType: 'Full_matrix' | 'Selected_cells' | 'Animal_subset' | 'SNP_subset';
  validatedCells: string[];
  
  // Validation results
  validationResults: {
    totalValidated: number;
    confirmed: number;
    discrepancies: number;
    newFindings: number;
    qualityIssues: number;
  };
  
  // Specific issues
  discrepancies: {
    cellId: string;
    originalStatus: string;
    validatedStatus: string;
    confidence: number;
    explanation: string;
  }[];
  
  // Quality assessment
  qualityAssessment: {
    dataCompleteness: number;
    callQualityScore: number;
    consistencyScore: number;
    recommendedActions: string[];
  };
  
  // Validation metadata
  validatedBy: string;
  validationDate: string;
  methodology: string;
  notes?: string;
  
  // Approval
  approvalStatus: 'Pending' | 'Approved' | 'Rejected' | 'Requires_revision';
  approvedBy?: string;
  approvalDate?: string;
}

export interface CarrierMatrixEvents {
  onCellClick: (animalId: string, snpId: string) => void;
  onCellHover: (animalId: string, snpId: string) => void;
  onAnimalSelect: (animalId: string) => void;
  onSNPSelect: (snpId: string) => void;
  onSelectionChange: (selection: CarrierMatrixSelection) => void;
  onFilterChange: (filters: CarrierMatrixFilters) => void;
  onSortChange: (column: string, direction: 'asc' | 'desc') => void;
  onExportRequest: (options: CarrierMatrixExport) => void;
  onValidationRequest: (cellIds: string[]) => void;
  onAlertAcknowledge: (alertId: string) => void;
  onConfigChange: (config: CarrierMatrixDisplayConfig) => void;
}

export interface CarrierMatrixTooltip {
  visible: boolean;
  x: number;
  y: number;
  content: {
    animalInfo: {
      name: string;
      internalNumber: string;
      sex: string;
      age: number;
      riskScore: number;
    };
    snpInfo: {
      snpId: string;
      geneSymbol?: string;
      traitAffected: string;
      severity: string;
      riskAllele: string;
    };
    carrierInfo: {
      status: string;
      genotype: string;
      confidence: number;
      testDate?: string;
      riskLevel: string;
    };
    additionalInfo: {
      inheritanceSource?: string;
      familyHistory?: string;
      recommendations?: string[];
    };
  };
}

export interface CarrierMatrixViewport {
  // Viewport dimensions
  width: number;
  height: number;
  
  // Visible range
  startRow: number;
  endRow: number;
  startColumn: number;
  endColumn: number;
  
  // Scroll position
  scrollTop: number;
  scrollLeft: number;
  
  // Cell dimensions
  cellWidth: number;
  cellHeight: number;
  
  // Headers
  rowHeaderWidth: number;
  columnHeaderHeight: number;
  
  // Virtual scrolling
  virtualRows: boolean;
  virtualColumns: boolean;
  overscan: number;
}

export interface CarrierMatrixPerformance {
  // Rendering metrics
  renderTime: number;
  updateTime: number;
  
  // Data metrics
  dataLoadTime: number;
  filterTime: number;
  sortTime: number;
  
  // Memory usage
  memoryUsage: number;
  cacheSize: number;
  
  // User interaction
  interactionLatency: number;
  scrollPerformance: number;
  
  // Optimization suggestions
  optimizations: {
    type: 'Virtualization' | 'Caching' | 'Filtering' | 'Data_structure';
    description: string;
    impact: 'High' | 'Medium' | 'Low';
  }[];
} 