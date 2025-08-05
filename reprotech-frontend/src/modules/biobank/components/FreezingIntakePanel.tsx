// FreezingIntakePanel.tsx - Comprehensive Freezing Session Management
// Phase 2: Core Freezing Workflow

import React, { useState, useEffect } from 'react';
import { 
  FlaskConical, 
  Calendar, 
  User, 
  TestTube, 
  Thermometer, 
  Package, 
  QrCode, 
  PrinterIcon, 
  Save, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2,
  Plus,
  Minus,
  Eye,
  Download,
  MapPin,
  Clock,
  Activity,
  Snowflake,
  Microscope,
  FileText,
  Settings,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

import { 
  FreezingSession, 
  FreezingFormData, 
  FreezingProtocol,
  StorageLayout,
  BiobankApiResponse 
} from '../types/biobankTypes';

import { freezingProtocolService } from '../services/freezingProtocolService';
import { storageLayoutService } from '../services/storageLayoutService';
import { biobankIntegrationService } from '../../inventory/services/biobankIntegrationService';

interface FreezingIntakePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSessionCreated?: (session: FreezingSession) => void;
  initialData?: Partial<FreezingFormData>;
}

export const FreezingIntakePanel: React.FC<FreezingIntakePanelProps> = ({
  isOpen,
  onClose,
  onSessionCreated,
  initialData
}) => {
  // ===== STATE MANAGEMENT =====
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form data state
  const [formData, setFormData] = useState<FreezingFormData>({
    sessionDate: new Date().toISOString().split('T')[0],
    technicianId: 'current-user-id',
    sampleType: 'semen',
    protocolId: '',
    parentAnimalIds: [],
    donorId: '',
    sireId: '',
    collectionDate: new Date().toISOString().split('T')[0],
    collectionMethod: '',
    volumeCollected: 0,
    dilutionRatio: '1:1',
    cryoprotectant: '',
    extender: '',
    containerType: 'straw_0.25ml',
    volumePerUnit: 0.25,
    unitsToFreeze: 0,
    storageLocationId: '',
    notes: ''
  });

  // Data for dropdowns and selections
  const [protocols, setProtocols] = useState<FreezingProtocol[]>([]);
  const [storageLayouts, setStorageLayouts] = useState<StorageLayout[]>([]);
  const [recommendedProtocols, setRecommendedProtocols] = useState<FreezingProtocol[]>([]);
  const [availablePositions, setAvailablePositions] = useState(0);
  const [previewData, setPreviewData] = useState<any>(null);

  // ===== LIFECYCLE HOOKS =====
  useEffect(() => {
    if (isOpen) {
      loadInitialData();
      if (initialData) {
        setFormData(prev => ({ ...prev, ...initialData }));
      }
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (formData.sampleType) {
      loadRecommendedProtocols();
    }
  }, [formData.sampleType]);

  useEffect(() => {
    if (formData.storageLocationId && formData.unitsToFreeze > 0) {
      checkStorageAvailability();
    }
  }, [formData.storageLocationId, formData.unitsToFreeze]);

  // ===== DATA LOADING =====
  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [protocolsResponse, layoutsResponse] = await Promise.all([
        freezingProtocolService.getProtocols({ isActive: true }),
        storageLayoutService.getStorageLayouts({ isActive: true })
      ]);
      
      setProtocols(protocolsResponse.data);
      setStorageLayouts(layoutsResponse.data);
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Failed to load initial data');
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendedProtocols = async () => {
    try {
      const recommended = await freezingProtocolService.getRecommendedProtocols(
        formData.sampleType, 
        'bovine' // Default species - would come from animal selection
      );
      setRecommendedProtocols(recommended);
      
      // Auto-select first recommended protocol
      if (recommended.length > 0 && !formData.protocolId) {
        setFormData(prev => ({ ...prev, protocolId: recommended[0].id }));
      }
    } catch (error) {
      console.error('Error loading recommended protocols:', error);
    }
  };

  const checkStorageAvailability = async () => {
    try {
      const available = await storageLayoutService.getAvailablePositions(
        formData.storageLocationId,
        formData.sampleType
      );
      setAvailablePositions(available.length);
      
      if (available.length < formData.unitsToFreeze) {
        setError(`Insufficient storage space. Available: ${available.length}, Required: ${formData.unitsToFreeze}`);
      } else {
        setError(null);
      }
    } catch (error) {
      console.error('Error checking storage availability:', error);
    }
  };

  // ===== FORM HANDLERS =====
  const handleInputChange = (field: keyof FreezingFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleNextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1: // Sample Information
        if (!formData.sampleType || !formData.protocolId || !formData.collectionDate) {
          setError('Please fill in all required sample information');
          return false;
        }
        break;
      case 2: // Freezing Details
        if (!formData.volumeCollected || !formData.cryoprotectant || !formData.extender) {
          setError('Please fill in all freezing details');
          return false;
        }
        break;
      case 3: // Container & Batch
        if (!formData.containerType || formData.unitsToFreeze <= 0) {
          setError('Please specify container type and number of units');
          return false;
        }
        break;
      case 4: // Storage & Review
        if (!formData.storageLocationId) {
          setError('Please select a storage location');
          return false;
        }
        if (availablePositions < formData.unitsToFreeze) {
          setError('Insufficient storage capacity');
          return false;
        }
        break;
      default:
        return true;
    }
    return true;
  };

  // ===== SESSION MANAGEMENT =====
  const generatePreview = () => {
    const selectedProtocol = protocols.find(p => p.id === formData.protocolId);
    const selectedStorage = storageLayouts.find(l => l.id === formData.storageLocationId);
    
    const preview = {
      sessionId: `FS-${new Date().getFullYear()}-PREVIEW`,
      sampleType: formData.sampleType,
      protocolName: selectedProtocol?.protocolName || 'Unknown Protocol',
      batchSize: formData.unitsToFreeze,
      storageLocation: selectedStorage?.layoutName || 'Unknown Location',
      estimatedDuration: selectedProtocol?.steps.reduce((total, step) => total + step.duration, 0) || 0,
      unitsToGenerate: formData.unitsToFreeze,
      containerType: formData.containerType,
      totalVolume: formData.volumeCollected,
      volumePerUnit: formData.volumePerUnit,
      dilutionRatio: formData.dilutionRatio,
      cryoprotectant: formData.cryoprotectant,
      extender: formData.extender,
      qualityExpectation: selectedProtocol?.expectedOutcome.qualityScore || 8,
      successRateExpectation: selectedProtocol?.expectedOutcome.survivalRate || 85
    };
    
    setPreviewData(preview);
  };

  const createFreezingSession = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate final form
      if (!validateCurrentStep()) {
        return;
      }

      // Create freezing session
      const sessionData = {
        sessionDate: formData.sessionDate,
        technicianId: formData.technicianId,
        sampleType: formData.sampleType,
        protocolId: formData.protocolId,
        batchSize: formData.unitsToFreeze,
        parentAnimalIds: formData.parentAnimalIds,
        storageLocationId: formData.storageLocationId,
        freezingDetails: {
          volumeCollected: formData.volumeCollected,
          dilutionRatio: formData.dilutionRatio,
          finalVolume: formData.volumeCollected * parseFloat(formData.dilutionRatio.split(':')[1] || '1'),
          cryoprotectant: formData.cryoprotectant,
          extender: formData.extender,
          freezingMethod: 'controlled_rate' as const,
          finalTemperature: -196
        },
        containerDetails: {
          containerType: formData.containerType,
          volumePerUnit: formData.volumePerUnit,
          unitsToFreeze: formData.unitsToFreeze,
          batchCount: 1
        },
        notes: formData.notes
      };

      const createdSession = await biobankIntegrationService.createFreezingSession(sessionData);
      
      // Generate individual units
      const units = await biobankIntegrationService.generateBatchUnits(
        createdSession.sessionId, 
        formData.unitsToFreeze
      );
      
      // Assign storage locations
      const unitIds = units.map(unit => unit.unitId);
      await biobankIntegrationService.assignStorageLocation(unitIds, formData.storageLocationId);
      
      // Integrate with Sample Management
      await biobankIntegrationService.integrateWithSampleManagement(
        createdSession.sessionId,
        ['SMPL-2025-AUTO'] // Would be actual sample IDs
      );
      
      // Send notifications
      await biobankIntegrationService.notifyModules('freezing_session_created', {
        sessionId: createdSession.sessionId,
        sampleType: formData.sampleType,
        unitsGenerated: formData.unitsToFreeze
      });

      setSuccess(`Freezing session ${createdSession.sessionId} created successfully!`);
      
      // Callback to parent component
      if (onSessionCreated) {
        onSessionCreated(createdSession);
      }
      
      // Reset form after delay
      setTimeout(() => {
        resetForm();
        onClose();
      }, 2000);
      
    } catch (error) {
      console.error('Error creating freezing session:', error);
      setError('Failed to create freezing session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      sessionDate: new Date().toISOString().split('T')[0],
      technicianId: 'current-user-id',
      sampleType: 'semen',
      protocolId: '',
      parentAnimalIds: [],
      donorId: '',
      sireId: '',
      collectionDate: new Date().toISOString().split('T')[0],
      collectionMethod: '',
      volumeCollected: 0,
      dilutionRatio: '1:1',
      cryoprotectant: '',
      extender: '',
      containerType: 'straw_0.25ml',
      volumePerUnit: 0.25,
      unitsToFreeze: 0,
      storageLocationId: '',
      notes: ''
    });
    setCurrentStep(1);
    setError(null);
    setSuccess(null);
    setPreviewData(null);
  };

  // ===== RENDER HELPERS =====
  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-6">
      {[1, 2, 3, 4].map((step) => (
        <React.Fragment key={step}>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
            currentStep >= step 
              ? 'bg-blue-600 border-blue-600 text-white' 
              : 'border-gray-300 text-gray-400'
          }`}>
            {currentStep > step ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <span className="text-sm font-medium">{step}</span>
            )}
          </div>
          {step < 4 && (
            <div className={`w-16 h-0.5 ${
              currentStep > step ? 'bg-blue-600' : 'bg-gray-300'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Sample Information</h3>
        <p className="text-sm text-gray-600">Basic information about the samples to be frozen</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sample Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sample Type *
          </label>
          <select
            value={formData.sampleType}
            onChange={(e) => handleInputChange('sampleType', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="semen">Semen</option>
            <option value="oocyte">Oocyte</option>
            <option value="embryo">Embryo</option>
            <option value="fibroblast">Fibroblast</option>
          </select>
        </div>

        {/* Collection Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Collection Date *
          </label>
          <input
            type="date"
            value={formData.collectionDate}
            onChange={(e) => handleInputChange('collectionDate', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Collection Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Collection Method
          </label>
          <input
            type="text"
            value={formData.collectionMethod}
            onChange={(e) => handleInputChange('collectionMethod', e.target.value)}
            placeholder="e.g., Artificial Vagina, Electroejaculation"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Session Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Freezing Session Date *
          </label>
          <input
            type="date"
            value={formData.sessionDate}
            onChange={(e) => handleInputChange('sessionDate', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Protocol Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Freezing Protocol *
        </label>
        
        {/* Recommended Protocols */}
        {recommendedProtocols.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Recommended for {formData.sampleType}:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recommendedProtocols.slice(0, 2).map((protocol) => (
                <div
                  key={protocol.id}
                  onClick={() => handleInputChange('protocolId', protocol.id)}
                  className={`p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.protocolId === protocol.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-900">{protocol.protocolName}</h4>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      {protocol.actualPerformance.averageQualityScore.toFixed(1)}/10
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{protocol.description}</p>
                  <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                    <span>Success: {protocol.actualPerformance.averageSurvivalRate.toFixed(1)}%</span>
                    <span>Used: {protocol.actualPerformance.usageCount} times</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Protocols Dropdown */}
        <select
          value={formData.protocolId}
          onChange={(e) => handleInputChange('protocolId', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Select a protocol...</option>
          {protocols.map((protocol) => (
            <option key={protocol.id} value={protocol.id}>
              {protocol.protocolName} (v{protocol.version}) - {protocol.actualPerformance.averageQualityScore.toFixed(1)}/10
            </option>
          ))}
        </select>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Session Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          rows={3}
          placeholder="Optional notes about this freezing session..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Freezing Details</h3>
        <p className="text-sm text-gray-600">Specify dilution, cryoprotectants, and freezing parameters</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Volume Collected */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Volume Collected (mL) *
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            value={formData.volumeCollected}
            onChange={(e) => handleInputChange('volumeCollected', parseFloat(e.target.value) || 0)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Dilution Ratio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dilution Ratio *
          </label>
          <select
            value={formData.dilutionRatio}
            onChange={(e) => handleInputChange('dilutionRatio', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="1:1">1:1 (No dilution)</option>
            <option value="1:2">1:2 (Double volume)</option>
            <option value="1:3">1:3 (Triple volume)</option>
            <option value="1:4">1:4 (Quadruple volume)</option>
          </select>
        </div>

        {/* Cryoprotectant */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cryoprotectant *
          </label>
          <select
            value={formData.cryoprotectant}
            onChange={(e) => handleInputChange('cryoprotectant', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select cryoprotectant...</option>
            <option value="Glycerol">Glycerol</option>
            <option value="DMSO">DMSO</option>
            <option value="Ethylene Glycol">Ethylene Glycol</option>
            <option value="Propylene Glycol">Propylene Glycol</option>
          </select>
        </div>

        {/* Extender */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Extender *
          </label>
          <select
            value={formData.extender}
            onChange={(e) => handleInputChange('extender', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select extender...</option>
            <option value="Egg Yolk Extender">Egg Yolk Extender</option>
            <option value="Tris-Based Extender">Tris-Based Extender</option>
            <option value="Citrate Extender">Citrate Extender</option>
            <option value="TALP Medium">TALP Medium</option>
          </select>
        </div>
      </div>

      {/* Calculated Final Volume */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Calculated Values</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-blue-700">Final Volume:</span>
            <span className="ml-2 font-medium">
              {(formData.volumeCollected * parseFloat(formData.dilutionRatio.split(':')[1] || '1')).toFixed(1)} mL
            </span>
          </div>
          <div>
            <span className="text-blue-700">Dilution Factor:</span>
            <span className="ml-2 font-medium">{formData.dilutionRatio}</span>
          </div>
          <div>
            <span className="text-blue-700">Cryoprotectant:</span>
            <span className="ml-2 font-medium">{formData.cryoprotectant || 'Not selected'}</span>
          </div>
          <div>
            <span className="text-blue-700">Extender:</span>
            <span className="ml-2 font-medium">{formData.extender || 'Not selected'}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Container & Batch Configuration</h3>
        <p className="text-sm text-gray-600">Specify container type and number of units to freeze</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Container Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Container Type *
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'straw_0.25ml', label: '0.25ml Straw', volume: 0.25 },
              { value: 'straw_0.5ml', label: '0.5ml Straw', volume: 0.5 },
              { value: 'vial_1ml', label: '1ml Vial', volume: 1.0 },
              { value: 'vial_2ml', label: '2ml Vial', volume: 2.0 }
            ].map((container) => (
              <div
                key={container.value}
                onClick={() => {
                  handleInputChange('containerType', container.value);
                  handleInputChange('volumePerUnit', container.volume);
                }}
                className={`p-3 border-2 rounded-lg cursor-pointer text-center transition-colors ${
                  formData.containerType === container.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Package className="h-6 w-6 mx-auto mb-1 text-gray-600" />
                <div className="font-medium text-sm">{container.label}</div>
                <div className="text-xs text-gray-500">{container.volume} mL</div>
              </div>
            ))}
          </div>
        </div>

        {/* Volume per Unit */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Volume per Unit (mL)
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            value={formData.volumePerUnit}
            onChange={(e) => handleInputChange('volumePerUnit', parseFloat(e.target.value) || 0)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Units to Freeze */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Units to Freeze *
          </label>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => handleInputChange('unitsToFreeze', Math.max(0, formData.unitsToFreeze - 1))}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min="0"
              value={formData.unitsToFreeze}
              onChange={(e) => handleInputChange('unitsToFreeze', parseInt(e.target.value) || 0)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              type="button"
              onClick={() => handleInputChange('unitsToFreeze', formData.unitsToFreeze + 1)}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Auto-calculate units */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Auto-calculate Units
          </label>
          <button
            type="button"
            onClick={() => {
              const finalVolume = formData.volumeCollected * parseFloat(formData.dilutionRatio.split(':')[1] || '1');
              const possibleUnits = Math.floor(finalVolume / formData.volumePerUnit);
              handleInputChange('unitsToFreeze', possibleUnits);
            }}
            className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Calculate from Volume
          </button>
        </div>
      </div>

      {/* Batch Summary */}
      <div className="bg-green-50 p-4 rounded-lg">
        <h4 className="font-medium text-green-900 mb-2">Batch Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-green-700">Container:</span>
            <span className="ml-2 font-medium">{formData.containerType.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="text-green-700">Units:</span>
            <span className="ml-2 font-medium">{formData.unitsToFreeze}</span>
          </div>
          <div>
            <span className="text-green-700">Total Volume:</span>
            <span className="ml-2 font-medium">{(formData.unitsToFreeze * formData.volumePerUnit).toFixed(1)} mL</span>
          </div>
          <div>
            <span className="text-green-700">Remaining:</span>
            <span className="ml-2 font-medium">
              {Math.max(0, (formData.volumeCollected * parseFloat(formData.dilutionRatio.split(':')[1] || '1')) - (formData.unitsToFreeze * formData.volumePerUnit)).toFixed(1)} mL
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => {
    // Generate preview when reaching step 4
    if (!previewData) {
      generatePreview();
    }

    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Storage Location & Review</h3>
          <p className="text-sm text-gray-600">Select storage location and review session details</p>
        </div>

        {/* Storage Location Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Storage Location *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {storageLayouts.map((layout) => (
              <div
                key={layout.id}
                onClick={() => handleInputChange('storageLocationId', layout.id)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  formData.storageLocationId === layout.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{layout.layoutName}</h4>
                  <MapPin className="h-4 w-4 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 mb-2">{layout.facilityLocation}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Tank: {layout.tankNumber}</span>
                  <span>Capacity: {layout.currentOccupancy.utilizationPercentage.toFixed(1)}%</span>
                </div>
                <div className="mt-2 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${layout.currentOccupancy.utilizationPercentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          {/* Storage Availability */}
          {formData.storageLocationId && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Available Positions:</span>
                <span className={`font-medium ${
                  availablePositions >= formData.unitsToFreeze ? 'text-green-600' : 'text-red-600'
                }`}>
                  {availablePositions} / {formData.unitsToFreeze} required
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Session Preview */}
        {previewData && (
          <div className="bg-gray-50 p-6 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-4 flex items-center">
              <Eye className="h-4 w-4 mr-2" />
              Session Preview
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Session ID:</span>
                <span className="ml-2 font-medium">{previewData.sessionId}</span>
              </div>
              <div>
                <span className="text-gray-600">Sample Type:</span>
                <span className="ml-2 font-medium capitalize">{previewData.sampleType}</span>
              </div>
              <div>
                <span className="text-gray-600">Protocol:</span>
                <span className="ml-2 font-medium">{previewData.protocolName}</span>
              </div>
              <div>
                <span className="text-gray-600">Units to Generate:</span>
                <span className="ml-2 font-medium">{previewData.unitsToGenerate}</span>
              </div>
              <div>
                <span className="text-gray-600">Container Type:</span>
                <span className="ml-2 font-medium">{previewData.containerType.replace('_', ' ')}</span>
              </div>
              <div>
                <span className="text-gray-600">Storage Location:</span>
                <span className="ml-2 font-medium">{previewData.storageLocation}</span>
              </div>
              <div>
                <span className="text-gray-600">Total Volume:</span>
                <span className="ml-2 font-medium">{previewData.totalVolume} mL</span>
              </div>
              <div>
                <span className="text-gray-600">Volume per Unit:</span>
                <span className="ml-2 font-medium">{previewData.volumePerUnit} mL</span>
              </div>
              <div>
                <span className="text-gray-600">Expected Quality:</span>
                <span className="ml-2 font-medium">{previewData.qualityExpectation}/10</span>
              </div>
              <div>
                <span className="text-gray-600">Expected Success:</span>
                <span className="ml-2 font-medium">{previewData.successRateExpectation}%</span>
              </div>
              <div>
                <span className="text-gray-600">Est. Duration:</span>
                <span className="ml-2 font-medium">{previewData.estimatedDuration} min</span>
              </div>
              <div>
                <span className="text-gray-600">Cryoprotectant:</span>
                <span className="ml-2 font-medium">{previewData.cryoprotectant}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Snowflake className="h-6 w-6" />
              <h2 className="text-xl font-semibold">Freezing Session Management</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              ×
            </button>
          </div>
          {renderStepIndicator()}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              {success}
            </div>
          )}

          {loading && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 flex items-center">
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Processing...
            </div>
          )}

          {/* Step Content */}
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>Step {currentStep} of 4</span>
          </div>

          <div className="flex items-center space-x-3">
            {currentStep > 1 && (
              <button
                onClick={handlePrevStep}
                disabled={loading}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </button>
            )}

            {currentStep < 4 ? (
              <button
                onClick={handleNextStep}
                disabled={loading}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            ) : (
              <button
                onClick={createFreezingSession}
                disabled={loading || !formData.storageLocationId || availablePositions < formData.unitsToFreeze}
                className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4 mr-2" />
                Create Session
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 