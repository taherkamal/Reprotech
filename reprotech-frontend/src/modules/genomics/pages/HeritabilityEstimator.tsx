// HeritabilityEstimator.tsx
// Step 3.27: SNP-Based Heritability Estimator

import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Database, 
  Download, 
  Play, 
  BarChart3, 
  Brain, 
  Settings, 
  AlertCircle,
  CheckCircle,
  Clock,
  Info,
  TrendingUp,
  Users,
  Zap,
  FileText,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Plus,
  X
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { heritabilityService } from '@/services/heritabilityService';
import {
  HeritabilityAnalysis,
  HeritabilityResults,
  HeritabilityConfiguration,
  HeritabilityComparison,
  AIHeritabilityCommentary,
  HeritabilityVisualization,
  HeritabilityExportOptions,
  BatchHeritabilityAnalysis,
  HeritabilityPermissions,
  DEFAULT_HERITABILITY_CONFIG,
  HERITABILITY_THRESHOLDS
} from '@/shared/types/heritability';

const HeritabilityEstimator: React.FC = () => {
  // State Management
  const [activeTab, setActiveTab] = useState<'analysis' | 'batch' | 'results' | 'visualization' | 'ai_commentary' | 'export'>('analysis');
  const [currentAnalysis, setCurrentAnalysis] = useState<HeritabilityAnalysis | null>(null);
  const [analysisResults, setAnalysisResults] = useState<HeritabilityResults | null>(null);
  const [aiCommentary, setAICommentary] = useState<AIHeritabilityCommentary | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [permissions, setPermissions] = useState<HeritabilityPermissions | null>(null);
  const [analyses, setAnalyses] = useState<HeritabilityAnalysis[]>([]);
  const [batchAnalysis, setBatchAnalysis] = useState<BatchHeritabilityAnalysis | null>(null);
  const [visualization, setVisualization] = useState<HeritabilityVisualization | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    analysisName: '',
    description: '',
    traitName: '',
    phenotypeDatasetId: '',
    snpPanelId: '',
    covariates: [] as string[],
    configuration: DEFAULT_HERITABILITY_CONFIG
  });

  // Available Options
  const [availableTraits, setAvailableTraits] = useState<Array<{ id: string; name: string; category: string }>>([]);
  const [availableSNPPanels, setAvailableSNPPanels] = useState<Array<{ id: string; name: string; snpCount: number }>>([]);
  const [availableCovariates, setAvailableCovariates] = useState<Array<{ id: string; name: string; type: string }>>([]);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [traits, panels, covariates, userPermissions] = await Promise.all([
        heritabilityService.getAvailableTraits(),
        heritabilityService.getAvailableSNPPanels(),
        heritabilityService.getAvailableCovariates(),
        heritabilityService.getUserPermissions('current_user')
      ]);

      setAvailableTraits(traits);
      setAvailableSNPPanels(panels);
      setAvailableCovariates(covariates);
      setPermissions(userPermissions);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  // Analysis Methods
  const createAnalysis = async () => {
    if (!permissions?.canCreateAnalysis) {
      alert('You do not have permission to create analyses');
      return;
    }

    try {
      setIsRunning(true);
      const analysis = await heritabilityService.createAnalysis(formData);
      setCurrentAnalysis(analysis);
      
      // Run the analysis
      const results = await heritabilityService.runHeritabilityAnalysis(analysis.id);
      setAnalysisResults(results);
      
      // Generate AI commentary
      const commentary = await heritabilityService.generateAICommentary(analysis.id, results);
      setAICommentary(commentary);
      
      // Update analysis list
      setAnalyses(prev => [...prev, { ...analysis, results, status: 'completed' }]);
      
      setActiveTab('results');
    } catch (error) {
      console.error('Error creating analysis:', error);
      alert('Failed to create analysis. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const runBatchAnalysis = async () => {
    if (!permissions?.canUseBatchAnalysis) {
      alert('You do not have permission to run batch analyses');
      return;
    }

    try {
      setIsRunning(true);
      const batch = await heritabilityService.createBatchAnalysis({
        name: 'Batch Analysis',
        traits: availableTraits.map(t => t.id),
        phenotypeDatasetId: formData.phenotypeDatasetId,
        snpPanelId: formData.snpPanelId,
        configuration: formData.configuration
      });
      
      setBatchAnalysis(batch);
      
      const results = await heritabilityService.runBatchAnalysis(batch.id);
      setBatchAnalysis(prev => prev ? { ...prev, results, status: 'completed' } : null);
      
      setActiveTab('batch');
    } catch (error) {
      console.error('Error running batch analysis:', error);
      alert('Failed to run batch analysis. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const generateVisualization = async (type: 'bar_chart' | 'forest_plot' | 'comparison_table' | 'diagnostic_plot') => {
    if (!currentAnalysis) return;
    
    try {
      const viz = await heritabilityService.generateVisualization(currentAnalysis.id, type);
      setVisualization(viz);
      setActiveTab('visualization');
    } catch (error) {
      console.error('Error generating visualization:', error);
    }
  };

  const exportResults = async (format: 'csv' | 'json' | 'pdf' | 'xlsx') => {
    if (!currentAnalysis || !permissions?.canExportData) {
      alert('Cannot export results');
      return;
    }

    try {
      const options: HeritabilityExportOptions = {
        format,
        includeRawData: true,
        includeDiagnostics: true,
        includeVisualization: true,
        customFields: []
      };

      const blob = await heritabilityService.exportResults(currentAnalysis.id, options);
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `heritability_analysis_${currentAnalysis.id}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting results:', error);
      alert('Failed to export results. Please try again.');
    }
  };

  // Helper Methods
  const getHeritabilityColor = (h2: number): string => {
    if (h2 >= HERITABILITY_THRESHOLDS.HIGH) return 'text-green-600';
    if (h2 >= HERITABILITY_THRESHOLDS.MODERATE) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceColor = (confidence: string): string => {
    switch (confidence) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  // Tab Components
  const AnalysisTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Calculator className="w-5 h-5 mr-2" />
          Analysis Configuration
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Analysis Name
            </label>
            <input
              type="text"
              value={formData.analysisName}
              onChange={(e) => setFormData(prev => ({ ...prev, analysisName: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="Enter analysis name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Trait Selection
            </label>
            <select
              value={formData.traitName}
              onChange={(e) => setFormData(prev => ({ ...prev, traitName: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Select trait</option>
              {availableTraits.map(trait => (
                <option key={trait.id} value={trait.id}>{trait.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SNP Panel
            </label>
            <select
              value={formData.snpPanelId}
              onChange={(e) => setFormData(prev => ({ ...prev, snpPanelId: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Select SNP panel</option>
              {availableSNPPanels.map(panel => (
                <option key={panel.id} value={panel.id}>
                  {panel.name} ({panel.snpCount.toLocaleString()} SNPs)
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estimation Method
            </label>
            <select
              value={formData.configuration.method}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                configuration: { ...prev.configuration, method: e.target.value as any }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="REML">REML (Restricted Maximum Likelihood)</option>
              <option value="ML">Maximum Likelihood</option>
              <option value="GCTA">GCTA Method</option>
              <option value="LDAK">LDAK Method</option>
            </select>
          </div>
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Covariates
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {availableCovariates.map(covariate => (
              <label key={covariate.id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.covariates.includes(covariate.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({ ...prev, covariates: [...prev.covariates, covariate.id] }));
                    } else {
                      setFormData(prev => ({ ...prev, covariates: prev.covariates.filter(c => c !== covariate.id) }));
                    }
                  }}
                  className="mr-2"
                />
                <span className="text-sm">{covariate.name}</span>
              </label>
            ))}
          </div>
        </div>
        
        <div className="mt-6 flex gap-3">
          <Button
            onClick={createAnalysis}
            disabled={!formData.analysisName || !formData.traitName || !formData.snpPanelId || isRunning}
            className="flex items-center"
          >
            {isRunning ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Running Analysis...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run Analysis
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={runBatchAnalysis}
            disabled={!formData.snpPanelId || isRunning}
            className="flex items-center"
          >
            <Zap className="w-4 h-4 mr-2" />
            Batch Analysis
          </Button>
        </div>
      </div>
    </div>
  );

  const ResultsTab = () => (
    <div className="space-y-6">
      {analysisResults && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Heritability</p>
                  <p className={`text-2xl font-bold ${getHeritabilityColor(analysisResults.heritabilityEstimate)}`}>
                    {(analysisResults.heritabilityEstimate * 100).toFixed(1)}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Standard Error</p>
                  <p className="text-2xl font-bold text-gray-800">
                    ±{(analysisResults.standardError * 100).toFixed(1)}%
                  </p>
                </div>
                <Calculator className="w-8 h-8 text-green-500" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Sample Size</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {analysisResults.sampleSize.toLocaleString()}
                  </p>
                </div>
                <Users className="w-8 h-8 text-purple-500" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">P-value</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {analysisResults.pValue.toExponential(2)}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Detailed Results</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Variance Components</h4>
                <div className="space-y-2">
                  {analysisResults.varianceComponents.map((component, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">{component.component}</span>
                      <div className="text-right">
                        <span className="font-medium">{component.variance.toFixed(4)}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          ({(component.proportion * 100).toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Model Statistics</h4>
                <div className="space-y-2">
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">Log-likelihood</span>
                    <span className="font-medium">{analysisResults.logLikelihood.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">AIC</span>
                    <span className="font-medium">{analysisResults.modelFit.aic.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">BIC</span>
                    <span className="font-medium">{analysisResults.modelFit.bic.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">Convergence</span>
                    <span className={`font-medium ${analysisResults.convergenceStatus === 'converged' ? 'text-green-600' : 'text-red-600'}`}>
                      {analysisResults.convergenceStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Visualization Buttons */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Visualization Options</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                variant="outline"
                onClick={() => generateVisualization('bar_chart')}
                className="flex items-center"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Bar Chart
              </Button>
              <Button
                variant="outline"
                onClick={() => generateVisualization('forest_plot')}
                className="flex items-center"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Forest Plot
              </Button>
              <Button
                variant="outline"
                onClick={() => generateVisualization('comparison_table')}
                className="flex items-center"
              >
                <FileText className="w-4 h-4 mr-2" />
                Summary Table
              </Button>
              <Button
                variant="outline"
                onClick={() => generateVisualization('diagnostic_plot')}
                className="flex items-center"
              >
                <Settings className="w-4 h-4 mr-2" />
                Diagnostics
              </Button>
            </div>
          </div>
        </>
      )}

      {!analysisResults && (
        <div className="text-center py-12">
          <Calculator className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No analysis results available. Run an analysis to see results.</p>
        </div>
      )}
    </div>
  );

  const BatchTab = () => (
    <div className="space-y-6">
      {batchAnalysis && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Batch Analysis Results</h3>
          
          {batchAnalysis.results.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2 text-left">Trait</th>
                    <th className="border border-gray-300 p-2 text-center">Heritability</th>
                    <th className="border border-gray-300 p-2 text-center">Std. Error</th>
                    <th className="border border-gray-300 p-2 text-center">Sample Size</th>
                    <th className="border border-gray-300 p-2 text-center">Classification</th>
                    <th className="border border-gray-300 p-2 text-center">Breeding Potential</th>
                  </tr>
                </thead>
                <tbody>
                  {batchAnalysis.results.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-300 p-2 font-medium">{result.trait}</td>
                      <td className={`border border-gray-300 p-2 text-center font-medium ${getHeritabilityColor(result.h2_estimate)}`}>
                        {(result.h2_estimate * 100).toFixed(1)}%
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        ±{(result.standard_error * 100).toFixed(1)}%
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {result.sample_size.toLocaleString()}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          result.classification === 'high' ? 'bg-green-100 text-green-800' :
                          result.classification === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {result.classification}
                        </span>
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          result.breeding_potential === 'excellent' ? 'bg-green-100 text-green-800' :
                          result.breeding_potential === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {result.breeding_potential}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!batchAnalysis && (
        <div className="text-center py-12">
          <Zap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No batch analysis results available.</p>
        </div>
      )}
    </div>
  );

  const AICommentaryTab = () => (
    <div className="space-y-6">
      {aiCommentary && (
        <>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Brain className="w-5 h-5 mr-2" />
              AI Analysis Commentary
            </h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Overview</h4>
                <p className="text-gray-700">{aiCommentary.commentary.overview}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Heritability Interpretation</h4>
                <p className="text-gray-700">{aiCommentary.commentary.heritabilityInterpretation}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Breeding Implications</h4>
                <p className="text-gray-700">{aiCommentary.commentary.breedingImplications}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Data Quality Assessment</h4>
                <p className="text-gray-700">{aiCommentary.commentary.dataQualityAssessment}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Key Insights</h3>
            <div className="space-y-2">
              {aiCommentary.keyInsights.map((insight, index) => (
                <div key={index} className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">{insight}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Recommendations</h3>
            <div className="space-y-2">
              {aiCommentary.commentary.recommendations.map((rec, index) => (
                <div key={index} className="flex items-start">
                  <TrendingUp className="w-4 h-4 text-blue-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!aiCommentary && (
        <div className="text-center py-12">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No AI commentary available. Run an analysis to generate insights.</p>
        </div>
      )}
    </div>
  );

  const ExportTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Download className="w-5 h-5 mr-2" />
          Export Results
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            variant="outline"
            onClick={() => exportResults('csv')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <FileText className="w-4 h-4 mr-2" />
            CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => exportResults('json')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <Database className="w-4 h-4 mr-2" />
            JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => exportResults('pdf')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <FileText className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button
            variant="outline"
            onClick={() => exportResults('xlsx')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            SNP-Based Heritability Estimator
          </h1>
          <p className="text-gray-600">
            Estimate trait heritability using genomic relationship matrices and REML analysis
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-4 border-b border-gray-200">
            {[
              { id: 'analysis', label: 'Analysis Setup', icon: Calculator },
              { id: 'results', label: 'Results', icon: BarChart3 },
              { id: 'batch', label: 'Batch Analysis', icon: Zap },
              { id: 'ai_commentary', label: 'AI Commentary', icon: Brain },
              { id: 'export', label: 'Export', icon: Download }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
                  activeTab === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'analysis' && <AnalysisTab />}
          {activeTab === 'results' && <ResultsTab />}
          {activeTab === 'batch' && <BatchTab />}
          {activeTab === 'ai_commentary' && <AICommentaryTab />}
          {activeTab === 'export' && <ExportTab />}
        </div>
      </div>
    </div>
  );
};

export default HeritabilityEstimator; 