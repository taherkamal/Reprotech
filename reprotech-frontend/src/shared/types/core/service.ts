// Unified Service Types - Core Definitions
// Consolidates Finance and CRM module service types

// Service configuration and pricing
export interface ServicePricing {
  basePrice: number;
  currency: string;
  unitOfMeasure: string;
  minimumQuantity: number;
  maximumQuantity?: number;
  discountTiers: {
    minQuantity: number;
    discountPercentage: number;
  }[];
  seasonalPricing?: {
    season: string;
    startDate: string;
    endDate: string;
    priceMultiplier: number;
  }[];
  customerTypePricing?: {
    customerType: string;
    priceMultiplier: number;
  }[];
}

// Service execution and tracking
export interface ServiceExecutionDetails {
  estimatedDuration: number; // in minutes
  actualDuration?: number;
  complexity: 'Simple' | 'Moderate' | 'Complex' | 'Advanced';
  requiredSkills: string[];
  requiredEquipment: string[];
  requiredMaterials: string[];
  prerequisites: string[];
  deliverables: string[];
  qualityMetrics: {
    metric: string;
    targetValue: number;
    actualValue?: number;
    unit: string;
  }[];
}

// Service quality and standards
export interface ServiceQualityStandards {
  iso9001Compliant: boolean;
  veterinaryStandards: string[];
  regulatoryCompliance: string[];
  certificationRequired: boolean;
  qualityControlChecks: {
    checkPoint: string;
    requirement: string;
    frequency: string;
  }[];
}

// Service team and resources
export interface ServiceTeam {
  primaryTechnician: string; // Employee ID
  supportingTechnicians: string[]; // Employee IDs
  veterinarianRequired: boolean;
  minimumExperience: number; // years
  specialCertifications: string[];
}

// Service location and facility requirements
export interface ServiceLocation {
  type: 'Laboratory' | 'Field' | 'Farm' | 'Clinic' | 'Remote';
  facilityRequirements: string[];
  equipmentRequirements: string[];
  environmentalControls: {
    temperature: { min: number; max: number; unit: string };
    humidity: { min: number; max: number; unit: string };
    sterility: 'Required' | 'Preferred' | 'Not Required';
  };
}

// Service scheduling and availability
export interface ServiceScheduling {
  advanceBookingDays: number;
  seasonalAvailability: {
    season: string;
    available: boolean;
    limitedCapacity?: boolean;
  }[];
  timeSlots: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    capacity: number;
  }[];
  bufferTime: number; // minutes between services
}

// Service analytics and performance
export interface ServiceAnalytics {
  totalExecutions: number;
  successRate: number;
  averageDuration: number;
  customerSatisfactionScore: number;
  repeatCustomerRate: number;
  revenueGenerated: number;
  profitMargin: number;
  lastPerformanceReview: string;
}

// Main unified Service interface
export interface Service {
  id: string;
  serviceId: string;
  
  // Basic Information
  name: string;
  displayName: string;
  description: string;
  shortDescription: string;
  category: ServiceCategory;
  subCategory: string;
  type: ServiceType;
  
  // Classification
  species: string[];
  tags: string[];
  keywords: string[];
  
  // Pricing and Commercial
  pricing: ServicePricing;
  isActive: boolean;
  availability: 'Available' | 'Limited' | 'Seasonal' | 'Discontinued';
  
  // Execution Details
  executionDetails: ServiceExecutionDetails;
  qualityStandards: ServiceQualityStandards;
  teamRequirements: ServiceTeam;
  locationRequirements: ServiceLocation;
  scheduling: ServiceScheduling;
  
  // Analytics and Performance
  analytics: ServiceAnalytics;
  
  // Integration Information
  moduleSource: ModuleSource;
  relatedServices: string[]; // Service IDs
  bundleOptions: {
    serviceId: string;
    discountPercentage: number;
  }[];
  
  // Compliance and Documentation
  documentation: {
    procedures: string[];
    protocols: string[];
    forms: string[];
    certificates: string[];
  };
  
  // System Metadata
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
  version: string;
  notes?: string;
}

// Service execution tracking
export interface ServiceExecution {
  id: string;
  serviceId: string;
  service: Service;
  
  // Customer and booking information
  customerId: string;
  customerName: string;
  bookingId?: string;
  
  // Execution details
  scheduledDate: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: ServiceExecutionStatus;
  
  // Team and resources
  primaryTechnician: string;
  supportingTechnicians: string[];
  veterinarian?: string;
  
  // Quality and results
  qualityMetrics: {
    metric: string;
    value: number;
    unit: string;
    passedQC: boolean;
  }[];
  
  // Animals and samples involved
  animalIds: string[];
  sampleIds: string[];
  
  // Results and deliverables
  results: {
    deliverable: string;
    status: 'Pending' | 'Completed' | 'Failed';
    filePath?: string;
    notes?: string;
  }[];
  
  // Financial tracking
  actualCost: number;
  materialsCost: number;
  laborCost: number;
  overheadCost: number;
  totalCost: number;
  
  // Customer satisfaction
  customerFeedback?: {
    rating: number;
    comments: string;
    followUpRequired: boolean;
  };
  
  // System metadata
  createdAt: string;
  updatedAt: string;
  completedBy: string;
  notes?: string;
}

// Simplified Service interface for basic operations
export interface ServiceBasic {
  id: string;
  serviceId: string;
  name: string;
  displayName: string;
  category: ServiceCategory;
  type: ServiceType;
  basePrice: number;
  currency: string;
  isActive: boolean;
  availability: 'Available' | 'Limited' | 'Seasonal' | 'Discontinued';
}

// Service reference type for relations
export interface ServiceReference {
  id: string;
  serviceId: string;
  name: string;
  displayName: string;
  category: ServiceCategory;
  basePrice: number;
  currency: string;
}

// Service type definitions
export type ServiceCategory = 
  | 'Reproductive Services'
  | 'Genetic Analysis'
  | 'Laboratory Testing'
  | 'Veterinary Services'
  | 'Breeding Management'
  | 'Consultation'
  | 'Equipment Services'
  | 'Training'
  | 'Research Services';

export type ServiceType = 
  | 'IVF'
  | 'ICSI'
  | 'Embryo Transfer'
  | 'Artificial Insemination'
  | 'Genetic Testing'
  | 'SNP Analysis'
  | 'Parentage Testing'
  | 'Health Screening'
  | 'Nutrition Analysis'
  | 'Breeding Consultation'
  | 'Equipment Rental'
  | 'Training Program'
  | 'Research Study';

export type ServiceStatus = 'Draft' | 'Active' | 'Inactive' | 'Deprecated' | 'Under Review';

export type ServiceExecutionStatus = 
  | 'Scheduled'
  | 'In Progress'
  | 'Completed'
  | 'Failed'
  | 'Cancelled'
  | 'Rescheduled'
  | 'Quality Review'
  | 'Delivered';

export type ModuleSource = 
  | 'Fertilization'
  | 'Embryo Transfer'
  | 'Genomic Intelligence'
  | 'Laboratory'
  | 'Veterinary'
  | 'Breeding'
  | 'Research'
  | 'Finance'
  | 'CRM';

// Service constants
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Reproductive Services',
  'Genetic Analysis',
  'Laboratory Testing',
  'Veterinary Services',
  'Breeding Management',
  'Consultation',
  'Equipment Services',
  'Training',
  'Research Services'
];

export const SERVICE_TYPES: ServiceType[] = [
  'IVF',
  'ICSI',
  'Embryo Transfer',
  'Artificial Insemination',
  'Genetic Testing',
  'SNP Analysis',
  'Parentage Testing',
  'Health Screening',
  'Nutrition Analysis',
  'Breeding Consultation',
  'Equipment Rental',
  'Training Program',
  'Research Study'
];

export const SERVICE_STATUSES: ServiceStatus[] = ['Draft', 'Active', 'Inactive', 'Deprecated', 'Under Review'];

export const SERVICE_EXECUTION_STATUSES: ServiceExecutionStatus[] = [
  'Scheduled',
  'In Progress',
  'Completed',
  'Failed',
  'Cancelled',
  'Rescheduled',
  'Quality Review',
  'Delivered'
];

// Service utility functions
export const getServiceDisplayName = (service: Service): string => {
  return service.displayName || service.name;
};

export const calculateServicePrice = (service: Service, quantity: number, customerType?: string): number => {
  let price = service.pricing.basePrice * quantity;
  
  // Apply quantity discount
  const discount = service.pricing.discountTiers
    .filter(tier => quantity >= tier.minQuantity)
    .reduce((max, tier) => Math.max(max, tier.discountPercentage), 0);
  
  if (discount > 0) {
    price = price * (1 - discount / 100);
  }
  
  // Apply customer type pricing
  if (customerType) {
    const customerPricing = service.pricing.customerTypePricing?.find(
      pricing => pricing.customerType === customerType
    );
    if (customerPricing) {
      price = price * customerPricing.priceMultiplier;
    }
  }
  
  return Math.round(price * 100) / 100; // Round to 2 decimal places
};

export const isServiceAvailable = (service: Service): boolean => {
  return service.isActive && service.availability === 'Available';
};

export const getServiceComplexityLevel = (service: Service): number => {
  const complexityMap = {
    'Simple': 1,
    'Moderate': 2,
    'Complex': 3,
    'Advanced': 4
  };
  return complexityMap[service.executionDetails.complexity] || 1;
};

export const getServiceExecutionStatus = (service: ServiceExecution): ServiceExecutionStatus => {
  return service.status;
};

export const isServiceActive = (service: Service): boolean => {
  return service.isActive && service.status === 'Active';
};

export const getServiceCategoryDisplayName = (category: ServiceCategory): string => {
  return category;
};

export const getServiceTypeDisplayName = (type: ServiceType): string => {
  return type;
}; 
