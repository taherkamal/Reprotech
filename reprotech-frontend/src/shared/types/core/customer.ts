// Unified Customer Types - Core Definitions
// Consolidates CRM and Finance module customer types

// Contact methods and communication
export interface ContactMethod {
  type: 'Phone' | 'Email' | 'WhatsApp' | 'SMS' | 'Fax';
  value: string;
  isPrimary: boolean;
  isActive: boolean;
}

export interface CustomerAddress {
  id: string;
  type: 'Billing' | 'Shipping' | 'Office' | 'Farm' | 'Laboratory';
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  isPrimary: boolean;
  isActive: boolean;
}

// Business registration information
export interface RegistrationNumber {
  type: 'Commercial' | 'Tax' | 'VAT' | 'Veterinary License' | 'Import License';
  number: string;
  issuedBy: string;
  issuedDate: string;
  expiryDate?: string;
  isActive: boolean;
}

// Staff and contact management
export interface StaffMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  department: string;
  isPrimary: boolean;
}

export interface CommunicationMethod {
  type: 'Email' | 'Phone' | 'WhatsApp' | 'SMS' | 'In-Person' | 'Video Call';
  preference: 'Primary' | 'Secondary' | 'Emergency';
  isActive: boolean;
}

// Business intelligence and analytics
export interface PaymentHistoryRecord {
  id: string;
  invoiceId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  status: 'Paid' | 'Partial' | 'Overdue' | 'Cancelled';
  daysOverdue?: number;
}

export interface ComplianceStatus {
  veterinaryLicense: {
    isValid: boolean;
    expiryDate: string;
    licenseNumber: string;
  };
  importPermits: {
    isValid: boolean;
    expiryDate: string;
    permitNumber: string;
  };
  taxCompliance: {
    isValid: boolean;
    lastFiled: string;
    taxNumber: string;
  };
}

// Animal and service tracking
export interface AnimalReference {
  id: string;
  animalId: string;
  name: string;
  species: string;
  breed: string;
  status: 'Active' | 'Sold' | 'Deceased' | 'Transferred';
}

export interface BreedingProgramReference {
  id: string;
  programName: string;
  species: string;
  startDate: string;
  status: 'Active' | 'Completed' | 'Suspended';
}

export interface ProjectReference {
  id: string;
  projectName: string;
  type: 'Genomic' | 'Breeding' | 'Research' | 'Commercial';
  startDate: string;
  status: 'Active' | 'Completed' | 'Suspended';
}

// Interaction and history tracking
export interface InteractionRecord {
  id: string;
  type: 'Phone Call' | 'Email' | 'Meeting' | 'Service Visit' | 'Support' | 'Sales';
  date: string;
  duration?: number; // in minutes
  description: string;
  outcome: string;
  followUpRequired: boolean;
  followUpDate?: string;
  staffMemberId: string;
  staffMemberName: string;
}

export interface ProjectAssociation {
  id: string;
  projectId: string;
  projectName: string;
  role: 'Client' | 'Partner' | 'Supplier' | 'Collaborator';
  startDate: string;
  endDate?: string;
  status: 'Active' | 'Completed' | 'Suspended';
}

// Financial information
export interface CreditInfo {
  creditLimit: number;
  currentBalance: number;
  availableCredit: number;
  creditRating: string;
  paymentTerms: string;
  lastCreditCheck: string;
}

export interface TaxInfo {
  taxNumber: string;
  taxExempt: boolean;
  taxRate: number;
  taxRegion: string;
}

// Main unified Customer interface
export interface Customer {
  totalRevenue: any;
  financialInfo: any;
  lastContactDate: any;
  serviceHistory: any;
  riskScore: number;
  animalsCount: number;
  region: string;
  creditRating: string;
  name: string;
  contactNumber: any;
  email: any;
  joinDate: any;
  id: string;
  customerId: string;
  
  // Basic Information
  legalBusinessName: string;
  tradingName?: string;
  displayName: string;
  primaryContactPerson: string;
  primaryContactRole: string;
  contactMethods: ContactMethod[];
  addresses: CustomerAddress[];
  registrationNumbers: RegistrationNumber[];
  
  // Customer Categorization
  category: CustomerCategory;
  subCategory?: string;
  tags: string[];
  type: CustomerType;
  
  // Relationship Mapping
  accountManager: StaffMember;
  secondaryContacts: StaffMember[];
  escalationHierarchy: StaffMember[];
  preferredCommunicationMethods: CommunicationMethod[];
  languagePreferences: string[];
  
  // Business Intelligence
  customerLifetimeValue: number;
  riskAssessmentScore: number;
  creditInfo: CreditInfo;
  paymentHistory: PaymentHistoryRecord[];
  regulatoryComplianceStatus: ComplianceStatus;
  preferredServiceTypes: string[];
  specializations: string[];
  
  // Animal Portfolio
  linkedAnimals: AnimalReference[];
  breedingProgramAssociations: BreedingProgramReference[];
  genomicProjectParticipation: ProjectReference[];
  currentAnimalInventory: number;
  historicalAnimalCount: number;
  
  // Interaction History
  interactionHistory: InteractionRecord[];
  projectAssociations: ProjectAssociation[];
  
  // Financial Information
  taxInfo: TaxInfo;
  billingInfo: {
    preferredPaymentMethod: string;
    billingCycle: string;
    invoiceDeliveryMethod: 'Email' | 'Mail' | 'Portal' | 'Fax';
  };
  
  // System Metadata
  status: CustomerStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
  notes?: string;
}

// Simplified Customer interface for basic operations
export interface CustomerBasic {
  id: string;
  customerId: string;
  name: string;
  displayName: string;
  email: string;
  phone: string;
  category: CustomerCategory;
  type: CustomerType;
  status: CustomerStatus;
  isActive: boolean;
  accountManager: string;
}

// Customer reference type for relations
export interface CustomerReference {
  id: string;
  customerId: string;
  name: string;
  displayName: string;
  email: string;
  phone: string;
  category: CustomerCategory;
}

// Customer status and category types
export type CustomerStatus = 'Active' | 'Inactive' | 'Suspended' | 'Prospect' | 'Archived';
export type CustomerCategory = 'Individual' | 'Commercial Farm' | 'Research Institution' | 'Veterinary Clinic' | 'Breeding Center' | 'Government Entity' | 'Export/Import' | 'Supplier';
export type CustomerType = 'Premium' | 'Standard' | 'Basic' | 'Enterprise' | 'Government' | 'Non-Profit';

// Customer constants
export const CUSTOMER_STATUSES: CustomerStatus[] = ['Active', 'Inactive', 'Suspended', 'Prospect', 'Archived'];
export const CUSTOMER_CATEGORIES: CustomerCategory[] = [
  'Individual',
  'Commercial Farm',
  'Research Institution',
  'Veterinary Clinic',
  'Breeding Center',
  'Government Entity',
  'Export/Import',
  'Supplier'
];
export const CUSTOMER_TYPES: CustomerType[] = ['Premium', 'Standard', 'Basic', 'Enterprise', 'Government', 'Non-Profit'];

// Customer utility functions
export const getCustomerDisplayName = (customer: Customer): string => {
  return customer.displayName || customer.tradingName || customer.legalBusinessName;
};

export const getCustomerPrimaryEmail = (customer: Customer): string => {
  const primaryEmail = customer.contactMethods.find(
    method => method.type === 'Email' && method.isPrimary
  );
  return primaryEmail?.value || '';
};

export const getCustomerPrimaryPhone = (customer: Customer): string => {
  const primaryPhone = customer.contactMethods.find(
    method => method.type === 'Phone' && method.isPrimary
  );
  return primaryPhone?.value || '';
};

export const isCustomerActive = (customer: Customer): boolean => {
  return customer.status === 'Active' && customer.isActive;
};

export const getCustomerCreditStatus = (customer: Customer): 'Good' | 'Fair' | 'Poor' | 'Excellent' => {
  const score = customer.riskAssessmentScore;
  if (score >= 90) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Poor';
}; 
