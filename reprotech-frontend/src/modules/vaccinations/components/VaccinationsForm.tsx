import React, { useState, useEffect } from 'react';
import { Shield, X, Calendar, QrCode, Building, Award, Crown, Stethoscope, AlertCircle } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { AnimalSelector } from '../../../shared/components/selectors/AnimalSelector';
import EmployeeSelector from '../../../shared/components/selectors/EmployeeSelector';

// Step 3: Enhanced types for internal number integration
export type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
export type VaccinationProcedureType = 'VACCINATION_STANDARD' | 'VACCINATION_BOOSTER' | 'VACCINATION_EMERGENCY' | 'VACCINATION_PREVENTIVE';
export type VaccinationServiceType = 'VACCINATION_ROUTINE' | 'VACCINATION_PREMIUM' | 'VACCINATION_RESEARCH' | 'VACCINATION_EMERGENCY';

interface Vaccination {
  id?: string;
  animalId: string;
  animalName?: string;
  animalType?: string;
  
  // Step 3: Enhanced fields with internal numbers
  animalInternalNumber: string;
  animalRole: AnimalRole;
  branchId: string;
  
  vaccineType: string;
  administrationDate: string;
  nextDueDate?: string;
  technician?: string; // Legacy field
  
  // Step 3: HR integration
  performedBy: string; // Primary technician ID from HR
  verifiedBy?: string; // Secondary technician ID from HR (optional)
  serviceId: VaccinationServiceType;
  procedureType: VaccinationProcedureType;
  
  // Technician information from HR
  primaryTechnician?: {
    id: string;
    employeeId: string;
    fullName: string;
    title: string;
    department: string;
    specialization?: string;
    branchId?: string;
    branchName?: string;
    level?: string;
  };
  
  secondaryTechnician?: {
    id: string;
    employeeId: string;
    fullName: string;
    title: string;
    department: string;
    specialization?: string;
    branchId?: string;
    branchName?: string;
    level?: string;
  };
  
  batchNumber?: string;
  dosage?: string;
  status: string;
  site?: string;
  notes?: string;
  
  // Step 3: Enhanced audit trail and traceability
  validationPassed?: boolean;
  validatedAt?: string;
  validationWarnings?: string[];
  timestamp?: string;
}

interface Animal {
  id: string;
  name: string;
  type: string;
  internalNumber: string;
  // Step 3: Enhanced animal interface
  role?: AnimalRole;
  branchId?: string;
  branchName?: string;
}

interface VaccinationsFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vaccinationData: Vaccination) => void;
  initialData?: Vaccination | null;
  mode: 'create' | 'edit';
}

const VaccinationsForm: React.FC<VaccinationsFormProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode
}) => {
  // Step 3: Enhanced form data with internal number support
  const [formData, setFormData] = useState<Vaccination>({
    animalId: '',
    animalName: '',
    animalType: '',
    
    // Step 3: Internal number and role integration
    animalInternalNumber: '',
    animalRole: 'OTHER',
    branchId: '',
    
    vaccineType: '',
    administrationDate: new Date().toISOString().split('T')[0],
    nextDueDate: '',
    technician: '', // Legacy field
    
    // Step 3: HR integration
    performedBy: '',
    verifiedBy: '',
    serviceId: 'VACCINATION_ROUTINE',
    procedureType: 'VACCINATION_STANDARD',
    
    batchNumber: '',
    dosage: '',
    status: 'Due',
    site: '',
    notes: '',
    
    // Step 3: Validation fields
    validationPassed: false,
    validatedAt: '',
    validationWarnings: []
  });

  const [animals, setAnimals] = useState<Animal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [validationResult, setValidationResult] = useState<any>({ isValid: false, errors: [], warnings: [] });

  // Step 3: Enhanced selected entities for HR integration
  const [selectedAnimal, setSelectedAnimal] = useState<any>(null);
  const [selectedPrimaryTechnician, setSelectedPrimaryTechnician] = useState<any>(null);
  const [selectedSecondaryTechnician, setSelectedSecondaryTechnician] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      fetchAnimals();
      if (mode === 'edit' && initialData) {
        setFormData({
          animalId: initialData.animalId || '',
          animalName: initialData.animalName || '',
          animalType: initialData.animalType || '',
          animalInternalNumber: initialData.animalInternalNumber || '',
          animalRole: initialData.animalRole || 'OTHER',
          branchId: initialData.branchId || '',
          vaccineType: initialData.vaccineType || '',
          administrationDate: initialData.administrationDate || new Date().toISOString().split('T')[0],
          nextDueDate: initialData.nextDueDate || '',
          technician: initialData.technician || '',
          performedBy: initialData.performedBy || '',
          verifiedBy: initialData.verifiedBy || '',
          serviceId: initialData.serviceId || 'VACCINATION_ROUTINE',
          procedureType: initialData.procedureType || 'VACCINATION_STANDARD',
          batchNumber: initialData.batchNumber || '',
          dosage: initialData.dosage || '',
          status: initialData.status || 'Due',
          site: initialData.site || '',
          notes: initialData.notes || '',
          validationPassed: initialData.validationPassed || false,
          validatedAt: initialData.validatedAt || '',
          validationWarnings: initialData.validationWarnings || []
        });
      } else {
        // Reset form for create mode
        setFormData({
          animalId: '',
          animalName: '',
          animalType: '',
          animalInternalNumber: '',
          animalRole: 'OTHER',
          branchId: '',
          vaccineType: '',
          administrationDate: new Date().toISOString().split('T')[0],
          nextDueDate: '',
          technician: '',
          performedBy: '',
          verifiedBy: '',
          serviceId: 'VACCINATION_ROUTINE',
          procedureType: 'VACCINATION_STANDARD',
          batchNumber: '',
          dosage: '',
          status: 'Due',
          site: '',
          notes: '',
          validationPassed: false,
          validatedAt: '',
          validationWarnings: []
        });
      }
    }
  }, [isOpen, mode, initialData]);

  const fetchAnimals = async () => {
    try {
      setIsLoading(true);
      // Temporarily disabled API calls to prevent installHook errors
      console.log("API not connected. Waiting for backend.");
      
      // // Use the apiService to get animals
      // const response = await fetch('/api/animals'); // Using mock API
      // if (response.ok) {
      //   const data = await response.json();
      //   setAnimals(data.animals || []);
      // } else {
      //   throw new Error('Failed to fetch animals');
      // }
      
      // Step 3: Enhanced mock data with internal numbers and branches
      setAnimals([
        { 
          id: 'AN-RT-001', 
          name: 'Bella', 
          type: 'Holstein', 
          internalNumber: 'DNR-2025-001',
          role: 'DONOR',
          branchId: 'br1',
          branchName: 'Main Branch'
        },
        { 
          id: 'AN-RT-002', 
          name: 'Thunder', 
          type: 'Angus', 
          internalNumber: 'SIR-2025-001',
          role: 'SIRE',
          branchId: 'br1',
          branchName: 'Main Branch'
        },
        { 
          id: 'AN-RT-003', 
          name: 'Jasmine', 
          type: 'Jersey', 
          internalNumber: 'RCP-2025-001',
          role: 'RECIPIENT',
          branchId: 'br2',
          branchName: 'Research Branch'
        }
      ]);
    } catch (error) {
      // Step 3: Enhanced fallback mock data
      setAnimals([
        { 
          id: 'AN-RT-001', 
          name: 'Bella', 
          type: 'Holstein', 
          internalNumber: 'DNR-2025-001',
          role: 'DONOR',
          branchId: 'br1',
          branchName: 'Main Branch'
        },
        { 
          id: 'AN-RT-002', 
          name: 'Thunder', 
          type: 'Angus', 
          internalNumber: 'SIR-2025-001',
          role: 'SIRE',
          branchId: 'br1',
          branchName: 'Main Branch'
        },
        { 
          id: 'AN-RT-003', 
          name: 'Jasmine', 
          type: 'Jersey', 
          internalNumber: 'RCP-2025-001',
          role: 'RECIPIENT',
          branchId: 'br2',
          branchName: 'Research Branch'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Auto-calculate next dose date based on vaccine type
    if (name === 'vaccineType' && value) {
      calculateNextDoseDate(value);
    }

    // Update animal type when animal is selected
    if (name === 'animalId' && value) {
      const selectedAnimal = animals.find(a => a.id === value);
      if (selectedAnimal) {
        setFormData(prev => ({
          ...prev,
          animalName: selectedAnimal.name,
          animalType: selectedAnimal.type
        }));
      }
    }
  };

  const calculateNextDoseDate = (vaccineType: string) => {
    const vaccinationDate = new Date(formData.administrationDate);
    let daysToAdd = 0;

    // Standard vaccination intervals
    switch (vaccineType.toLowerCase()) {
      case 'foot and mouth disease (fmd)':
      case 'fmd':
        daysToAdd = 180; // Semi-annual
        break;
      case 'rift valley fever (rvf)':
      case 'rvf':
        daysToAdd = 365; // Annual
        break;
      case 'lumpy skin disease (lsd)':
      case 'lsd':
        daysToAdd = 365; // Annual
        break;
      case 'bovine viral diarrhea (bvd)':
      case 'bvd':
        daysToAdd = 30; // Second dose in series
        break;
      case 'infectious bovine rhinotracheitis (ibr)':
      case 'ibr':
        daysToAdd = 365; // Annual
        break;
      default:
        daysToAdd = 365; // Default to annual
    }

    if (daysToAdd > 0) {
      const nextDate = new Date(vaccinationDate);
      nextDate.setDate(nextDate.getDate() + daysToAdd);
      setFormData(prev => ({
        ...prev,
        nextDueDate: nextDate.toISOString().split('T')[0]
      }));
    }
  };

  // Step 3: Enhanced validation with internal number requirements
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    const warnings: string[] = [];

    // Step 3: Internal number validations
    if (!selectedAnimal?.internalNumber) {
      newErrors.animal = 'Animal must have an assigned internal number';
    }
    
    if (!formData.administrationDate) {
      newErrors.administrationDate = 'Administration date is required';
    }
    
    if (!formData.vaccineType.trim()) {
      newErrors.vaccineType = 'Vaccine type is required';
    }

    // Step 3: HR integration validations
    if (!selectedPrimaryTechnician) {
      newErrors.primaryTechnician = 'Primary technician selection is required';
    }
    
    if (selectedPrimaryTechnician && selectedPrimaryTechnician.department !== 'Veterinary') {
      newErrors.primaryTechnician = 'Primary technician should be from Veterinary department';
    }
    
    if (selectedSecondaryTechnician && selectedSecondaryTechnician.department !== 'Veterinary') {
      newErrors.secondaryTechnician = 'Secondary technician should be from Veterinary department';
    }

    // Step 3: Branch consistency validation
    if (selectedAnimal && selectedPrimaryTechnician) {
      if (selectedAnimal.branchId && selectedPrimaryTechnician.branchId && 
          selectedAnimal.branchId !== selectedPrimaryTechnician.branchId) {
        warnings.push('Animal and primary technician are from different branches');
      }
    }

    // Validate dates
    if (formData.administrationDate && formData.nextDueDate) {
      const administrationDate = new Date(formData.administrationDate);
      const nextDoseDate = new Date(formData.nextDueDate);
      if (nextDoseDate <= administrationDate) {
        newErrors.nextDueDate = 'Next dose date must be after administration date';
      }
    }

    setErrors(newErrors);
    setValidationResult({
      isValid: Object.keys(newErrors).length === 0,
      errors: Object.values(newErrors),
      warnings
    });
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Step 3: Enhanced submission data with internal numbers and HR integration
    const submitData = {
      ...formData,
      animalName: selectedAnimal?.name || '',
      animalType: selectedAnimal?.type || '',
      
      // Step 3: Internal number fields
      animalInternalNumber: selectedAnimal?.internalNumber,
      animalRole: selectedAnimal?.role || 'OTHER',
      branchId: selectedAnimal?.branchId || selectedPrimaryTechnician?.branchId,
      
      // Step 3: HR integration
      performedBy: selectedPrimaryTechnician?.id,
      verifiedBy: selectedSecondaryTechnician?.id,
      technician: selectedPrimaryTechnician?.fullName, // Legacy field
      primaryTechnician: selectedPrimaryTechnician ? {
        id: selectedPrimaryTechnician.id,
        employeeId: selectedPrimaryTechnician.employeeId,
        fullName: selectedPrimaryTechnician.fullName,
        title: selectedPrimaryTechnician.title,
        department: selectedPrimaryTechnician.department,
        specialization: selectedPrimaryTechnician.specialization,
        branchId: selectedPrimaryTechnician.branchId,
        branchName: selectedPrimaryTechnician.branchName,
        level: selectedPrimaryTechnician.level
      } : undefined,
      secondaryTechnician: selectedSecondaryTechnician ? {
        id: selectedSecondaryTechnician.id,
        employeeId: selectedSecondaryTechnician.employeeId,
        fullName: selectedSecondaryTechnician.fullName,
        title: selectedSecondaryTechnician.title,
        department: selectedSecondaryTechnician.department,
        specialization: selectedSecondaryTechnician.specialization,
        branchId: selectedSecondaryTechnician.branchId,
        branchName: selectedSecondaryTechnician.branchName,
        level: selectedSecondaryTechnician.level
      } : undefined,
      
      // Step 3: Enhanced audit trail
      validationPassed: true,
      validatedAt: new Date().toISOString(),
      validationWarnings: validationResult.warnings,
      timestamp: new Date().toISOString()
    };

    onSave(submitData);
  };

  const handleClose = () => {
    setFormData({
      animalId: '',
      animalName: '',
      animalType: '',
      animalInternalNumber: '',
      animalRole: 'OTHER',
      branchId: '',
      vaccineType: '',
      administrationDate: new Date().toISOString().split('T')[0],
      nextDueDate: '',
      technician: '',
      performedBy: '',
      verifiedBy: '',
      serviceId: 'VACCINATION_ROUTINE',
      procedureType: 'VACCINATION_STANDARD',
      batchNumber: '',
      dosage: '',
      status: 'Due',
      site: '',
      notes: '',
      validationPassed: false,
      validatedAt: '',
      validationWarnings: []
    });
    setErrors({});
    setSelectedAnimal(null);
    setSelectedPrimaryTechnician(null);
    setSelectedSecondaryTechnician(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-emerald-50 to-green-50">
          <div className="flex items-center space-x-3">
            <Shield className="h-6 w-6 text-emerald-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {mode === 'edit' ? '✏️ Edit Vaccination' : '💉 New Vaccination'}
              </h2>
              <p className="text-sm text-gray-600">
                {mode === 'edit' ? 'Modify vaccination record with complete traceability' : 'Create vaccination record with internal number tracking'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Step 3: Show selected animal internal number */}
            {selectedAnimal?.internalNumber && (
              <div className="flex items-center space-x-2 bg-green-100 px-3 py-1 rounded-full">
                <QrCode className="h-4 w-4 text-green-600" />
                <span className="text-sm font-mono text-green-700">{selectedAnimal.internalNumber}</span>
              </div>
            )}
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
              title="Close"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Step 3: Enhanced Animal Selection with Internal Numbers */}
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <QrCode className="h-5 w-5 mr-2 text-green-600" />
              Animal Selection (Internal Number Required)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <div>
                <AnimalSelector
                  onSelect={(animal) => {
                    setSelectedAnimal(animal);
                    setFormData(prev => ({
                      ...prev,
                      animalId: animal?.id || '',
                      animalInternalNumber: animal?.internalNumber || '',
                      animalRole: animal?.role || 'OTHER',
                      branchId: animal?.branchId || '',
                      animalName: animal?.name || '',
                      animalType: animal?.species || ''
                    }));
                  }}
                  defaultValue={selectedAnimal}
                  label="Animal"
                  required
                  placeholder="Search by internal number..."
                  requireInternalNumber={true}
                  showOnlyActive={true}
                  prioritizeInternalNumber={true}
                  error={errors.animal}
                />
                {selectedAnimal && (
                  <div className="mt-2 p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm">
                      <QrCode className="h-4 w-4 text-green-600" />
                      <span className="font-mono font-semibold text-green-700">{selectedAnimal.internalNumber}</span>
                      <span className="text-gray-600">({selectedAnimal.name})</span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedAnimal.branchName}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded">{selectedAnimal.role}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: HR Integration - Technician Selection */}
          <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Award className="h-5 w-5 mr-2 text-purple-600" />
              Technician Assignment (HR Integration)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Technician */}
              <div>
                <EmployeeSelector
                  onSelect={(employee) => {
                    setSelectedPrimaryTechnician(employee);
                    setFormData(prev => ({
                      ...prev,
                      performedBy: employee?.id || '',
                      technician: employee?.fullName || ''
                    }));
                  }}
                  defaultValue={selectedPrimaryTechnician}
                  label="Primary Technician (Performed By)"
                  required
                  placeholder="Search veterinary technicians..."
                  departmentFilter="Veterinary"
                  showOnlyActive={true}
                  specializationFilter="Vaccination"
                  error={errors.primaryTechnician}
                />
                {selectedPrimaryTechnician && (
                  <div className="mt-2 p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm">
                      <Award className="h-4 w-4 text-purple-600" />
                      <span className="font-semibold text-purple-700">{selectedPrimaryTechnician.fullName}</span>
                      <span className="text-gray-600">({selectedPrimaryTechnician.title})</span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedPrimaryTechnician.branchName}
                      </span>
                      <span className="flex items-center">
                        <Award className="h-3 w-3 mr-1" />
                        {selectedPrimaryTechnician.specialization}
                      </span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">{selectedPrimaryTechnician.level}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Secondary Technician */}
              <div>
                <EmployeeSelector
                  onSelect={(employee) => {
                    setSelectedSecondaryTechnician(employee);
                    setFormData(prev => ({
                      ...prev,
                      verifiedBy: employee?.id || ''
                    }));
                  }}
                  defaultValue={selectedSecondaryTechnician}
                  label="Secondary Technician (Verified By)"
                  required={false}
                  placeholder="Optional: Select assistant technician..."
                  departmentFilter="Veterinary"
                  showOnlyActive={true}
                  error={errors.secondaryTechnician}
                />
              </div>
            </div>
          </div>

          {/* Step 3: Service & Procedure Information */}
          <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Stethoscope className="h-5 w-5 mr-2 text-orange-600" />
              Service & Procedure Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Service Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                >
                  <option value="VACCINATION_ROUTINE">Vaccination Routine</option>
                  <option value="VACCINATION_PREMIUM">Vaccination Premium</option>
                  <option value="VACCINATION_RESEARCH">Vaccination Research</option>
                  <option value="VACCINATION_EMERGENCY">Vaccination Emergency</option>
                </select>
              </div>

              {/* Procedure Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Procedure Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="procedureType"
                  value={formData.procedureType}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                >
                  <option value="VACCINATION_STANDARD">Vaccination Standard</option>
                  <option value="VACCINATION_BOOSTER">Vaccination Booster</option>
                  <option value="VACCINATION_EMERGENCY">Vaccination Emergency</option>
                  <option value="VACCINATION_PREVENTIVE">Vaccination Preventive</option>
                </select>
              </div>

              {/* Branch Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Branch Assignment
                </label>
                <div className="flex items-center space-x-2 px-3 py-3 border border-gray-300 rounded-lg bg-gray-50">
                  <Building className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {selectedAnimal?.branchName || selectedPrimaryTechnician?.branchName || 'Auto-assigned'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Vaccination Details */}
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-blue-600" />
              Vaccination Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Administration Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  name="administrationDate"
                  value={formData.administrationDate || ''}
                  onChange={handleChange}
                  className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${errors.administrationDate ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.administrationDate && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {errors.administrationDate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vaccine Type <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="vaccineType"
                  value={formData.vaccineType || ''}
                  onChange={handleChange}
                  className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${errors.vaccineType ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="e.g. Foot and Mouth Disease (FMD), Rift Valley Fever (RVF), etc."
                />
                {errors.vaccineType && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {errors.vaccineType}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Batch Number</label>
                <input
                  type="text"
                  name="batchNumber"
                  value={formData.batchNumber || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Batch #"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Next Due Date</label>
                <input
                  type="date"
                  name="nextDueDate"
                  value={formData.nextDueDate || ''}
                  onChange={handleChange}
                  className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${errors.nextDueDate ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.nextDueDate && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {errors.nextDueDate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status || 'Due'}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="Due">Due</option>
                  <option value="Completed">Completed</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dosage</label>
                <input
                  type="text"
                  name="dosage"
                  value={formData.dosage || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g. 2ml, 1.5ml"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Injection Site</label>
                <input
                  type="text"
                  name="site"
                  value={formData.site || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g. Neck (left side), Shoulder"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  rows={3}
                  placeholder="Additional notes"
                />
              </div>
            </div>
          </div>

          {/* Form Errors and Warnings */}
          {validationResult.warnings.length > 0 && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-2 rounded">
              <h4 className="font-medium mb-2">Warnings:</h4>
              <ul className="list-disc pl-5">
                {validationResult.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          {Object.keys(errors).length > 0 && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
              <ul className="list-disc pl-5">
                {Object.entries(errors).map(([field, msg]) => (
                  <li key={field}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              {validationResult.warnings.length > 0 && (
                <div className="flex items-center space-x-2 text-yellow-600">
                  <AlertCircle className="h-5 w-5" />
                  <span className="text-sm">{validationResult.warnings.length} warning(s)</span>
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
              >
                {mode === 'edit' ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VaccinationsForm; 
