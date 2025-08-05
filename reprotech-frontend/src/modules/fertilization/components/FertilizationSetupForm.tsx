import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Calendar,
  Users,
  Building,
  TestTube,
  Microscope,
  Brain,
  AlertCircle,
  CheckCircle,
  Target,
  Hash,
  QrCode,
  Award,
  Crown,
  Stethoscope
} from 'lucide-react';

import ReproductionAnimalSelector from '../../../shared/components/selectors/ReproductionAnimalSelector';
import EmployeeSelector from '../../../shared/components/selectors/EmployeeSelector';
import { 
  FertilizationSetupData,
  Laboratory,
  Technician,
  FertilizationProcedureType,
  FertilizationServiceType,
  AnimalRole
} from '../types/fertilizationTypes';
import { FertilizationType } from '../../sample-management/types/sampleTypes';
import { fertilizationApi } from '../services/fertilizationApi';
import { generateSessionId, validateFertilizationSetup } from '../utils/fertilizationUtils';

interface FertilizationSetupFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: FertilizationSetupData) => Promise<void>;
  fertilizationType?: FertilizationType;
}

const FertilizationSetupForm: React.FC<FertilizationSetupFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  fertilizationType = 'IVF'
}) => {
  // Step 3: Enhanced form data with internal number support
  const [formData, setFormData] = useState<FertilizationSetupData>({
    fertilizationType,
    fertilizationDate: new Date().toISOString().split('T')[0],
    
    // Step 3: Enhanced technician and animal tracking
    performedBy: '',
    verifiedBy: '',
    serviceId: 'FERTILIZATION_STANDARD' as FertilizationServiceType,
    procedureType: 'IVF' as FertilizationProcedureType,
    branchId: '',
    
    // Donor animal tracking with internal numbers
    donorInternalNumbers: [],
    donorRole: 'DONOR' as AnimalRole,
    sireInternalNumbers: [],
    sireRole: 'SIRE' as AnimalRole,
    
    technician: '', // Legacy field
    recipientLab: '',
    targetEmbryoCount: 0,
    selectedOocyteIds: [],
    selectedSemenIds: [],
    selectedFibroblastIds: [],
    notes: '',
    
    // Step 3: Enhanced validation and audit
    validationPassed: false,
    validatedAt: '',
    validationWarnings: []
  });

  const [laboratories, setLaboratories] = useState<Laboratory[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [estimatedOocytes, setEstimatedOocytes] = useState(0);
  const [validationResult, setValidationResult] = useState<any>({ isValid: false, errors: [], warnings: [] });

  // Step 3: Enhanced selected entities for HR integration
  const [selectedDonors, setSelectedDonors] = useState<any[]>([]);
  const [selectedSires, setSelectedSires] = useState<any[]>([]);
  const [selectedPrimaryTechnician, setSelectedPrimaryTechnician] = useState<any>(null);
  const [selectedSecondaryTechnician, setSelectedSecondaryTechnician] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      fetchLaboratories();
      fetchTechnicians();
      // Update fertilization type if passed as prop
      setFormData(prev => ({
        ...prev,
        fertilizationType,
        procedureType: fertilizationType as FertilizationProcedureType,
        targetEmbryoCount: 0 // Reset target count when type changes
      }));
    }
  }, [isOpen, fertilizationType]);

  useEffect(() => {
    // Auto-calculate target embryo count based on fertilization type and estimated oocytes
    if (estimatedOocytes > 0) {
      let expectedRate = 0.7; // Default 70% success rate
      if (formData.fertilizationType === 'ICSI') expectedRate = 0.8; // 80% for ICSI
      if (formData.fertilizationType === 'SCNT') expectedRate = 0.4; // 40% for SCNT
      
      const estimated = Math.round(estimatedOocytes * expectedRate);
      setFormData(prev => ({
        ...prev,
        targetEmbryoCount: estimated
      }));
    }
  }, [estimatedOocytes, formData.fertilizationType]);

  const fetchLaboratories = async () => {
    try {
      const labs = await fertilizationApi.getLaboratories();
      setLaboratories(labs);
    } catch (error) {
      console.error('Error fetching laboratories:', error);
      // Step 3: Enhanced mock data with branch information
      setLaboratories([
        { 
          id: 'lab1', 
          name: 'Main IVF Laboratory', 
          location: 'Main Branch',
          branchId: 'br1',
          equipment: ['Incubator', 'Microscope', 'ICSI Station'],
          capacity: 50
        },
        { 
          id: 'lab2', 
          name: 'Research Laboratory', 
          location: 'Research Branch',
          branchId: 'br2',
          equipment: ['SCNT Station', 'Micromanipulator', 'Culture System'],
          capacity: 30
        },
        { 
          id: 'lab3', 
          name: 'Northern Laboratory', 
          location: 'Northern Branch',
          branchId: 'br3',
          equipment: ['Basic IVF Setup', 'Culture Incubator'],
          capacity: 20
        }
      ]);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const techs = await fertilizationApi.getTechnicians();
      setTechnicians(techs);
    } catch (error) {
      console.error('Error fetching technicians:', error);
    }
  };

  // Step 3: Enhanced validation with internal number requirements
  const validateFormData = () => {
    const newErrors: Record<string, string> = {};
    const warnings: string[] = [];

    // Essential animal selection validations only
    if (selectedDonors.length === 0) {
      newErrors.donors = 'At least one donor animal with internal number is required';
    }
    
    selectedDonors.forEach((donor, index) => {
      if (!donor.internalNumber) {
        newErrors[`donor_${index}`] = `Donor ${index + 1} must have an assigned internal number`;
      }
      
      // Check if donor is appropriate for fertilization (should be female and have appropriate role)
      if (donor.sex !== 'FEMALE') {
        newErrors[`donor_${index}`] = `Donor ${donor.name} must be female for fertilization procedures`;
      }
      
      if (!['DONOR', 'BREEDING', 'RECIPIENT'].includes(donor.role)) {
        newErrors[`donor_${index}`] = `Animal ${donor.name} must have appropriate role (DONOR/BREEDING/RECIPIENT) for fertilization procedures`;
      }
    });

    if (formData.fertilizationType !== 'SCNT' && selectedSires.length === 0) {
      newErrors.sires = 'At least one sire animal with internal number is required for IVF/ICSI';
    }

    selectedSires.forEach((sire, index) => {
      if (!sire.internalNumber) {
        newErrors[`sire_${index}`] = `Sire ${index + 1} must have an assigned internal number`;
      }
      
      // Check if sire is appropriate for fertilization (should be male and have appropriate role)
      if (sire.sex !== 'MALE') {
        newErrors[`sire_${index}`] = `Sire ${sire.name} must be male for fertilization procedures`;
      }
      
      if (sire.role !== 'SIRE') {
        newErrors[`sire_${index}`] = `Animal ${sire.name} must have SIRE role for fertilization procedures`;
      }
    });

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
    const donorBranches = [...new Set(selectedDonors.map(d => d.branchId).filter(Boolean))];
    const technicianBranch = selectedPrimaryTechnician?.branchId;
    
    if (donorBranches.length > 1) {
      warnings.push('Donors are from different branches - ensure proper coordination');
    }
    
    if (technicianBranch && donorBranches.length > 0 && !donorBranches.includes(technicianBranch)) {
      warnings.push('Primary technician and donor animals are from different branches');
    }

    // Optional field warnings only
    if (!formData.fertilizationDate) warnings.push('Fertilization date is recommended for scheduling');
    if (!formData.recipientLab) warnings.push('Recipient laboratory is recommended for procedure tracking');
    if (formData.targetEmbryoCount <= 0) warnings.push('Target embryo count should be greater than 0 for planning');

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
    
    // Validate form data
    if (!validateFormData()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Step 3: Enhanced submission data with internal numbers and HR integration
      const enhancedFormData = {
        ...formData,
        
        // Step 3: Internal number fields
        donorInternalNumbers: selectedDonors.map(d => d.internalNumber),
        sireInternalNumbers: selectedSires.map(s => s.internalNumber),
        branchId: selectedPrimaryTechnician?.branchId || selectedDonors[0]?.branchId,
        
        // Step 3: HR integration
        performedBy: selectedPrimaryTechnician?.id,
        verifiedBy: selectedSecondaryTechnician?.id,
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

      await onSubmit(enhancedFormData);
      handleClose();
    } catch (error) {
      setErrors({ submit: 'Failed to create fertilization session' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      fertilizationType: 'IVF',
      fertilizationDate: new Date().toISOString().split('T')[0],
      performedBy: '',
      verifiedBy: '',
      serviceId: 'FERTILIZATION_STANDARD',
      procedureType: 'IVF',
      branchId: '',
      donorInternalNumbers: [],
      donorRole: 'DONOR',
      sireInternalNumbers: [],
      sireRole: 'SIRE',
      technician: '',
      recipientLab: '',
      targetEmbryoCount: 0,
      selectedOocyteIds: [],
      selectedSemenIds: [],
      selectedFibroblastIds: [],
      notes: '',
      validationPassed: false,
      validatedAt: '',
      validationWarnings: []
    });
    setErrors({});
    setEstimatedOocytes(0);
    setSelectedDonors([]);
    setSelectedSires([]);
    setSelectedPrimaryTechnician(null);
    setSelectedSecondaryTechnician(null);
    onClose();
  };

  const updateFormData = (field: keyof FertilizationSetupData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const getFertilizationTypeInfo = (type: FertilizationType) => {
    switch (type) {
      case 'IVF':
        return {
          icon: TestTube,
          color: 'blue',
          description: 'In Vitro Fertilization - Standard fertilization process',
          expectedRate: '70-75%',
          sampleRequirement: 'Oocytes + Semen'
        };
      case 'ICSI':
        return {
          icon: Microscope,
          color: 'green',
          description: 'Intracytoplasmic Sperm Injection - Single sperm injection',
          expectedRate: '75-85%',
          sampleRequirement: 'Oocytes + Semen'
        };
      case 'SCNT':
        return {
          icon: Brain,
          color: 'purple',
          description: 'Somatic Cell Nuclear Transfer - Cloning technology',
          expectedRate: '35-45%',
          sampleRequirement: 'Oocytes + Fibroblasts'
        };
    }
  };

  if (!isOpen) return null;

  const typeInfo = getFertilizationTypeInfo(formData.fertilizationType);
  const TypeIcon = typeInfo.icon;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 bg-${typeInfo.color}-100 rounded-lg`}>
                <TypeIcon className={`h-6 w-6 text-${typeInfo.color}-600`} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  🧪 New {formData.fertilizationType} Session
                </h2>
                <p className="text-sm text-gray-600">{typeInfo.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Step 3: Show selected donors/sires count */}
              {selectedDonors.length > 0 && (
                <div className="flex items-center space-x-2 bg-green-100 px-3 py-1 rounded-full">
                  <QrCode className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-mono text-green-700">{selectedDonors.length} Donors</span>
                </div>
              )}
              {selectedSires.length > 0 && (
                <div className="flex items-center space-x-2 bg-blue-100 px-3 py-1 rounded-full">
                  <Crown className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-mono text-blue-700">{selectedSires.length} Sires</span>
                </div>
              )}
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-6">
          {/* Fertilization Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Fertilization Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['IVF', 'ICSI', 'SCNT'] as FertilizationType[]).map((type) => {
                const info = getFertilizationTypeInfo(type);
                const Icon = info.icon;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      updateFormData('fertilizationType', type);
                      updateFormData('procedureType', type);
                    }}
                    className={`relative p-4 border-2 rounded-lg text-left transition-all ${
                      formData.fertilizationType === type
                        ? `border-${info.color}-500 bg-${info.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <Icon className={`h-5 w-5 ${
                        formData.fertilizationType === type 
                          ? `text-${info.color}-600` 
                          : 'text-gray-400'
                      }`} />
                      <span className={`font-medium ${
                        formData.fertilizationType === type 
                          ? `text-${info.color}-900` 
                          : 'text-gray-700'
                      }`}>
                        {type}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{info.expectedRate} success</p>
                    <p className="text-xs text-gray-500">{info.sampleRequirement}</p>
                    {formData.fertilizationType === type && (
                      <CheckCircle className={`absolute top-2 right-2 h-4 w-4 text-${info.color}-600`} />
                    )}
                  </button>
                );
              })}
            </div>
            {errors.fertilizationType && (
              <p className="mt-1 text-sm text-red-600">{errors.fertilizationType}</p>
            )}
          </div>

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
                    if (animal && !selectedDonors.find(d => d.id === animal.id)) {
                      const newDonors = [...selectedDonors, animal];
                      setSelectedDonors(newDonors);
                      updateFormData('donorInternalNumbers', newDonors.map(d => d.internalNumber));
                    }
                  }}
                  label="Donor Animals"
                  required
                  placeholder="Search by internal number..."
                  role="DONOR"
                  showValidation={true}
                  showReproductionStatus={true}
                  error={errors.donors}
                />
                {selectedDonors.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {selectedDonors.map((donor, index) => (
                      <div key={donor.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <QrCode className="h-4 w-4 text-green-600" />
                          <span className="font-mono font-semibold text-green-700">{donor.internalNumber}</span>
                          <span className="text-gray-600">({donor.name})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newDonors = selectedDonors.filter(d => d.id !== donor.id);
                            setSelectedDonors(newDonors);
                            updateFormData('donorInternalNumbers', newDonors.map(d => d.internalNumber));
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sire Selection (for IVF/ICSI only) */}
              {formData.fertilizationType !== 'SCNT' && (
                <div>
                  <ReproductionAnimalSelector
                    onSelect={(animal) => {
                      if (animal && !selectedSires.find(s => s.id === animal.id)) {
                        const newSires = [...selectedSires, animal];
                        setSelectedSires(newSires);
                        updateFormData('sireInternalNumbers', newSires.map(s => s.internalNumber));
                      }
                    }}
                    label="Sire Animals"
                    required
                    placeholder="Search by internal number..."
                    role="SIRE"
                    showValidation={true}
                    showReproductionStatus={true}
                    error={errors.sires}
                  />
                  {selectedSires.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {selectedSires.map((sire, index) => (
                        <div key={sire.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Crown className="h-4 w-4 text-blue-600" />
                            <span className="font-mono font-semibold text-blue-700">{sire.internalNumber}</span>
                            <span className="text-gray-600">({sire.name})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const newSires = selectedSires.filter(s => s.id !== sire.id);
                              setSelectedSires(newSires);
                              updateFormData('sireInternalNumbers', newSires.map(s => s.internalNumber));
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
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
                    updateFormData('performedBy', employee?.id || '');
                    updateFormData('branchId', employee?.branchId || '');
                  }}
                  defaultValue={selectedPrimaryTechnician}
                  label="Primary Technician (Performed By)"
                  required
                  placeholder="Search reproduction technicians..."
                  departmentFilter="Reproduction"
                  showOnlyActive={true}
                  specializationFilter="Embryology"
                  error={errors.primaryTechnician}
                />
                {selectedPrimaryTechnician && (
                  <div className="mt-2 p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm">
                      <Users className="h-4 w-4 text-purple-600" />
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
                    updateFormData('verifiedBy', employee?.id || '');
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Service Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.serviceId}
                  onChange={(e) => updateFormData('serviceId', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="FERTILIZATION_STANDARD">Fertilization Standard</option>
                  <option value="FERTILIZATION_PREMIUM">Fertilization Premium</option>
                  <option value="FERTILIZATION_RESEARCH">Fertilization Research</option>
                  <option value="FERTILIZATION_EMERGENCY">Fertilization Emergency</option>
                </select>
              </div>

              {/* Procedure Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Procedure Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.procedureType}
                  onChange={(e) => updateFormData('procedureType', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="IVF">IVF</option>
                  <option value="ICSI">ICSI</option>
                  <option value="SCNT">SCNT</option>
                  <option value="IVF_RESEARCH">IVF Research</option>
                  <option value="ICSI_RESEARCH">ICSI Research</option>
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
                    {selectedPrimaryTechnician?.branchName || selectedDonors[0]?.branchName || 'Auto-assigned'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Session Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fertilization Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline h-4 w-4 mr-1" />
                Fertilization Date
              </label>
              <input
                type="date"
                value={formData.fertilizationDate}
                onChange={(e) => updateFormData('fertilizationDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.fertilizationDate && (
                <p className="mt-1 text-sm text-red-600">{errors.fertilizationDate}</p>
              )}
            </div>

            {/* Recipient Laboratory */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building className="inline h-4 w-4 mr-1" />
                Recipient Laboratory
              </label>
              <select
                value={formData.recipientLab}
                onChange={(e) => updateFormData('recipientLab', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Laboratory</option>
                {laboratories.map((lab) => (
                  <option key={lab.id} value={lab.name}>
                    {lab.name} - {lab.location} (Capacity: {lab.capacity})
                  </option>
                ))}
              </select>
              {errors.recipientLab && (
                <p className="mt-1 text-sm text-red-600">{errors.recipientLab}</p>
              )}
            </div>

            {/* Estimated Oocytes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Hash className="inline h-4 w-4 mr-1" />
                Estimated Oocytes Available
              </label>
              <input
                type="number"
                value={estimatedOocytes}
                onChange={(e) => setEstimatedOocytes(parseInt(e.target.value) || 0)}
                min="0"
                max="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter number of oocytes..."
              />
              <p className="mt-1 text-xs text-gray-500">
                This will auto-calculate target embryo count
              </p>
            </div>

            {/* Target Embryo Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Target className="inline h-4 w-4 mr-1" />
                Target Embryo Count
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={formData.targetEmbryoCount}
                  onChange={(e) => updateFormData('targetEmbryoCount', parseInt(e.target.value) || 0)}
                  min="0"
                  max="50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <span className="text-sm text-gray-500">embryos</span>
                </div>
              </div>
              {estimatedOocytes > 0 && (
                <p className="mt-1 text-xs text-gray-500">
                  Based on {estimatedOocytes} oocytes × {typeInfo.expectedRate} success rate
                </p>
              )}
              {errors.targetEmbryoCount && (
                <p className="mt-1 text-sm text-red-600">{errors.targetEmbryoCount}</p>
              )}
            </div>
          </div>

          {/* Session Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Notes
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => updateFormData('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Additional notes about this fertilization session..."
            />
          </div>

          {/* Expected Workflow */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Expected Workflow:</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>1. Create session and select samples (oocytes + {formData.fertilizationType === 'SCNT' ? 'fibroblasts' : 'semen'})</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                <span>2. Perform {formData.fertilizationType} procedure</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                <span>3. Track development (cleavage, blastocyst formation)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>4. Generate embryo samples for transfer/storage</span>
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

          {errors.submit && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              {errors.submit}
            </div>
          )}

          {Object.keys(errors).filter(key => key !== 'submit').length > 0 && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
              <ul className="list-disc pl-5">
                {Object.entries(errors).filter(([key]) => key !== 'submit').map(([field, msg]) => (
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
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-2 bg-${typeInfo.color}-600 text-white rounded-lg hover:bg-${typeInfo.color}-700 flex items-center space-x-2 disabled:opacity-50`}
              >
                <Save className="h-4 w-4" />
                <span>{loading ? 'Creating...' : 'Create Session'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FertilizationSetupForm; 
