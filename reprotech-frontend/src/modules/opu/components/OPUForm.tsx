import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Microscope, User, Settings, Zap, AlertCircle, CheckCircle2, Shield, AlertTriangle, QrCode, Building, Award } from 'lucide-react';
import { AnimalSelector } from '../../../shared/components/selectors/AnimalSelector';
import EmployeeSelector from '../../../shared/components/selectors/EmployeeSelector';
import useEntityAutoFill from '../../../hooks/useEntityAutoFill';
import { entityValidationService, ValidationResult, VALIDATION_CONFIGS } from '../../../services/entityValidationService';
import { ValidationError, ValidationBanner, ValidationIndicator, ValidationSummary } from '../../../components/ui/ValidationStyles';
import { 
  OPUSessionFormData, 
  OPUSessionUpdateData, 
  ANESTHESIA_TYPES, 
  NEEDLE_GAUGES, 
  MEDIA_TYPES, 
  DEFAULT_PROTOCOLS,
  Animal,
  Operator,
  OPUSession 
} from '../types/opuTypes';

interface OPUFormProps {
  session?: OPUSession;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: OPUSessionFormData | OPUSessionUpdateData) => void;
  mode: 'create' | 'edit' | 'complete';
  loading?: boolean;
}

const OPUForm: React.FC<OPUFormProps> = ({
  session,
  isOpen,
  onClose,
  onSubmit,
  mode,
  loading = false
}) => {
  const [activeTab, setActiveTab] = useState('basic');
  const [formData, setFormData] = useState<OPUSessionFormData>({
    // Step 3: Use internal number instead of donorId
    donorInternalNumber: '',
    animalRole: 'DONOR',
    branchId: '',
    sessionDate: new Date().toISOString().split('T')[0],
    protocolId: '',
    anesthesiaUsed: 'SEDATION',
    // Step 3: Add technician IDs for HR integration
    performedBy: '', // primary technician
    verifiedBy: '', // secondary technician
    serviceId: 'OPU_STANDARD',
    procedureType: 'OPU',
    preUltrasoundDate: '',
    folliclesObserved: 0,
    dominantFollicles: 0,
    mediumFollicles: 0,
    smallFollicles: 0,
    sessionStartTime: '',
    mediaUsed: 'HEPES-buffered TCM-199',
    needleGauge: '18G',
    aspirationPressure: 60,
    flushingVolume: 10,
    autoCreateSamples: true,
    nextSessionDate: '',
    notes: ''
  });

  // Selected entities state - Step 3: Enhanced with internal number support
  const [selectedDonor, setSelectedDonor] = useState<any>(null);
  const [selectedPrimaryTechnician, setSelectedPrimaryTechnician] = useState<any>(null);
  const [selectedSecondaryTechnician, setSelectedSecondaryTechnician] = useState<any>(null);

  // Validation states
  const [validationResult, setValidationResult] = useState<ValidationResult>({
    isValid: false,
    errors: [],
    warnings: []
  });
  const [isValidating, setIsValidating] = useState(false);
  const [hasValidated, setHasValidated] = useState(false);
  const [selectorErrors, setSelectorErrors] = useState<Record<string, string>>({});
  const [showValidationBanner, setShowValidationBanner] = useState(false);

  // Auto-fill hooks
  const animalAutoFill = useEntityAutoFill('Animal', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });

  const employeeAutoFill = useEntityAutoFill('Employee', {
    enabled: true,
    overrideManualChanges: false,
    onSuccess: (updates) => {
      setFormData(prev => ({ ...prev, ...updates }));
    }
  });

  const [resultData, setResultData] = useState<Partial<OPUSessionUpdateData>>({
    sessionEndTime: '',
    oocytesRetrieved: 0,
    oocytesGradeA: 0,
    oocytesGradeB: 0,
    oocytesGradeC: 0,
    oocytesDegenerated: 0,
    cumulusComplexes: 0,
    status: 'COMPLETED',
    sessionResult: 'GOOD',
    complications: '',
    notes: '',
    recoveryTime: 7
  });

  // Comprehensive validation function - Step 3: Enhanced with internal number validation
  const validateFormData = async (): Promise<ValidationResult> => {
    setIsValidating(true);
    
    try {
      // 1. Validate required selector entities with internal numbers
      const selectorValidation = await entityValidationService.validateFormSelectors(
        {
          donorInternalNumber: selectedDonor?.internalNumber || '',
          performedBy: selectedPrimaryTechnician?.id || '',
          verifiedBy: selectedSecondaryTechnician?.id || '' // Optional field
        },
        [
          { field: 'donorInternalNumber', entityType: 'Animal', config: VALIDATION_CONFIGS.required },
          { field: 'performedBy', entityType: 'Employee', config: VALIDATION_CONFIGS.required },
          { field: 'verifiedBy', entityType: 'Employee', config: VALIDATION_CONFIGS.optional }
        ]
      );

      const errors: string[] = [...selectorValidation.errors];
      const warnings: string[] = [...selectorValidation.warnings];
      
      // 2. Essential animal selection validations only
      if (!selectedDonor?.internalNumber) {
        errors.push('Donor animal must have an assigned internal number');
      }
      
      // Check if donor is appropriate for OPU (should be female and have appropriate role)
      if (selectedDonor && selectedDonor.sex !== 'FEMALE') {
        errors.push('Donor animal must be female for OPU procedures');
      }
      
      if (selectedDonor && !['DONOR', 'BREEDING', 'RECIPIENT'].includes(selectedDonor.role)) {
        errors.push('Selected animal must have appropriate role (DONOR/BREEDING/RECIPIENT) for OPU procedures');
      }
      
      // All other fields are now optional - only warnings for guidance
      if (!formData.sessionDate) warnings.push('Session date is recommended for scheduling');
      if (!formData.protocolId) warnings.push('OPU protocol selection is recommended for procedure tracking');
      if (!formData.anesthesiaUsed) warnings.push('Anesthesia type is recommended for safety');
      if (!formData.sessionStartTime) warnings.push('Session start time is recommended for coordination');
      if (!formData.mediaUsed) warnings.push('Collection medium is recommended for procedure tracking');
      if (!formData.needleGauge) warnings.push('Needle gauge is recommended for procedure planning');
      if (!formData.aspirationPressure || formData.aspirationPressure < 40 || formData.aspirationPressure > 100) {
        warnings.push('Aspiration pressure should be between 40-100 mmHg');
      }
      if (!formData.flushingVolume || formData.flushingVolume < 5 || formData.flushingVolume > 50) {
        warnings.push('Flushing volume should be between 5-50 ml');
      }
      
      // 3. Technician selection warnings only
      if (!selectedPrimaryTechnician) {
        warnings.push('Primary technician selection is recommended for better tracking');
      }
      if (selectedPrimaryTechnician && selectedPrimaryTechnician.department !== 'Reproduction') {
        warnings.push('Primary technician should be from Reproduction department');
      }
      if (selectedSecondaryTechnician && selectedSecondaryTechnician.department !== 'Reproduction') {
        warnings.push('Secondary technician should be from Reproduction department');
      }
      
      // 4. Validate business logic for dates
      if (formData.sessionDate) {
        const sessionDate = new Date(formData.sessionDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (sessionDate < today) {
          warnings.push('Session date is in the past');
        }
        
        if (formData.preUltrasoundDate) {
          const preUltrasoundDate = new Date(formData.preUltrasoundDate);
          if (preUltrasoundDate >= sessionDate) {
            errors.push('Pre-ultrasound date must be before session date');
          }
        }
      }

      // 5. Validate follicle counts
      if (formData.folliclesObserved < 0) errors.push('Follicles observed cannot be negative');
      if (formData.dominantFollicles < 0) errors.push('Dominant follicles cannot be negative');
      if (formData.mediumFollicles < 0) errors.push('Medium follicles cannot be negative');
      if (formData.smallFollicles < 0) errors.push('Small follicles cannot be negative');
      
      const totalFollicles = formData.dominantFollicles + formData.mediumFollicles + formData.smallFollicles;
      if (totalFollicles > formData.folliclesObserved) {
        errors.push('Total categorized follicles cannot exceed observed follicles');
      }

      // 6. Step 3: Validate entity relationships and roles
      // Gender validation already handled above
      
      if (selectedPrimaryTechnician && selectedSecondaryTechnician && selectedPrimaryTechnician.id === selectedSecondaryTechnician.id) {
        errors.push('Primary and secondary technicians cannot be the same person');
      }

      // 7. Step 3: Validate branch consistency
      if (selectedDonor && selectedPrimaryTechnician) {
        if (selectedDonor.branchId && selectedPrimaryTechnician.branchId && 
            selectedDonor.branchId !== selectedPrimaryTechnician.branchId) {
          warnings.push('Donor and primary technician are from different branches');
        }
      }

      // 8. Complete mode specific validations - warnings only
      if (mode === 'complete') {
        if (!resultData.sessionEndTime) warnings.push('Session end time is recommended for tracking');
        if ((resultData.oocytesRetrieved || 0) < 0) warnings.push('Oocytes retrieved should not be negative');
        
        const totalOocytes = (resultData.oocytesGradeA || 0) + (resultData.oocytesGradeB || 0) + 
                            (resultData.oocytesGradeC || 0) + (resultData.oocytesDegenerated || 0);
        if (totalOocytes > (resultData.oocytesRetrieved || 0)) {
          warnings.push('Total graded oocytes should not exceed retrieved oocytes');
        }
      }

      // 9. Step 3: Update selector-specific errors
      const newSelectorErrors: Record<string, string> = {};
      if (!selectedDonor) {
        newSelectorErrors.donor = 'Donor animal selection is required';
      } else if (!selectedDonor.internalNumber) {
        newSelectorErrors.donor = 'Selected donor must have an internal number';
      }
      if (!selectedPrimaryTechnician) {
        newSelectorErrors.primaryTechnician = 'Primary technician selection is required';
      }
      
      // Add entity existence errors
      selectorValidation.errors.forEach(error => {
        if (error.includes('donorInternalNumber')) newSelectorErrors.donor = error;
        if (error.includes('performedBy')) newSelectorErrors.primaryTechnician = error;
        if (error.includes('verifiedBy')) newSelectorErrors.secondaryTechnician = error;
      });

      setSelectorErrors(newSelectorErrors);

      return {
        isValid: errors.length === 0,
        errors,
        warnings
      };

    } catch (error) {
      console.error('Validation error:', error);
      return {
        isValid: false,
        errors: ['Validation failed due to system error. Please try again.'],
        warnings: []
      };
    } finally {
      setIsValidating(false);
    }
  };

  // Real-time validation when selectors change
  useEffect(() => {
    if (hasValidated) {
      validateFormData().then(setValidationResult);
    }
  }, [selectedDonor, selectedPrimaryTechnician, selectedSecondaryTechnician, formData, resultData, mode]);

  useEffect(() => {
    if (session && (mode === 'edit' || mode === 'complete')) {
      setFormData({
        donorInternalNumber: session.donorInternalNumber || '',
        animalRole: session.animalRole || 'DONOR',
        branchId: session.branchId || '',
        sessionDate: session.sessionDate,
        protocolId: session.protocolId,
        anesthesiaUsed: session.anesthesiaUsed,
        performedBy: session.performedBy || '',
        verifiedBy: session.verifiedBy || '',
        serviceId: session.serviceId || 'OPU_STANDARD',
        procedureType: session.procedureType || 'OPU',
        preUltrasoundDate: session.preUltrasoundDate || '',
        folliclesObserved: session.folliclesObserved,
        dominantFollicles: session.dominantFollicles,
        mediumFollicles: session.mediumFollicles,
        smallFollicles: session.smallFollicles,
        sessionStartTime: session.sessionStartTime,
        mediaUsed: session.mediaUsed,
        needleGauge: session.needleGauge,
        aspirationPressure: session.aspirationPressure,
        flushingVolume: session.flushingVolume,
        autoCreateSamples: session.autoCreateSamples,
        nextSessionDate: session.nextSessionDate || '',
        notes: session.notes || ''
      });

      if (mode === 'complete') {
        setResultData({
          sessionEndTime: new Date().toTimeString().slice(0, 5),
          oocytesRetrieved: session.oocytesRetrieved || 0,
          oocytesGradeA: session.oocytesGradeA || 0,
          oocytesGradeB: session.oocytesGradeB || 0,
          oocytesGradeC: session.oocytesGradeC || 0,
          oocytesDegenerated: session.oocytesDegenerated || 0,
          cumulusComplexes: session.cumulusComplexes || 0,
          status: 'COMPLETED',
          sessionResult: 'GOOD',
          complications: session.complications || '',
          notes: session.notes || '',
          recoveryTime: session.recoveryTime || 7
        });
      }
    }
  }, [session, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasValidated(true);
    
    // Perform comprehensive validation
    const validation = await validateFormData();
    setValidationResult(validation);
    
    if (!validation.isValid) {
      setShowValidationBanner(true);
      return;
    }

    if (mode === 'complete') {
      const completeData: OPUSessionUpdateData = {
        ...resultData,
        // Step 3: Include internal number and technician data
        donorInternalNumber: selectedDonor?.internalNumber,
        animalRole: formData.animalRole,
        branchId: selectedDonor?.branchId || selectedPrimaryTechnician?.branchId,
        performedBy: selectedPrimaryTechnician?.id,
        verifiedBy: selectedSecondaryTechnician?.id,
        serviceId: formData.serviceId,
        procedureType: formData.procedureType,
        // Include validation metadata
        validationPassed: true,
        validatedAt: new Date().toISOString(),
        validationWarnings: validation.warnings
      } as OPUSessionUpdateData;
      onSubmit(completeData);
    } else {
      const sessionData: OPUSessionFormData = {
        ...formData,
        // Step 3: Include validated entities with internal numbers
        donorInternalNumber: selectedDonor?.internalNumber || '',
        animalRole: formData.animalRole,
        branchId: selectedDonor?.branchId || selectedPrimaryTechnician?.branchId || '',
        performedBy: selectedPrimaryTechnician?.id || '',
        verifiedBy: selectedSecondaryTechnician?.id || '',
        serviceId: formData.serviceId,
        procedureType: formData.procedureType,
        // Include validation metadata
        validationPassed: true,
        validatedAt: new Date().toISOString(),
        validationWarnings: validation.warnings
      };
      onSubmit(sessionData);
    }
  };

  const calculateTotalOocytes = () => {
    return (resultData.oocytesGradeA || 0) + 
           (resultData.oocytesGradeB || 0) + 
           (resultData.oocytesGradeC || 0) + 
           (resultData.oocytesDegenerated || 0);
  };

  const calculateSuccessRate = () => {
    const total = calculateTotalOocytes();
    const viable = (resultData.oocytesGradeA || 0) + (resultData.oocytesGradeB || 0);
    return total > 0 ? ((viable / total) * 100).toFixed(1) : '0';
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: <User className="h-4 w-4" /> },
    { id: 'procedure', label: 'Procedure', icon: <Microscope className="h-4 w-4" /> },
    { id: 'follicles', label: 'Follicles', icon: <Zap className="h-4 w-4" /> },
    ...(mode === 'complete' ? [{ id: 'results', label: 'Results', icon: <CheckCircle2 className="h-4 w-4" /> }] : [])
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {mode === 'create' ? '🥚 New OPU Session' : 
               mode === 'edit' ? '✏️ Edit OPU Session' : 
               '✅ Complete OPU Session'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {mode === 'create' ? 'Schedule a new ovum pick-up session with internal number tracking' :
               mode === 'edit' ? 'Modify session details and technician assignments' :
               'Record session results and create samples with full traceability'}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Step 3: Show selected animal internal number */}
            {selectedDonor?.internalNumber && (
              <div className="flex items-center space-x-2 bg-blue-100 px-3 py-1 rounded-full">
                <QrCode className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-mono text-blue-700">{selectedDonor.internalNumber}</span>
              </div>
            )}
            {hasValidated && (
              <ValidationIndicator 
                hasError={!validationResult.isValid}
                hasWarning={validationResult.warnings.length > 0}
                isValid={validationResult.isValid}
              />
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-white rounded-lg transition-colors"
              disabled={loading}
            >
              <X className="h-6 w-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 bg-gray-50">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Validation Banner */}
          {showValidationBanner && !validationResult.isValid && (
            <ValidationBanner
              type="error"
              title="Validation Failed"
              message={`Please fix ${validationResult.errors.length} validation error(s) before submitting.`}
              onClose={() => setShowValidationBanner(false)}
              actions={
                <div className="space-y-1">
                  {validationResult.errors.slice(0, 3).map((error, index) => (
                    <ValidationError key={index} error={error} size="sm" />
                  ))}
                  {validationResult.errors.length > 3 && (
                    <p className="text-xs text-red-600">
                      +{validationResult.errors.length - 3} more errors
                    </p>
                  )}
                </div>
              }
              className="mb-6"
            />
          )}

          {/* Validation Summary */}
          {hasValidated && (
            <ValidationSummary
              totalFields={mode === 'complete' ? 10 : 8} // More fields in complete mode
              validFields={validationResult.isValid ? (mode === 'complete' ? 10 : 8) : (mode === 'complete' ? 10 : 8) - validationResult.errors.length}
              errorCount={validationResult.errors.length}
              warningCount={validationResult.warnings.length}
              className="mb-6"
            />
          )}

          {activeTab === 'basic' && (
            <div className="space-y-6">
              {/* Step 3: Enhanced Entity Validation Section */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-green-600" />
                    Internal Number & HR Integration
                  </h3>
                  {isValidating && (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <span className="text-xs text-blue-600">Validating...</span>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Step 3: Enhanced Donor Selection with Internal Number Requirements */}
                  <div>
                    <AnimalSelector
                      onSelect={(animal) => {
                        setSelectedDonor(animal);
                        setFormData({ 
                          ...formData, 
                          donorInternalNumber: animal?.internalNumber || '',
                          animalRole: 'DONOR',
                          branchId: animal?.branchId || ''
                        });
                        if (animal) {
                          animalAutoFill.autoFillFields(animal, formData);
                        }
                      }}
                      defaultValue={selectedDonor}
                      label="Donor Animal"
                      required
                      placeholder="Search by internal number..."
                      disabled={mode === 'complete'}
                      genderFilter="Female"
                      speciesFilter="Bovine"
                      roleFilter="DONOR"
                      requireInternalNumber={true}
                      showOnlyActive={true}
                      prioritizeInternalNumber={true}
                      error={selectorErrors.donor}
                    />
                    {selectorErrors.donor && (
                      <ValidationError error={selectorErrors.donor} className="mt-1" />
                    )}
                    {selectedDonor && (
                      <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center space-x-2 text-sm">
                          <QrCode className="h-4 w-4 text-blue-600" />
                          <span className="font-mono font-semibold text-blue-700">{selectedDonor.internalNumber}</span>
                          <span className="text-gray-600">({selectedDonor.name})</span>
                        </div>
                        <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                          <span className="flex items-center">
                            <Building className="h-3 w-3 mr-1" />
                            {selectedDonor.branchName}
                          </span>
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">{selectedDonor.role}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Session Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Session Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        type="date"
                        value={formData.sessionDate}
                        onChange={(e) => setFormData({ ...formData, sessionDate: e.target.value })}
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        disabled={mode === 'complete'}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: HR Integration - Technician Selection */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Award className="w-5 h-5 mr-2 text-purple-600" />
                    Technician Assignment (HR Integration)
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Primary Technician */}
                  <div>
                    <EmployeeSelector
                      onSelect={(employee) => {
                        setSelectedPrimaryTechnician(employee);
                        setFormData({ 
                          ...formData, 
                          performedBy: employee?.id || '',
                          branchId: employee?.branchId || formData.branchId
                        });
                        if (employee) {
                          employeeAutoFill.autoFillFields(employee, formData);
                        }
                      }}
                      defaultValue={selectedPrimaryTechnician}
                      label="Primary Technician (Performed By)"
                      required
                      placeholder="Search reproduction technicians..."
                      disabled={mode === 'complete'}
                      departmentFilter="Reproduction"
                      showOnlyActive={true}
                      specializationFilter="OPU"
                      error={selectorErrors.primaryTechnician}
                    />
                    {selectorErrors.primaryTechnician && (
                      <ValidationError error={selectorErrors.primaryTechnician} className="mt-1" />
                    )}
                    {selectedPrimaryTechnician && (
                      <div className="mt-2 p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center space-x-2 text-sm">
                          <User className="h-4 w-4 text-purple-600" />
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
                        setFormData({ 
                          ...formData, 
                          verifiedBy: employee?.id || ''
                        });
                      }}
                      defaultValue={selectedSecondaryTechnician}
                      label="Secondary Technician (Verified By)"
                      required={false}
                      placeholder="Optional: Select assistant technician..."
                      disabled={mode === 'complete'}
                      departmentFilter="Reproduction"
                      showOnlyActive={true}
                      error={selectorErrors.secondaryTechnician}
                    />
                    {selectorErrors.secondaryTechnician && (
                      <ValidationError error={selectorErrors.secondaryTechnician} className="mt-1" />
                    )}
                    {selectedSecondaryTechnician && (
                      <div className="mt-2 p-3 bg-indigo-50 rounded-lg">
                        <div className="flex items-center space-x-2 text-sm">
                          <User className="h-4 w-4 text-indigo-600" />
                          <span className="font-semibold text-indigo-700">{selectedSecondaryTechnician.fullName}</span>
                          <span className="text-gray-600">({selectedSecondaryTechnician.title})</span>
                        </div>
                        <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                          <span className="flex items-center">
                            <Building className="h-3 w-3 mr-1" />
                            {selectedSecondaryTechnician.branchName}
                          </span>
                          <span className="flex items-center">
                            <Award className="h-3 w-3 mr-1" />
                            {selectedSecondaryTechnician.specialization}
                          </span>
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded">{selectedSecondaryTechnician.level}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 3: Service and Procedure Information */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Settings className="w-5 h-5 mr-2 text-orange-600" />
                    Service & Procedure Details
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Service ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Service ID <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.serviceId}
                      onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="OPU_STANDARD">OPU Standard</option>
                      <option value="OPU_PREMIUM">OPU Premium</option>
                      <option value="OPU_RESEARCH">OPU Research</option>
                      <option value="OPU_SUPEROVULATION">OPU + Superovulation</option>
                    </select>
                  </div>

                  {/* Procedure Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Procedure Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.procedureType}
                      onChange={(e) => setFormData({ ...formData, procedureType: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="OPU">OPU</option>
                      <option value="OPU_IVF">OPU + IVF</option>
                      <option value="OPU_ICSI">OPU + ICSI</option>
                      <option value="OPU_RESEARCH">OPU Research</option>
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
                </div>
              </div>
            </div>
          )}

          {activeTab === 'procedure' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Session Start Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session Start Time <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="time"
                      value={formData.sessionStartTime}
                      onChange={(e) => setFormData({ ...formData, sessionStartTime: e.target.value })}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={mode === 'complete'}
                    />
                  </div>
                </div>

                {/* Media Used */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Collection Medium <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.mediaUsed}
                    onChange={(e) => setFormData({ ...formData, mediaUsed: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                    disabled={mode === 'complete'}
                  >
                    {MEDIA_TYPES.map((media) => (
                      <option key={media} value={media}>
                        {media}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Needle Gauge */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Needle Gauge
                  </label>
                  <select
                    value={formData.needleGauge}
                    onChange={(e) => setFormData({ ...formData, needleGauge: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                    disabled={mode === 'complete'}
                  >
                    {NEEDLE_GAUGES.map((gauge) => (
                      <option key={gauge} value={gauge}>
                        {gauge}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Aspiration Pressure */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aspiration Pressure (mmHg)
                  </label>
                  <input
                    type="number"
                    value={formData.aspirationPressure}
                    onChange={(e) => setFormData({ ...formData, aspirationPressure: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="40"
                    max="100"
                    required
                    disabled={mode === 'complete'}
                  />
                  <p className="text-xs text-gray-500 mt-1">Recommended: 60-80 mmHg</p>
                </div>

                {/* Flushing Volume */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Flushing Volume (ml)
                  </label>
                  <input
                    type="number"
                    value={formData.flushingVolume}
                    onChange={(e) => setFormData({ ...formData, flushingVolume: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="5"
                    max="50"
                    required
                    disabled={mode === 'complete'}
                  />
                  <p className="text-xs text-gray-500 mt-1">Recommended: 10-20 ml per follicle</p>
                </div>

                {/* Auto-Create Samples */}
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formData.autoCreateSamples}
                      onChange={(e) => setFormData({ ...formData, autoCreateSamples: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      disabled={mode === 'complete'}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Auto-create oocyte samples
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Automatically generate sample records in Sample Management module
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'follicles' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Pre-procedure Ultrasound Assessment</h3>
                <p className="text-sm text-blue-700">
                  Record follicle counts from pre-OPU ultrasound examination
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pre-ultrasound Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pre-ultrasound Date
                  </label>
                  <input
                    type="date"
                    value={formData.preUltrasoundDate}
                    onChange={(e) => setFormData({ ...formData, preUltrasoundDate: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={mode === 'complete'}
                  />
                </div>

                {/* Total Follicles */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Follicles Observed
                  </label>
                  <input
                    type="number"
                    value={formData.folliclesObserved}
                    onChange={(e) => setFormData({ ...formData, folliclesObserved: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                    required
                    disabled={mode === 'complete'}
                  />
                </div>

                {/* Dominant Follicles */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dominant Follicles (≥15mm)
                  </label>
                  <input
                    type="number"
                    value={formData.dominantFollicles}
                    onChange={(e) => setFormData({ ...formData, dominantFollicles: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                    disabled={mode === 'complete'}
                  />
                </div>

                {/* Medium Follicles */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medium Follicles (8-14mm)
                  </label>
                  <input
                    type="number"
                    value={formData.mediumFollicles}
                    onChange={(e) => setFormData({ ...formData, mediumFollicles: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                    disabled={mode === 'complete'}
                  />
                </div>

                {/* Small Follicles */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Small Follicles (3-7mm)
                  </label>
                  <input
                    type="number"
                    value={formData.smallFollicles}
                    onChange={(e) => setFormData({ ...formData, smallFollicles: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                    disabled={mode === 'complete'}
                  />
                </div>

                {/* Next Session Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Next Scheduled Session
                  </label>
                  <input
                    type="date"
                    value={formData.nextSessionDate}
                    onChange={(e) => setFormData({ ...formData, nextSessionDate: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={mode === 'complete'}
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Additional notes about the session..."
                  disabled={mode === 'complete'}
                />
              </div>
            </div>
          )}

          {activeTab === 'results' && mode === 'complete' && (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-green-900 mb-2">Session Results</h3>
                <p className="text-sm text-green-700">
                  Record the final results of the OPU session
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Session End Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session End Time <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="time"
                      value={resultData.sessionEndTime}
                      onChange={(e) => setResultData({ ...resultData, sessionEndTime: e.target.value })}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                </div>

                {/* Recovery Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recovery Period (days)
                  </label>
                  <input
                    type="number"
                    value={resultData.recoveryTime}
                    onChange={(e) => setResultData({ ...resultData, recoveryTime: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min="1"
                    max="30"
                  />
                </div>

                {/* Grade A Oocytes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade A Oocytes
                  </label>
                  <input
                    type="number"
                    value={resultData.oocytesGradeA}
                    onChange={(e) => setResultData({ ...resultData, oocytesGradeA: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Excellent quality, multiple layers of cumulus cells</p>
                </div>

                {/* Grade B Oocytes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade B Oocytes
                  </label>
                  <input
                    type="number"
                    value={resultData.oocytesGradeB}
                    onChange={(e) => setResultData({ ...resultData, oocytesGradeB: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Good quality, complete cumulus investment</p>
                </div>

                {/* Grade C Oocytes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade C Oocytes
                  </label>
                  <input
                    type="number"
                    value={resultData.oocytesGradeC}
                    onChange={(e) => setResultData({ ...resultData, oocytesGradeC: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Fair quality, partial cumulus investment</p>
                </div>

                {/* Degenerated Oocytes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Degenerated Oocytes
                  </label>
                  <input
                    type="number"
                    value={resultData.oocytesDegenerated}
                    onChange={(e) => setResultData({ ...resultData, oocytesDegenerated: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Poor quality, fragmented or atretic</p>
                </div>

                {/* Cumulus Complexes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cumulus Complexes
                  </label>
                  <input
                    type="number"
                    value={resultData.cumulusComplexes}
                    onChange={(e) => setResultData({ ...resultData, cumulusComplexes: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min="0"
                  />
                </div>

                {/* Session Result */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Overall Session Result <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={resultData.sessionResult}
                    onChange={(e) => setResultData({ ...resultData, sessionResult: e.target.value as any })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    required
                  >
                    <option value="EXCELLENT">Excellent (&gt;15 Grade A+B oocytes)</option>
                    <option value="GOOD">Good (8-15 Grade A+B oocytes)</option>
                    <option value="FAIR">Fair (4-7 Grade A+B oocytes)</option>
                    <option value="POOR">Poor (1-3 Grade A+B oocytes)</option>
                    <option value="FAILED">Failed (0 viable oocytes)</option>
                  </select>
                </div>
              </div>

              {/* Results Summary */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Session Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{calculateTotalOocytes()}</div>
                    <div className="text-sm text-gray-600">Total Oocytes</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {(resultData.oocytesGradeA || 0) + (resultData.oocytesGradeB || 0)}
                    </div>
                    <div className="text-sm text-gray-600">Viable (A+B)</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{calculateSuccessRate()}%</div>
                    <div className="text-sm text-gray-600">Success Rate</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">{resultData.cumulusComplexes || 0}</div>
                    <div className="text-sm text-gray-600">Cumulus Complexes</div>
                  </div>
                </div>
              </div>

              {/* Complications */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Complications
                </label>
                <textarea
                  value={resultData.complications}
                  onChange={(e) => setResultData({ ...resultData, complications: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  rows={3}
                  placeholder="Note any complications or unusual observations..."
                />
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              {validationResult.warnings.length > 0 && (
                <div className="flex items-center space-x-2 text-yellow-600">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="text-sm">{validationResult.warnings.length} warning(s)</span>
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50"
                disabled={loading || isValidating}
              >
                {loading ? 'Saving...' : 
                 mode === 'create' ? 'Create Session' : 
                 mode === 'edit' ? 'Update Session' : 
                 'Complete Session'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OPUForm; 
