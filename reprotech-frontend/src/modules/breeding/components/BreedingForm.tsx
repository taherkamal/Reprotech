import React, { useState, useEffect } from 'react';
import { Heart, X, Save, AlertCircle, Calendar, Clock, RefreshCw, Activity, QrCode, Building, Award, Crown, Stethoscope, Users, CheckCircle } from 'lucide-react';
import ReproductionAnimalSelector from '../../../shared/components/selectors/ReproductionAnimalSelector';
import EmployeeSelector from '../../../shared/components/selectors/EmployeeSelector';
import { BullUsageTracker } from './BullUsageTracker';
// PHASE 2.1: Import the shared event logger
import { useReproEventLogger, ReproEventType, createEventData } from '../../reproduction/shared/useReproEventLogger';
import { UnifiedAnimal } from '../../../shared/types/unifiedAnimalTypes';

// Step 3: Enhanced types for internal number integration
export type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
export type BreedingProcedureType = 'BREEDING_NATURAL' | 'BREEDING_AI' | 'BREEDING_IVF' | 'BREEDING_ET' | 'BREEDING_EMBRYO';
export type BreedingServiceType = 'BREEDING_STANDARD' | 'BREEDING_PREMIUM' | 'BREEDING_RESEARCH' | 'BREEDING_EMERGENCY';

// Use UnifiedAnimal interface instead of local Animal interface
type Animal = UnifiedAnimal;

interface BreedingRecord {
  id?: string;
  breedingID: string;
  donorId: string;
  donorName?: string;
  bullId: string;
  bullName?: string;
  
  // Step 3: Enhanced fields with internal numbers
  donorInternalNumber: string;
  bullInternalNumber: string;
  donorRole: AnimalRole;
  bullRole: AnimalRole;
  branchId: string;
  
  breedingDate: string;
  breedingTime: string;
  method: 'NATURAL' | 'AI' | 'IVF_SEMEN' | 'EMBRYO_TRANSFER';
  
  // Step 3: HR integration
  performedBy: string; // Primary technician ID from HR
  verifiedBy?: string; // Secondary technician ID from HR (optional)
  serviceId: BreedingServiceType;
  procedureType: BreedingProcedureType;
  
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
  
  operator: string; // Legacy field
  status: 'COMPLETED' | 'FAILED' | 'INCOMPLETE' | 'SCHEDULED';
  attemptNumber: number;
  expectedFlushDate: string;
  quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  notes: string;
  failureReason?: string;
  
  // Step 3: Enhanced audit trail and traceability
  validationPassed?: boolean;
  validatedAt?: string;
  validationWarnings?: string[];
  timestamp?: string;
}

interface BreedingFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (breeding: BreedingRecord) => void;
  breeding?: BreedingRecord | null;
  mode: 'create' | 'edit';
  animals: Animal[];
  donorAnimals: Animal[];
  bullAnimals: Animal[];
  allRecords?: BreedingRecord[];
}

export const BreedingForm: React.FC<BreedingFormProps> = ({
  isOpen,
  onClose,
  onSave,
  breeding,
  mode,
  animals,
  donorAnimals,
  bullAnimals,
  allRecords = []
}) => {
  const [formData, setFormData] = useState<BreedingRecord>({
    breedingID: '',
    donorId: '',
    donorName: '',
    bullId: '',
    bullName: '',
    donorInternalNumber: '',
    bullInternalNumber: '',
    donorRole: 'DONOR',
    bullRole: 'SIRE',
    branchId: '',
    breedingDate: new Date().toISOString().split('T')[0],
    breedingTime: new Date().toTimeString().slice(0, 5),
    method: 'NATURAL',
    performedBy: '',
    serviceId: 'BREEDING_STANDARD',
    procedureType: 'BREEDING_NATURAL',
    operator: '',
    status: 'SCHEDULED',
    attemptNumber: 1,
    expectedFlushDate: '',
    quality: 'GOOD',
    notes: '',
    validationPassed: false,
    validationWarnings: []
  });

  const [selectedDonor, setSelectedDonor] = useState<Animal | null>(null);
  const [selectedBull, setSelectedBull] = useState<Animal | null>(null);
  const [selectedPrimaryTechnician, setSelectedPrimaryTechnician] = useState<any>(null);
  const [selectedSecondaryTechnician, setSelectedSecondaryTechnician] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreviousAttempts, setShowPreviousAttempts] = useState(false);

  // PHASE 2.1: Event logging
  const { logReproEvent } = useReproEventLogger();

  // Enhanced validation for donor and bull selection
  const getBullUsageStatus = (bullId: string) => {
    if (!bullId) return null;
    
    const today = new Date();
    const todayRecords = allRecords.filter(record => 
      record.bullId === bullId && 
      new Date(record.breedingDate).toDateString() === today.toDateString()
    );
    
    const completedToday = todayRecords.filter(r => r.status === 'COMPLETED').length;
    const scheduledToday = todayRecords.filter(r => r.status === 'SCHEDULED').length;
    
    if (completedToday >= 3) {
      return { status: 'OVERUSED', message: 'Bull has been used 3+ times today', color: 'text-red-600' };
    } else if (completedToday >= 2) {
      return { status: 'HEAVY', message: 'Bull has been used 2 times today', color: 'text-orange-600' };
    } else if (scheduledToday >= 2) {
      return { status: 'SCHEDULED', message: 'Bull has 2+ scheduled breedings today', color: 'text-yellow-600' };
    }
    
    return { status: 'AVAILABLE', message: 'Bull is available for breeding', color: 'text-green-600' };
  };

  // Enhanced form validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Donor validation
    if (!formData.donorId) {
      newErrors.donor = 'Donor animal is required';
    } else if (!selectedDonor) {
      newErrors.donor = 'Please select a valid donor animal';
    } else if (selectedDonor.sex !== 'FEMALE') {
      newErrors.donor = 'Donor must be a female animal';
    } else if (!selectedDonor.internalNumber) {
      newErrors.donor = 'Donor must have an internal number';
    }

    // Bull validation
    if (!formData.bullId) {
      newErrors.bull = 'Bull is required';
    } else if (!selectedBull) {
      newErrors.bull = 'Please select a valid bull';
    } else if (selectedBull.sex !== 'MALE') {
      newErrors.bull = 'Bull must be a male animal';
    } else if (!selectedBull.internalNumber) {
      newErrors.bull = 'Bull must have an internal number';
    }

    // Check for same animal selection
    if (formData.donorId && formData.bullId && formData.donorId === formData.bullId) {
      newErrors.bull = 'Donor and bull cannot be the same animal';
    }

    // Bull usage validation
    const bullUsage = getBullUsageStatus(formData.bullId);
    if (bullUsage && bullUsage.status === 'OVERUSED') {
      newErrors.bull = `Bull usage warning: ${bullUsage.message}`;
    }

    // Date validation
    if (!formData.breedingDate) {
      newErrors.breedingDate = 'Breeding date is required';
    } else {
      const breedingDate = new Date(formData.breedingDate);
      const today = new Date();
      if (breedingDate < today.setHours(0, 0, 0, 0)) {
        newErrors.breedingDate = 'Breeding date cannot be in the past';
      }
    }

    // Time validation
    if (!formData.breedingTime) {
      newErrors.breedingTime = 'Breeding time is required';
    }

    // Method validation
    if (!formData.method) {
      newErrors.method = 'Breeding method is required';
    }

    // Technician validation - now optional
    // if (!formData.performedBy) {
    //   newErrors.primaryTechnician = 'Primary technician is required';
    // }

    // Service validation
    if (!formData.serviceId) {
      newErrors.serviceId = 'Service type is required';
    }

    // Procedure validation
    if (!formData.procedureType) {
      newErrors.procedureType = 'Procedure type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Enhanced form submission with validation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Calculate expected flush date
      const breedingDate = new Date(formData.breedingDate);
      const flushDate = new Date(breedingDate);
      flushDate.setDate(flushDate.getDate() + 7); // 7 days after breeding

      const breedingData: BreedingRecord = {
        ...formData,
        donorName: selectedDonor?.name || '',
        bullName: selectedBull?.name || '',
        donorInternalNumber: selectedDonor?.internalNumber || '',
        bullInternalNumber: selectedBull?.internalNumber || '',
        branchId: selectedDonor?.branchId || '',
        expectedFlushDate: flushDate.toISOString().split('T')[0],
        breedingID: formData.breedingID || generateBreedingID(),
        validationPassed: true,
        validatedAt: new Date().toISOString(),
        timestamp: new Date().toISOString()
      };

      // PHASE 2.1: Log breeding event
      if (selectedDonor && selectedBull) {
        await logReproEvent({
          animalId: selectedDonor.id,
          eventType: ReproEventType.BREEDING,
          eventDate: formData.breedingDate,
          moduleData: createEventData.breeding({
            method: formData.method,
            sireId: selectedBull.id,
            sireName: selectedBull.name,
            aiTechnician: selectedPrimaryTechnician?.fullName || '',
            semenBatch: formData.serviceId,
            motility: formData.quality,
            concentration: formData.attemptNumber,
            volume: 1,
            timingScore: formData.quality
          }),
          technicianId: formData.performedBy,
          sourceModule: 'breeding',
          notes: formData.notes,
          priority: 'NORMAL',
          outcome: formData.status === 'COMPLETED' ? 'SUCCESS' : 'PARTIAL'
        });
      }

      onSave(breedingData);
    } catch (error) {
      console.error('Error saving breeding record:', error);
      setErrors({ submit: 'Failed to save breeding record' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enhanced form field changes
  const handleChange = (field: keyof BreedingRecord, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field-specific errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Enhanced previous attempts display
  const handlePreviousAttempts = () => {
    if (!selectedDonor) return;
    
    const previousAttempts = allRecords.filter(record => 
      record.donorId === selectedDonor.id
    ).sort((a, b) => new Date(b.breedingDate).getTime() - new Date(a.breedingDate).getTime());
    
    if (previousAttempts.length > 0) {
      setShowPreviousAttempts(true);
    }
  };

  // Generate breeding ID
  const generateBreedingID = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `BR-${date}-${random}`;
  };

  // Initialize form data when breeding prop changes
  useEffect(() => {
    if (breeding) {
      setFormData(breeding);
      
      // Find and set selected animals
      const donor = donorAnimals.find(a => a.id === breeding.donorId);
      const bull = bullAnimals.find(a => a.id === breeding.bullId);
      
      setSelectedDonor(donor || null);
      setSelectedBull(bull || null);
    } else {
      // Reset form for new breeding
      setFormData({
        breedingID: '',
        donorId: '',
        donorName: '',
        bullId: '',
        bullName: '',
        donorInternalNumber: '',
        bullInternalNumber: '',
        donorRole: 'DONOR',
        bullRole: 'SIRE',
        branchId: '',
        breedingDate: new Date().toISOString().split('T')[0],
        breedingTime: new Date().toTimeString().slice(0, 5),
        method: 'NATURAL',
        performedBy: '',
        serviceId: 'BREEDING_STANDARD',
        procedureType: 'BREEDING_NATURAL',
        operator: '',
        status: 'SCHEDULED',
        attemptNumber: 1,
        expectedFlushDate: '',
        quality: 'GOOD',
        notes: '',
        validationPassed: false,
        validationWarnings: []
      });
      setSelectedDonor(null);
      setSelectedBull(null);
      setSelectedPrimaryTechnician(null);
      setSelectedSecondaryTechnician(null);
      setErrors({});
    }
  }, [breeding, donorAnimals, bullAnimals]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <Heart className="h-6 w-6 text-pink-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {mode === 'create' ? 'New Breeding Record' : 'Edit Breeding Record'}
              </h2>
              <p className="text-sm text-gray-600">
                {mode === 'create' ? 'Create a new breeding event' : 'Update breeding information'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Step 1: Enhanced Animal Selection with Role-Based Filtering */}
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-blue-600" />
              Animal Selection (Role-Based)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Enhanced Donor Selection */}
              <div>
                <ReproductionAnimalSelector
                  onSelect={(animal) => {
                    setSelectedDonor(animal);
                    handleChange('donorId', animal?.id || '');
                    handleChange('donorInternalNumber', animal?.internalNumber || '');
                    handleChange('branchId', animal?.branchId || '');
                  }}
                  defaultValue={selectedDonor}
                  label="Donor Animal (Female)"
                  required
                  placeholder="Search by internal number..."
                  role="DONOR"
                  showValidation={true}
                  showReproductionStatus={true}
                  error={errors.donor}
                />
                {selectedDonor && (
                  <div className="mt-2 p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm">
                      <QrCode className="h-4 w-4 text-green-600" />
                      <span className="font-mono font-semibold text-green-700">{selectedDonor.internalNumber}</span>
                      <span className="text-gray-600">({selectedDonor.name})</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedDonor.branchName || 'Main Branch'}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded">{selectedDonor.role || 'DONOR'}</span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">{selectedDonor.sex}</span>
                    </div>
                    <div className="mt-2 text-xs text-gray-600">
                      <span className="font-medium">Species:</span> {selectedDonor.species} • 
                      <span className="font-medium ml-2">Breed:</span> {selectedDonor.breed} • 
                      <span className="font-medium ml-2">Status:</span> {selectedDonor.status}
                    </div>
                  </div>
                )}
                
                {/* Previous Attempts Button */}
                {selectedDonor && (
                  <button
                    type="button"
                    onClick={handlePreviousAttempts}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800 flex items-center"
                  >
                    <Clock className="h-3 w-3 mr-1" />
                    View Previous Breeding Attempts
                  </button>
                )}
              </div>

              {/* Enhanced Bull Selection */}
              <div>
                <ReproductionAnimalSelector
                  onSelect={(animal) => {
                    setSelectedBull(animal);
                    handleChange('bullId', animal?.id || '');
                    handleChange('bullInternalNumber', animal?.internalNumber || '');
                  }}
                  defaultValue={selectedBull}
                  label="Bull (Male)"
                  required
                  placeholder="Search by internal number..."
                  role="SIRE"
                  showValidation={true}
                  showReproductionStatus={true}
                  error={errors.bull}
                />
                {selectedBull && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm">
                      <Crown className="h-4 w-4 text-blue-600" />
                      <span className="font-mono font-semibold text-blue-700">{selectedBull.internalNumber}</span>
                      <span className="text-gray-600">({selectedBull.name})</span>
                      <CheckCircle className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedBull.branchName || 'Main Branch'}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">{selectedBull.role || 'SIRE'}</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">{selectedBull.sex}</span>
                    </div>
                    <div className="mt-2 text-xs text-gray-600">
                      <span className="font-medium">Species:</span> {selectedBull.species} • 
                      <span className="font-medium ml-2">Breed:</span> {selectedBull.breed} • 
                      <span className="font-medium ml-2">Status:</span> {selectedBull.status}
                    </div>
                  </div>
                )}
                
                {/* Enhanced Bull Usage Warning */}
                {formData.bullId && (
                  <div className="mt-2">
                    <BullUsageTracker 
                      records={allRecords}
                      selectedBullId={formData.bullId}
                      compact={true}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Enhanced HR Integration - Technician Selection */}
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
                    handleChange('performedBy', employee?.id || '');
                    handleChange('operator', employee?.fullName || '');
                  }}
                  defaultValue={selectedPrimaryTechnician}
                  label="Primary Technician (Performed By)"
                  required={false}
                  placeholder="Search reproduction technicians..."
                  departmentFilter="Reproduction"
                  showOnlyActive={true}
                  specializationFilter="Breeding"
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
                    handleChange('verifiedBy', employee?.id || '');
                  }}
                  defaultValue={selectedSecondaryTechnician}
                  label="Secondary Technician (Verified By)"
                  required={false}
                  placeholder="Optional: Select assistant technician..."
                  departmentFilter="Reproduction"
                  showOnlyActive={true}
                  error={errors.secondaryTechnician}
                />
              </div>
            </div>
          </div>

          {/* Step 3: Enhanced Service & Procedure Information */}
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
                  value={formData.serviceId}
                  onChange={(e) => handleChange('serviceId', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="BREEDING_STANDARD">Breeding Standard</option>
                  <option value="BREEDING_PREMIUM">Breeding Premium</option>
                  <option value="BREEDING_RESEARCH">Breeding Research</option>
                  <option value="BREEDING_EMERGENCY">Breeding Emergency</option>
                </select>
              </div>

              {/* Procedure Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Procedure Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.procedureType}
                  onChange={(e) => handleChange('procedureType', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="BREEDING_NATURAL">Breeding Natural</option>
                  <option value="BREEDING_AI">Breeding AI</option>
                  <option value="BREEDING_IVF">Breeding IVF</option>
                  <option value="BREEDING_ET">Breeding ET</option>
                  <option value="BREEDING_EMBRYO">Breeding Embryo</option>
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
                    {selectedDonor?.branchName || 'Main Branch'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4: Enhanced Breeding Details */}
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-green-600" />
              Breeding Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Breeding Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Breeding Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.breedingDate}
                  onChange={(e) => handleChange('breedingDate', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                {errors.breedingDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.breedingDate}</p>
                )}
              </div>

              {/* Breeding Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Breeding Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={formData.breedingTime}
                  onChange={(e) => handleChange('breedingTime', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                {errors.breedingTime && (
                  <p className="text-red-500 text-xs mt-1">{errors.breedingTime}</p>
                )}
              </div>

              {/* Breeding Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Breeding Method <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.method}
                  onChange={(e) => handleChange('method', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="NATURAL">Natural Breeding</option>
                  <option value="AI">Artificial Insemination</option>
                  <option value="IVF_SEMEN">IVF Semen</option>
                  <option value="EMBRYO_TRANSFER">Embryo Transfer</option>
                </select>
                {errors.method && (
                  <p className="text-red-500 text-xs mt-1">{errors.method}</p>
                )}
              </div>

              {/* Attempt Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attempt Number
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.attemptNumber}
                  onChange={(e) => handleChange('attemptNumber', parseInt(e.target.value))}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Step 5: Enhanced Quality & Status */}
          <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Activity className="h-5 w-5 mr-2 text-yellow-600" />
              Quality Assessment & Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Quality Assessment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quality Assessment
                </label>
                <select
                  value={formData.quality}
                  onChange={(e) => handleChange('quality', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="EXCELLENT">Excellent</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                  <option value="POOR">Poor</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="INCOMPLETE">Incomplete</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>

              {/* Expected Flush Date (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Flush Date
                </label>
                <div className="px-3 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600">
                  {formData.expectedFlushDate ? 
                    new Date(formData.expectedFlushDate).toLocaleDateString() : 
                    'Will be calculated after breeding date is set'
                  }
                </div>
              </div>
            </div>
          </div>

          {/* Step 6: Enhanced Notes */}
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-gray-600" />
              Additional Information
            </h3>
            <div className="space-y-4">
              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter any additional notes about this breeding event..."
                />
              </div>

              {/* Failure Reason (if status is FAILED) */}
              {formData.status === 'FAILED' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Failure Reason
                  </label>
                  <textarea
                    value={formData.failureReason || ''}
                    onChange={(e) => handleChange('failureReason', e.target.value)}
                    rows={2}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe the reason for breeding failure..."
                  />
                </div>
              )}
            </div>
          </div>

          {/* Error Display */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-red-800">{errors.submit}</span>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{mode === 'create' ? 'Create Breeding' : 'Update Breeding'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}; 
