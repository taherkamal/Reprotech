// Unified Employee Types - Core Definitions
// Consolidates HR and Finance module employee types

// Base employee information
export interface PersonalInfo {
  firstName: string;
  lastName: string;
  fullName: {
    arabic: string;
    english: string;
  };
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female';
  nationality: string;
  religion: string;
  idNumber: string;
  idExpiryDate: string;
  passportNumber?: string;
  passportExpiryDate?: string;
  photo?: string;
  signature?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
    address: string;
  };
}

// Employment details
export interface EmploymentInfo {
  employeeId: string;
  employeeNumber: string;
  oldEmployeeId?: string;
  position: string;
  department: string;
  division?: string;
  jobTitle: string;
  workLocation: string;
  startDate: string;
  workStartDate: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
  contractType: 'Fixed' | 'Unlimited';
  contractStartDate: string;
  contractEndDate?: string;
  contractDuration?: number; // in months
  status: 'Active' | 'On Leave' | 'Resigned' | 'Terminated';
  experienceYears: number;
  isActive: boolean;
}

// Salary and compensation
export interface CompensationInfo {
  baseSalary: number;
  salary: number;
  currency: string;
  allowances: {
    housing: number;
    transportation: number;
    communication: number;
    mobile: number;
    meal: number;
    ticket: number;
    food: number;
    other: number;
    totalAllowances: number;
  };
  benefits: {
    medicalInsurance: boolean;
    lifeInsurance: boolean;
    gosiCoverage: boolean;
    annualLeaveDays: number;
  };
  workingHours: {
    dailyHours: number;
    weeklyHours: number;
    overtimeRate: number;
    overtimeCapHours: number;
  };
}

// KSA-specific information
export interface KSAInfo {
  gosiNumber?: string;
  gosiRegistrationDate?: string;
  gosiStatus: 'Registered' | 'Not Registered' | 'Suspended';
  gosiExempt: boolean;
  gosiEmployeeRate: number; // 9%
  gosiEmployerRate: number; // 11%
  visaNumber?: string;
  visaExpiryDate?: string;
  visaTitle: string;
  sponsor: string;
  iqamaNumber?: string;
  iqamaExpiryDate?: string;
  workPermitNumber?: string;
  workPermitExpiryDate?: string;
}

// Banking information
export interface BankingInfo {
  bankDetails: {
    iban: string;
    bank: string;
    accountNumber: string;
  };
  paymentMethod: 'WPS' | 'Bank Transfer' | 'Cash';
}

// Organizational hierarchy
export interface OrganizationalInfo {
  supervisorId?: string;
  supervisorName?: string;
  directReports: string[];
  level: string;
  orgPath: string[];
  costCenterIds: string[];
}

// Performance and skills
export interface PerformanceInfo {
  lastReviewDate?: string;
  nextReviewDate?: string;
  currentRating?: number;
  performanceBadge?: 'outstanding' | 'exceeds' | 'meets' | 'below' | 'unsatisfactory';
  skills: string[];
  certifications: string[];
  education: string;
}

// Attendance tracking
export interface AttendanceInfo {
  daysPresent: number;
  daysAbsent: number;
  attendanceRate: number;
  totalWorkingDays: number;
  workedDays: number;
  absentDays: number;
}

// Main unified Employee interface
export interface Employee {
  id: string;
  personalInfo: PersonalInfo;
  employmentInfo: EmploymentInfo;
  compensationInfo: CompensationInfo;
  ksaInfo: KSAInfo;
  bankingInfo: BankingInfo;
  organizationalInfo: OrganizationalInfo;
  performanceInfo: PerformanceInfo;
  attendanceInfo: AttendanceInfo;
  attachments: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
}

// Simplified Employee interface for basic operations
export interface EmployeeBasic {
  id: string;
  employeeId: string;
  employeeNumber: string;
  name: string;
  fullName: {
    arabic: string;
    english: string;
  };
  email: string;
  phone: string;
  department: string;
  position: string;
  status: 'Active' | 'On Leave' | 'Resigned' | 'Terminated';
  isActive: boolean;
}

// Employee reference type for relations
export interface EmployeeReference {
  id: string;
  employeeId: string;
  name: string;
  department: string;
  position: string;
  email: string;
}

// Employee status types
export type EmployeeStatus = 'Active' | 'On Leave' | 'Resigned' | 'Terminated';
export type ContractType = 'Fixed' | 'Unlimited';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
export type GOSIStatus = 'Registered' | 'Not Registered' | 'Suspended';
export type PaymentMethod = 'WPS' | 'Bank Transfer' | 'Cash';

// Employee constants
export const EMPLOYEE_STATUSES: EmployeeStatus[] = ['Active', 'On Leave', 'Resigned', 'Terminated'];
export const CONTRACT_TYPES: ContractType[] = ['Fixed', 'Unlimited'];
export const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract', 'Temporary'];
export const GOSI_STATUSES: GOSIStatus[] = ['Registered', 'Not Registered', 'Suspended'];
export const PAYMENT_METHODS: PaymentMethod[] = ['WPS', 'Bank Transfer', 'Cash'];

// Employee utility functions
export const getEmployeeFullName = (employee: Employee): string => {
  return `${employee.personalInfo.firstName} ${employee.personalInfo.lastName}`;
};

export const getEmployeeDisplayName = (employee: Employee): string => {
  return employee.personalInfo.fullName.english || getEmployeeFullName(employee);
};

export const isEmployeeActive = (employee: Employee): boolean => {
  return employee.employmentInfo.status === 'Active' && employee.employmentInfo.isActive;
}; 