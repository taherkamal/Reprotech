import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Trash2, 
  Settings, 
  Workflow, 
  Save, 
  X,
  ChevronDown,
  ChevronRight,
  Edit,
  Copy,
  CheckCircle,
  AlertTriangle,
  Clock,
  User,
  Calendar,
  Target,
  Filter,
  Eye
} from 'lucide-react';

// Define unified types for the shared component
export interface WorkflowTemplateCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (template: Omit<WorkflowTemplate, 'id'>) => void;
  editingTemplate?: WorkflowTemplate;
  // Optional props for different implementations
  mode?: 'basic' | 'advanced'; // determines UI complexity
  showGenomicIntegration?: boolean;
  showConditions?: boolean;
  showActions?: boolean;
}

interface WorkflowTemplate {
  id?: string;
  name: string;
  description: string;
  category: 'DONOR_COMPLETE' | 'RECIPIENT_SYNC' | 'BREEDING_CYCLE' | 'CUSTOM';
  applicableRoles: string[];
  applicableSpecies: string[];
  steps: WorkflowStep[];
  startingStep: string;
  maxDuration: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  autoStart: boolean;
  expectedSuccessRate: number;
  averageDuration: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  version: string;
  isActive: boolean;
  usageCount: number;
  successCount: number;
}

interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  stepType: 'EXAM' | 'INJECTION' | 'PROCEDURE' | 'WAIT' | 'DECISION' | 'NOTIFICATION';
  order: number;
  estimatedDuration: number;
  isManualStep: boolean;
  displayInDashboard: boolean;
  notificationRequired: boolean;
  // Advanced features
  conditions?: WorkflowCondition[];
  onStartActions?: WorkflowAction[];
  onSuccessActions?: WorkflowAction[];
  onFailureActions?: WorkflowAction[];
  // Simplified features
  module?: string;
  injection?: string;
  rescheduleUltrasound?: number;
}

interface WorkflowCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
  logicalOperator?: 'AND' | 'OR';
}

interface WorkflowAction {
  id: string;
  type: string;
  targetModule: string;
  parameters: Record<string, any>;
}

interface StepBuilderState {
  step: Partial<WorkflowStep>;
  isEditing: boolean;
  editingIndex: number;
}

export const WorkflowTemplateCreator: React.FC<WorkflowTemplateCreatorProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTemplate,
  mode = 'basic',
  showGenomicIntegration = false,
  showConditions = false,
  showActions = false
}) => {
  // Form state for workflow template
  const [templateData, setTemplateData] = useState<Omit<WorkflowTemplate, 'id'>>({
    name: editingTemplate?.name || '',
    description: editingTemplate?.description || '',
    category: editingTemplate?.category || 'CUSTOM',
    applicableRoles: editingTemplate?.applicableRoles || ['ALL'],
    applicableSpecies: editingTemplate?.applicableSpecies || ['ALL'],
    steps: editingTemplate?.steps || [],
    startingStep: editingTemplate?.startingStep || '',
    maxDuration: editingTemplate?.maxDuration || 21,
    priority: editingTemplate?.priority || 'MEDIUM',
    autoStart: editingTemplate?.autoStart || false,
    expectedSuccessRate: editingTemplate?.expectedSuccessRate || 80,
    averageDuration: editingTemplate?.averageDuration || 14,
    createdBy: editingTemplate?.createdBy || 'Current User',
    createdAt: editingTemplate.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: editingTemplate?.version || '1.0',
    isActive: editingTemplate?.isActive !== undefined ? editingTemplate.isActive : true,
    usageCount: editingTemplate?.usageCount || 0,
    successCount: editingTemplate?.successCount || 0
  });

  const [currentStep, setCurrentStep] = useState<Partial<WorkflowStep>>({
    name: '',
    description: '',
    stepType: 'EXAM',
    order: templateData.steps.length + 1,
    estimatedDuration: 1,
    isManualStep: false,
    displayInDashboard: true,
    notificationRequired: false,
    conditions: [],
    onStartActions: [],
    onSuccessActions: [],
    onFailureActions: []
  });

  const [stepBuilder, setStepBuilder] = useState<StepBuilderState>({
    step: {},
    isEditing: false,
    editingIndex: -1
  });

  const [showStepForm, setShowStepForm] = useState(false);
  const [editingStepIndex, setEditingStepIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'steps' | 'conditions' | 'review'>('basic');

  // Configuration options
  const speciesOptions = ['ALL', 'CAMEL', 'BOVINE', 'EQUINE', 'OVINE', 'CAPRINE'];
  const roleOptions = ['ALL', 'DONOR', 'RECIPIENT', 'BREEDING'];
  const stepTypes = ['EXAM', 'INJECTION', 'PROCEDURE', 'WAIT', 'DECISION', 'NOTIFICATION'];
  const actionTypes = ['SCHEDULE_EXAM', 'SCHEDULE_INJECTION', 'SCHEDULE_PROCEDURE', 'UPDATE_STATUS', 'NOTIFY', 'WAIT_DAYS'];
  const targetModules = ['CALENDAR', 'INJECTION', 'ET', 'OPU', 'ULTRASOUND', 'INTERNAL'];
  const conditionFields = [
    'follicle_count', 'cl_presence', 'pregnancy_status', 'estrus_cycle', 
    'hormone_level', 'body_condition', 'age_months', 'last_breeding_days',
    'response_score', 'embryo_count', 'oocyte_count'
  ];
  const conditionOperators = ['>', '<', '>=', '<=', '==', '!=', 'contains', 'not_contains'];

  // Common injection medications (for simplified mode)
  const commonInjections = [
    'GnRH - 100μg',
    'FSH - 5ml',
    'PGF2α - 5ml',
    'Estradiol - 1mg',
    'hCG - 1500IU',
    'PMSG - 1000IU',
    'Oxytocin - 20IU',
    'Custom Injection'
  ];

  // Available modules for simplified mode
  const availableModules = [
    { 
      value: 'ULTRASONOGRAPHY', 
      label: 'Ultrasonography Exam', 
      icon: '🔬',
      description: 'Main examination module - assigns ultrasound scan',
      defaultReschedule: 7
    },
    { 
      value: 'BREEDING', 
      label: 'Breeding Assignment', 
      icon: '🐄',
      description: 'Assigns animal for breeding procedure',
      defaultReschedule: 1
    },
    { 
      value: 'FLUSHING', 
      label: 'Embryo Flushing', 
      icon: '🧬',
      description: 'Assigns animal for embryo collection',
      defaultReschedule: 7
    },
    { 
      value: 'OPU', 
      label: 'Ovum Pick-up (OPU)', 
      icon: '🥚',
      description: 'Assigns animal for oocyte collection',
      defaultReschedule: 3
    },
    { 
      value: 'INJECTION_ONLY', 
      label: 'Injection Only', 
      icon: '💉',
      description: 'Only assigns injection for today',
      defaultReschedule: 1
    }
  ];

  // Initialize template for editing
  useEffect(() => {
    if (editingTemplate) {
      setTemplateData({
        name: editingTemplate.name,
        description: editingTemplate.description,
        category: editingTemplate.category,
        applicableRoles: editingTemplate.applicableRoles,
        applicableSpecies: editingTemplate.applicableSpecies,
        steps: editingTemplate.steps,
        startingStep: editingTemplate.startingStep,
        maxDuration: editingTemplate.maxDuration,
        priority: editingTemplate.priority,
        autoStart: editingTemplate.autoStart,
        expectedSuccessRate: editingTemplate.expectedSuccessRate,
        averageDuration: editingTemplate.averageDuration,
        createdBy: editingTemplate.createdBy,
        createdAt: editingTemplate.createdAt,
        updatedAt: new Date().toISOString(),
        version: editingTemplate.version,
        isActive: editingTemplate.isActive,
        usageCount: editingTemplate.usageCount,
        successCount: editingTemplate.successCount
      });
    }
  }, [editingTemplate]);

  // Template management functions
  const updateTemplate = (field: keyof typeof templateData, value: any) => {
    setTemplateData(prev => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString()
    }));
  };

  const updateStep = (field: keyof WorkflowStep, value: any) => {
    setCurrentStep(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveStep = () => {
    if (!currentStep.name || !currentStep.description) {
      alert('Please fill in all required fields');
      return;
    }

    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      name: currentStep.name || '',
      description: currentStep.description || '',
      stepType: currentStep.stepType || 'EXAM',
      order: currentStep.order || templateData.steps.length + 1,
      estimatedDuration: currentStep.estimatedDuration || 1,
      isManualStep: currentStep.isManualStep || false,
      displayInDashboard: currentStep.displayInDashboard || true,
      notificationRequired: currentStep.notificationRequired || false,
      conditions: currentStep.conditions || [],
      onStartActions: currentStep.onStartActions || [],
      onSuccessActions: currentStep.onSuccessActions || [],
      onFailureActions: currentStep.onFailureActions || [],
      module: currentStep.module,
      injection: currentStep.injection,
      rescheduleUltrasound: currentStep.rescheduleUltrasound
    };

    if (editingStepIndex !== null) {
      // Edit existing step
      const updatedSteps = [...templateData.steps];
      updatedSteps[editingStepIndex] = newStep;
      updateTemplate('steps', updatedSteps);
    } else {
      // Add new step
      updateTemplate('steps', [...templateData.steps, newStep]);
    }

    // Reset form
    setCurrentStep({
      name: '',
      description: '',
      stepType: 'EXAM',
      order: templateData.steps.length + 2,
      estimatedDuration: 1,
      isManualStep: false,
      displayInDashboard: true,
      notificationRequired: false,
      conditions: [],
      onStartActions: [],
      onSuccessActions: [],
      onFailureActions: []
    });
    setShowStepForm(false);
    setEditingStepIndex(null);
  };

  const editStep = (index: number) => {
    const step = templateData.steps[index];
    setCurrentStep(step);
    setEditingStepIndex(index);
    setShowStepForm(true);
  };

  const removeStep = (index: number) => {
    const updatedSteps = templateData.steps.filter((_, i) => i !== index);
    updateTemplate('steps', updatedSteps);
  };

  const handleSave = () => {
    if (!templateData.name || !templateData.description) {
      alert('Please fill in all required fields');
      return;
    }

    if (templateData.steps.length === 0) {
      alert('Please add at least one step to the workflow');
      return;
    }

    onSave(templateData);
  };

  // Condition management functions (for advanced mode)
  const addCondition = (targetArray: WorkflowCondition[], setTargetArray: (conditions: WorkflowCondition[]) => void) => {
    const newCondition: WorkflowCondition = {
      id: `condition-${Date.now()}`,
      field: 'follicle_count',
      operator: '>',
      value: '0',
      logicalOperator: 'AND'
    };
    setTargetArray([...targetArray, newCondition]);
  };

  const updateCondition = (
    targetArray: WorkflowCondition[], 
    setTargetArray: (conditions: WorkflowCondition[]) => void,
    index: number, 
    field: keyof WorkflowCondition, 
    value: any
  ) => {
    const updatedConditions = [...targetArray];
    updatedConditions[index] = { ...updatedConditions[index], [field]: value };
    setTargetArray(updatedConditions);
  };

  const removeCondition = (targetArray: WorkflowCondition[], setTargetArray: (conditions: WorkflowCondition[]) => void, index: number) => {
    setTargetArray(targetArray.filter((_, i) => i !== index));
  };

  // Action management functions (for advanced mode)
  const addAction = (targetArray: WorkflowAction[], setTargetArray: (actions: WorkflowAction[]) => void) => {
    const newAction: WorkflowAction = {
      id: `action-${Date.now()}`,
      type: 'SCHEDULE_EXAM',
      targetModule: 'ULTRASOUND',
      parameters: {}
    };
    setTargetArray([...targetArray, newAction]);
  };

  const updateAction = (
    targetArray: WorkflowAction[], 
    setTargetArray: (actions: WorkflowAction[]) => void,
    index: number, 
    field: keyof WorkflowAction, 
    value: any
  ) => {
    const updatedActions = [...targetArray];
    updatedActions[index] = { ...updatedActions[index], [field]: value };
    setTargetArray(updatedActions);
  };

  const removeAction = (targetArray: WorkflowAction[], setTargetArray: (actions: WorkflowAction[]) => void, index: number) => {
    setTargetArray(targetArray.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-5/6 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-2 rounded-lg">
              <Workflow className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {mode === 'advanced' ? 'Advanced' : 'Workflow Template'} Creator
              </h2>
              <p className="text-sm text-gray-600">
                {editingTemplate ? 'Edit existing template' : 'Create new workflow template'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tab Navigation (for advanced mode) */}
        {mode === 'advanced' && (
          <div className="px-6 py-4 border-b border-gray-200">
            <nav className="flex space-x-8">
              {(['basic', 'steps', 'conditions', 'review'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Basic Information */}
          {(mode === 'basic' || activeTab === 'basic') && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={templateData.name}
                    onChange={(e) => updateTemplate('name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Camel Superovulation Protocol"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={templateData.category}
                    onChange={(e) => updateTemplate('category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="DONOR_COMPLETE">Donor Complete</option>
                    <option value="RECIPIENT_SYNC">Recipient Sync</option>
                    <option value="BREEDING_CYCLE">Breeding Cycle</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={templateData.description}
                  onChange={(e) => updateTemplate('description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe the workflow template..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Applicable Species
                  </label>
                  <select
                    multiple
                    value={templateData.applicableSpecies}
                    onChange={(e) => updateTemplate('applicableSpecies', Array.from(e.target.selectedOptions, option => option.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {speciesOptions.map(species => (
                      <option key={species} value={species}>{species}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Applicable Roles
                  </label>
                  <select
                    multiple
                    value={templateData.applicableRoles}
                    onChange={(e) => updateTemplate('applicableRoles', Array.from(e.target.selectedOptions, option => option.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {roleOptions.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Duration (days)
                  </label>
                  <input
                    type="number"
                    value={templateData.maxDuration}
                    onChange={(e) => updateTemplate('maxDuration', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={templateData.priority}
                    onChange={(e) => updateTemplate('priority', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Success Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={templateData.expectedSuccessRate}
                    onChange={(e) => updateTemplate('expectedSuccessRate', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={templateData.autoStart}
                    onChange={(e) => updateTemplate('autoStart', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Auto-start workflow</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={templateData.isActive}
                    onChange={(e) => updateTemplate('isActive', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Active template</span>
                </label>
              </div>
            </div>
          )}

          {/* Steps Management */}
          {(mode === 'basic' || activeTab === 'steps') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Workflow Steps</h3>
                <button
                  onClick={() => setShowStepForm(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Step</span>
                </button>
              </div>

              {/* Steps List */}
              <div className="space-y-3">
                {templateData.steps.map((step, index) => (
                  <div key={step.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-medium">
                          {step.order}
                        </span>
                        <div>
                          <h4 className="font-medium text-gray-900">{step.name}</h4>
                          <p className="text-sm text-gray-600">{step.description}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                              {step.stepType}
                            </span>
                            <span className="text-xs text-gray-500">
                              ~{step.estimatedDuration} day(s)
                            </span>
                            {step.module && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                {step.module}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => editStep(index)}
                          className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => removeStep(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Step Creation Form */}
              {showStepForm && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    {editingStepIndex !== null ? 'Edit Step' : 'Add New Step'}
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Step Name *
                        </label>
                        <input
                          type="text"
                          value={currentStep.name || ''}
                          onChange={(e) => updateStep('name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., Initial Ultrasound"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Step Type
                        </label>
                        <select
                          value={currentStep.stepType || 'EXAM'}
                          onChange={(e) => updateStep('stepType', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {stepTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={currentStep.description || ''}
                        onChange={(e) => updateStep('description', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Describe what happens in this step..."
                      />
                    </div>

                    {/* Simplified Step Configuration (for basic mode) */}
                    {mode === 'basic' && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Target Module
                          </label>
                          <select
                            value={currentStep.module || ''}
                            onChange={(e) => updateStep('module', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Module</option>
                            {availableModules.map(module => (
                              <option key={module.value} value={module.value}>
                                {module.icon} {module.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Injection (Optional)
                          </label>
                          <select
                            value={currentStep.injection || ''}
                            onChange={(e) => updateStep('injection', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">No Injection</option>
                            {commonInjections.map(injection => (
                              <option key={injection} value={injection}>{injection}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Reschedule Ultrasound After (days)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={currentStep.rescheduleUltrasound || 7}
                            onChange={(e) => updateStep('rescheduleUltrasound', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Duration (days)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={currentStep.estimatedDuration || 1}
                          onChange={(e) => updateStep('estimatedDuration', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Step Order
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={currentStep.order || templateData.steps.length + 1}
                          onChange={(e) => updateStep('order', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={currentStep.isManualStep || false}
                          onChange={(e) => updateStep('isManualStep', e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm font-medium text-gray-700">Manual step</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={currentStep.displayInDashboard || false}
                          onChange={(e) => updateStep('displayInDashboard', e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm font-medium text-gray-700">Show in dashboard</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={currentStep.notificationRequired || false}
                          onChange={(e) => updateStep('notificationRequired', e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm font-medium text-gray-700">Notification required</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      onClick={() => {
                        setShowStepForm(false);
                        setEditingStepIndex(null);
                        setCurrentStep({
                          name: '',
                          description: '',
                          stepType: 'EXAM',
                          order: templateData.steps.length + 1,
                          estimatedDuration: 1,
                          isManualStep: false,
                          displayInDashboard: true,
                          notificationRequired: false
                        });
                      }}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveStep}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      {editingStepIndex !== null ? 'Update Step' : 'Add Step'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Conditions Tab (Advanced Mode Only) */}
          {mode === 'advanced' && activeTab === 'conditions' && showConditions && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Workflow Conditions</h3>
                <p className="text-gray-600 mb-6">
                  Define conditions that must be met for workflow steps to execute.
                </p>
                
                {/* Condition management UI would go here */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <p className="text-gray-600 text-center">
                    Condition management interface - Advanced feature
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Review Tab (Advanced Mode Only) */}
          {mode === 'advanced' && activeTab === 'review' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Template</h3>
              
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Template Information</h4>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Name:</dt>
                        <dd className="text-gray-900">{templateData.name}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Category:</dt>
                        <dd className="text-gray-900">{templateData.category}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Duration:</dt>
                        <dd className="text-gray-900">{templateData.maxDuration} days</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Success Rate:</dt>
                        <dd className="text-gray-900">{templateData.expectedSuccessRate}%</dd>
                      </div>
                    </dl>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Workflow Steps</h4>
                    <div className="space-y-2">
                      {templateData.steps.map((step, index) => (
                        <div key={step.id} className="flex items-center space-x-2 text-sm">
                          <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs">
                            {index + 1}
                          </span>
                          <span className="text-gray-900">{step.name}</span>
                          <span className="text-gray-500">({step.estimatedDuration}d)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {templateData.steps.length} steps • {templateData.maxDuration} days duration
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>{editingTemplate ? 'Update' : 'Create'} Template</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowTemplateCreator; 