import React, { useState, useEffect } from 'react';
import { X, Save, Heart, Calendar, Users, Stethoscope, AlertCircle, QrCode, Building, Award, Crown } from 'lucide-react';
import { addDays } from 'date-fns';
import ReproductionAnimalSelector from '../../../shared/components/selectors/ReproductionAnimalSelector';
import EmployeeSelector from '../../../shared/components/selectors/EmployeeSelector';
import { 
  TransferRecord, 
  PregnancyCheckpoint, 
  PregnancyTracking, 
  TransferFormData,
  AnimalRole,
  ETProcedureType,
  ETServiceType 
} from '../types/transferTypes';
import api from '@/services/api';
import { inventoryConsumptionService } from '@/modules/inventory/services/inventoryConsumptionService';
// PHASE 2.1: Import the shared event logger
import { useReproEventLogger, ReproEventType, createEventData } from '../../reproduction/shared/useReproEventLogger';

interface TransferFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  transfer?: TransferRecord | null;
  mode: 'create' | 'edit';
}

interface Animal {
  id: string;
  name: string;
  animalID: string;
  species: string;
  breed: string;
  sex: 'MALE' | 'FEMALE';
  age?: number;
  weight?: number;
  // Step 3: Enhanced animal interface
  internalNumber?: string;
  role?: AnimalRole;
  branchId?: string;
  branchName?: string;
}

interface Embryo {
  id: string;
  embryoId: string;
  grade: string;
  stage: string;
  donorName: string;
  sireName: string;
  // Step 3: Enhanced with internal numbers
  donorInternalNumber?: string;
  sireInternalNumber?: string;
}

const TransferForm: React.FC<TransferFormProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  transfer, 
  mode 
}) => {
  // PHASE 2.1: Initialize the event logger
  const { logReproEvent, isLogging, error: loggingError } = useReproEventLogger();
  
  const [loading, setLoading] = useState(false);
  const [recipients, setRecipients] = useState<Animal[]>([]);
  const [embryos, setEmbryos] = useState<Embryo[]>([]);
  const [technicians, setTechnicians] = useState<string[]>([]);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [validationResult, setValidationResult] = useState<any>({ isValid: false, errors: [], warnings: [] });

  // Step 3: Enhanced form data with internal number support
  const [formData, setFormData] = useState<TransferFormData>({
    // Step 3: Internal number and role integration
    recipientInternalNumber: '',
    donorInternalNumber: '',
    sireInternalNumber: '',
    recipientRole: 'RECIPIENT',
    donorRole: 'DONOR',
    sireRole: 'SIRE',
    branchId: '',
    
    // Embryo details
    embryoId: '',
    embryoGrade: 'A',
    embryoStage: 'BLASTOCYST',
    embryoDay: 7,
    
    // Transfer details
    transferDate: new Date(),
    transferTime: '09:00',
    transferMethod: 'NON_SURGICAL_CERVICAL',
    transferSite: 'LEFT_HORN',
    
    // Step 3: HR integration
    performedBy: '',
    verifiedBy: '',
    serviceId: 'ET_STANDARD',
    procedureType: 'ET',
    
    // Procedure details
    synchronizationProtocol: 'CIDR_PGF',
    synchronizationDay: 7,
    cervixCondition: 'GOOD',
    transferDifficulty: 'EASY',
    
    // Medications and treatments
    sedation: false,
    sedationType: '',
    antibiotics: false,
    antibioticType: '',
    progesterone: true,
    progesteroneType: 'CIDR',
    
    // Quality control
    embryoThawTime: undefined,
    embryoViabilityPost: 'EXCELLENT',
    transferQuality: 'OPTIMAL',
    
    // Notes and complications
    specialNotes: '',
    complications: [],
    
    // Validation and audit
    validationPassed: false,
    validatedAt: '',
    validationWarnings: []
  });

  // Step 3: Enhanced selected entities for the new selectors
  const [selectedRecipient, setSelectedRecipient] = useState<any>(null);
  const [selectedDonor, setSelectedDonor] = useState<any>(null);
  const [selectedSire, setSelectedSire] = useState<any>(null);
  const [selectedPrimaryTechnician, setSelectedPrimaryTechnician] = useState<any>(null);
  const [selectedSecondaryTechnician, setSelectedSecondaryTechnician] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (transfer && mode === 'edit') {
        // Step 3: Enhanced form loading with internal numbers
        setFormData({
          recipientInternalNumber: transfer.recipientInternalNumber,
          donorInternalNumber: transfer.donorInternalNumber,
          sireInternalNumber: transfer.sireInternalNumber,
          recipientRole: transfer.recipientRole,
          donorRole: transfer.donorRole,
          sireRole: transfer.sireRole,
          branchId: transfer.branchId,
          embryoId: transfer.embryoId,
          embryoGrade: transfer.embryoGrade,
          embryoStage: transfer.embryoStage,
          embryoDay: transfer.embryoDay || 7,
          transferDate: transfer.transferDate,
          transferTime: transfer.transferTime,
          transferMethod: transfer.transferMethod,
          transferSite: transfer.transferSite,
          performedBy: transfer.performedBy,
          verifiedBy: transfer.verifiedBy || '',
          serviceId: transfer.serviceId,
          procedureType: transfer.procedureType,
          synchronizationProtocol: transfer.synchronizationProtocol,
          synchronizationDay: transfer.synchronizationDay || 7,
          cervixCondition: transfer.cervixCondition,
          transferDifficulty: transfer.transferDifficulty,
          sedation: transfer.sedation,
          sedationType: transfer.sedationType || '',
          antibiotics: transfer.antibiotics,
          antibioticType: transfer.antibioticType || '',
          progesterone: transfer.progesterone,
          progesteroneType: transfer.progesteroneType || '',
          embryoThawTime: transfer.embryoThawTime,
          embryoViabilityPost: transfer.embryoViabilityPost,
          transferQuality: transfer.transferQuality,
          specialNotes: transfer.specialNotes,
          complications: transfer.complications,
          validationPassed: transfer.validationPassed || false,
          validatedAt: transfer.validatedAt || '',
          validationWarnings: transfer.validationWarnings || []
        });
      }
    }
  }, [isOpen, transfer, mode]);

  const loadFormData = async () => {
    try {
      setLoading(true);
      
      // Load available recipients (female animals with RECIPIENT role)
      const recipientsRes = await api.get('/animals?sex=FEMALE&status=AVAILABLE&role=RECIPIENT');
      setRecipients(recipientsRes?.data || []);
      
      // Load available embryos
      const embryosRes = await api.get('/embryos?status=AVAILABLE');
      setEmbryos(embryosRes?.data || []);
      
      // Set default technicians from HR
      setTechnicians([
        'Dr. Sarah Ahmed',
        'Dr. Ahmad Ali', 
        'Dr. Fatima Hassan',
        'Dr. Omar Abdullah'
      ]);
      
    } catch (error) {
      console.error('Error loading form data:', error);
      // Step 3: Enhanced mock data with internal numbers
      setRecipients([
        { 
          id: '1', 
          name: 'Recipient 1', 
          animalID: 'RT-R-001234', 
          species: 'BOVINE', 
          breed: 'Holstein', 
          sex: 'FEMALE', 
          age: 3, 
          weight: 450,
          internalNumber: 'RCP-2025-001',
          role: 'RECIPIENT',
          branchId: 'br1',
          branchName: 'Main Branch'
        },
        { 
          id: '2', 
          name: 'Recipient 2', 
          animalID: 'RT-R-001235', 
          species: 'BOVINE', 
          breed: 'Angus', 
          sex: 'FEMALE', 
          age: 4, 
          weight: 480,
          internalNumber: 'RCP-2025-002',
          role: 'RECIPIENT',
          branchId: 'br2',
          branchName: 'Research Branch'
        },
        { 
          id: '3', 
          name: 'Recipient 3', 
          animalID: 'RT-R-001236', 
          species: 'BOVINE', 
          breed: 'Jersey', 
          sex: 'FEMALE', 
          age: 2, 
          weight: 380,
          internalNumber: 'RCP-2025-003',
          role: 'RECIPIENT',
          branchId: 'br1',
          branchName: 'Main Branch'
        }
      ]);
      
      setEmbryos([
        { 
          id: '1', 
          embryoId: 'EMB-001', 
          grade: 'A', 
          stage: 'BLASTOCYST', 
          donorName: 'Elite Donor 1', 
          sireName: 'Champion Sire 1',
          donorInternalNumber: 'DNR-2025-001',
          sireInternalNumber: 'SIR-2025-001'
        },
        { 
          id: '2', 
          embryoId: 'EMB-002', 
          grade: 'B', 
          stage: 'EXPANDED_BLASTOCYST', 
          donorName: 'Elite Donor 2', 
          sireName: 'Champion Sire 2',
          donorInternalNumber: 'DNR-2025-002',
          sireInternalNumber: 'SIR-2025-002'
        },
        { 
          id: '3', 
          embryoId: 'EMB-003', 
          grade: 'A', 
          stage: 'MORULA', 
          donorName: 'Elite Donor 3', 
          sireName: 'Champion Sire 1',
          donorInternalNumber: 'DNR-2025-003',
          sireInternalNumber: 'SIR-2025-001'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Generate pregnancy checkpoints with scheduled follow-ups
  const generatePregnancyCheckpoints = (transferDate: Date): PregnancyCheckpoint[] => {
    const checkpoints: PregnancyCheckpoint[] = [
      {
        id: 'check15',
        title: 'Day 15 Pregnancy Check',
        scheduledDate: addDays(transferDate, 15),
        performed: false,
        result: 'UNKNOWN',
        notes: '',
        daysFromTransfer: 15,
        isParturition: false
      },
      {
        id: 'check30',
        title: 'Day 30 Pregnancy Check',
        scheduledDate: addDays(transferDate, 30),
        performed: false,
        result: 'UNKNOWN',
        notes: '',
        daysFromTransfer: 30,
        isParturition: false
      },
      {
        id: 'check45',
        title: 'Day 45 Pregnancy Check',
        scheduledDate: addDays(transferDate, 45),
        performed: false,
        result: 'UNKNOWN',
        notes: '',
        daysFromTransfer: 45,
        isParturition: false
      },
      {
        id: 'check60',
        title: 'Day 60 Pregnancy Check',
        scheduledDate: addDays(transferDate, 60),
        performed: false,
        result: 'UNKNOWN',
        notes: '',
        daysFromTransfer: 60,
        isParturition: false
      },
      {
        id: 'parturition',
        title: 'Parturition',
        scheduledDate: addDays(transferDate, 330), // ~330 days gestation
        expectedDate: addDays(transferDate, 330),
        performed: false,
        result: 'UNKNOWN',
        notes: '',
        daysFromTransfer: 330,
        isParturition: true
      }
    ];

    return checkpoints;
  };

  // Step 3: Enhanced validation with internal number requirements
  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    const warnings: string[] = [];

    // Essential animal selection validations only
    if (!selectedRecipient?.internalNumber) {
      newErrors.recipient = 'Recipient animal must have an assigned internal number';
    }
    
    // Check if recipient is appropriate for embryo transfer (should be female and have appropriate role)
    if (selectedRecipient && selectedRecipient.sex !== 'FEMALE') {
      newErrors.recipient = 'Recipient animal must be female for embryo transfer procedures';
    }
    
    if (selectedRecipient && !['RECIPIENT', 'BREEDING', 'DONOR'].includes(selectedRecipient.role)) {
      newErrors.recipient = 'Selected animal must have appropriate role (RECIPIENT/BREEDING/DONOR) for ET procedures';
    }
    
    // All other fields are now optional - only warnings for guidance
    if (!formData.embryoId) warnings.push('Embryo selection is recommended for tracking');
    if (!formData.transferDate) warnings.push('Transfer date is recommended for scheduling');
    if (!selectedPrimaryTechnician) warnings.push('Primary technician selection is recommended for better tracking');
    
    // HR integration warnings only
    if (selectedPrimaryTechnician && selectedPrimaryTechnician.department !== 'Reproduction') {
      warnings.push('Primary technician should be from Reproduction department');
    }
    if (selectedSecondaryTechnician && selectedSecondaryTechnician.department !== 'Reproduction') {
      warnings.push('Secondary technician should be from Reproduction department');
    }
    
    // Branch consistency warnings only
    if (selectedRecipient && selectedPrimaryTechnician) {
      if (selectedRecipient.branchId && selectedPrimaryTechnician.branchId && 
          selectedRecipient.branchId !== selectedPrimaryTechnician.branchId) {
        warnings.push('Recipient and primary technician are from different branches');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const selectedEmbryo = embryos.find(e => e.id === formData.embryoId);
      const transferDate = formData.transferDate;
      
      // Generate pregnancy checkpoints for new transfers
      const pregnancyCheckpoints = mode === 'create' 
        ? generatePregnancyCheckpoints(transferDate)
        : transfer?.pregnancyTracking?.checkpoints || [];
      
      // Create pregnancy tracking object
      const pregnancyTracking: PregnancyTracking = {
        checkpoints: pregnancyCheckpoints,
        currentStatus: 'PENDING',
        nextCheckDate: pregnancyCheckpoints.length > 0 ? pregnancyCheckpoints[0].scheduledDate : undefined,
        expectedDeliveryDate: addDays(transferDate, 330),
        pregnancyRate: 0 // Will be calculated by analytics
      };
      
      const transferId = `ET-${Date.now()}`;
      
      // Step 3: Enhanced transfer data with internal numbers and HR integration
      const transferData = {
        ...formData,
        transferId,
        internalNumber: `RT-ET-${Date.now().toString().slice(-6)}`,
        
        // Step 3: Internal number fields
        recipientInternalNumber: selectedRecipient?.internalNumber,
        donorInternalNumber: selectedEmbryo?.donorInternalNumber,
        sireInternalNumber: selectedEmbryo?.sireInternalNumber,
        recipientRole: formData.recipientRole,
        donorRole: formData.donorRole,
        sireRole: formData.sireRole,
        branchId: selectedRecipient?.branchId || selectedPrimaryTechnician?.branchId,
        
        // Animal information
        recipientName: selectedRecipient?.name,
        donorName: selectedEmbryo?.donorName,
        sireName: selectedEmbryo?.sireName,
        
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
        
        pregnancyTracking,
        status: 'SCHEDULED',
        pregnancyStatus: 'PENDING',
        
        // Step 3: Enhanced audit trail
        validationPassed: true,
        validatedAt: new Date().toISOString(),
        validationWarnings: validationResult.warnings,
        timestamp: new Date().toISOString(),
        
        createdAt: new Date(),
        createdBy: 'Current User'
      };

      // Process inventory consumption for embryo transfer procedure (only for new transfers)
      if (mode === 'create') {
        try {
          const consumables = [];
          
          // Standard consumables for embryo transfer
          consumables.push({ itemId: 'item-004', quantity: 1, unit: 'piece' }); // Transfer Catheter
          
          // Additional consumables based on selected options
          if (formData.antibiotics) {
            consumables.push({ itemId: 'item-007', quantity: 1, unit: 'dose' }); // Antibiotic dose
          }
          
          if (formData.progesterone) {
            consumables.push({ itemId: 'item-008', quantity: 1, unit: 'dose' }); // Progesterone supplement
          }
          
          if (formData.sedation) {
            consumables.push({ itemId: 'item-009', quantity: 1, unit: 'dose' }); // Sedation medication
          }
          
          // Different consumables based on transfer method
          if (formData.transferMethod === 'SURGICAL') {
            consumables.push(
              { itemId: 'item-010', quantity: 1, unit: 'set' }, // Surgical instrument set
              { itemId: 'item-011', quantity: 1, unit: 'piece' } // Surgical sutures
            );
          } else {
            consumables.push({ itemId: 'item-012', quantity: 1, unit: 'piece' }); // Non-surgical catheter
          }

          // Step 3: Enhanced consumption tracking with internal numbers
          const consumptionRecord = await inventoryConsumptionService.processReproductionConsumption({
            procedureId: transferId,
            procedureType: 'EMBRYO_TRANSFER',
            animalId: selectedRecipient?.animalID || 'unknown',
            animalInternalNumber: selectedRecipient?.internalNumber,
            performedBy: selectedPrimaryTechnician?.fullName || 'unknown',
            technicianId: selectedPrimaryTechnician?.id,
            branchId: selectedRecipient?.branchId,
            serviceId: formData.serviceId,
            clientId: selectedRecipient?.id,
            consumables
          });

          console.log('Inventory consumption processed for embryo transfer:', consumptionRecord);
          console.log('Total procedure cost:', `$${consumptionRecord.totalCost.toFixed(2)}`);

          // Create the transfer record
          await api.createTransfer(transferData);

          // PHASE 2.1: Log the embryo transfer event to the centralized system
          try {
            await logReproEvent({
              animalId: selectedRecipient?.id || 'unknown',
              eventType: ReproEventType.TRANSFER,
              eventDate: transferData.transferDate.toISOString().split('T')[0],
              moduleData: createEventData.transfer({
                embryoId: formData.embryoId,
                embryoGrade: formData.embryoGrade,
                embryoStage: formData.embryoStage,
                transferSite: formData.transferSite,
                synchronization: formData.synchronizationProtocol,
                transferMethod: formData.transferMethod,
                catheterType: formData.transferMethod === 'SURGICAL' ? 'SURGICAL' : 'TRANSCERVICAL',
                assistants: selectedSecondaryTechnician?.fullName || 'None'
              }),
              technicianId: selectedPrimaryTechnician?.id || 'unknown',
              sourceModule: 'embryo-transfer',
              notes: `Embryo ${formData.embryoId} (Grade ${formData.embryoGrade}) transferred to ${selectedRecipient?.internalNumber}`,
              priority: formData.transferDifficulty === 'DIFFICULT' ? 'HIGH' : 'NORMAL',
              outcome: 'SUCCESS',
              duration: formData.transferMethod === 'SURGICAL' ? 45 : 20,
              cost: consumptionRecord.totalCost
            });
            
            console.log('✅ Embryo transfer event logged successfully');
            
          } catch (error) {
            console.error('❌ Failed to log embryo transfer event:', error);
            // Continue with normal flow even if logging fails
          }

          // Show success message with cost information
          alert(`Embryo transfer scheduled successfully!\nInternal Number: ${selectedRecipient?.internalNumber}\nProcedure cost: $${consumptionRecord.totalCost.toFixed(2)}\nConsumption ID: ${consumptionRecord.consumptionId}`);
          
        } catch (consumptionError) {
          console.error('Error processing inventory consumption:', consumptionError);
          // Still create the transfer but show warning about inventory
          await api.createTransfer(transferData);
          
          // PHASE 2.1: Log the embryo transfer event even if inventory fails
          try {
            await logReproEvent({
              animalId: selectedRecipient?.id || 'unknown',
              eventType: ReproEventType.TRANSFER,
              eventDate: transferData.transferDate.toISOString().split('T')[0],
              moduleData: createEventData.transfer({
                embryoId: formData.embryoId,
                embryoGrade: formData.embryoGrade,
                embryoStage: formData.embryoStage,
                transferSite: formData.transferSite,
                synchronization: formData.synchronizationProtocol,
                transferMethod: formData.transferMethod,
                catheterType: formData.transferMethod === 'SURGICAL' ? 'SURGICAL' : 'TRANSCERVICAL',
                assistants: selectedSecondaryTechnician?.fullName || 'None'
              }),
              technicianId: selectedPrimaryTechnician?.id || 'unknown',
              sourceModule: 'embryo-transfer',
              notes: `Embryo ${formData.embryoId} (Grade ${formData.embryoGrade}) transferred to ${selectedRecipient?.internalNumber}`,
              priority: formData.transferDifficulty === 'DIFFICULT' ? 'HIGH' : 'NORMAL',
              outcome: 'SUCCESS',
              duration: formData.transferMethod === 'SURGICAL' ? 45 : 20,
              cost: 150 // Default cost if inventory fails
            });
            
            console.log('✅ Embryo transfer event logged successfully (inventory failed)');
            
          } catch (error) {
            console.error('❌ Failed to log embryo transfer event:', error);
            // Continue with normal flow even if logging fails
          }
          
          alert('Transfer scheduled successfully, but inventory consumption could not be processed. Please check inventory manually.');
        }
      } else {
        // For edit mode, just update the transfer
        await api.updateTransfer(transfer!.id, transferData);
        
        // PHASE 2.1: Log the embryo transfer update event
        try {
          await logReproEvent({
            animalId: selectedRecipient?.id || 'unknown',
            eventType: ReproEventType.TRANSFER,
            eventDate: transferData.transferDate.toISOString().split('T')[0],
            moduleData: createEventData.transfer({
              embryoId: formData.embryoId,
              embryoGrade: formData.embryoGrade,
              embryoStage: formData.embryoStage,
              transferSite: formData.transferSite,
              synchronization: formData.synchronizationProtocol,
              transferMethod: formData.transferMethod,
              catheterType: formData.transferMethod === 'SURGICAL' ? 'SURGICAL' : 'TRANSCERVICAL',
              assistants: selectedSecondaryTechnician?.fullName || 'None'
            }),
            technicianId: selectedPrimaryTechnician?.id || 'unknown',
            sourceModule: 'embryo-transfer',
            notes: `[UPDATED] Embryo ${formData.embryoId} (Grade ${formData.embryoGrade}) transferred to ${selectedRecipient?.internalNumber}`,
            priority: formData.transferDifficulty === 'DIFFICULT' ? 'HIGH' : 'NORMAL',
            outcome: 'SUCCESS',
            duration: formData.transferMethod === 'SURGICAL' ? 45 : 20,
            cost: 150 // Default cost for updates
          });
          
          console.log('✅ Embryo transfer update event logged successfully');
          
        } catch (error) {
          console.error('❌ Failed to log embryo transfer update event:', error);
          // Continue with normal flow even if logging fails
        }
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving transfer:', error);
      alert('Failed to save transfer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-pink-50 to-purple-50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-pink-100 rounded-lg">
              <Heart className="h-6 w-6 text-pink-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {mode === 'edit' ? '✏️ Edit Embryo Transfer' : '💝 New Embryo Transfer'}
              </h2>
              <p className="text-sm text-gray-600">
                {mode === 'edit' ? 'Modify transfer details with internal number tracking' : 'Schedule embryo transfer with complete traceability'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Step 3: Show selected recipient internal number */}
            {selectedRecipient?.internalNumber && (
              <div className="flex items-center space-x-2 bg-blue-100 px-3 py-1 rounded-full">
                <QrCode className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-mono text-blue-700">{selectedRecipient.internalNumber}</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Simplified Single-Page Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Embryo Selection */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Embryo <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.embryoId}
                onChange={(e) => {
                  const selectedEmbryo = embryos.find(emb => emb.id === e.target.value);
                  handleChange('embryoId', e.target.value);
                  if (selectedEmbryo) {
                    handleChange('donorInternalNumber', selectedEmbryo.donorInternalNumber);
                    handleChange('sireInternalNumber', selectedEmbryo.sireInternalNumber);
                  }
                }}
                className={`w-full px-3 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.embryoId ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select embryo</option>
                {embryos.map(embryo => (
                  <option key={embryo.id} value={embryo.id}>
                    {embryo.embryoId} - Grade {embryo.grade} ({embryo.stage}) | Donor: {embryo.donorInternalNumber} | Sire: {embryo.sireInternalNumber}
                  </option>
                ))}
              </select>
              {errors.embryoId && (
                <p className="text-red-500 text-xs mt-1 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {errors.embryoId}
                </p>
              )}
            </div>

            {/* Recipient Selection */}
            <div className="md:col-span-2">
              <ReproductionAnimalSelector
                onSelect={(animal) => {
                  setSelectedRecipient(animal);
                  handleChange('recipientInternalNumber', animal?.internalNumber || '');
                  handleChange('branchId', animal?.branchId || '');
                }}
                defaultValue={selectedRecipient}
                label="Recipient Animal"
                required
                placeholder="Search by internal number..."
                role="RECIPIENT"
                showValidation={true}
                showReproductionStatus={true}
                error={errors.recipient}
              />
            </div>

            {/* Transfer Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.transferDate.toISOString().split('T')[0]}
                onChange={(e) => handleChange('transferDate', new Date(e.target.value))}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Transfer Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={formData.transferTime}
                onChange={(e) => handleChange('transferTime', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Transfer Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Method <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.transferMethod}
                onChange={(e) => handleChange('transferMethod', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select method</option>
                <option value="NON_SURGICAL_CERVICAL">Non-Surgical Cervical</option>
                <option value="SURGICAL">Surgical</option>
                <option value="TRANSVAGINAL">Transvaginal</option>
                <option value="LAPAROSCOPIC">Laparoscopic</option>
              </select>
            </div>

            {/* Transfer Site */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Site <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.transferSite}
                onChange={(e) => handleChange('transferSite', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select site</option>
                <option value="LEFT_HORN">Left Horn</option>
                <option value="RIGHT_HORN">Right Horn</option>
                <option value="BODY">Body</option>
                <option value="BOTH_HORNS">Both Horns</option>
              </select>
            </div>

            {/* Embryo Grade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Embryo Grade <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.embryoGrade}
                onChange={(e) => handleChange('embryoGrade', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="A">Grade A (Excellent)</option>
                <option value="B">Grade B (Good)</option>
                <option value="C">Grade C (Fair)</option>
                <option value="D">Grade D (Poor)</option>
              </select>
            </div>

            {/* Embryo Stage */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Embryo Stage <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.embryoStage}
                onChange={(e) => handleChange('embryoStage', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="MORULA">Morula</option>
                <option value="EARLY_BLASTOCYST">Early Blastocyst</option>
                <option value="BLASTOCYST">Blastocyst</option>
                <option value="EXPANDED_BLASTOCYST">Expanded Blastocyst</option>
                <option value="HATCHING_BLASTOCYST">Hatching Blastocyst</option>
                <option value="HATCHED_BLASTOCYST">Hatched Blastocyst</option>
              </select>
            </div>

            {/* Embryo Day */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Embryo Day <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.embryoDay}
                onChange={(e) => handleChange('embryoDay', parseInt(e.target.value))}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Synchronization Protocol */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sync Protocol <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.synchronizationProtocol}
                onChange={(e) => handleChange('synchronizationProtocol', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="CIDR_PGF">CIDR + PGF</option>
                <option value="OVSYNCH">Ovsynch</option>
                <option value="HEATSYNCH">Heatsynch</option>
                <option value="COSYNCH">Cosynch</option>
                <option value="NATURAL_CYCLE">Natural Cycle</option>
              </select>
            </div>

            {/* Synchronization Day */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sync Day <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="21"
                value={formData.synchronizationDay}
                onChange={(e) => handleChange('synchronizationDay', parseInt(e.target.value))}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Primary Technician */}
            <div>
              <EmployeeSelector
                onSelect={(employee) => {
                  setSelectedPrimaryTechnician(employee);
                  handleChange('performedBy', employee?.id || '');
                }}
                defaultValue={selectedPrimaryTechnician}
                label="Primary Technician"
                required
                placeholder="Select technician..."
                departmentFilter="Reproduction"
                showOnlyActive={true}
                specializationFilter="Embryo Transfer"
                error={errors.primaryTechnician}
              />
            </div>

            {/* Secondary Technician */}
            <div>
              <EmployeeSelector
                onSelect={(employee) => {
                  setSelectedSecondaryTechnician(employee);
                  handleChange('verifiedBy', employee?.id || '');
                }}
                defaultValue={selectedSecondaryTechnician}
                label="Assistant Technician"
                required={false}
                placeholder="Optional assistant..."
                departmentFilter="Reproduction"
                showOnlyActive={true}
                error={errors.secondaryTechnician}
              />
            </div>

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
                <option value="ET_STANDARD">ET Standard</option>
                <option value="ET_PREMIUM">ET Premium</option>
                <option value="ET_RESEARCH">ET Research</option>
                <option value="ET_ULTRASOUND_GUIDED">ET Ultrasound Guided</option>
              </select>
            </div>

            {/* Cervix Condition */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cervix Condition <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.cervixCondition}
                onChange={(e) => handleChange('cervixCondition', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="EXCELLENT">Excellent</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
                <option value="POOR">Poor</option>
              </select>
            </div>

            {/* Transfer Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Difficulty <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.transferDifficulty}
                onChange={(e) => handleChange('transferDifficulty', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="EASY">Easy</option>
                <option value="MODERATE">Moderate</option>
                <option value="DIFFICULT">Difficult</option>
                <option value="VERY_DIFFICULT">Very Difficult</option>
              </select>
            </div>

            {/* Transfer Quality */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Quality <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.transferQuality}
                onChange={(e) => handleChange('transferQuality', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="OPTIMAL">Optimal</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
                <option value="POOR">Poor</option>
              </select>
            </div>

            {/* Embryo Viability Post-Thaw */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Post-Thaw Viability <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.embryoViabilityPost}
                onChange={(e) => handleChange('embryoViabilityPost', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="EXCELLENT">Excellent</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
                <option value="POOR">Poor</option>
              </select>
            </div>

            {/* Progesterone Treatment */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="progesterone"
                checked={formData.progesterone}
                onChange={(e) => handleChange('progesterone', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="progesterone" className="text-sm font-medium text-gray-700">
                Progesterone Treatment
              </label>
            </div>

            {/* Progesterone Type */}
            {formData.progesterone && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Progesterone Type
                </label>
                <select
                  value={formData.progesteroneType}
                  onChange={(e) => handleChange('progesteroneType', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="CIDR">CIDR</option>
                  <option value="INJECTION">Injection</option>
                  <option value="ORAL">Oral</option>
                  <option value="VAGINAL">Vaginal</option>
                </select>
              </div>
            )}

            {/* Antibiotics */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="antibiotics"
                checked={formData.antibiotics}
                onChange={(e) => handleChange('antibiotics', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="antibiotics" className="text-sm font-medium text-gray-700">
                Antibiotics
              </label>
            </div>

            {/* Antibiotic Type */}
            {formData.antibiotics && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Antibiotic Type
                </label>
                <select
                  value={formData.antibioticType}
                  onChange={(e) => handleChange('antibioticType', e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="PENICILLIN">Penicillin</option>
                  <option value="CEPHALOSPORIN">Cephalosporin</option>
                  <option value="TETRACYCLINE">Tetracycline</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            )}

            {/* Special Notes */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Notes
              </label>
              <textarea
                value={formData.specialNotes}
                onChange={(e) => handleChange('specialNotes', e.target.value)}
                rows={3}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any special notes or observations..."
              />
            </div>
          </div>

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
                className="px-4 py-2 text-sm font-medium text-white bg-pink-600 border border-transparent rounded-md hover:bg-pink-700 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Saving...' : 
                 mode === 'create' ? 'Schedule Transfer' : 
                 'Update Transfer'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferForm; 
