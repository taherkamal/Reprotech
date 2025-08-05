import React, { useState, useEffect } from 'react';
import { X, Save, Zap, TestTube, Info, CheckCircle, QrCode, Building, Award, AlertCircle, Stethoscope } from 'lucide-react';
import { FlushingSession } from '../pages/FlushingPage';
import ReproductionAnimalSelector from '../../../shared/components/selectors/ReproductionAnimalSelector';
import EmployeeSelector from '../../../shared/components/selectors/EmployeeSelector';
// PHASE 2.1: Import the shared event logger
import { useReproEventLogger, ReproEventType, createEventData } from '../../reproduction/shared/useReproEventLogger';

// Step 3: Enhanced types for internal number integration
export type AnimalRole = 'DONOR' | 'RECIPIENT' | 'SIRE' | 'BREEDING' | 'OTHER';
export type FlushingProcedureType = 'FLUSHING_STANDARD' | 'FLUSHING_NON_SURGICAL' | 'FLUSHING_SURGICAL' | 'FLUSHING_EMERGENCY';
export type FlushingServiceType = 'FLUSHING_ROUTINE' | 'FLUSHING_PREMIUM' | 'FLUSHING_RESEARCH' | 'FLUSHING_URGENT';

interface FlushingFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sessionData: FlushingSession) => void;
  existingSession?: FlushingSession | null;
  mode: 'create' | 'edit';
}

interface FlushingFormData {
  // Step 3: Enhanced fields with internal numbers
  donorInternalNumber: string;
  sireInternalNumber?: string;
  donorRole: AnimalRole;
  sireRole: AnimalRole;
  branchId: string;
  
  flush_date: string;
  flush_medium: string;
  flush_volume_ml: number;
  flush_method: string;
  technician: string; // Legacy field
  
  // Step 3: HR integration
  performedBy: string; // Primary technician ID from HR
  verifiedBy?: string; // Secondary technician ID from HR (optional)
  serviceId: FlushingServiceType;
  procedureType: FlushingProcedureType;
  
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
  
  location: string;
  total_embryos: number;
  viable_embryos: number;
  quality_grade_a: number;
  quality_grade_b: number;
  quality_grade_c: number;
  quality_grade_d: number;
  fertilization_source: 'Natural' | 'IVF' | 'ICSI';
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  notes?: string;
  auto_generate_samples: boolean;
  
  // Step 3: Enhanced audit trail and traceability
  validationPassed?: boolean;
  validatedAt?: string;
  validationWarnings?: string[];
  timestamp?: string;
}

export const FlushingForm: React.FC<FlushingFormProps> = ({
  isOpen,
  onClose,
  onSave,
  existingSession,
  mode
}) => {
  // PHASE 2.1: Initialize the event logger
  const { logReproEvent, isLogging, error: loggingError } = useReproEventLogger();
  
  // Step 3: Enhanced form data with internal number support
  const [formData, setFormData] = useState<FlushingFormData>({
    // Step 3: Internal number and role integration
    donorInternalNumber: '',
    sireInternalNumber: '',
    donorRole: 'DONOR',
    sireRole: 'SIRE',
    branchId: '',
    
    flush_date: new Date().toISOString().split('T')[0],
    flush_medium: 'PBS + BSA',
    flush_volume_ml: 500,
    flush_method: 'Foley Catheter',
    technician: '', // Legacy field
    
    // Step 3: HR integration
    performedBy: '',
    verifiedBy: '',
    serviceId: 'FLUSHING_ROUTINE',
    procedureType: 'FLUSHING_NON_SURGICAL',
    
    location: '',
    total_embryos: 0,
    viable_embryos: 0,
    quality_grade_a: 0,
    quality_grade_b: 0,
    quality_grade_c: 0,
    quality_grade_d: 0,
    fertilization_source: 'Natural',
    status: 'Scheduled',
    notes: '',
    auto_generate_samples: true,
    
    // Step 3: Validation fields
    validationPassed: false,
    validatedAt: '',
    validationWarnings: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationResult, setValidationResult] = useState<any>({ isValid: false, errors: [], warnings: [] });

  // Step 3: Enhanced selected entities for HR integration
  const [selectedDonor, setSelectedDonor] = useState<any>(null);
  const [selectedSire, setSelectedSire] = useState<any>(null);
  const [selectedPrimaryTechnician, setSelectedPrimaryTechnician] = useState<any>(null);
  const [selectedSecondaryTechnician, setSelectedSecondaryTechnician] = useState<any>(null);

  const generateSessionId = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const randomNum = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    return `FLUSH-${year}-${randomNum}`;
  };

  // Auto-calculate viable embryos when quality grades change
  useEffect(() => {
    const totalViable = formData.quality_grade_a + formData.quality_grade_b + formData.quality_grade_c;
    const totalEmbryos = totalViable + formData.quality_grade_d;
    
    setFormData(prev => ({
      ...prev,
      viable_embryos: totalViable,
      total_embryos: totalEmbryos
    }));
  }, [formData.quality_grade_a, formData.quality_grade_b, formData.quality_grade_c, formData.quality_grade_d]);

  const handleInputChange = (field: keyof FlushingFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Simplified validation - only essential animal selection requirements
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const warnings: string[] = [];

    // Essential animal selection validations only
    if (!selectedDonor?.internalNumber) {
      newErrors.donor = 'Donor animal must have an assigned internal number';
    }
    
    // Check if donor is appropriate for flushing (should be female and have appropriate role)
    if (selectedDonor && selectedDonor.sex !== 'FEMALE') {
      newErrors.donor = 'Donor animal must be female for flushing procedures';
    }
    
    if (selectedDonor && !['DONOR', 'BREEDING', 'RECIPIENT'].includes(selectedDonor.role)) {
      newErrors.donor = 'Selected animal must have appropriate role (DONOR/BREEDING/RECIPIENT) for flushing procedures';
    }

    if (selectedSire && !selectedSire.internalNumber) {
      newErrors.sire = 'Sire animal must have an assigned internal number';
    }
    
    // Check if sire is appropriate for flushing (should be male and have appropriate role)
    if (selectedSire && selectedSire.sex !== 'MALE') {
      newErrors.sire = 'Sire animal must be male for flushing procedures';
    }
    
    if (selectedSire && selectedSire.role !== 'SIRE') {
      newErrors.sire = 'Selected animal must have SIRE role for flushing procedures';
    }

    // All other fields are now optional - only warnings for guidance
    if (!selectedPrimaryTechnician) {
      warnings.push('Primary technician selection is recommended for better tracking');
    }
    
    if (selectedPrimaryTechnician && selectedPrimaryTechnician.department !== 'Reproduction') {
      warnings.push('Primary technician should be from Reproduction department');
    }
    
    if (selectedSecondaryTechnician && selectedSecondaryTechnician.department !== 'Reproduction') {
      warnings.push('Secondary technician should be from Reproduction department');
    }

    // Branch consistency warnings only
    if (selectedDonor && selectedPrimaryTechnician) {
      if (selectedDonor.branchId && selectedPrimaryTechnician.branchId && 
          selectedDonor.branchId !== selectedPrimaryTechnician.branchId) {
        warnings.push('Donor and primary technician are from different branches');
      }
    }

    if (selectedSire && selectedPrimaryTechnician) {
      if (selectedSire.branchId && selectedPrimaryTechnician.branchId && 
          selectedSire.branchId !== selectedPrimaryTechnician.branchId) {
        warnings.push('Sire and primary technician are from different branches');
      }
    }

    // Optional field warnings only
    if (!formData.location.trim()) warnings.push('Location is recommended for procedure tracking');
    if (formData.flush_volume_ml <= 0) warnings.push('Volume should be greater than 0 for accurate records');

    setErrors(newErrors);
    setValidationResult({
      isValid: Object.keys(newErrors).length === 0,
      errors: Object.values(newErrors),
      warnings
    });
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Step 3: Enhanced submission data with internal numbers and HR integration
      const sessionData: FlushingSession = {
        id: existingSession?.id || Date.now().toString(),
        session_id: existingSession?.session_id || generateSessionId(),
        donor_id: selectedDonor?.id || Date.now().toString(),
        donor_name: selectedDonor?.name || '',
        sire_id: selectedSire?.id,
        sire_name: selectedSire?.name || '',
        
        // Step 3: Internal number fields
        donorInternalNumber: selectedDonor?.internalNumber,
        sireInternalNumber: selectedSire?.internalNumber,
        donorRole: formData.donorRole,
        sireRole: formData.sireRole,
        branchId: selectedDonor?.branchId || selectedPrimaryTechnician?.branchId,
        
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
        serviceId: formData.serviceId,
        procedureType: formData.procedureType,
        
        // Existing flushing fields
        flush_date: formData.flush_date,
        flush_medium: formData.flush_medium,
        flush_volume_ml: formData.flush_volume_ml,
        flush_method: formData.flush_method,
        location: formData.location,
        total_embryos: formData.total_embryos,
        viable_embryos: formData.viable_embryos,
        quality_grade_a: formData.quality_grade_a,
        quality_grade_b: formData.quality_grade_b,
        quality_grade_c: formData.quality_grade_c,
        quality_grade_d: formData.quality_grade_d,
        fertilization_source: formData.fertilization_source,
        status: formData.status,
        notes: formData.notes,
        reproductive_protocol: '',
        created_by: 'Current User',
        created_at: existingSession?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        generated_sample_ids: [],
        
        // Step 3: Enhanced audit trail
        validationPassed: true,
        validatedAt: new Date().toISOString(),
        validationWarnings: validationResult.warnings,
        timestamp: new Date().toISOString()
      };

      // Auto-generate samples if requested
      if (formData.auto_generate_samples && mode === 'create' && formData.status === 'Completed' && formData.viable_embryos > 0) {
        const sampleIds: string[] = [];
        for (let i = 0; i < formData.viable_embryos; i++) {
          sampleIds.push(`SMPL-${Date.now()}-${i.toString().padStart(3, '0')}`);
        }
        sessionData.generated_sample_ids = sampleIds;
        
        alert(`✅ Session created! ${formData.viable_embryos} embryo samples generated automatically with internal number tracking.`);
      }

      // PHASE 2.1: Log the flushing event to the centralized system
      try {
        await logReproEvent({
          animalId: selectedDonor?.id || 'unknown',
          eventType: ReproEventType.FLUSHING,
          eventDate: formData.flush_date,
          moduleData: createEventData.flushing({
            flushingMedium: formData.flush_medium,
            totalVolume: formData.flush_volume_ml,
            embryosRecovered: formData.total_embryos,
            viableEmbryos: formData.viable_embryos,
            grade1Embryos: formData.quality_grade_a,
            grade2Embryos: formData.quality_grade_b,
            unfertilizedOocytes: formData.quality_grade_c,
            degeneratedEmbryos: formData.quality_grade_d
          }),
          technicianId: selectedPrimaryTechnician?.id || 'unknown',
          sourceModule: 'flushing',
          notes: `Flushing session: ${formData.viable_embryos} viable embryos from ${formData.total_embryos} total (${selectedDonor?.internalNumber})`,
          priority: formData.viable_embryos === 0 ? 'HIGH' : 'NORMAL',
          outcome: formData.viable_embryos > 0 ? 'SUCCESS' : 'PARTIAL',
          duration: 60, // Typical flushing duration
          cost: 200 // Typical flushing cost
        });
        
        console.log('✅ Flushing event logged successfully');
        
      } catch (error) {
        console.error('❌ Failed to log flushing event:', error);
        // Continue with normal flow even if logging fails
      }

      onSave(sessionData);
      onClose();
      
    } catch (error) {
      console.error('Error saving session:', error);
      alert('Failed to save session. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-pink-50 to-purple-50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-pink-100 rounded-lg">
              <Zap className="h-6 w-6 text-pink-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {mode === 'edit' ? '✏️ Edit Flushing Session' : '🔬 New Flushing Session'}
              </h2>
              <p className="text-sm text-gray-600">
                {mode === 'edit' ? 'Modify flushing session with complete traceability' : 'Create non-surgical embryo collection session with internal number tracking'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Step 3: Show selected donor internal number */}
            {selectedDonor?.internalNumber && (
              <div className="flex items-center space-x-2 bg-pink-100 px-3 py-1 rounded-full">
                <QrCode className="h-4 w-4 text-pink-600" />
                <span className="text-sm font-mono text-pink-700">{selectedDonor.internalNumber}</span>
              </div>
            )}
            <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors">
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Step 3: Enhanced Animal Selection with Internal Numbers */}
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <QrCode className="h-5 w-5 mr-2 text-green-600" />
              Animal Selection (Internal Number Required)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Donor Selection */}
              <div>
                <ReproductionAnimalSelector
                  onSelect={(animal) => {
                    setSelectedDonor(animal);
                    setFormData(prev => ({
                      ...prev,
                      donorInternalNumber: animal?.internalNumber || '',
                      donorRole: 'DONOR',
                      branchId: animal?.branchId || ''
                    }));
                  }}
                  defaultValue={selectedDonor}
                  label="Donor Animal"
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
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedDonor.branchName}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded">{selectedDonor.role}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sire Selection (Optional) */}
              <div>
                <ReproductionAnimalSelector
                  onSelect={(animal) => {
                    setSelectedSire(animal);
                    setFormData(prev => ({
                      ...prev,
                      sireInternalNumber: animal?.internalNumber || '',
                      sireRole: 'SIRE'
                    }));
                  }}
                  defaultValue={selectedSire}
                  label="Sire Animal (Optional)"
                  required={false}
                  placeholder="Search by internal number..."
                  role="SIRE"
                  showValidation={true}
                  showReproductionStatus={true}
                  error={errors.sire}
                />
                {selectedSire && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm">
                      <QrCode className="h-4 w-4 text-blue-600" />
                      <span className="font-mono font-semibold text-blue-700">{selectedSire.internalNumber}</span>
                      <span className="text-gray-600">({selectedSire.name})</span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Building className="h-3 w-3 mr-1" />
                        {selectedSire.branchName}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">{selectedSire.role}</span>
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
                  placeholder="Search reproduction technicians..."
                  departmentFilter="Reproduction"
                  showOnlyActive={true}
                  specializationFilter="Embryo Collection"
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
                  departmentFilter="Reproduction"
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Service Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={(e) => handleInputChange('serviceId', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  required
                >
                  <option value="FLUSHING_ROUTINE">Flushing Routine</option>
                  <option value="FLUSHING_PREMIUM">Flushing Premium</option>
                  <option value="FLUSHING_RESEARCH">Flushing Research</option>
                  <option value="FLUSHING_URGENT">Flushing Urgent</option>
                </select>
              </div>

              {/* Procedure Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Procedure Type
                </label>
                <select
                  name="procedureType"
                  value={formData.procedureType}
                  onChange={(e) => handleInputChange('procedureType', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  required
                >
                  <option value="FLUSHING_NON_SURGICAL">Non-Surgical Flushing</option>
                  <option value="FLUSHING_SURGICAL">Surgical Flushing</option>
                  <option value="FLUSHING_STANDARD">Standard Flushing</option>
                  <option value="FLUSHING_EMERGENCY">Emergency Flushing</option>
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
                    {selectedDonor?.branchName || selectedPrimaryTechnician?.branchName || 'Auto-assigned'}
                  </span>
                </div>
              </div>

              {/* Date and Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Flush Date</label>
                <input
                  type="date"
                  value={formData.flush_date}
                  onChange={(e) => handleInputChange('flush_date', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                />
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Flushing Session Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <select
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 ${
                    errors.location ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select location</option>
                  <option value="Flushing Room 1">Flushing Room 1</option>
                  <option value="Flushing Room 2">Flushing Room 2</option>
                  <option value="Field Unit">Field Unit</option>
                  <option value="Mobile Lab">Mobile Lab</option>
                </select>
                {errors.location && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {errors.location}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Flush Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Flush Medium</label>
              <select
                value={formData.flush_medium}
                onChange={(e) => handleInputChange('flush_medium', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="PBS + BSA">PBS + BSA</option>
                <option value="DPBS + FBS">DPBS + FBS</option>
                <option value="Ringer's Solution">Ringer's Solution</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Volume (mL) <span className="text-red-500">*</span></label>
              <input
                type="number"
                min="0"
                step="50"
                value={formData.flush_volume_ml}
                onChange={(e) => handleInputChange('flush_volume_ml', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Method</label>
              <select
                value={formData.flush_method}
                onChange={(e) => handleInputChange('flush_method', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="Foley Catheter">Foley Catheter</option>
                <option value="Manual">Manual</option>
                <option value="Vacuum Aspiration">Vacuum Aspiration</option>
              </select>
            </div>
          </div>

          {/* Embryo Quality Grading */}
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Info className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-medium text-blue-900">Embryo Quality Grading</h3>
              </div>
              <p className="mt-1 text-sm text-blue-700">
                Grade A: Excellent, Grade B: Good, Grade C: Fair, Grade D: Poor
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade A</label>
                <input
                  type="number"
                  min="0"
                  value={formData.quality_grade_a}
                  onChange={(e) => handleInputChange('quality_grade_a', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade B</label>
                <input
                  type="number"
                  min="0"
                  value={formData.quality_grade_b}
                  onChange={(e) => handleInputChange('quality_grade_b', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade C</label>
                <input
                  type="number"
                  min="0"
                  value={formData.quality_grade_c}
                  onChange={(e) => handleInputChange('quality_grade_c', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade D</label>
                <input
                  type="number"
                  min="0"
                  value={formData.quality_grade_d}
                  onChange={(e) => handleInputChange('quality_grade_d', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Calculated Totals</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-medium">{formData.total_embryos}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Viable:</span>
                  <span className="font-medium text-green-600">{formData.viable_embryos}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-medium text-blue-600">
                    {formData.total_embryos > 0 ? ((formData.viable_embryos / formData.total_embryos) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sample Generation */}
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TestTube className="h-5 w-5 text-teal-600" />
                <div>
                  <h3 className="text-sm font-medium text-teal-900">Automatic Sample Generation</h3>
                  <p className="text-xs text-teal-700">
                    Generate {formData.viable_embryos} embryo samples in Sample Management with internal number tracking
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.auto_generate_samples}
                  onChange={(e) => handleInputChange('auto_generate_samples', e.target.checked)}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm text-teal-900">Enable</label>
              </div>
            </div>
            {formData.auto_generate_samples && formData.viable_embryos > 0 && (
              <div className="mt-3 flex items-center text-sm text-green-600">
                <CheckCircle className="h-4 w-4 mr-2" />
                <span>Will generate {formData.viable_embryos} samples when status is "Completed"</span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              rows={3}
              placeholder="Additional observations..."
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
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

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              {validationResult.warnings.length > 0 && (
                <div className="flex items-center space-x-2 text-yellow-600">
                  <AlertCircle className="h-5 w-5" />
                  <span className="text-sm">{validationResult.warnings.length} warning(s)</span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{isSubmitting ? 'Saving...' : 'Save Session'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}; 
