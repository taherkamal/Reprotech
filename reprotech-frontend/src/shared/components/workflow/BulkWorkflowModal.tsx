import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Square,
  Calendar,
  Clock,
  Users,
  FileText,
  CheckCircle,
  AlertCircle,
  X,
  Plus,
  Trash2,
  Edit,
  Copy,
  Download,
  Upload,
  Filter,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'action' | 'condition' | 'delay' | 'notification';
  module: string;
  procedure: string;
  parameters: { [key: string]: any };
  conditions?: {
    field: string;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
    value: any;
  }[];
  nextSteps?: {
    condition: 'success' | 'failure' | 'always';
    stepId: string;
  }[];
  estimatedDuration?: number; // in minutes
  requiredRole?: string;
  requiredEquipment?: string[];
  notes?: string;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'reproduction' | 'clinical' | 'laboratory' | 'nutrition' | 'management';
  species: string[];
  targetAnimals: string[];
  steps: WorkflowStep[];
  estimatedDuration: number;
  requiredStaff: number;
  successRate: number;
  costEstimate: number;
  tags: string[];
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface WorkflowExecution {
  id: string;
  templateId: string;
  templateName: string;
  animalIds: string[];
  status: 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  currentStepIndex: number;
  startTime?: string;
  endTime?: string;
  executedBy: string;
  results?: {
    stepId: string;
    status: 'completed' | 'failed' | 'skipped';
    result: any;
    notes?: string;
    duration?: number;
  }[];
  totalProgress: number; // 0-100
  estimatedCompletion?: string;
  actualDuration?: number;
  errors?: string[];
}

interface BulkWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAnimals: string[];
  animalData?: { [animalId: string]: any };
  templates?: WorkflowTemplate[];
  onExecuteWorkflow?: (templateId: string, animalIds: string[], parameters?: any) => Promise<string>;
  onCreateTemplate?: (template: Omit<WorkflowTemplate, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => Promise<string>;
  onUpdateTemplate?: (templateId: string, updates: Partial<WorkflowTemplate>) => Promise<boolean>;
  onDeleteTemplate?: (templateId: string) => Promise<boolean>;
  module?: string;
  className?: string;
}

export const BulkWorkflowModal: React.FC<BulkWorkflowModalProps> = ({
  isOpen,
  onClose,
  selectedAnimals,
  animalData = {},
  templates: providedTemplates,
  onExecuteWorkflow,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  module,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'execute' | 'create' | 'manage'>('execute');
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [newTemplate, setNewTemplate] = useState<Partial<WorkflowTemplate>>({
    name: '',
    description: '',
    category: 'reproduction',
    species: [],
    targetAnimals: [],
    steps: [],
    tags: [],
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [executionParameters, setExecutionParameters] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
      loadExecutions();
    }
  }, [isOpen, providedTemplates]);

  const loadTemplates = async () => {
    try {
      if (providedTemplates) {
        setTemplates(providedTemplates);
      } else {
        // Load mock templates
        const mockTemplates = generateMockTemplates(module);
        setTemplates(mockTemplates);
      }
    } catch (error) {
      console.error('Failed to load workflow templates:', error);
    }
  };

  const loadExecutions = async () => {
    try {
      // Load mock executions
      const mockExecutions = generateMockExecutions();
      setExecutions(mockExecutions);
    } catch (error) {
      console.error('Failed to load workflow executions:', error);
    }
  };

  const generateMockTemplates = (module?: string): WorkflowTemplate[] => {
    const baseTemplates: WorkflowTemplate[] = [
      {
        id: 'tmpl_reproduction_standard',
        name: 'Standard Reproduction Protocol',
        description: 'Complete reproduction workflow including heat detection, insemination, and pregnancy check',
        category: 'reproduction',
        species: ['BOVINE', 'CAMEL'],
        targetAnimals: [],
        steps: [
          {
            id: 'step_1',
            name: 'Heat Detection',
            type: 'action',
            module: 'breeding',
            procedure: 'heat_detection',
            parameters: { method: 'visual', frequency: '6h' },
            estimatedDuration: 15,
            requiredRole: 'technician'
          },
          {
            id: 'step_2',
            name: 'AI Service',
            type: 'action',
            module: 'breeding',
            procedure: 'artificial_insemination',
            parameters: { timing: 'optimal' },
            estimatedDuration: 30,
            requiredRole: 'veterinarian'
          },
          {
            id: 'step_3',
            name: 'Pregnancy Check',
            type: 'action',
            module: 'ultrasound',
            procedure: 'pregnancy_diagnosis',
            parameters: { method: 'ultrasound', delay_days: 30 },
            estimatedDuration: 20,
            requiredRole: 'veterinarian'
          }
        ],
        estimatedDuration: 65,
        requiredStaff: 2,
        successRate: 0.78,
        costEstimate: 350,
        tags: ['breeding', 'standard', 'ai'],
        isActive: true,
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1
      },
      {
        id: 'tmpl_clinical_health_check',
        name: 'Comprehensive Health Check',
        description: 'Complete health assessment including physical exam, blood work, and vaccinations',
        category: 'clinical',
        species: ['BOVINE', 'CAMEL', 'EQUINE'],
        targetAnimals: [],
        steps: [
          {
            id: 'step_1',
            name: 'Physical Examination',
            type: 'action',
            module: 'clinical-hub',
            procedure: 'physical_exam',
            parameters: { comprehensive: true },
            estimatedDuration: 25,
            requiredRole: 'veterinarian'
          },
          {
            id: 'step_2',
            name: 'Blood Sample',
            type: 'action',
            module: 'laboratory',
            procedure: 'blood_collection',
            parameters: { tests: ['CBC', 'biochemistry'] },
            estimatedDuration: 15,
            requiredRole: 'technician'
          },
          {
            id: 'step_3',
            name: 'Vaccination Update',
            type: 'action',
            module: 'vaccinations',
            procedure: 'vaccination_check',
            parameters: { update_required: true },
            estimatedDuration: 20,
            requiredRole: 'veterinarian'
          }
        ],
        estimatedDuration: 60,
        requiredStaff: 2,
        successRate: 0.95,
        costEstimate: 180,
        tags: ['health', 'preventive', 'vaccination'],
        isActive: true,
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1
      },
      {
        id: 'tmpl_lab_genetic_testing',
        name: 'Genetic Testing Protocol',
        description: 'Complete genetic analysis including sample collection, DNA extraction, and SNP analysis',
        category: 'laboratory',
        species: ['BOVINE', 'CAMEL', 'EQUINE', 'OVINE'],
        targetAnimals: [],
        steps: [
          {
            id: 'step_1',
            name: 'Sample Collection',
            type: 'action',
            module: 'sample-management',
            procedure: 'tissue_collection',
            parameters: { type: 'hair_follicle', quantity: 20 },
            estimatedDuration: 10,
            requiredRole: 'technician'
          },
          {
            id: 'step_2',
            name: 'DNA Extraction',
            type: 'action',
            module: 'laboratory',
            procedure: 'dna_extraction',
            parameters: { method: 'commercial_kit' },
            estimatedDuration: 120,
            requiredRole: 'lab_technician'
          },
          {
            id: 'step_3',
            name: 'SNP Analysis',
            type: 'action',
            module: 'genomic-intelligence',
            procedure: 'snp_genotyping',
            parameters: { panel: 'standard_50k' },
            estimatedDuration: 240,
            requiredRole: 'lab_technician'
          }
        ],
        estimatedDuration: 370,
        requiredStaff: 2,
        successRate: 0.92,
        costEstimate: 250,
        tags: ['genetics', 'snp', 'genomics'],
        isActive: true,
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1
      }
    ];

    // Filter by module if specified
    if (module) {
      return baseTemplates.filter(template => 
        template.steps.some(step => step.module === module) ||
        template.category === module
      );
    }

    return baseTemplates;
  };

  const generateMockExecutions = (): WorkflowExecution[] => {
    return [
      {
        id: 'exec_1',
        templateId: 'tmpl_reproduction_standard',
        templateName: 'Standard Reproduction Protocol',
        animalIds: ['animal_1', 'animal_2'],
        status: 'running',
        currentStepIndex: 1,
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        executedBy: 'current_user',
        totalProgress: 45,
        estimatedCompletion: new Date(Date.now() + 30 * 60 * 1000).toISOString()
      },
      {
        id: 'exec_2',
        templateId: 'tmpl_clinical_health_check',
        templateName: 'Comprehensive Health Check',
        animalIds: ['animal_3', 'animal_4', 'animal_5'],
        status: 'completed',
        currentStepIndex: 3,
        startTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        executedBy: 'dr_smith',
        totalProgress: 100,
        actualDuration: 180
      }
    ];
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = filterCategory === 'all' || template.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleExecuteWorkflow = async () => {
    if (!selectedTemplate || selectedAnimals.length === 0) {
      return;
    }

    setLoading(true);
    try {
      if (onExecuteWorkflow) {
        const executionId = await onExecuteWorkflow(selectedTemplate, selectedAnimals, executionParameters);
        
        // Add to local executions for immediate feedback
        const template = templates.find(t => t.id === selectedTemplate);
        if (template) {
          const newExecution: WorkflowExecution = {
            id: executionId,
            templateId: selectedTemplate,
            templateName: template.name,
            animalIds: selectedAnimals,
            status: 'pending',
            currentStepIndex: 0,
            startTime: new Date().toISOString(),
            executedBy: 'current_user',
            totalProgress: 0
          };
          
          setExecutions(prev => [newExecution, ...prev]);
        }
      }
      
      // Close modal on successful execution
      onClose();
    } catch (error) {
      console.error('Failed to execute workflow:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async () => {
    if (!newTemplate.name || !newTemplate.description || newTemplate.steps.length === 0) {
      return;
    }

    setLoading(true);
    try {
      if (onCreateTemplate) {
        const templateId = await onCreateTemplate(newTemplate as Omit<WorkflowTemplate, 'id' | 'createdAt' | 'updatedAt' | 'version'>);
        
        // Add to local templates
        const createdTemplate: WorkflowTemplate = {
          ...newTemplate as WorkflowTemplate,
          id: templateId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1
        };
        
        setTemplates(prev => [createdTemplate, ...prev]);
        
        // Reset form
        setNewTemplate({
          name: '',
          description: '',
          category: 'reproduction',
          species: [],
          targetAnimals: [],
          steps: [],
          tags: [],
          isActive: true
        });
        
        setActiveTab('execute');
      }
    } catch (error) {
      console.error('Failed to create template:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: WorkflowExecution['status']) => {
    switch (status) {
      case 'running':
        return <Play className="h-4 w-4 text-blue-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <Square className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: WorkflowExecution['status']) => {
    switch (status) {
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`bg-white rounded-lg shadow-xl max-w-6xl max-h-[90vh] w-full mx-4 overflow-hidden ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Bulk Workflow Management</h2>
            <p className="text-sm text-gray-600">
              {selectedAnimals.length} animal{selectedAnimals.length !== 1 ? 's' : ''} selected
            </p>
          </div>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('execute')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'execute'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Play className="h-4 w-4 inline mr-2" />
              Execute Workflow
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'create'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Plus className="h-4 w-4 inline mr-2" />
              Create Template
            </button>
            <button
              onClick={() => setActiveTab('manage')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'manage'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FileText className="h-4 w-4 inline mr-2" />
              Manage Templates
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'execute' && (
            <div className="space-y-6">
              {/* Template Selection */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Select Workflow Template</h3>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search templates..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="all">All Categories</option>
                      <option value="reproduction">Reproduction</option>
                      <option value="clinical">Clinical</option>
                      <option value="laboratory">Laboratory</option>
                      <option value="nutrition">Nutrition</option>
                      <option value="management">Management</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        selectedTemplate === template.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{template.name}</h4>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {template.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{template.steps.length} steps</span>
                        <span>{template.estimatedDuration} min</span>
                        <span>{(template.successRate * 100).toFixed(0)}% success</span>
                        <span>${template.costEstimate}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {template.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Execution Parameters */}
              {selectedTemplate && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Execution Parameters</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Time
                        </label>
                        <input
                          type="datetime-local"
                          value={executionParameters.startTime || ''}
                          onChange={(e) => setExecutionParameters(prev => ({ ...prev, startTime: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Priority
                        </label>
                        <select
                          value={executionParameters.priority || 'medium'}
                          onChange={(e) => setExecutionParameters(prev => ({ ...prev, priority: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                    </div>
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes
                      </label>
                      <textarea
                        value={executionParameters.notes || ''}
                        onChange={(e) => setExecutionParameters(prev => ({ ...prev, notes: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Optional execution notes..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Active Executions */}
              {executions.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Active Executions</h3>
                  <div className="space-y-3">
                    {executions.slice(0, 3).map((execution) => (
                      <div key={execution.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(execution.status)}
                            <h4 className="font-medium text-gray-900">{execution.templateName}</h4>
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(execution.status)}`}>
                              {execution.status}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500">
                            {execution.animalIds.length} animals
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${execution.totalProgress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>Step {execution.currentStepIndex + 1} of {templates.find(t => t.id === execution.templateId)?.steps.length || 0}</span>
                          <span>{execution.totalProgress}% complete</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'create' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Create New Workflow Template</h3>
              
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={newTemplate.name || ''}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter template name..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={newTemplate.category || 'reproduction'}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, category: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="reproduction">Reproduction</option>
                    <option value="clinical">Clinical</option>
                    <option value="laboratory">Laboratory</option>
                    <option value="nutrition">Nutrition</option>
                    <option value="management">Management</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newTemplate.description || ''}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Describe the workflow template..."
                />
              </div>

              {/* Steps Configuration */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-md font-medium text-gray-900">Workflow Steps</h4>
                  <Button
                    onClick={() => {
                      const newStep: WorkflowStep = {
                        id: `step_${Date.now()}`,
                        name: 'New Step',
                        type: 'action',
                        module: 'breeding',
                        procedure: '',
                        parameters: {},
                        estimatedDuration: 15
                      };
                      setNewTemplate(prev => ({
                        ...prev,
                        steps: [...(prev.steps || []), newStep]
                      }));
                    }}
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Step
                  </Button>
                </div>

                <div className="space-y-3">
                  {(newTemplate.steps || []).map((step, index) => (
                    <div key={step.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-900">Step {index + 1}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setNewTemplate(prev => ({
                              ...prev,
                              steps: prev.steps?.filter(s => s.id !== step.id) || []
                            }));
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Step Name
                          </label>
                          <input
                            type="text"
                            value={step.name}
                            onChange={(e) => {
                              const updatedSteps = (newTemplate.steps || []).map(s =>
                                s.id === step.id ? { ...s, name: e.target.value } : s
                              );
                              setNewTemplate(prev => ({ ...prev, steps: updatedSteps }));
                            }}
                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Module
                          </label>
                          <select
                            value={step.module}
                            onChange={(e) => {
                              const updatedSteps = (newTemplate.steps || []).map(s =>
                                s.id === step.id ? { ...s, module: e.target.value } : s
                              );
                              setNewTemplate(prev => ({ ...prev, steps: updatedSteps }));
                            }}
                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="breeding">Breeding</option>
                            <option value="clinical-hub">Clinical Hub</option>
                            <option value="laboratory">Laboratory</option>
                            <option value="ultrasound">Ultrasound</option>
                            <option value="sample-management">Sample Management</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Duration (min)
                          </label>
                          <input
                            type="number"
                            value={step.estimatedDuration || 15}
                            onChange={(e) => {
                              const updatedSteps = (newTemplate.steps || []).map(s =>
                                s.id === step.id ? { ...s, estimatedDuration: parseInt(e.target.value) } : s
                              );
                              setNewTemplate(prev => ({ ...prev, steps: updatedSteps }));
                            }}
                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'manage' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Manage Workflow Templates</h3>
              
              <div className="space-y-4">
                {templates.map((template) => (
                  <div key={template.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium text-gray-900">{template.name}</h4>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {template.isActive ? 'Active' : 'Inactive'}
                          </span>
                          <span className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            v{template.version}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>{template.steps.length} steps</span>
                          <span>{template.estimatedDuration} min</span>
                          <span>{(template.successRate * 100).toFixed(0)}% success</span>
                          <span>${template.costEstimate}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-500">
            {activeTab === 'execute' && selectedTemplate && (
              <>
                Selected: {templates.find(t => t.id === selectedTemplate)?.name} • 
                {selectedAnimals.length} animal{selectedAnimals.length !== 1 ? 's' : ''}
              </>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            
            {activeTab === 'execute' && (
              <Button
                onClick={handleExecuteWorkflow}
                disabled={!selectedTemplate || selectedAnimals.length === 0 || loading}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {loading ? <LoadingSpinner /> : 'Execute Workflow'}
              </Button>
            )}
            
            {activeTab === 'create' && (
              <Button
                onClick={handleCreateTemplate}
                disabled={!newTemplate.name || !newTemplate.description || (newTemplate.steps?.length || 0) === 0 || loading}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {loading ? <LoadingSpinner /> : 'Create Template'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 
