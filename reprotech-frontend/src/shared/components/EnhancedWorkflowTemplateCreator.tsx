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
  Brain,
  BarChart3,
  Dna,
  TrendingUp,
  Target,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Filter,
  Sliders,
  Eye,
  Download,
  Upload
} from 'lucide-react';

// Import shared types
// Import types from the workflow types file instead
// Removed reproduction-hub import - using local types
interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  steps: WorkflowStep[];
}

interface WorkflowStep {
  id: string;
  name: string;
  type: string;
  module: string;
  procedure: string;
  parameters: any;
}

interface WorkflowAction {
  id: string;
  name: string;
  type: string;
}

// Enhanced workflow template creator props
export interface EnhancedWorkflowTemplateCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (template: Omit<WorkflowTemplate, 'id'>) => void;
  editingTemplate?: WorkflowTemplate;
  // Enhanced features
  enableGenomicIntegration?: boolean;
  enableAIRecommendations?: boolean;
  enableAdvancedAnalytics?: boolean;
  availableAnimals?: GenomicAnimalProfile[];
  onAnimalSelection?: (animalIds: string[]) => void;
}

// Enhanced types for genomic integration
interface GenomicAnimalProfile {
  id: string;
  name: string;
  internalNumber: string;
  species: string;
  breed: string;
  genomicProfile: {
    breedingValue: number;
    inbreedingCoefficient: number;
    parentalLineage: string[];
    geneticMarkers: string[];
    qualityScore: number;
    reproductiveHistory: {
      totalOffspring: number;
      successRate: number;
      averageGestation: number;
    };
  };
}

interface GenomicWorkflowRecommendation {
  id: string;
  title: string;
  description: string;
  confidence: number;
  suitabilityScore: number;
  targetAnimals: string[];
  optimizations: {
    timing: string;
    protocols: string[];
    expectedOutcome: string;
  };
  genomicInsights: {
    compatibilityScore: number;
    diversityImpact: number;
    riskFactors: string[];
    recommendations: string[];
  };
}

interface CustomizationConfig {
  genomicOptimization: boolean;
  historicalDataIntegration: boolean;
  aiRecommendations: boolean;
  riskAssessment: boolean;
  performancePrediction: boolean;
  customProtocols: boolean;
}

interface AnalysisProgress {
  current: number;
  total: number;
  stage: string;
  message: string;
}

export const EnhancedWorkflowTemplateCreator: React.FC<EnhancedWorkflowTemplateCreatorProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTemplate,
  enableGenomicIntegration = false,
  enableAIRecommendations = false,
  enableAdvancedAnalytics = false,
  availableAnimals = [],
  onAnimalSelection
}) => {
  // Core workflow template state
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
    createdAt: editingTemplate?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: editingTemplate?.version || '1.0',
    isActive: editingTemplate?.isActive !== undefined ? editingTemplate.isActive : true,
    usageCount: editingTemplate?.usageCount || 0,
    successCount: editingTemplate?.successCount || 0
  });

  // Enhanced genomic integration state
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);
  const [animalProfiles, setAnimalProfiles] = useState<GenomicAnimalProfile[]>([]);
  const [genomicRecommendations, setGenomicRecommendations] = useState<GenomicWorkflowRecommendation[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState<GenomicWorkflowRecommendation | null>(null);
  const [customizationConfig, setCustomizationConfig] = useState<CustomizationConfig>({
    genomicOptimization: true,
    historicalDataIntegration: true,
    aiRecommendations: true,
    riskAssessment: true,
    performancePrediction: true,
    customProtocols: false
  });

  // UI state
  const [activeTab, setActiveTab] = useState<'basic' | 'genomic' | 'customization' | 'preview'>('basic');
  const [loading, setLoading] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<AnalysisProgress>({
    current: 0,
    total: 100,
    stage: 'Initializing',
    message: 'Preparing genomic analysis...'
  });
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Initialize component
  useEffect(() => {
    if (isOpen) {
      loadAnimalProfiles();
      if (selectedAnimals.length > 0) {
        analyzeGenomicProfiles();
      }
    }
  }, [isOpen, selectedAnimals]);

  // Load animal profiles
  const loadAnimalProfiles = async () => {
    try {
      setLoading(true);
      if (availableAnimals.length > 0) {
        setAnimalProfiles(availableAnimals);
      } else {
        // Load mock data or from API
        const mockProfiles = await getMockAnimalProfiles();
        setAnimalProfiles(mockProfiles);
      }
    } catch (error) {
      setErrors(['Failed to load animal profiles']);
    } finally {
      setLoading(false);
    }
  };

  // Analyze genomic profiles
  const analyzeGenomicProfiles = async () => {
    if (!enableGenomicIntegration || selectedAnimals.length === 0) return;

    try {
      setLoading(true);
      setAnalysisProgress({
        current: 0,
        total: 100,
        stage: 'Analyzing Genomic Data',
        message: 'Processing genetic markers...'
      });

      // Simulate progressive analysis
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setAnalysisProgress(prev => ({
          ...prev,
          current: i,
          message: i < 50 ? 'Analyzing genetic diversity...' : 
                   i < 80 ? 'Calculating compatibility scores...' : 
                   'Generating recommendations...'
        }));
      }

      // Generate recommendations
      const recommendations = await generateGenomicRecommendations(selectedAnimals);
      setGenomicRecommendations(recommendations);
      
    } catch (error) {
      setErrors(['Failed to analyze genomic profiles']);
    } finally {
      setLoading(false);
    }
  };

  // Generate genomic recommendations
  const generateGenomicRecommendations = async (animalIds: string[]): Promise<GenomicWorkflowRecommendation[]> => {
    // Mock implementation - in real app, this would call AI service
    return [
      {
        id: 'rec-1',
        title: 'Optimized Breeding Protocol',
        description: 'Customized breeding workflow based on genetic compatibility analysis',
        confidence: 94,
        suitabilityScore: 89,
        targetAnimals: animalIds,
        optimizations: {
          timing: 'Optimal breeding window: Days 12-16 of cycle',
          protocols: ['Enhanced superovulation', 'Timed AI', 'Embryo quality assessment'],
          expectedOutcome: '87% pregnancy rate, 2.3 avg embryos per flush'
        },
        genomicInsights: {
          compatibilityScore: 92,
          diversityImpact: 78,
          riskFactors: ['Mild inbreeding risk', 'Recessive carrier status'],
          recommendations: ['Outcrossing recommended', 'Genetic diversity monitoring']
        }
      },
      {
        id: 'rec-2',
        title: 'Standard Protocol with Genomic Monitoring',
        description: 'Standard workflow with enhanced genomic tracking',
        confidence: 78,
        suitabilityScore: 71,
        targetAnimals: animalIds,
        optimizations: {
          timing: 'Standard timing with additional monitoring',
          protocols: ['Standard superovulation', 'Genetic marker tracking'],
          expectedOutcome: '72% pregnancy rate, 1.8 avg embryos per flush'
        },
        genomicInsights: {
          compatibilityScore: 76,
          diversityImpact: 84,
          riskFactors: ['Low diversity risk'],
          recommendations: ['Continue current protocols', 'Monitor genetic trends']
        }
      }
    ];
  };

  // Get mock animal profiles
  const getMockAnimalProfiles = async (): Promise<GenomicAnimalProfile[]> => {
    return [
      {
        id: 'animal-1',
        name: 'Bella',
        internalNumber: 'RT-2024-001',
        species: 'Bovine',
        breed: 'Holstein',
        genomicProfile: {
          breedingValue: 87,
          inbreedingCoefficient: 0.03,
          parentalLineage: ['Sire-A', 'Dam-B'],
          geneticMarkers: ['AA', 'BB', 'CC'],
          qualityScore: 92,
          reproductiveHistory: {
            totalOffspring: 12,
            successRate: 85,
            averageGestation: 281
          }
        }
      },
      {
        id: 'animal-2',
        name: 'Luna',
        internalNumber: 'RT-2024-002',
        species: 'Bovine',
        breed: 'Holstein',
        genomicProfile: {
          breedingValue: 91,
          inbreedingCoefficient: 0.02,
          parentalLineage: ['Sire-C', 'Dam-D'],
          geneticMarkers: ['AB', 'BC', 'CD'],
          qualityScore: 89,
          reproductiveHistory: {
            totalOffspring: 8,
            successRate: 92,
            averageGestation: 279
          }
        }
      }
    ];
  };

  // Handle animal selection
  const handleAnimalSelection = (animalIds: string[]) => {
    setSelectedAnimals(animalIds);
    if (onAnimalSelection) {
      onAnimalSelection(animalIds);
    }
  };

  // Apply genomic recommendation
  const applyRecommendation = (recommendation: GenomicWorkflowRecommendation) => {
    setSelectedRecommendation(recommendation);
    
    // Update template with recommendation insights
    setTemplateData(prev => ({
      ...prev,
      name: recommendation.title,
      description: recommendation.description,
      expectedSuccessRate: Math.round(recommendation.confidence * 0.9), // Conservative estimate
      // Add genomic-specific steps
      steps: generateStepsFromRecommendation(recommendation)
    }));
  };

  // Generate steps from recommendation
  const generateStepsFromRecommendation = (recommendation: GenomicWorkflowRecommendation): WorkflowStep[] => {
    const baseSteps: WorkflowStep[] = [
      {
        id: 'step-1',
        name: 'Genomic Assessment',
        description: 'Validate genetic compatibility and breeding values',
        stepType: 'EXAM',
        order: 1,
        estimatedDuration: 1,
        isManualStep: true,
        displayInDashboard: true,
        notificationRequired: true
      },
      {
        id: 'step-2',
        name: 'Optimized Protocol Initiation',
        description: recommendation.optimizations.timing,
        stepType: 'PROCEDURE',
        order: 2,
        estimatedDuration: 2,
        isManualStep: false,
        displayInDashboard: true,
        notificationRequired: true
      },
      {
        id: 'step-3',
        name: 'Genetic Monitoring',
        description: 'Monitor genetic markers and diversity impact',
        stepType: 'EXAM',
        order: 3,
        estimatedDuration: 1,
        isManualStep: true,
        displayInDashboard: true,
        notificationRequired: false
      }
    ];

    return baseSteps;
  };

  // Update template
  const updateTemplate = (field: keyof typeof templateData, value: any) => {
    setTemplateData(prev => ({
      ...prev,
      [field]: value,
      updatedAt: new Date().toISOString()
    }));
  };

  // Update customization config
  const updateConfig = (field: keyof CustomizationConfig, value: boolean) => {
    setCustomizationConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle save
  const handleSave = () => {
    if (!templateData.name || !templateData.description) {
      setErrors(['Please fill in all required fields']);
      return;
    }

    if (templateData.steps.length === 0) {
      setErrors(['Please add at least one step to the workflow']);
      return;
    }

    setErrors([]);
    onSave(templateData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-5/6 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Enhanced Workflow Template Creator
              </h2>
              <p className="text-sm text-gray-600">
                AI-powered genomic workflow customization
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

        {/* Progress bar */}
        {loading && (
          <div className="px-6 py-2 border-b border-gray-200">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>{analysisProgress.stage}</span>
              <span>{analysisProgress.current}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${analysisProgress.current}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{analysisProgress.message}</p>
          </div>
        )}

        {/* Error messages */}
        {errors.length > 0 && (
          <div className="px-6 py-2 border-b border-red-200 bg-red-50">
            {errors.map((error, index) => (
              <div key={index} className="flex items-center text-sm text-red-600">
                <AlertTriangle className="h-4 w-4 mr-2" />
                {error}
              </div>
            ))}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="px-6 py-4 border-b border-gray-200">
          <nav className="flex space-x-8">
            {(['basic', 'genomic', 'customization', 'preview'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'basic' && <Settings className="h-4 w-4 inline mr-2" />}
                {tab === 'genomic' && <Dna className="h-4 w-4 inline mr-2" />}
                {tab === 'customization' && <Sliders className="h-4 w-4 inline mr-2" />}
                {tab === 'preview' && <Eye className="h-4 w-4 inline mr-2" />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'basic' && (
            <BasicInfoTab 
              templateData={templateData}
              updateTemplate={updateTemplate}
            />
          )}

          {activeTab === 'genomic' && enableGenomicIntegration && (
            <GenomicAnalysisTab
              selectedAnimals={selectedAnimals}
              animalProfiles={animalProfiles}
              genomicRecommendations={genomicRecommendations}
              onAnimalSelection={handleAnimalSelection}
              onRecommendationSelect={setSelectedRecommendation}
              loading={loading}
            />
          )}

          {activeTab === 'customization' && (
            <CustomizationTab
              config={customizationConfig}
              updateConfig={updateConfig}
              selectedRecommendation={selectedRecommendation}
              onApplyRecommendation={applyRecommendation}
              showAdvanced={showAdvancedOptions}
              onToggleAdvanced={setShowAdvancedOptions}
            />
          )}

          {activeTab === 'preview' && (
            <PreviewTab
              templateData={templateData}
              selectedRecommendation={selectedRecommendation}
              animalProfiles={animalProfiles}
              customizationConfig={customizationConfig}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedAnimals.length} animals selected • {templateData.steps.length} steps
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
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-md hover:from-purple-600 hover:to-pink-600 flex items-center space-x-2"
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

// Tab components (simplified for brevity)
const BasicInfoTab: React.FC<{
  templateData: any;
  updateTemplate: (field: string, value: any) => void;
}> = ({ templateData, updateTemplate }) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Template Name *
      </label>
      <input
        type="text"
        value={templateData.name}
        onChange={(e) => updateTemplate('name', e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        placeholder="Enter template name"
      />
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Description
      </label>
      <textarea
        value={templateData.description}
        onChange={(e) => updateTemplate('description', e.target.value)}
        rows={3}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        placeholder="Describe the workflow template"
      />
    </div>
  </div>
);

const GenomicAnalysisTab: React.FC<{
  selectedAnimals: string[];
  animalProfiles: GenomicAnimalProfile[];
  genomicRecommendations: GenomicWorkflowRecommendation[];
  onAnimalSelection: (animalIds: string[]) => void;
  onRecommendationSelect: (recommendation: GenomicWorkflowRecommendation) => void;
  loading: boolean;
}> = ({ selectedAnimals, animalProfiles, genomicRecommendations, onAnimalSelection, onRecommendationSelect, loading }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Animal Selection</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {animalProfiles.map((animal) => (
          <div
            key={animal.id}
            className={`p-4 border rounded-lg cursor-pointer ${
              selectedAnimals.includes(animal.id) ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
            }`}
            onClick={() => {
              const newSelection = selectedAnimals.includes(animal.id)
                ? selectedAnimals.filter(id => id !== animal.id)
                : [...selectedAnimals, animal.id];
              onAnimalSelection(newSelection);
            }}
          >
            <div className="font-medium text-gray-900">{animal.name}</div>
            <div className="text-sm text-gray-600">{animal.internalNumber}</div>
            <div className="text-sm text-gray-500">{animal.species} • {animal.breed}</div>
            <div className="mt-2 text-xs text-gray-500">
              Quality Score: {animal.genomicProfile.qualityScore}
            </div>
          </div>
        ))}
      </div>
    </div>

    {genomicRecommendations.length > 0 && (
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
        <div className="space-y-4">
          {genomicRecommendations.map((recommendation) => (
            <div
              key={recommendation.id}
              className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 cursor-pointer"
              onClick={() => onRecommendationSelect(recommendation)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-900">{recommendation.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{recommendation.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-purple-600">
                    {recommendation.confidence}% confidence
                  </div>
                  <div className="text-xs text-gray-500">
                    Suitability: {recommendation.suitabilityScore}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

const CustomizationTab: React.FC<{
  config: CustomizationConfig;
  updateConfig: (field: keyof CustomizationConfig, value: boolean) => void;
  selectedRecommendation: GenomicWorkflowRecommendation | null;
  onApplyRecommendation: (recommendation: GenomicWorkflowRecommendation) => void;
  showAdvanced: boolean;
  onToggleAdvanced: (show: boolean) => void;
}> = ({ config, updateConfig, selectedRecommendation, onApplyRecommendation, showAdvanced, onToggleAdvanced }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Customization Options</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(config).map(([key, value]) => (
          <label key={key} className="flex items-center">
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => updateConfig(key as keyof CustomizationConfig, e.target.checked)}
              className="mr-2"
            />
            <span className="text-sm text-gray-700 capitalize">
              {key.replace(/([A-Z])/g, ' $1').trim()}
            </span>
          </label>
        ))}
      </div>
    </div>

    {selectedRecommendation && (
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Selected Recommendation</h3>
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <h4 className="font-medium text-purple-900">{selectedRecommendation.title}</h4>
          <p className="text-sm text-purple-700 mt-1">{selectedRecommendation.description}</p>
          <button
            onClick={() => onApplyRecommendation(selectedRecommendation)}
            className="mt-3 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm"
          >
            Apply Recommendation
          </button>
        </div>
      </div>
    )}
  </div>
);

const PreviewTab: React.FC<{
  templateData: any;
  selectedRecommendation: GenomicWorkflowRecommendation | null;
  animalProfiles: GenomicAnimalProfile[];
  customizationConfig: CustomizationConfig;
}> = ({ templateData, selectedRecommendation, animalProfiles, customizationConfig }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Template Preview</h3>
      <div className="bg-gray-50 p-6 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">{templateData.name}</h4>
        <p className="text-sm text-gray-600 mb-4">{templateData.description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Configuration</h5>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>Duration: {templateData.maxDuration} days</li>
              <li>Expected Success Rate: {templateData.expectedSuccessRate}%</li>
              <li>Steps: {templateData.steps.length}</li>
            </ul>
          </div>
          
          {selectedRecommendation && (
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-2">AI Insights</h5>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>Confidence: {selectedRecommendation.confidence}%</li>
                <li>Compatibility: {selectedRecommendation.genomicInsights.compatibilityScore}%</li>
                <li>Diversity Impact: {selectedRecommendation.genomicInsights.diversityImpact}%</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default EnhancedWorkflowTemplateCreator; 
