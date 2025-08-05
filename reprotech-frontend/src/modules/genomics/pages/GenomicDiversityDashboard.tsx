// GenomicDiversityDashboard.tsx
// Step 3.28: Genomic Diversity Dashboard

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Brain, 
  Download, 
  Play, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Info,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Plus,
  X,
  Settings,
  Shield,
  Activity,
  Dna,
  Network,
  PieChart,
  GitBranch,
  Target,
  Zap
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { genomicDiversityService } from '@/services/genomicDiversityService';
import {
  GenomicDiversityAnalysis,
  GenomicDiversityResults,
  DiversityConfiguration,
  OverallDiversityMetrics,
  AnimalDiversityMetric,
  PopulationStructure,
  InbreedingAnalysis,
  AIDiversityInsights,
  RiskAssessment,
  DiversityRecommendation,
  DiversityVisualization,
  DiversityExportOptions,
  DiversityPermissions,
  DiversityIntegration,
  DiversityFilter,
  MetricCard,
  DEFAULT_DIVERSITY_CONFIG,
  DIVERSITY_THRESHOLDS
} from '@/shared/types/genomicDiversity';

const GenomicDiversityDashboard: React.FC = () => {
  // State Management
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'population' | 'inbreeding' | 'ai_insights' | 'export'>('overview');
  const [currentAnalysis, setCurrentAnalysis] = useState<GenomicDiversityAnalysis | null>(null);
  const [analysisResults, setAnalysisResults] = useState<GenomicDiversityResults | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [permissions, setPermissions] = useState<DiversityPermissions | null>(null);
  const [integration, setIntegration] = useState<DiversityIntegration | null>(null);
  const [visualization, setVisualization] = useState<DiversityVisualization | null>(null);
  
  // Filter and Configuration State
  const [filters, setFilters] = useState<DiversityFilter>({
    species: [],
    farms: [],
    clusters: [],
    generations: [],
    sexes: [],
    inbreedingRange: [-0.1, 1.0],
    riskLevels: [],
    dateRange: [new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), new Date()]
  });

  const [configuration, setConfiguration] = useState<DiversityConfiguration>(DEFAULT_DIVERSITY_CONFIG);
  
  // Form State
  const [formData, setFormData] = useState({
    analysisName: '',
    description: '',
    datasetId: '',
    snpPanelId: '',
    species: [] as string[]
  });

  // Available Options
  const [availableDatasets, setAvailableDatasets] = useState<Array<{ id: string; name: string; animalCount: number; species: string[] }>>([]);
  const [availableSNPPanels, setAvailableSNPPanels] = useState<Array<{ id: string; name: string; snpCount: number; species: string[] }>>([]);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [datasets, panels, userPermissions, integrationStatus] = await Promise.all([
        genomicDiversityService.getAvailableDatasets(),
        genomicDiversityService.getAvailableSNPPanels(),
        genomicDiversityService.getUserPermissions('current_user'),
        genomicDiversityService.getIntegrationStatus()
      ]);

      setAvailableDatasets(datasets);
      setAvailableSNPPanels(panels);
      setPermissions(userPermissions);
      setIntegration(integrationStatus);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  // Analysis Methods
  const createAndRunAnalysis = async () => {
    if (!permissions?.canRunAnalysis) {
      alert('You do not have permission to run analyses');
      return;
    }

    try {
      setIsRunning(true);
      const analysis = await genomicDiversityService.createDiversityAnalysis({
        ...formData,
        configuration
      });
      setCurrentAnalysis(analysis);
      
      // Run the analysis
      const results = await genomicDiversityService.runDiversityAnalysis(analysis.id);
      setAnalysisResults(results);
      
      setActiveTab('overview');
    } catch (error) {
      console.error('Error running analysis:', error);
      alert('Failed to run analysis. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const generateVisualization = async (type: 'pca_plot' | 'inbreeding_histogram' | 'maf_spectrum' | 'diversity_trends' | 'population_structure') => {
    if (!currentAnalysis) return;
    
    try {
      const viz = await genomicDiversityService.generateVisualization(currentAnalysis.id, type);
      setVisualization(viz);
    } catch (error) {
      console.error('Error generating visualization:', error);
    }
  };

  const exportResults = async (format: 'csv' | 'pdf' | 'png' | 'json' | 'xlsx') => {
    if (!currentAnalysis || !permissions?.canExportData) {
      alert('Cannot export results');
      return;
    }

    try {
      const options: DiversityExportOptions = {
        format,
        includeMetrics: true,
        includeVisualization: true,
        includeRecommendations: true,
        includeAIInsights: true,
        customFields: []
      };

      const blob = await genomicDiversityService.exportAnalysis(currentAnalysis.id, options);
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diversity_analysis_${currentAnalysis.id}.${format}`;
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
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'concerning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskColor = (risk: string): string => {
    switch (risk) {
      case 'low': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'high': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  // Tab Components
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Setup Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Settings className="w-5 h-5 mr-2" />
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
              Dataset
            </label>
            <select
              value={formData.datasetId}
              onChange={(e) => setFormData(prev => ({ ...prev, datasetId: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Select dataset</option>
              {availableDatasets.map(dataset => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name} ({dataset.animalCount} animals)
                </option>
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
              Clustering Method
            </label>
            <select
              value={configuration.clusteringMethod}
              onChange={(e) => setConfiguration(prev => ({ 
                ...prev, 
                clusteringMethod: e.target.value as any 
              }))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="kmeans">K-means</option>
              <option value="dbscan">DBSCAN</option>
              <option value="hierarchical">Hierarchical</option>
              <option value="none">None</option>
            </select>
          </div>
        </div>
        
        <div className="mt-6 flex gap-3">
          <Button
            onClick={createAndRunAnalysis}
            disabled={!formData.analysisName || !formData.datasetId || !formData.snpPanelId || isRunning}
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
        </div>
      </div>

      {/* Integration Status */}
      {integration && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Network className="w-5 h-5 mr-2" />
            Integration Status
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${integration.grmData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <p className="text-sm text-gray-600">GRM Data</p>
              <p className="text-xs text-gray-500">{integration.grmData.matrixSize} animals</p>
            </div>
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${integration.pcaData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <p className="text-sm text-gray-600">PCA Data</p>
              <p className="text-xs text-gray-500">{integration.pcaData.components} components</p>
            </div>
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${integration.familyTreeData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <p className="text-sm text-gray-600">Family Tree</p>
              <p className="text-xs text-gray-500">{integration.familyTreeData.generations} generations</p>
            </div>
            <div className="text-center">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${integration.reproductionData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <p className="text-sm text-gray-600">Reproduction</p>
              <p className="text-xs text-gray-500">{integration.reproductionData.activeBreeding} active</p>
            </div>
          </div>
        </div>
      )}

      {/* Results Overview */}
      {analysisResults && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Analysis Overview
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${getStatusColor(analysisResults.aiInsights.overallAssessment.diversityStatus)}`}>
                {(analysisResults.overallMetrics.observedHeterozygosity * 100).toFixed(1)}%
              </div>
              <p className="text-sm text-gray-600">Observed Heterozygosity</p>
              <p className="text-xs text-gray-500">Population average</p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${getRiskColor(analysisResults.riskAssessment.overallRisk)}`}>
                {(analysisResults.overallMetrics.averageInbreedingCoefficient * 100).toFixed(1)}%
              </div>
              <p className="text-sm text-gray-600">Average Inbreeding</p>
              <p className="text-xs text-gray-500">Population coefficient</p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {analysisResults.overallMetrics.effectivePopulationSize}
              </div>
              <p className="text-sm text-gray-600">Effective Pop. Size</p>
              <p className="text-xs text-gray-500">Current estimate</p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {analysisResults.overallMetrics.totalAnimals}
              </div>
              <p className="text-sm text-gray-600">Total Animals</p>
              <p className="text-xs text-gray-500">In analysis</p>
            </div>
          </div>
          
          {/* AI Summary */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <Brain className="w-5 h-5 text-blue-600 mr-2 mt-1" />
              <div>
                <h4 className="font-medium text-blue-800 mb-2">AI Assessment</h4>
                <p className="text-blue-700">{analysisResults.aiInsights.overallAssessment.summary}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const MetricsTab = () => (
    <div className="space-y-6">
      {analysisResults && (
        <>
          {/* Overall Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Observed Heterozygosity</p>
                  <p className="text-2xl font-bold text-green-600">
                    {(analysisResults.overallMetrics.observedHeterozygosity * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    Expected: {(analysisResults.overallMetrics.expectedHeterozygosity * 100).toFixed(1)}%
                  </p>
                </div>
                <Activity className="w-8 h-8 text-green-500" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Polymorphic SNPs</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {(analysisResults.overallMetrics.polymorphicSNPRate * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {Math.floor(analysisResults.overallMetrics.totalSNPs * analysisResults.overallMetrics.polymorphicSNPRate).toLocaleString()} SNPs
                  </p>
                </div>
                <Dna className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Genetic Diversity Index</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {analysisResults.overallMetrics.geneticDiversityIndex.toFixed(3)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Quality Score: {analysisResults.overallMetrics.qualityScore.toFixed(1)}/10
                  </p>
                </div>
                <Target className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>

          {/* MAF Spectrum */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Minor Allele Frequency Spectrum
            </h3>
            
            <div className="grid grid-cols-9 gap-2">
              {analysisResults.alleleFrequencyData.mafSpectrum.bins.map((bin, index) => (
                <div key={index} className="text-center">
                  <div 
                    className="bg-blue-500 rounded-t"
                    style={{ 
                      height: `${(analysisResults.alleleFrequencyData.mafSpectrum.percentages[index] / Math.max(...analysisResults.alleleFrequencyData.mafSpectrum.percentages)) * 100}px`,
                      minHeight: '10px'
                    }}
                  ></div>
                  <p className="text-xs text-gray-600 mt-1">{bin}</p>
                  <p className="text-xs text-gray-500">{analysisResults.alleleFrequencyData.mafSpectrum.percentages[index].toFixed(1)}%</p>
                </div>
              ))}
            </div>
            
            <div className="mt-4 flex gap-4">
              <Button
                variant="outline"
                onClick={() => generateVisualization('maf_spectrum')}
                className="flex items-center"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Detailed Plot
              </Button>
            </div>
          </div>

          {/* Animal Metrics Table */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Individual Animal Metrics
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2 text-left">Animal ID</th>
                    <th className="border border-gray-300 p-2 text-center">Species</th>
                    <th className="border border-gray-300 p-2 text-center">Heterozygosity</th>
                    <th className="border border-gray-300 p-2 text-center">Inbreeding</th>
                    <th className="border border-gray-300 p-2 text-center">Risk Level</th>
                    <th className="border border-gray-300 p-2 text-center">Cluster</th>
                    <th className="border border-gray-300 p-2 text-center">Flags</th>
                  </tr>
                </thead>
                <tbody>
                  {analysisResults.animalMetrics.slice(0, 20).map((animal, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-300 p-2 font-medium">{animal.animalName}</td>
                      <td className="border border-gray-300 p-2 text-center">{animal.species}</td>
                      <td className="border border-gray-300 p-2 text-center">
                        {(animal.observedHeterozygosity * 100).toFixed(1)}%
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        <span className={getRiskColor(animal.riskLevel)}>
                          {(animal.inbreedingCoefficient * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          animal.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                          animal.riskLevel === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                          animal.riskLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {animal.riskLevel}
                        </span>
                      </td>
                      <td className="border border-gray-300 p-2 text-center">{animal.cluster}</td>
                      <td className="border border-gray-300 p-2 text-center">
                        {animal.flags.length > 0 && (
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {animal.flags.length} flag{animal.flags.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {analysisResults.animalMetrics.length > 20 && (
              <p className="text-sm text-gray-500 mt-2">
                Showing first 20 of {analysisResults.animalMetrics.length} animals
              </p>
            )}
          </div>
        </>
      )}

      {!analysisResults && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No metrics available. Run an analysis to see detailed metrics.</p>
        </div>
      )}
    </div>
  );

  const PopulationTab = () => (
    <div className="space-y-6">
      {analysisResults && (
        <>
          {/* PCA Plot */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <GitBranch className="w-5 h-5 mr-2" />
              Principal Component Analysis
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                  <div className="text-center">
                    <GitBranch className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">PCA Plot Placeholder</p>
                    <p className="text-sm text-gray-500">PC1 vs PC2 visualization</p>
                  </div>
                </div>
                
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => generateVisualization('pca_plot')}
                    className="flex items-center"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Interactive Plot
                  </Button>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Variance Explained</h4>
                <div className="space-y-2">
                  {analysisResults.populationStructure.pcaResults.varianceExplained.slice(0, 5).map((variance, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <span className="text-sm">PC{i + 1}</span>
                      <div className="flex-1 mx-3">
                        <div className="bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${variance * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-600">{(variance * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    <strong>Total variance explained by first 5 PCs:</strong> {
                      (analysisResults.populationStructure.pcaResults.cumulativeVariance[4] * 100).toFixed(1)
                    }%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Population Clusters */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Network className="w-5 h-5 mr-2" />
              Population Clusters
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysisResults.populationStructure.clusters.map((cluster, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium">{cluster.name}</h4>
                    <span className="text-sm text-gray-500">{cluster.animalIds.length} animals</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Observed Heterozygosity</span>
                      <span className="text-sm font-medium">{(cluster.diversity.ho * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Expected Heterozygosity</span>
                      <span className="text-sm font-medium">{(cluster.diversity.he * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Inbreeding (FIS)</span>
                      <span className="text-sm font-medium">{(cluster.diversity.fis * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Private Alleles</span>
                      <span className="text-sm font-medium">{cluster.diversity.privateAlleles}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <p className="text-xs text-gray-500 mb-1">Characteristics:</p>
                    <div className="flex flex-wrap gap-1">
                      {cluster.characteristics.map((char, i) => (
                        <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {char}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* F-Statistics */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              F-Statistics
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {analysisResults.populationStructure.fsStatistics.fis.toFixed(3)}
                </div>
                <p className="text-sm text-gray-600 mb-2">FIS</p>
                <p className="text-xs text-gray-500">
                  {analysisResults.populationStructure.fsStatistics.interpretation.fis_interpretation}
                </p>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {analysisResults.populationStructure.fsStatistics.fit.toFixed(3)}
                </div>
                <p className="text-sm text-gray-600 mb-2">FIT</p>
                <p className="text-xs text-gray-500">
                  {analysisResults.populationStructure.fsStatistics.interpretation.fit_interpretation}
                </p>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {analysisResults.populationStructure.fsStatistics.fst.toFixed(3)}
                </div>
                <p className="text-sm text-gray-600 mb-2">FST</p>
                <p className="text-xs text-gray-500">
                  {analysisResults.populationStructure.fsStatistics.interpretation.fst_interpretation}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {!analysisResults && (
        <div className="text-center py-12">
          <Network className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No population structure data available. Run an analysis to see results.</p>
        </div>
      )}
    </div>
  );

  const InbreedingTab = () => (
    <div className="space-y-6">
      {analysisResults && (
        <>
          {/* Inbreeding Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Inbreeding Distribution
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Histogram Placeholder</p>
                    <p className="text-sm text-gray-500">Inbreeding coefficient distribution</p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <Button
                    variant="outline"
                    onClick={() => generateVisualization('inbreeding_histogram')}
                    className="flex items-center"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Interactive Histogram
                  </Button>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Distribution Statistics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Mean</span>
                    <span className="text-sm font-medium">
                      {(analysisResults.inbreedingAnalysis.distribution.mean * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Median</span>
                    <span className="text-sm font-medium">
                      {(analysisResults.inbreedingAnalysis.distribution.median * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Standard Deviation</span>
                    <span className="text-sm font-medium">
                      {(analysisResults.inbreedingAnalysis.distribution.standardDeviation * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Skewness</span>
                    <span className="text-sm font-medium">
                      {analysisResults.inbreedingAnalysis.distribution.skewness.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Kurtosis</span>
                    <span className="text-sm font-medium">
                      {analysisResults.inbreedingAnalysis.distribution.kurtosis.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Categories */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Risk Categories
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {analysisResults.inbreedingAnalysis.riskCategories.map((category, index) => (
                <div key={index} className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className={`text-xl font-bold ${getRiskColor(category.category)}`}>
                    {category.count}
                  </div>
                  <p className="text-sm text-gray-600 capitalize mb-1">{category.category}</p>
                  <p className="text-xs text-gray-500">{category.percentage}%</p>
                  <div className="mt-2 text-xs text-gray-400">
                    {category.threshold[0].toFixed(2)} - {category.threshold[1].toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6">
              <h4 className="font-medium mb-3">Risk Management</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisResults.inbreedingAnalysis.recommendations.map((rec, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium capitalize">{rec.type}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                        rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{rec.description}</p>
                    <p className="text-xs text-gray-500">
                      <strong>Timeline:</strong> {rec.timeframe}
                    </p>
                    <p className="text-xs text-gray-500">
                      <strong>Impact:</strong> {rec.expectedImpact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Inbreeding Trends */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Inbreeding Trends by Generation
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2 text-center">Generation</th>
                    <th className="border border-gray-300 p-2 text-center">Average Inbreeding</th>
                    <th className="border border-gray-300 p-2 text-center">Standard Error</th>
                    <th className="border border-gray-300 p-2 text-center">Animal Count</th>
                    <th className="border border-gray-300 p-2 text-center">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {analysisResults.inbreedingAnalysis.trends.map((trend, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-300 p-2 text-center font-medium">
                        {trend.generation}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {(trend.averageInbreeding * 100).toFixed(1)}%
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        ±{(trend.standardError * 100).toFixed(1)}%
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {trend.animalCount}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          trend.trend === 'increasing' ? 'bg-red-100 text-red-800' :
                          trend.trend === 'decreasing' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {trend.trend}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {!analysisResults && (
        <div className="text-center py-12">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No inbreeding analysis available. Run an analysis to see results.</p>
        </div>
      )}
    </div>
  );

  const AIInsightsTab = () => (
    <div className="space-y-6">
      {analysisResults && (
        <>
          {/* Overall Assessment */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Brain className="w-5 h-5 mr-2" />
              AI Overall Assessment
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className={`p-4 rounded-lg border-2 ${
                  analysisResults.aiInsights.overallAssessment.diversityStatus === 'excellent' ? 'border-green-200 bg-green-50' :
                  analysisResults.aiInsights.overallAssessment.diversityStatus === 'good' ? 'border-blue-200 bg-blue-50' :
                  analysisResults.aiInsights.overallAssessment.diversityStatus === 'concerning' ? 'border-yellow-200 bg-yellow-50' :
                  'border-red-200 bg-red-50'
                }`}>
                  <div className="flex items-center mb-2">
                    <div className={`text-2xl font-bold ${getStatusColor(analysisResults.aiInsights.overallAssessment.diversityStatus)}`}>
                      {analysisResults.aiInsights.overallAssessment.diversityStatus.toUpperCase()}
                    </div>
                    <div className="ml-auto text-sm text-gray-600">
                      Confidence: {(analysisResults.aiInsights.overallAssessment.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                  <p className="text-gray-700">{analysisResults.aiInsights.overallAssessment.summary}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Key Findings</h4>
                <div className="space-y-2">
                  {analysisResults.aiInsights.overallAssessment.keyFindings.map((finding, index) => (
                    <div key={index} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{finding}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottleneck Detection */}
          {analysisResults.aiInsights.bottleneckDetection.detected && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
                Genetic Bottleneck Detection
              </h3>
              
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center mb-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                  <span className={`px-3 py-1 rounded text-sm font-medium ${
                    analysisResults.aiInsights.bottleneckDetection.severity === 'severe' ? 'bg-red-100 text-red-800' :
                    analysisResults.aiInsights.bottleneckDetection.severity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {analysisResults.aiInsights.bottleneckDetection.severity.toUpperCase()} BOTTLENECK
                  </span>
                  <span className="ml-auto text-sm text-gray-600">
                    {analysisResults.aiInsights.bottleneckDetection.timeframe}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-yellow-800 mb-2">Evidence</h4>
                    <ul className="space-y-1">
                      {analysisResults.aiInsights.bottleneckDetection.evidence.map((evidence, index) => (
                        <li key={index} className="flex items-start text-sm text-yellow-700">
                          <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2 mt-2 flex-shrink-0"></span>
                          {evidence}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-yellow-800 mb-2">Affected Populations</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResults.aiInsights.bottleneckDetection.affectedPopulations.map((pop, index) => (
                        <span key={index} className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">
                          {pop}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Breeding Recommendations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Zap className="w-5 h-5 mr-2" />
              AI Breeding Recommendations
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Primary Strategy</h4>
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800 font-medium">
                    {analysisResults.aiInsights.breedingRecommendations.primaryStrategy}
                  </p>
                  <p className="text-sm text-blue-600 mt-2">
                    Timeline: {analysisResults.aiInsights.breedingRecommendations.timeframe}
                  </p>
                </div>
                
                <h4 className="font-medium mb-3 mt-6">Specific Actions</h4>
                <div className="space-y-2">
                  {analysisResults.aiInsights.breedingRecommendations.specificActions.map((action, index) => (
                    <div key={index} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Matings to Avoid</h4>
                <div className="space-y-2">
                  {analysisResults.aiInsights.breedingRecommendations.matingsToAvoid.map((mating, index) => (
                    <div key={index} className="flex items-start">
                      <X className="w-4 h-4 text-red-500 mr-2 mt-1 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{mating}</span>
                    </div>
                  ))}
                </div>
                
                <h4 className="font-medium mb-3 mt-6">Matings to Encourage</h4>
                <div className="space-y-2">
                  {analysisResults.aiInsights.breedingRecommendations.matingsToEncourage.map((mating, index) => (
                    <div key={index} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{mating}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Risk Mitigation */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Risk Mitigation Strategy
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Immediate Actions</h4>
                <div className="space-y-2">
                  {analysisResults.aiInsights.riskMitigation.immediateActions.map((action, index) => (
                    <div key={index} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start">
                        <AlertTriangle className="w-4 h-4 text-red-500 mr-2 mt-1 flex-shrink-0" />
                        <span className="text-sm text-red-700">{action}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <h4 className="font-medium mb-3 mt-6">Monitoring Points</h4>
                <div className="space-y-1">
                  {analysisResults.aiInsights.riskMitigation.monitoringPoints.map((point, index) => (
                    <div key={index} className="flex items-center">
                      <Clock className="w-4 h-4 text-blue-500 mr-2" />
                      <span className="text-sm text-gray-700">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Long-term Strategy</h4>
                <div className="space-y-2">
                  {analysisResults.aiInsights.riskMitigation.longTermStrategy.map((strategy, index) => (
                    <div key={index} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-start">
                        <TrendingUp className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                        <span className="text-sm text-green-700">{strategy}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <h4 className="font-medium mb-3 mt-6">Success Metrics</h4>
                <div className="space-y-1">
                  {analysisResults.aiInsights.riskMitigation.successMetrics.map((metric, index) => (
                    <div key={index} className="flex items-center">
                      <Target className="w-4 h-4 text-purple-500 mr-2" />
                      <span className="text-sm text-gray-700">{metric}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Industry Comparison */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Industry Comparison
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">Industry Benchmark</h4>
                  <p className="text-sm text-gray-700">
                    {analysisResults.aiInsights.comparisonToStandards.industryBenchmark}
                  </p>
                </div>
                
                <div className="p-4 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">Species Norms</h4>
                  <p className="text-sm text-gray-700">
                    {analysisResults.aiInsights.comparisonToStandards.speciesNorms}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="p-4 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">Performance Rating</h4>
                  <p className="text-sm text-gray-700">
                    {analysisResults.aiInsights.comparisonToStandards.performanceRating}
                  </p>
                </div>
                
                <div className="p-4 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">Improvement Potential</h4>
                  <p className="text-sm text-gray-700">
                    {analysisResults.aiInsights.comparisonToStandards.improvementPotential}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {!analysisResults && (
        <div className="text-center py-12">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No AI insights available. Run an analysis to generate insights.</p>
        </div>
      )}
    </div>
  );

  const ExportTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Download className="w-5 h-5 mr-2" />
          Export Analysis Results
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Button
            variant="outline"
            onClick={() => exportResults('csv')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <Download className="w-4 h-4 mr-2" />
            CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => exportResults('json')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <Download className="w-4 h-4 mr-2" />
            JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => exportResults('pdf')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <Download className="w-4 h-4 mr-2" />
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
          <Button
            variant="outline"
            onClick={() => exportResults('png')}
            disabled={!analysisResults || !permissions?.canExportData}
            className="flex items-center justify-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Images
          </Button>
        </div>
        
        {!permissions?.canExportData && (
          <p className="text-sm text-red-600 mt-4">
            You do not have permission to export data.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Genomic Diversity Dashboard
          </h1>
          <p className="text-gray-600">
            Comprehensive genetic diversity analysis with population structure and risk assessment
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-4 border-b border-gray-200">
            {[
              { id: 'overview', label: 'Overview & Setup', icon: Activity },
              { id: 'metrics', label: 'Diversity Metrics', icon: BarChart3 },
              { id: 'population', label: 'Population Structure', icon: Network },
              { id: 'inbreeding', label: 'Inbreeding Analysis', icon: Shield },
              { id: 'ai_insights', label: 'AI Insights', icon: Brain },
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
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'metrics' && <MetricsTab />}
          {activeTab === 'population' && <PopulationTab />}
          {activeTab === 'inbreeding' && <InbreedingTab />}
          {activeTab === 'ai_insights' && <AIInsightsTab />}
          {activeTab === 'export' && <ExportTab />}
        </div>
      </div>
    </div>
  );
};

export default GenomicDiversityDashboard; 