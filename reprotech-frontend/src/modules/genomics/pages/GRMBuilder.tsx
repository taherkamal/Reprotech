// GRM Builder - Genomic Relationship Matrix Computation and Visualization

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Activity, BarChart3, Brain, Download, Settings, Zap, Target, 
  Users, Filter, RefreshCw, Eye, EyeOff, Grid, Layers,
  TrendingUp, AlertTriangle, CheckCircle, Info, Search,
  FileText, Calendar, Database, Cpu, Network, Share2,
  ChevronDown, ChevronUp, MoreVertical, Play, Pause,
  Save, Upload, Maximize2, Minimize2, RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { grmService } from '@/services/grmService';
import {
  GRMConfiguration,
  GRMAnalysis,
  GenotypeMatrix,
  GRMatrix,
  GRMVisualization,
  GRMFilters,
  GRMSelection,
  GRMExportOptions,
  DuplicateAnimal,
  RelatedAnimalPair,
  GRMQualityMetrics,
  GRMAICommentary,
  ClusteringResult
} from '@/shared/types/grm';

interface GRMBuilderProps {
  className?: string;
  initialConfig?: Partial<GRMConfiguration>;
}

const GRMBuilder: React.FC<GRMBuilderProps> = ({ 
  className = '',
  initialConfig 
}) => {
  // State Management
  const [activeTab, setActiveTab] = useState<'overview' | 'computation' | 'visualization' | 'analysis' | 'ai-commentary' | 'export'>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Data State
  const [genotypeData, setGenotypeData] = useState<GenotypeMatrix | null>(null);
  const [grmAnalysis, setGrmAnalysis] = useState<GRMAnalysis | null>(null);
  const [visualization, setVisualization] = useState<GRMVisualization | null>(null);
  
  // Configuration State
  const [config, setConfig] = useState<GRMConfiguration>({
    analysisName: 'GRM Analysis',
    description: 'Genomic Relationship Matrix computation using VanRaden method',
    dataSource: {
      filterByQC: true,
      filterByAnimalGroup: [],
      filterByBreed: [],
      filterBySex: []
    },
    computation: {
      method: 'VanRaden',
      centerGenotypes: true,
      scaleByFrequency: true,
      minMAF: 0.01,
      maxMissingRate: 0.1,
      excludeMonomorphic: true,
      useOnlyQCPassedSNPs: true
    },
    visualization: {
      matrixType: 'GRM',
      colorScheme: 'viridis',
      showDendrogram: true,
      clusterMethod: 'ward',
      enableZoom: true,
      showTooltips: true,
      annotateAnimals: false
    },
    analysis: {
      identifyDuplicates: true,
      duplicateThreshold: 0.9,
      flagHighRelatedness: true,
      relatednessThreshold: 0.3,
      generateAICommentary: true,
      includeQualityMetrics: true
    },
    export: {
      matrixFormats: ['CSV', 'R'],
      imageFormats: ['PNG', 'SVG'],
      includeMetadata: true,
      precision: 6
    },
    ...initialConfig
  });

  // UI State
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [matrixZoom, setMatrixZoom] = useState(1);
  const [showDendrogram, setShowDendrogram] = useState(true);

  // Filter State
  const [filters, setFilters] = useState<GRMFilters>({
    animalIds: [],
    breeds: [],
    sexes: [],
    minRelatedness: 0,
    maxRelatedness: 1,
    excludeDuplicates: false,
    qualityThreshold: 0.8
  });

  // Initialize with mock data
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = useCallback(async () => {
    setLoading(true);
    try {
      const mockData = grmService.generateMockGenotypeData(50, 1000);
      setGenotypeData(mockData);
      
      // Auto-compute GRM with initial config
      await computeGRM(mockData);
    } catch (err) {
      setError('Failed to load mock data');
    } finally {
      setLoading(false);
    }
  }, []);

  const computeGRM = useCallback(async (inputData?: GenotypeMatrix) => {
    if (!inputData && !genotypeData) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const dataToUse = inputData || genotypeData!;
      const result = await grmService.computeGRM({
        configuration: config,
        genotypeData: dataToUse,
        priorityLevel: 'normal'
      });

      if (result.success && result.data) {
        setGrmAnalysis(result.data);
        
        // Generate visualization
        const viz = await grmService.generateVisualization(result.data.grmMatrix, config);
        setVisualization(viz);
      } else {
        setError(result.error || 'GRM computation failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Computation failed');
    } finally {
      setLoading(false);
    }
  }, [genotypeData, config]);

  const handleExport = async (format: string) => {
    if (!grmAnalysis) return;
    
    try {
      setLoading(true);
      const exportOptions: GRMExportOptions = {
        format: format as any,
        includeMetadata: true,
        includeQualityMetrics: true,
        includeDendrogram: config.visualization.showDendrogram,
        matrixPrecision: config.export.precision
      };
      
      const result = await grmService.exportGRM(grmAnalysis.grmMatrix, exportOptions);
      
      // Trigger download
      const a = document.createElement('a');
      a.href = result.downloadUrl;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setError('Export failed');
    } finally {
      setLoading(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Grid className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Genomic Relationship Matrix Builder</h2>
            <p className="text-gray-600">Compute and visualize genomic relationships using SNP data</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Animals</span>
            </div>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {genotypeData ? genotypeData.animalIds.length.toLocaleString() : '0'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-green-100">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-gray-700">SNPs</span>
            </div>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {genotypeData ? genotypeData.snpIds.length.toLocaleString() : '0'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-purple-100">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Method</span>
            </div>
            <p className="text-lg font-bold text-purple-600 mt-1">{config.computation.method}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-amber-100">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-amber-600" />
              <span className="text-sm font-medium text-gray-700">Status</span>
            </div>
            <p className="text-lg font-bold text-amber-600 mt-1">
              {grmAnalysis ? grmAnalysis.status : 'Ready'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Configuration */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Configuration</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Computation Method</label>
            <select 
              value={config.computation.method}
              onChange={(e) => setConfig({
                ...config,
                computation: { ...config.computation, method: e.target.value as any }
              })}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="VanRaden">VanRaden GRM</option>
              <option value="IBS">Identity by State (IBS)</option>
              <option value="Distance">Genomic Distance</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color Scheme</label>
            <select 
              value={config.visualization.colorScheme}
              onChange={(e) => setConfig({
                ...config,
                visualization: { ...config.visualization, colorScheme: e.target.value as any }
              })}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="viridis">Viridis</option>
              <option value="plasma">Plasma</option>
              <option value="inferno">Inferno</option>
              <option value="magma">Magma</option>
              <option value="cool">Cool</option>
              <option value="warm">Warm</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Duplicate Threshold</label>
            <input
              type="number"
              min="0.5"
              max="1.0"
              step="0.01"
              value={config.analysis.duplicateThreshold}
              onChange={(e) => setConfig({
                ...config,
                analysis: { ...config.analysis, duplicateThreshold: parseFloat(e.target.value) }
              })}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>

        <div className="flex space-x-3">
          <Button
            onClick={() => computeGRM()}
            disabled={loading || !genotypeData}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Computing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Compute GRM
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setActiveTab('visualization')}
            disabled={!grmAnalysis}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Visualize
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setActiveTab('analysis')}
            disabled={!grmAnalysis}
          >
            <Target className="h-4 w-4 mr-2" />
            Analyze
          </Button>
        </div>
      </div>

      {/* Quick Results */}
      {grmAnalysis && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Results</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Matrix Statistics</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Mean: {grmAnalysis.grmMatrix.statistics.mean.toFixed(4)}</div>
                <div>Std Dev: {grmAnalysis.grmMatrix.statistics.standardDeviation.toFixed(4)}</div>
                <div>Range: [{grmAnalysis.grmMatrix.statistics.min.toFixed(3)}, {grmAnalysis.grmMatrix.statistics.max.toFixed(3)}]</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Quality Metrics</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Avg Relatedness: {(grmAnalysis.qualityMetrics.overall.averageRelatedness * 100).toFixed(2)}%</div>
                <div>Inbreeding: {(grmAnalysis.qualityMetrics.overall.inbreedingCoefficient * 100).toFixed(2)}%</div>
                <div>Eff. Pop. Size: {grmAnalysis.qualityMetrics.overall.effectivePopulationSize.toFixed(0)}</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Findings</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Duplicates: {grmAnalysis.duplicateAnimals.length}</div>
                <div>High Relatedness: {grmAnalysis.highlyRelatedPairs.length}</div>
                <div>Warnings: {grmAnalysis.qualityMetrics.warnings.length}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderComputationTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Matrix Computation Settings</h3>
        
        <div className="space-y-6">
          {/* Method Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Computation Method</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { value: 'VanRaden', label: 'VanRaden GRM', desc: 'G = ZZ\' / 2Σp(1-p)' },
                { value: 'IBS', label: 'Identity by State', desc: 'Proportion of shared alleles' },
                { value: 'Distance', label: 'Genomic Distance', desc: '1 - relatedness' }
              ].map((method) => (
                <div
                  key={method.value}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    config.computation.method === method.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setConfig({
                    ...config,
                    computation: { ...config.computation, method: method.value as any }
                  })}
                >
                  <div className="font-medium text-gray-900">{method.label}</div>
                  <div className="text-sm text-gray-600 mt-1">{method.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quality Control Settings */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Quality Control Filters</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min MAF</label>
                <input
                  type="number"
                  min="0"
                  max="0.5"
                  step="0.001"
                  value={config.computation.minMAF}
                  onChange={(e) => setConfig({
                    ...config,
                    computation: { ...config.computation, minMAF: parseFloat(e.target.value) }
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Missing Rate</label>
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  value={config.computation.maxMissingRate}
                  onChange={(e) => setConfig({
                    ...config,
                    computation: { ...config.computation, maxMissingRate: parseFloat(e.target.value) }
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Advanced Options */}
          <div>
            <button
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
            >
              {showAdvancedSettings ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span>Advanced Settings</span>
            </button>
            
            {showAdvancedSettings && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="centerGenotypes"
                    checked={config.computation.centerGenotypes}
                    onChange={(e) => setConfig({
                      ...config,
                      computation: { ...config.computation, centerGenotypes: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <label htmlFor="centerGenotypes" className="text-sm text-gray-700">Center genotypes</label>
                </div>
                
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="scaleByFrequency"
                    checked={config.computation.scaleByFrequency}
                    onChange={(e) => setConfig({
                      ...config,
                      computation: { ...config.computation, scaleByFrequency: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <label htmlFor="scaleByFrequency" className="text-sm text-gray-700">Scale by allele frequency</label>
                </div>
                
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="excludeMonomorphic"
                    checked={config.computation.excludeMonomorphic}
                    onChange={(e) => setConfig({
                      ...config,
                      computation: { ...config.computation, excludeMonomorphic: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <label htmlFor="excludeMonomorphic" className="text-sm text-gray-700">Exclude monomorphic SNPs</label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Data Source */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Source Configuration</h3>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="filterByQC"
              checked={config.dataSource.filterByQC}
              onChange={(e) => setConfig({
                ...config,
                dataSource: { ...config.dataSource, filterByQC: e.target.checked }
              })}
              className="rounded"
            />
            <label htmlFor="filterByQC" className="text-sm font-medium text-gray-700">Use only QC-passed data</label>
          </div>
          
          {genotypeData && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Current Dataset</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Animals: {genotypeData.animalIds.length.toLocaleString()}</div>
                <div>SNPs: {genotypeData.snpIds.length.toLocaleString()}</div>
                <div>Missing Rate: {(genotypeData.metadata.missingRate * 100).toFixed(1)}%</div>
                <div>Data Quality: {(genotypeData.metadata.dataQuality * 100).toFixed(1)}%</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderVisualizationTab = () => (
    <div className="space-y-6">
      {grmAnalysis ? (
        <>
          {/* Visualization Controls */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Matrix Visualization</h3>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMatrixZoom(Math.max(0.5, matrixZoom - 0.1))}
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
                <span className="text-sm text-gray-600">{Math.round(matrixZoom * 100)}%</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMatrixZoom(Math.min(2, matrixZoom + 0.1))}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Matrix Type</label>
                <select 
                  value={config.visualization.matrixType}
                  onChange={(e) => setConfig({
                    ...config,
                    visualization: { ...config.visualization, matrixType: e.target.value as any }
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="GRM">Relationship Matrix</option>
                  <option value="IBS">IBS Matrix</option>
                  <option value="Distance">Distance Matrix</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color Scheme</label>
                <select 
                  value={config.visualization.colorScheme}
                  onChange={(e) => setConfig({
                    ...config,
                    visualization: { ...config.visualization, colorScheme: e.target.value as any }
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="viridis">Viridis</option>
                  <option value="plasma">Plasma</option>
                  <option value="inferno">Inferno</option>
                  <option value="magma">Magma</option>
                  <option value="cool">Cool</option>
                  <option value="warm">Warm</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Clustering</label>
                <select 
                  value={config.visualization.clusterMethod}
                  onChange={(e) => setConfig({
                    ...config,
                    visualization: { ...config.visualization, clusterMethod: e.target.value as any }
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="ward">Ward</option>
                  <option value="complete">Complete</option>
                  <option value="average">Average</option>
                  <option value="single">Single</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => setShowDendrogram(!showDendrogram)}
                  className="w-full"
                >
                  {showDendrogram ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  Dendrogram
                </Button>
              </div>
            </div>

            {/* Matrix Heatmap */}
            <div className="relative">
              <div 
                className="border border-gray-300 rounded-lg overflow-hidden"
                style={{ transform: `scale(${matrixZoom})`, transformOrigin: 'top left' }}
              >
                <GRMHeatmap 
                  matrix={grmAnalysis.grmMatrix}
                  visualization={visualization}
                  selectedCell={selectedCell}
                  hoveredCell={hoveredCell}
                  onCellClick={setSelectedCell}
                  onCellHover={setHoveredCell}
                />
              </div>
              
              {/* Cell Info */}
              {selectedCell && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Cell Information</h4>
                  <div className="text-sm text-blue-800 space-y-1">
                    <div>Animals: {grmAnalysis.grmMatrix.animalIds[selectedCell.row]} × {grmAnalysis.grmMatrix.animalIds[selectedCell.col]}</div>
                    <div>Relatedness: {grmAnalysis.grmMatrix.matrix[selectedCell.row][selectedCell.col].toFixed(4)}</div>
                    <div>Relationship: {selectedCell.row === selectedCell.col ? 'Self' : 'Cross'}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dendrogram */}
          {showDendrogram && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Hierarchical Clustering</h3>
              <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Network className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>Dendrogram visualization</p>
                  <p className="text-sm">Interactive clustering tree will be displayed here</p>
                </div>
              </div>
            </div>
          )}

          {/* Distribution Plots */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Relatedness Distribution</h3>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>Histogram of off-diagonal elements</p>
                <p className="text-sm">Mean: {grmAnalysis.grmMatrix.statistics.mean.toFixed(4)}</p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
          <Grid className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Matrix Computed</h3>
          <p className="text-gray-600 mb-4">Run GRM computation to visualize the relationship matrix</p>
          <Button 
            onClick={() => setActiveTab('overview')}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Go to Overview
          </Button>
        </div>
      )}
    </div>
  );

  const renderAnalysisTab = () => (
    <div className="space-y-6">
      {grmAnalysis ? (
        <>
          {/* Quality Metrics Overview */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Metrics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Population Structure</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Relatedness:</span>
                    <span className="font-medium">{(grmAnalysis.qualityMetrics.overall.averageRelatedness * 100).toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Variance:</span>
                    <span className="font-medium">{(grmAnalysis.qualityMetrics.overall.relatednessVariance * 100).toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Inbreeding:</span>
                    <span className="font-medium">{(grmAnalysis.qualityMetrics.overall.inbreedingCoefficient * 100).toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Eff. Pop. Size:</span>
                    <span className="font-medium">{grmAnalysis.qualityMetrics.overall.effectivePopulationSize.toFixed(0)}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Matrix Validation</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Symmetry:</span>
                    {grmAnalysis.qualityMetrics.validation.matrixSymmetry ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Positive Definite:</span>
                    {grmAnalysis.qualityMetrics.validation.positiveDefinite ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rank:</span>
                    <span className="font-medium">{grmAnalysis.qualityMetrics.validation.rank}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Condition #:</span>
                    <span className="font-medium">{grmAnalysis.qualityMetrics.validation.conditionNumber.toFixed(1)}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Findings</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duplicates:</span>
                    <Badge variant={grmAnalysis.duplicateAnimals.length > 0 ? 'destructive' : 'success'}>
                      {grmAnalysis.duplicateAnimals.length}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">High Relatedness:</span>
                    <Badge variant={grmAnalysis.highlyRelatedPairs.length > 10 ? 'warning' : 'success'}>
                      {grmAnalysis.highlyRelatedPairs.length}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Warnings:</span>
                    <Badge variant={grmAnalysis.qualityMetrics.warnings.length > 0 ? 'warning' : 'success'}>
                      {grmAnalysis.qualityMetrics.warnings.length}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Duplicate Animals */}
          {grmAnalysis.duplicateAnimals.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Potential Duplicates</h3>
              <div className="space-y-3">
                {grmAnalysis.duplicateAnimals.slice(0, 5).map((duplicate, index) => (
                  <div key={index} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-red-800">
                        {duplicate.animal1Name} ↔ {duplicate.animal2Name}
                      </div>
                      <Badge variant="destructive">
                        {(duplicate.relatedness * 100).toFixed(1)}%
                      </Badge>
                    </div>
                    <div className="text-sm text-red-700">{duplicate.recommendation}</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {duplicate.possibleIssues.map((issue, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {issue.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Highly Related Pairs */}
          {grmAnalysis.highlyRelatedPairs.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Highly Related Pairs</h3>
              <div className="space-y-3">
                {grmAnalysis.highlyRelatedPairs.slice(0, 10).map((pair, index) => (
                  <div key={index} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-yellow-800">
                        {pair.animal1Name} ↔ {pair.animal2Name}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="warning">
                          {pair.relationshipType.replace(/_/g, ' ')}
                        </Badge>
                        <Badge variant="outline">
                          {(pair.relatedness * 100).toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm text-yellow-700">
                      Expected: {(pair.expectedRelatedness * 100).toFixed(1)}% 
                      (Deviation: {(pair.deviation * 100).toFixed(1)}%)
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quality Warnings */}
          {grmAnalysis.qualityMetrics.warnings.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Warnings</h3>
              <div className="space-y-3">
                {grmAnalysis.qualityMetrics.warnings.map((warning, index) => (
                  <div key={index} className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-orange-800">{warning.type.replace(/_/g, ' ')}</div>
                      <Badge variant={warning.severity === 'High' ? 'destructive' : 'warning'}>
                        {warning.severity}
                      </Badge>
                    </div>
                    <div className="text-sm text-orange-700 mb-1">{warning.message}</div>
                    <div className="text-sm text-orange-600">{warning.recommendation}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
          <Target className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Available</h3>
          <p className="text-gray-600 mb-4">Compute GRM to view detailed analysis results</p>
          <Button 
            onClick={() => setActiveTab('overview')}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Go to Overview
          </Button>
        </div>
      )}
    </div>
  );

  const renderAICommentaryTab = () => (
    <div className="space-y-6">
      {grmAnalysis?.aiCommentary ? (
        <>
          {/* Overall Assessment */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Assessment</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Population Structure</span>
                    <Badge variant={grmAnalysis.aiCommentary.overallAssessment.populationStructure === 'Good' ? 'success' : 'warning'}>
                      {grmAnalysis.aiCommentary.overallAssessment.populationStructure}
                    </Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${grmAnalysis.aiCommentary.overallAssessment.confidence}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Diversity Level</span>
                    <Badge variant={grmAnalysis.aiCommentary.overallAssessment.diversityLevel === 'High' ? 'success' : 'warning'}>
                      {grmAnalysis.aiCommentary.overallAssessment.diversityLevel}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Inbreeding Status</span>
                    <Badge variant={grmAnalysis.aiCommentary.overallAssessment.inbreedingStatus === 'Minimal' ? 'success' : 'warning'}>
                      {grmAnalysis.aiCommentary.overallAssessment.inbreedingStatus}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Key Findings</h4>
                <div className="text-sm text-gray-600 space-y-2">
                  <p>{grmAnalysis.aiCommentary.keyFindings.populationInsights}</p>
                  <p>{grmAnalysis.aiCommentary.keyFindings.relatednessPatterns}</p>
                  <p>{grmAnalysis.aiCommentary.keyFindings.inbreedingConcerns}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Breeding Strategy</h4>
                <p className="text-sm text-blue-800">{grmAnalysis.aiCommentary.recommendations.breedingStrategy}</p>
              </div>
              
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">Population Management</h4>
                <p className="text-sm text-green-800">{grmAnalysis.aiCommentary.recommendations.populationManagement}</p>
              </div>
              
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <h4 className="font-medium text-purple-900 mb-2">Further Analysis</h4>
                <p className="text-sm text-purple-800">{grmAnalysis.aiCommentary.recommendations.furtherAnalysis}</p>
              </div>
            </div>
          </div>

          {/* Statistical Insights */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistical Insights</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-gray-900">Effective Population Size</h4>
                  <p className="text-sm text-gray-600">{grmAnalysis.aiCommentary.statisticalInsights.effectivePopulationSize}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Genetic Diversity</h4>
                  <p className="text-sm text-gray-600">{grmAnalysis.aiCommentary.statisticalInsights.geneticDiversity}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-gray-900">Population Bottlenecks</h4>
                  <p className="text-sm text-gray-600">{grmAnalysis.aiCommentary.statisticalInsights.populationBottlenecks}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900">Subpopulation Structure</h4>
                  <p className="text-sm text-gray-600">{grmAnalysis.aiCommentary.statisticalInsights.subpopulationStructure}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Flagged Animals */}
          {(grmAnalysis.aiCommentary.flaggedAnimals.potentialDuplicates.length > 0 || 
            grmAnalysis.aiCommentary.flaggedAnimals.highlyInbred.length > 0) && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Flagged Animals</h3>
              
              <div className="space-y-4">
                {grmAnalysis.aiCommentary.flaggedAnimals.potentialDuplicates.map((flag, index) => (
                  <div key={index} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-red-800">{flag.animalName}</div>
                      <Badge variant="destructive">{flag.severity}</Badge>
                    </div>
                    <div className="text-sm text-red-700 mb-1">{flag.description}</div>
                    <div className="text-sm text-red-600">{flag.recommendation}</div>
                  </div>
                ))}
                
                {grmAnalysis.aiCommentary.flaggedAnimals.highlyInbred.map((flag, index) => (
                  <div key={index} className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-orange-800">{flag.animalName}</div>
                      <Badge variant="warning">{flag.severity}</Badge>
                    </div>
                    <div className="text-sm text-orange-700 mb-1">{flag.description}</div>
                    <div className="text-sm text-orange-600">{flag.recommendation}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
          <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">AI Commentary Not Available</h3>
          <p className="text-gray-600 mb-4">
            {grmAnalysis ? 'Enable AI commentary in analysis settings' : 'Compute GRM to generate AI insights'}
          </p>
          {!grmAnalysis && (
            <Button 
              onClick={() => setActiveTab('overview')}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Go to Overview
            </Button>
          )}
        </div>
      )}
    </div>
  );

  const renderExportTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export GRM Results</h3>
        
        {grmAnalysis ? (
          <div className="space-y-6">
            {/* Export Format Selection */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Matrix Formats</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['CSV', 'Excel', 'R', 'Binary'].map((format) => (
                  <button
                    key={format}
                    onClick={() => handleExport(format)}
                    disabled={loading}
                    className="p-3 text-center border rounded-lg transition-colors hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50"
                  >
                    <Download className="h-5 w-5 mx-auto mb-1" />
                    <div className="text-sm font-medium">{format}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Visualization Formats</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['PNG', 'SVG', 'PDF'].map((format) => (
                  <button
                    key={format}
                    onClick={() => handleExport(format)}
                    disabled={loading}
                    className="p-3 text-center border rounded-lg transition-colors hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50"
                  >
                    <FileText className="h-5 w-5 mx-auto mb-1" />
                    <div className="text-sm font-medium">{format}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Export Options */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Export Options</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="includeMetadata"
                    checked={config.export.includeMetadata}
                    onChange={(e) => setConfig({
                      ...config,
                      export: { ...config.export, includeMetadata: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <label htmlFor="includeMetadata" className="text-sm text-gray-700">Include metadata</label>
                </div>
                
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="includeQualityMetrics"
                    checked={config.analysis.includeQualityMetrics}
                    onChange={(e) => setConfig({
                      ...config,
                      analysis: { ...config.analysis, includeQualityMetrics: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <label htmlFor="includeQualityMetrics" className="text-sm text-gray-700">Include quality metrics</label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Matrix Precision</label>
                  <input
                    type="number"
                    min="2"
                    max="10"
                    value={config.export.precision}
                    onChange={(e) => setConfig({
                      ...config,
                      export: { ...config.export, precision: parseInt(e.target.value) }
                    })}
                    className="w-24 p-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>

            {/* Export Summary */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Export Summary</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Matrix Size: {grmAnalysis.grmMatrix.dimensions.rows} × {grmAnalysis.grmMatrix.dimensions.cols}</div>
                <div>Data Points: {(grmAnalysis.grmMatrix.dimensions.rows * grmAnalysis.grmMatrix.dimensions.cols).toLocaleString()}</div>
                <div>Method: {grmAnalysis.grmMatrix.metadata.method}</div>
                <div>SNPs Used: {grmAnalysis.grmMatrix.metadata.snpCount.toLocaleString()}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Download className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>Compute GRM to enable exports</p>
          </div>
        )}
      </div>
    </div>
  );

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="font-medium text-red-800">GRM Builder Error</span>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
          <Button
            onClick={() => setError(null)}
            variant="outline"
            className="mt-3"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-7xl mx-auto p-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'computation', label: 'Computation', icon: Cpu },
            { id: 'visualization', label: 'Visualization', icon: BarChart3 },
            { id: 'analysis', label: 'Analysis', icon: Target },
            { id: 'ai-commentary', label: 'AI Commentary', icon: Brain },
            { id: 'export', label: 'Export & Reports', icon: Download }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className={`h-5 w-5 mr-2 ${
                  activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                }`} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'computation' && renderComputationTab()}
      {activeTab === 'visualization' && renderVisualizationTab()}
      {activeTab === 'analysis' && renderAnalysisTab()}
      {activeTab === 'ai-commentary' && renderAICommentaryTab()}
      {activeTab === 'export' && renderExportTab()}
    </div>
  );
};

// Simple Heatmap Component
const GRMHeatmap: React.FC<{
  matrix: GRMatrix;
  visualization: GRMVisualization | null;
  selectedCell: { row: number; col: number } | null;
  hoveredCell: { row: number; col: number } | null;
  onCellClick: (cell: { row: number; col: number }) => void;
  onCellHover: (cell: { row: number; col: number } | null) => void;
}> = ({ matrix, selectedCell, hoveredCell, onCellClick, onCellHover }) => {
  const cellSize = 8;
  const maxDisplay = 50; // Limit display for performance
  const displaySize = Math.min(matrix.animalIds.length, maxDisplay);

  return (
    <div className="relative">
      <div className="flex">
        {/* Y-axis labels */}
        <div className="flex flex-col">
          {matrix.animalIds.slice(0, displaySize).map((animalId, i) => (
            <div
              key={i}
              className="text-xs text-gray-600 pr-2 flex items-center justify-end"
              style={{ height: cellSize, minHeight: cellSize }}
            >
              {animalId}
            </div>
          ))}
        </div>
        
        {/* Matrix */}
        <div>
          {/* X-axis labels */}
          <div className="flex mb-1">
            {matrix.animalIds.slice(0, displaySize).map((animalId, j) => (
              <div
                key={j}
                className="text-xs text-gray-600 text-center transform -rotate-45 origin-bottom-left"
                style={{ width: cellSize, height: 20 }}
              >
                {animalId}
              </div>
            ))}
          </div>
          
          {/* Heatmap cells */}
          <div className="border">
            {matrix.matrix.slice(0, displaySize).map((row, i) => (
              <div key={i} className="flex">
                {row.slice(0, displaySize).map((value, j) => {
                  const intensity = Math.max(0, Math.min(1, (value + 1) / 2)); // Normalize to 0-1
                  const color = `hsl(${240 + intensity * 120}, 70%, ${20 + intensity * 60}%)`;
                  const isSelected = selectedCell?.row === i && selectedCell?.col === j;
                  const isHovered = hoveredCell?.row === i && hoveredCell?.col === j;
                  
                  return (
                    <div
                      key={j}
                      className={`border-r border-b cursor-pointer ${
                        isSelected ? 'ring-2 ring-blue-500' : ''
                      } ${isHovered ? 'ring-1 ring-gray-400' : ''}`}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: color
                      }}
                      title={`${matrix.animalIds[i]} × ${matrix.animalIds[j]}: ${value.toFixed(3)}`}
                      onClick={() => onCellClick({ row: i, col: j })}
                      onMouseEnter={() => onCellHover({ row: i, col: j })}
                      onMouseLeave={() => onCellHover(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {displaySize < matrix.animalIds.length && (
        <div className="mt-2 text-sm text-gray-500 text-center">
          Showing {displaySize} × {displaySize} of {matrix.animalIds.length} × {matrix.animalIds.length} matrix
        </div>
      )}
    </div>
  );
};

export default GRMBuilder; 