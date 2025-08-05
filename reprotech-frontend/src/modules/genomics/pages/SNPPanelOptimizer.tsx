// SNP Panel Optimizer Component

import React, { useState, useEffect } from 'react';
import { 
  Target, Download, Play, BarChart3, TrendingUp, Brain, 
  Settings, FileText, AlertTriangle, CheckCircle, Clock,
  Zap, Filter, Upload, Eye, Trash2, Edit3, Save
} from 'lucide-react';
import { snpPanelOptimizerService } from '../../../services/snpPanelOptimizerService';
import {
  SNPPanelOptimizer,
  OptimizerFilters,
  OptimizationSettings,
  SNPImpactAnalysis,
  OptimizationResults,
  PanelComparison,
  AIRecommendation,
  OptimizerExportOptions
} from '../../../shared/types/snpPanelOptimizer';

const SNPPanelOptimizerPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('input');
  const [loading, setLoading] = useState(false);
  const [optimizer, setOptimizer] = useState<SNPPanelOptimizer | null>(null);
  const [availablePanels, setAvailablePanels] = useState<any[]>([]);
  const [phenotypeDatasets, setPhenotypeDatasets] = useState<any[]>([]);
  const [genomicModels, setGenomicModels] = useState<any[]>([]);
  
  // Input configuration state
  const [optimizerName, setOptimizerName] = useState('');
  const [description, setDescription] = useState('');
  const [traitOfInterest, setTraitOfInterest] = useState('');
  const [traitType, setTraitType] = useState<'Continuous' | 'Categorical' | 'Binary' | 'Ordinal'>('Continuous');
  const [selectedPanelId, setSelectedPanelId] = useState('');
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [selectedModelId, setSelectedModelId] = useState('');
  
  // Optimization settings state
  const [optimizationSettings, setOptimizationSettings] = useState<OptimizationSettings>({
    strategy: 'Balance_Both',
    pruning: {
      enabled: true,
      impactThreshold: 0.01,
      redundancyThreshold: 0.8,
      pValueThreshold: 0.05,
      minorAlleleFrequencyMin: 0.05,
      callRateMin: 0.95
    },
    additions: {
      enabled: true,
      maxAdditions: 20,
      impactThreshold: 0.02,
      gwasIntegration: true,
      candidateGenesFocus: true,
      novelMarkersSearch: false
    },
    linkageDisequilibrium: {
      enabled: true,
      r2Threshold: 0.8,
      windowSize: 50,
      pruningStrategy: 'Remove_Lower_Impact'
    },
    costConstraints: {
      maxSNPs: 200,
      targetCostReduction: 20,
      costPerSNP: 2.5,
      budgetLimit: 500
    },
    validation: {
      crossValidationFolds: 5,
      holdoutPercentage: 20,
      bootstrapIterations: 100,
      permutationTests: true
    },
    algorithms: {
      impactAssessment: 'Random_Forest',
      optimization: 'Genetic_Algorithm',
      redundancyDetection: 'Correlation'
    }
  });

  const [filters, setFilters] = useState<OptimizerFilters>({});
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [panels, datasets, models] = await Promise.all([
        snpPanelOptimizerService.getAvailablePanels(),
        snpPanelOptimizerService.getPhenotypeDatasets(),
        snpPanelOptimizerService.getGenomicModels()
      ]);
      
      setAvailablePanels(panels);
      setPhenotypeDatasets(datasets);
      setGenomicModels(models);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const runOptimization = async () => {
    if (!optimizerName || !traitOfInterest || !selectedPanelId || !selectedDatasetId) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const result = await snpPanelOptimizerService.createOptimization({
        optimizerName,
        description,
        traitOfInterest,
        traitType,
        phenotypeDatasetId: selectedDatasetId,
        genomicModelId: selectedModelId || undefined,
        originalPanelId: selectedPanelId,
        filters,
        optimizationSettings
      });
      
      setOptimizer(result);
      setActiveTab('results');
    } catch (error) {
      console.error('Optimization failed:', error);
      alert('Optimization failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportOptimization = async (format: string) => {
    if (!optimizer) return;
    
    try {
      const exportOptions: OptimizerExportOptions = {
        format: format as any,
        includeOriginalPanel: true,
        includeOptimizedPanel: true,
        includeRemovedSNPs: true,
        includeAddedSNPs: true,
        includeImpactAnalysis: true,
        includeComparison: true,
        includeRecommendations: true,
        includeVersionHistory: false,
        snpDetailLevel: 'Standard',
        includeQualityMetrics: true,
        includeFunctionalAnnotation: true,
        includeLDInformation: true,
        executiveSummary: true,
        technicalDetails: true,
        visualizations: true,
        recommendations: true,
        implementationGuide: true,
        compression: false,
        fileNaming: `${optimizer.optimizerName}_${new Date().toISOString().split('T')[0]}`,
        anonymizeData: false,
        includePopulationData: true,
        confidentialityLevel: 'Internal',
        requestedBy: 'current_user',
        requestedAt: new Date().toISOString(),
        purpose: 'SNP panel optimization analysis'
      };

      const blob = await snpPanelOptimizerService.exportOptimization(optimizer.optimizerId, exportOptions);
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exportOptions.fileNaming}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  const tabs = [
    { id: 'input', name: 'Input Selection', icon: Target, color: 'blue' },
    { id: 'results', name: 'Analysis Results', icon: BarChart3, color: 'green' },
    { id: 'visualizations', name: 'Visualizations', icon: TrendingUp, color: 'purple' },
    { id: 'ai-insights', name: 'AI Insights', icon: Brain, color: 'amber' },
    { id: 'snp-feedback', name: 'SNP Feedback', icon: Target, color: 'red' },
    { id: 'model-improvement', name: 'Model Improvement', icon: Zap, color: 'indigo' }
  ];

  const renderInputSelection = () => (
    <div className="space-y-8">
      {/* Basic Configuration */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Settings className="w-5 h-5 mr-2 text-blue-600" />
          Basic Configuration
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Optimizer Name *
            </label>
            <input
              type="text"
              value={optimizerName}
              onChange={(e) => setOptimizerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Milk Yield Panel Optimization v1.0"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trait of Interest *
            </label>
            <input
              type="text"
              value={traitOfInterest}
              onChange={(e) => setTraitOfInterest(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Milk Yield, Fertility Index"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trait Type *
            </label>
            <select
              value={traitType}
              onChange={(e) => setTraitType(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Continuous">Continuous</option>
              <option value="Categorical">Categorical</option>
              <option value="Binary">Binary</option>
              <option value="Ordinal">Ordinal</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Original SNP Panel *
            </label>
            <select
              value={selectedPanelId}
              onChange={(e) => setSelectedPanelId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a panel...</option>
              {availablePanels.map(panel => (
                <option key={panel.panelId} value={panel.panelId}>
                  {panel.panelName} ({panel.snpCount} SNPs)
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phenotype Dataset *
            </label>
            <select
              value={selectedDatasetId}
              onChange={(e) => setSelectedDatasetId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a dataset...</option>
              {phenotypeDatasets.map(dataset => (
                <option key={dataset.datasetId} value={dataset.datasetId}>
                  {dataset.datasetName} ({dataset.recordCount} records)
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Genomic Model (Optional)
            </label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a model...</option>
              {genomicModels.map(model => (
                <option key={model.modelId} value={model.modelId}>
                  {model.modelName} ({(model.accuracy * 100).toFixed(1)}% accuracy)
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe the optimization objectives and expected outcomes..."
          />
        </div>
      </div>

      {/* Optimization Settings */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Zap className="w-5 h-5 mr-2 text-purple-600" />
          Optimization Settings
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Strategy
            </label>
            <select
              value={optimizationSettings.strategy}
              onChange={(e) => setOptimizationSettings(prev => ({
                ...prev,
                strategy: e.target.value as any
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Maximize_Accuracy">Maximize Accuracy</option>
              <option value="Minimize_Cost">Minimize Cost</option>
              <option value="Balance_Both">Balance Both</option>
              <option value="Custom">Custom</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Impact Assessment Algorithm
            </label>
            <select
              value={optimizationSettings.algorithms.impactAssessment}
              onChange={(e) => setOptimizationSettings(prev => ({
                ...prev,
                algorithms: { ...prev.algorithms, impactAssessment: e.target.value as any }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Random_Forest">Random Forest</option>
              <option value="LASSO">LASSO</option>
              <option value="Ridge">Ridge</option>
              <option value="Elastic_Net">Elastic Net</option>
              <option value="Gradient_Boosting">Gradient Boosting</option>
              <option value="SHAP">SHAP</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Optimization Algorithm
            </label>
            <select
              value={optimizationSettings.algorithms.optimization}
              onChange={(e) => setOptimizationSettings(prev => ({
                ...prev,
                algorithms: { ...prev.algorithms, optimization: e.target.value as any }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Greedy">Greedy</option>
              <option value="Genetic_Algorithm">Genetic Algorithm</option>
              <option value="Simulated_Annealing">Simulated Annealing</option>
              <option value="Bayesian_Optimization">Bayesian Optimization</option>
            </select>
          </div>
        </div>

        {/* Advanced Settings Toggle */}
        <button
          onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
          className="mt-4 text-blue-600 hover:text-blue-800 font-medium flex items-center"
        >
          <Settings className="w-4 h-4 mr-1" />
          {showAdvancedSettings ? 'Hide' : 'Show'} Advanced Settings
        </button>

        {showAdvancedSettings && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Impact Threshold
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  max="1"
                  value={optimizationSettings.pruning.impactThreshold}
                  onChange={(e) => setOptimizationSettings(prev => ({
                    ...prev,
                    pruning: { ...prev.pruning, impactThreshold: parseFloat(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LD Threshold (r²)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  value={optimizationSettings.linkageDisequilibrium.r2Threshold}
                  onChange={(e) => setOptimizationSettings(prev => ({
                    ...prev,
                    linkageDisequilibrium: { 
                      ...prev.linkageDisequilibrium, 
                      r2Threshold: parseFloat(e.target.value) 
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max SNPs
                </label>
                <input
                  type="number"
                  min="1"
                  value={optimizationSettings.costConstraints.maxSNPs}
                  onChange={(e) => setOptimizationSettings(prev => ({
                    ...prev,
                    costConstraints: { 
                      ...prev.costConstraints, 
                      maxSNPs: parseInt(e.target.value) 
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Run Optimization Button */}
      <div className="flex justify-center">
        <button
          onClick={runOptimization}
          disabled={loading || !optimizerName || !traitOfInterest || !selectedPanelId || !selectedDatasetId}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {loading ? (
            <>
              <Clock className="w-5 h-5 mr-2 animate-spin" />
              Running Optimization...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Run Optimization
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderAnalysisResults = () => (
    <div className="space-y-6">
      {optimizer && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Accuracy Improvement</p>
                  <p className="text-2xl font-bold text-green-900">
                    +{(optimizer.qualityMetrics.accuracyImprovement * 100).toFixed(1)}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
            
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Cost Reduction</p>
                  <p className="text-2xl font-bold text-blue-900">
                    -{(optimizer.qualityMetrics.costReduction * 100).toFixed(1)}%
                  </p>
                </div>
                <Target className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Validation Score</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {(optimizer.qualityMetrics.validationScore * 100).toFixed(1)}%
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            
            <div className="bg-amber-50 p-6 rounded-lg border border-amber-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">Confidence Level</p>
                  <p className="text-2xl font-bold text-amber-900">
                    {(optimizer.qualityMetrics.confidenceLevel * 100).toFixed(1)}%
                  </p>
                </div>
                <Brain className="w-8 h-8 text-amber-600" />
              </div>
            </div>
          </div>

          {/* Optimization Actions Summary */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimization Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">
                  {optimizer.optimizationResults.actions.snpsRemoved.length}
                </div>
                <div className="text-sm text-gray-600">SNPs Removed</div>
                <div className="text-xs text-gray-500 mt-1">
                  Low impact & redundant markers
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  {optimizer.optimizationResults.actions.snpsAdded.length}
                </div>
                <div className="text-sm text-gray-600">SNPs Added</div>
                <div className="text-xs text-gray-500 mt-1">
                  High-impact GWAS markers
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {optimizer.optimizationResults.actions.snpsRetained.length}
                </div>
                <div className="text-sm text-gray-600">SNPs Retained</div>
                <div className="text-xs text-gray-500 mt-1">
                  High-value markers kept
                </div>
              </div>
            </div>
          </div>

          {/* Performance Comparison */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Comparison</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Accuracy Metrics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Original Accuracy:</span>
                    <span className="font-medium">
                      {(optimizer.optimizationResults.predictions.originalAccuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Optimized Accuracy:</span>
                    <span className="font-medium text-green-600">
                      {(optimizer.optimizationResults.predictions.optimizedAccuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Improvement:</span>
                    <span className="font-medium text-green-600">
                      +{(optimizer.optimizationResults.predictions.accuracyImprovement * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Cost Analysis</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Original Cost:</span>
                    <span className="font-medium">
                      ${optimizer.optimizationResults.costAnalysis.originalCost}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Optimized Cost:</span>
                    <span className="font-medium text-blue-600">
                      ${optimizer.optimizationResults.costAnalysis.optimizedCost}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Savings:</span>
                    <span className="font-medium text-blue-600">
                      ${optimizer.optimizationResults.costAnalysis.costSavings} 
                      ({optimizer.optimizationResults.costAnalysis.costSavingsPercentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderAIInsights = () => (
    <div className="space-y-6">
      {optimizer?.aiRecommendations.map((recommendation, index) => (
        <div key={recommendation.recommendationId} className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg mr-3 ${
                recommendation.priority === 'Critical' ? 'bg-red-100 text-red-600' :
                recommendation.priority === 'High' ? 'bg-orange-100 text-orange-600' :
                recommendation.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                'bg-gray-100 text-gray-600'
              }`}>
                {recommendation.type === 'SNP_Removal' ? <Trash2 className="w-5 h-5" /> :
                 recommendation.type === 'SNP_Addition' ? <Target className="w-5 h-5" /> :
                 recommendation.type === 'Performance_Alert' ? <TrendingUp className="w-5 h-5" /> :
                 <Brain className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{recommendation.title}</h3>
                <p className="text-sm text-gray-600">{recommendation.summary}</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`px-2 py-1 rounded text-xs font-medium ${
                recommendation.priority === 'Critical' ? 'bg-red-100 text-red-800' :
                recommendation.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                recommendation.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {recommendation.priority}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {(recommendation.confidence * 100).toFixed(0)}% confidence
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-200 pt-4">
            <p className="text-gray-700 mb-4">{recommendation.detailedExplanation}</p>
            
            {recommendation.actionItems.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Recommended Actions:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  {recommendation.actionItems.map((action, actionIndex) => (
                    <li key={actionIndex}>{action.action}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {recommendation.affectedSNPs.length > 0 && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">Affected SNPs:</span> {recommendation.affectedSNPs.join(', ')}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderExportSection = () => (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Download className="w-5 h-5 mr-2 text-blue-600" />
        Export Optimization Results
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['CSV', 'JSON', 'Excel', 'PDF', 'Word', 'VCF', 'PLINK'].map(format => (
          <button
            key={format}
            onClick={() => exportOptimization(format)}
            disabled={!optimizer}
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 mr-2" />
            {format}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <Target className="w-8 h-8 mr-3 text-blue-600" />
              Dynamic SNP Panel Optimizer
            </h1>
            <p className="text-gray-600 mt-2">
              Optimize SNP panels for enhanced prediction accuracy and cost-effectiveness
            </p>
          </div>
          
          {optimizer && (
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Optimization Status</div>
                <div className="flex items-center text-green-600">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {optimizer.status}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isDisabled = tab.id !== 'input' && !optimizer;
            
            return (
              <button
                key={tab.id}
                onClick={() => !isDisabled && setActiveTab(tab.id)}
                disabled={isDisabled}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  isActive
                    ? `border-${tab.color}-500 text-${tab.color}-600`
                    : isDisabled
                    ? 'border-transparent text-gray-400 cursor-not-allowed'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'input' && renderInputSelection()}
        {activeTab === 'results' && renderAnalysisResults()}
        {activeTab === 'visualizations' && (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Interactive Visualizations</h3>
            <p className="text-gray-600">
              SNP impact plots, chromosome distributions, and accuracy comparisons will be displayed here
            </p>
          </div>
        )}
        {activeTab === 'ai-insights' && renderAIInsights()}
        {activeTab === 'snp-feedback' && (
          <div className="text-center py-12">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">SNP Panel Feedback</h3>
            <p className="text-gray-600">
              Individual SNP contributions and optimization recommendations will be shown here
            </p>
          </div>
        )}
        {activeTab === 'model-improvement' && (
          <div className="text-center py-12">
            <Zap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Model Improvement</h3>
            <p className="text-gray-600">
              AI-powered enhancement recommendations and version management will be available here
            </p>
          </div>
        )}
      </div>

      {/* Export Section */}
      {optimizer && renderExportSection()}
    </div>
  );
};

export default SNPPanelOptimizerPage; 