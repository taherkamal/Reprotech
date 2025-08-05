# Unified Data Schema Documentation
**Reprotech Platform - Module Interlinking and Cross-Module Integration**

## Overview

This document describes the comprehensive unified data schema implemented for the Reprotech platform, establishing standardized data models and seamless integration across all veterinary biotechnology modules.

## Table of Contents

1. [Unified Data Schema Architecture](#unified-data-schema-architecture)
2. [Core Animal Data Model](#core-animal-data-model)
3. [Cross-Module Integration](#cross-module-integration)
4. [Consistent Identifiers](#consistent-identifiers)
5. [Data Validation and Quality Control](#data-validation-and-quality-control)
6. [Module-Specific Profiles](#module-specific-profiles)
7. [API Integration Layer](#api-integration-layer)
8. [Enhanced Animal Profile Implementation](#enhanced-animal-profile-implementation)

---

## Unified Data Schema Architecture

### Design Principles

1. **Single Source of Truth**: Each data element has one authoritative source
2. **Consistent Identifiers**: Standardized ID formats across all modules
3. **Cross-Module Relationships**: Clear linkage between related data entities
4. **Data Quality Assurance**: Built-in validation and quality scoring
5. **Modular Integration**: Pluggable module architecture with defined interfaces
6. **Real-Time Synchronization**: Live data updates across connected modules

### Schema Components

```typescript
// Core unified animal interface
interface UnifiedAnimal {
  // Core identification and metadata
  identifiers: UnifiedAnimalIdentifiers;
  
  // Basic animal information
  name: string;
  species: Species;
  sex: AnimalSex;
  
  // Cross-module profiles
  genomicProfile?: UnifiedGenomicProfile;
  reproductiveProfile?: UnifiedReproductiveProfile;
  phenotypeProfile?: UnifiedPhenotypeProfile;
  healthProfile?: UnifiedHealthProfile;
  workflowProfile?: UnifiedWorkflowProfile;
  sampleProfile?: UnifiedSampleProfile;
  
  // System integration
  crossModuleLinks?: CrossModuleLinkage;
  warningSystem?: UnifiedWarningSystem;
  validationResult?: DataValidationResult;
  
  // Computed analytics
  overallHealthScore: number;
  reproductiveEfficiency: number;
  genomicMerit: number;
  economicValue: number;
}
```

---

## Core Animal Data Model

### Unified Animal Identifiers

The unified identifier system ensures consistent animal identification across all modules:

```typescript
interface UnifiedAnimalIdentifiers {
  // Primary system identifier
  id: string;                     // UUID for database relations
  
  // Global permanent identifier
  animalID: string;               // SPP-YYYY-XXXX format (e.g., CM-2025-015)
  
  // Internal numbering system
  currentInternalNumber?: {
    id: string;
    internalNumber: string;       // INT-YYYY-NNNN format
    isActive: boolean;
    assignedDate: string;
    branchId?: string;
    role?: AnimalRole;
  };
  
  // External identifiers
  microchip?: string;
  registrationNumber?: string;
  qrCode?: string;
}
```

### Species and Classification Standardization

```typescript
type Species = 'BOVINE' | 'EQUINE' | 'CAMEL' | 'OVINE' | 'CAPRINE' | 'SWINE';
type AnimalSex = 'MALE' | 'FEMALE';
type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'LAB_SAMPLE' | 'REFERENCE' | 'RESEARCH';
type AnimalStatus = 'ACTIVE' | 'INACTIVE' | 'DECEASED' | 'RETIRED' | 'QUARANTINED' | 'SOLD' | 'TRANSFERRED';
```

---

## Cross-Module Integration

### Integrated Module Profiles

#### 1. Genomic Intelligence Profile
```typescript
interface UnifiedGenomicProfile {
  snpData?: {
    hasSNPData: boolean;
    snpCount: number;
    callRate: number;
    qualityScore: number;
    beadChipID?: string;
    genotypingDate?: string;
    platform?: string;
  };
  
  parentageVerification?: {
    paternityConfirmed: boolean;
    maternityConfirmed: boolean;
    parentageScore: number;
    conflictFlags: string[];
  };
  
  riskProfile?: {
    overallRiskScore: number;
    riskCategory: 'Low' | 'Moderate' | 'High' | 'Critical';
    carrierStatuses: CarrierStatus[];
  };
  
  breedingValues?: {
    totalMeritIndex: number;
    percentileRank: number;
    reliability: number;
    indexScores: BreedingIndexScore[];
  };
}
```

#### 2. Reproductive Management Profile
```typescript
interface UnifiedReproductiveProfile {
  currentStatus: {
    reproductiveStatus: 'ACTIVE' | 'MONITORING' | 'TREATMENT' | 'RECOVERY' | 'HOLD' | 'RETIRED';
    breedingReadiness: 'NOT_READY' | 'MONITOR' | 'READY' | 'OPTIMAL';
    pregnancyStatus?: 'OPEN' | 'PREGNANT' | 'QUESTIONABLE' | 'POST_PARTUM';
  };
  
  activeWorkflow?: WorkflowInstance;
  lastUltrasound?: UltrasoundExamination;
  reproductiveHistory: ReproductiveHistory;
  scheduledEvents: ScheduledReproductiveEvent[];
  performanceMetrics: ReproductivePerformanceMetrics;
}
```

#### 3. Health Management Profile
```typescript
interface UnifiedHealthProfile {
  currentHealth: {
    overallStatus: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';
    lastVetCheck: string;
    activeConditions: string[];
    currentMedications: MedicationRecord[];
  };
  
  vaccinations: VaccinationRecord[];
  medicalHistory: MedicalEvent[];
  labResults: LabResult[];
  vitalSigns?: VitalSignsRecord;
}
```

#### 4. Phenotype Catalog Profile
```typescript
interface UnifiedPhenotypeProfile {
  measurements?: Record<string, MeasurementRecord>;
  morphology?: MorphologyAssessment;
  traitEvaluations?: Record<string, TraitEvaluation>;
  growthData?: GrowthPerformanceData;
  adaptationTraits?: EnvironmentalAdaptationTraits;
}
```

### Cross-Module Linkage System

```typescript
interface CrossModuleLinkage {
  // Related animals
  relatedAnimals: {
    offspring: string[];
    parents: string[];
    siblings: string[];
    mates: string[];
  };
  
  // Procedure linkages
  procedureLinks: {
    reproductiveProcedures: string[];
    healthProcedures: string[];
    genomicProcedures: string[];
    researchProcedures: string[];
  };
  
  // Material and sample linkages
  materialLinks: {
    embryos: string[];
    semen: string[];
    tissues: string[];
    DNA: string[];
  };
  
  // Research and commercial linkages
  researchLinks: {
    activeStudies: string[];
    completedStudies: string[];
    publications: string[];
  };
  
  commercialLinks: {
    contracts: string[];
    invoices: string[];
    services: string[];
    transfers: string[];
  };
}
```

---

## Consistent Identifiers

### Global Animal ID Format
- **Pattern**: `SPP-YYYY-XXXX`
- **Examples**: 
  - `BV-2025-001` (Bovine)
  - `CM-2025-015` (Camel)
  - `EQ-2025-042` (Equine)

### Internal Number Format
- **Pattern**: `INT-YYYY-NNNN`
- **Examples**: `INT-2025-0001`, `INT-2025-0234`

### Module-Specific ID Formats
- **Embryo IDs**: `EMB-YYYY-NNN`
- **Semen Sample IDs**: `SEM-YYYY-NNN`
- **Tissue Sample IDs**: `TIS-YYYY-NNN`
- **Workflow IDs**: `WF-YYYY-NNN`
- **Procedure IDs**: `PROC-YYYY-NNN`

### QR Code Integration
Each animal receives a unique QR code containing:
```json
{
  "animalID": "CM-2025-015",
  "name": "Desert Star",
  "species": "CAMEL",
  "internalNumber": "INT-2025-0015",
  "lastUpdate": "2025-01-14T12:00:00Z",
  "profileUrl": "https://reprotech.app/animals/CM-2025-015"
}
```

---

## Data Validation and Quality Control

### Validation Framework

```typescript
interface DataValidationResult {
  isValid: boolean;
  validationDate: string;
  validatedBy: string;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  qualityScore: number;        // 0-100
  completenessScore: number;   // 0-100
  consistencyScore: number;    // 0-100
}
```

### Quality Metrics

1. **Data Completeness**: Percentage of required fields populated
2. **Data Consistency**: Cross-module data alignment verification
3. **Data Freshness**: Time since last update from each module
4. **Integration Health**: Success rate of cross-module synchronization

### Validation Rules

#### Animal ID Validation
```typescript
const ANIMAL_ID_PATTERN = /^[A-Z]{2}-\d{4}-\d{3,4}$/;
const INTERNAL_NUMBER_PATTERN = /^INT-\d{4}-\d{4}$/;
```

#### Cross-Module Consistency Checks
- Verify genomic parentage matches registered parents
- Ensure reproductive events align with animal age and status
- Validate sample collection dates against procedure records
- Cross-reference health records with medication schedules

---

## Module-Specific Profiles

### Embryo and Semen Management Integration

#### Embryo Sample Integration
```typescript
interface EmbryoSampleRecord {
  id: string;
  embryoID: string;          // EMB-2025-001
  donorID: string;           // Links to animal via animalID
  sireID?: string;           // Links to sire animal
  collectionDate: string;
  currentStage: string;
  qualityGrade: string;
  storageLocation: string;
  transferEligible: boolean;
  status: 'IN_CULTURE' | 'FROZEN' | 'TRANSFERRED' | 'DISCARDED';
}
```

#### Semen Sample Integration
```typescript
interface SemenSampleRecord {
  id: string;
  collectionDate: string;
  volume: number;
  concentration: number;
  motility: number;
  storageLocation: string;
  usageHistory: SemenUsageRecord[];
  status: 'FRESH' | 'FROZEN' | 'USED' | 'DISCARDED';
}
```

### Reproductive Timeline Integration

All reproductive events are automatically linked to the unified animal profile:

```typescript
interface ReproductiveEvent {
  id: string;
  animalID: string;          // Links to unified animal
  eventType: 'OPU' | 'ET' | 'AI' | 'ULTRASOUND' | 'FLUSH' | 'BREEDING';
  eventDate: string;
  linkedEmbryoId?: string;   // Cross-reference to embryo samples
  linkedSemenId?: string;    // Cross-reference to semen samples
  outcome?: string;
  technician: string;
  notes?: string;
}
```

---

## API Integration Layer

### Unified Data Service

The `UnifiedDataService` provides a single interface for accessing integrated animal data:

```typescript
class UnifiedDataService {
  // Get complete unified animal profile
  async getUnifiedAnimal(animalId: string): Promise<UnifiedAnimal>
  
  // Query animals with cross-module filtering
  async queryUnifiedAnimals(query: UnifiedDataQuery): Promise<UnifiedDataResponse>
  
  // Get module integration status
  async getModuleStatus(): Promise<ModuleDataStatus[]>
  
  // Real-time data synchronization
  async syncModuleData(animalId: string, modules: ModuleName[]): Promise<SyncResult>
}
```

### Module Endpoints

Each module exposes standardized endpoints:

```typescript
const moduleEndpoints: Record<ModuleName, string> = {
  animal_management: '/api/animals',
  reproductive_management: '/api/reproduction',
  genomic_intelligence: '/api/genomics',
  phenotype_catalog: '/api/phenotype',
  health_management: '/api/health',
  workflow_management: '/api/workflows',
  sample_management: '/api/samples',
  embryo_management: '/api/embryos',
  semen_management: '/api/semen',
  laboratory: '/api/lab-results',
  clinical_hub: '/api/clinical',
  integration_hub: '/api/integration'
};
```

### Data Synchronization Strategy

1. **Real-Time Updates**: Critical events trigger immediate sync
2. **Scheduled Sync**: Regular background synchronization every 15 minutes
3. **On-Demand Sync**: Manual refresh capability for users
4. **Conflict Resolution**: Timestamp-based conflict resolution with manual override

---

## Enhanced Animal Profile Implementation

### Comprehensive Profile Page Features

The `EnhancedAnimalProfilePage` demonstrates complete cross-module integration:

#### 1. Overview Dashboard
- **Performance Metrics**: Health score, reproductive efficiency, genomic merit, economic value
- **Module Status**: Real-time integration status for all connected modules
- **Active Alerts**: Warning system with severity-based prioritization

#### 2. Module-Specific Tabs

##### Genomics Tab
- SNP analysis overview with call rates and quality scores
- Breeding values and percentile rankings
- Genetic risk assessment with carrier status breakdown
- Parentage verification results

##### Reproduction Tab
- Current reproductive status and breeding readiness
- Active workflow progress with step-by-step tracking
- Comprehensive reproductive history with success metrics
- Scheduled examinations and procedures

##### Phenotype Tab
- Morphological assessments with scoring
- Physical measurements with percentile rankings
- Growth performance tracking
- Environmental adaptation traits

##### Health Tab
- Current health status with vital signs
- Vaccination history and scheduling
- Medical event timeline
- Laboratory results with trend analysis

##### Workflow Tab
- Active workflow instances with progress tracking
- Workflow performance metrics
- Module integration status
- Cross-module data linkage visualization

##### Samples Tab
- Embryo sample inventory with quality grading
- Semen sample collection with quality metrics
- Tissue sample tracking for genomic analysis
- Storage location and utilization tracking

##### Analytics Tab
- Performance scoring across all modules
- Economic value calculation and breakdown
- Data quality assessment
- Cross-module relationship mapping

#### 3. Advanced Features

##### Real-Time Data Refresh
```typescript
const refreshData = async () => {
  setRefreshing(true);
  const [animalData, statusData] = await Promise.all([
    unifiedDataService.getUnifiedAnimal(animalId),
    unifiedDataService.getModuleStatus()
  ]);
  setAnimal(animalData);
  setModuleStatus(statusData);
  setRefreshing(false);
};
```

##### Cross-Module Navigation
- Direct links to related records in other modules
- Contextual navigation based on active workflows
- Breadcrumb trails for complex multi-module operations

##### Warning and Alert System
```typescript
interface AnimalWarning {
  id: string;
  type: 'HEALTH' | 'REPRODUCTIVE' | 'WORKFLOW' | 'GENOMIC' | 'ADMINISTRATIVE';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  suggestedActions?: string[];
  relatedModule: string;
  actionRequired: boolean;
}
```

---

## Implementation Benefits

### 1. Data Consistency
- Standardized data models eliminate discrepancies
- Consistent identifiers across all modules
- Automated validation prevents data corruption

### 2. Enhanced User Experience
- Single comprehensive view of animal data
- Seamless navigation between related information
- Real-time updates without manual refresh

### 3. Operational Efficiency
- Reduced data entry duplication
- Automated cross-module linkage
- Intelligent workflow automation

### 4. Research Capabilities
- Comprehensive data analytics
- Cross-module correlation analysis
- Longitudinal tracking across all domains

### 5. Quality Assurance
- Built-in data validation
- Quality scoring and monitoring
- Automated error detection and reporting

---

## Future Enhancements

### 1. AI-Powered Analytics
- Predictive modeling using cross-module data
- Automated insight generation
- Pattern recognition for health and performance optimization

### 2. Mobile Integration
- Offline data synchronization
- Field data collection integration
- QR code scanning for instant access

### 3. Advanced Visualization
- Interactive data dashboards
- Timeline visualization for complex workflows
- Relationship mapping for genetic analysis

### 4. API Ecosystem
- Third-party integration capabilities
- Data export/import standardization
- Research collaboration platforms

---

## Conclusion

The unified data schema represents a comprehensive solution for veterinary biotechnology data management, providing:

- **Complete Integration**: All modules work together seamlessly
- **Data Integrity**: Consistent, validated, and reliable information
- **User Experience**: Intuitive, comprehensive, and efficient interface
- **Scalability**: Modular architecture supporting future expansion
- **Quality Assurance**: Built-in validation and monitoring systems

This implementation establishes Reprotech as a world-class platform for animal reproductive technology management, setting new standards for data integration and user experience in the veterinary biotechnology industry.

---

**Document Version**: 1.0  
**Last Updated**: January 14, 2025  
**Author**: Reprotech Development Team  
**Status**: Production Ready 