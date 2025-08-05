import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, TrendingUp, AlertTriangle, Download, Settings, 
  Eye, Zap, Target, BarChart3, Layers, Network, Filter,
  Users, Brain, ChevronDown, Info, RefreshCw, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { genomicDiversityService } from '@/services/genomicDiversityService';
import {
  GenomicDiversityAnalysis,
  DiversityConfiguration,
  GenomicDistanceMatrix,
  InbreedingAnalysis,
  InbreedingAlert,
  ExportOptions,
  CohortFilters
} from '@/shared/types/genomicDiversity';

interface GenomicDiversityMatrixProps {
  initialConfig?: Partial<DiversityConfiguration>;
}

const GenomicDiversityMatrix: React.FC<GenomicDiversityMatrixProps> = ({ 
  initialConfig 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'matrix' | 'inbreeding' | 'metrics' | 'commentary' | 'exports'>('overview');
  const [analysis, setAnalysis] = useState<GenomicDiversityAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<CohortFilters>({});
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'PDF',
    includeMatrix: true,
    includeInbreeding: true,
    includeMetrics: true,
    includeCommentary: true,
    includeVisualization: true,
    imageResolution: 'High',
    compressionLevel: 0.8,
    includeRawData: false,
    includeCalculations: true,
    includeMetadata: true,
    anonymizeData: false,
    maskSensitiveInfo: false,
    exportedBy: 'current_user',
    exportedAt: new Date().toISOString(),
    purpose: 'Research Analysis'
  });

  const [config, setConfig] = useState<DiversityConfiguration>({
    analysisScope: {
      animalIds: [],
      cohortFilters: {},
      snpPanelId: 'DEFAULT_80K',
      genomicModelId: 'STANDARD_V1'
    },
    matrixSettings: {
      distanceMetric: 'IBS',
      normalizationMethod: 'MinMax',
      filterSettings: {
        minMAF: 0.05,
        maxMissingRate: 0.10,
        hwePValue: 1e-6,
        linkageDisequilibrium: {
          enabled: true,
          threshold: 0.8,
          windowSize: 50
        }
      },
      clusteringEnabled: true,
      clusteringMethod: 'Hierarchical'
    },
    inbreedingSettings: {
      methods: ['SNP_Based', 'ROH_Based'],
      rohSettings: {
        minSNPs: 20,
        minLength: 1.0,
        maxGaps: 5,
        maxMissingData: 0.10,
        slidingWindow: {
          size: 50,
          overlap: 50
        }
      },
      pedigreeComparison: true,
      alertThreshold: 0.25
    },
    visualizationSettings: {
      colorScheme: 'Viridis',
      matrixOrder: 'Clustered',
      showLabels: true,
      showDendrogram: true,
      heatmapSize: 'Medium'
    },
    exportSettings: {
      includeRawData: true,
      includeVisualization: true,
      includeReports: true,
      imageResolution: 'High',
      reportFormat: 'Comprehensive'
    },
    ...initialConfig
  });

  useEffect(() => {
    if (Object.keys(filters).length > 0) {
      performAnalysis();
    }
  }, [filters]);

  const performAnalysis = useCallback(async () => {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const analysisResult = await genomicDiversityService.performDiversityAnalysis(config);
      setAnalysis(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  }, [config, loading]);

  const handleExport = async (format: string) => {
    if (!analysis) return;
    
    try {
      setLoading(true);
      const options: ExportOptions = { ...exportOptions, format: format as any };
      const blob = await genomicDiversityService.exportAnalysis(analysis.analysisId, options);
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `genomic_diversity_${analysis.analysisId}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Export failed');
    } finally {
      setLoading(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-lg border border-purple-200">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-purple-100 p-2 rounded-lg">
            <Network className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Genomic Diversity Matrix & Inbreeding Estimator</h2>
            <p className="text-gray-600">Comprehensive population genomic analysis and breeding guidance</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-purple-100">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Population Size</span>
            </div>
            <p className="text-2xl font-bold text-purple-600 mt-1">
              {analysis ? analysis.analysisMetrics.animalsAnalyzed.toLocaleString() : '150'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">SNPs Analyzed</span>
            </div>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {analysis ? analysis.analysisMetrics.snpsUsed.toLocaleString() : '65,000'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-green-100">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Data Quality</span>
            </div>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {analysis ? `${(analysis.analysisMetrics.dataQuality * 100).toFixed(1)}%` : '94.2%'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-amber-100">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-amber-600" />
              <span className="text-sm font-medium text-gray-700">Effective Size</span>
            </div>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {analysis ? analysis.populationMetrics.effectiveSize.current : '165'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Analysis Setup */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Analysis Setup</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Distance Metric
            </label>
            <select
              value={config.matrixSettings.distanceMetric}
              onChange={(e) => setConfig(prev => ({
                ...prev,
                matrixSettings: {
                  ...prev.matrixSettings,
                  distanceMetric: e.target.value as any
                }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="IBS">IBS (Identity by State)</option>
              <option value="GRM">GRM (Genomic Relationship Matrix)</option>
              <option value="KING">KING Kinship</option>
              <option value="Euclidean">Euclidean Distance</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Inbreeding Alert Threshold
            </label>
            <select
              value={config.inbreedingSettings.alertThreshold}
              onChange={(e) => setConfig(prev => ({
                ...prev,
                inbreedingSettings: {
                  ...prev.inbreedingSettings,
                  alertThreshold: parseFloat(e.target.value)
                }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="0.125">12.5% (Moderate)</option>
              <option value="0.200">20.0% (High)</option>
              <option value="0.250">25.0% (Critical)</option>
              <option value="0.300">30.0% (Extreme)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Clustering Method
            </label>
            <select
              value={config.matrixSettings.clusteringMethod || 'Hierarchical'}
              onChange={(e) => setConfig(prev => ({
                ...prev,
                matrixSettings: {
                  ...prev.matrixSettings,
                  clusteringMethod: e.target.value as any
                }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="Hierarchical">Hierarchical</option>
              <option value="KMeans">K-Means</option>
              <option value="DBSCAN">DBSCAN</option>
            </select>
          </div>
        </div>
        
        <div className="mt-6 flex space-x-3">
          <Button
            onClick={performAnalysis}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Run Analysis
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setActiveTab('matrix')}
            disabled={!analysis}
          >
            <Network className="h-4 w-4 mr-2" />
            View Matrix
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setActiveTab('inbreeding')}
            disabled={!analysis}
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Inbreeding Analysis
          </Button>
        </div>
      </div>

      {/* Recent Analysis Results */}
      {analysis && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Latest Analysis Results</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Diversity Status</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Overall Diversity</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    analysis.aiCommentary.overallAssessment.diversityStatus === 'Excellent' ? 'bg-green-100 text-green-800' :
                    analysis.aiCommentary.overallAssessment.diversityStatus === 'Good' ? 'bg-blue-100 text-blue-800' :
                    analysis.aiCommentary.overallAssessment.diversityStatus === 'Fair' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {analysis.aiCommentary.overallAssessment.diversityStatus}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Shannon Index</span>
                  <span className="text-sm font-medium">
                    {analysis.populationMetrics.diversityIndices.shannonIndex.toFixed(2)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Simpson Index</span>
                  <span className="text-sm font-medium">
                    {analysis.populationMetrics.diversityIndices.simpsonIndex.toFixed(3)}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Inbreeding Assessment</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    analysis.aiCommentary.overallAssessment.inbreedingStatus === 'Low' ? 'bg-green-100 text-green-800' :
                    analysis.aiCommentary.overallAssessment.inbreedingStatus === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {analysis.aiCommentary.overallAssessment.inbreedingStatus}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Population Mean</span>
                  <span className="text-sm font-medium">
                    {(analysis.inbreedingAnalysis.populationInbreeding.summary.meanInbreeding * 100).toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">High Risk Animals</span>
                  <span className="text-sm font-medium text-red-600">
                    {analysis.inbreedingAnalysis.populationInbreeding.riskAssessment.veryHighInbreeding}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Active Alerts */}
          {analysis.inbreedingAnalysis.inbreedingAlerts.length > 0 && (
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <span className="font-medium text-amber-800">Active Alerts</span>
              </div>
              
              <div className="space-y-2">
                {analysis.inbreedingAnalysis.inbreedingAlerts.slice(0, 3).map((alert, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm text-amber-700">{alert.title}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      alert.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderMatrixTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Genomic Distance Matrix</h3>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Configure
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
        
        {analysis ? (
          <div className="space-y-4">
            {/* Matrix Visualization Placeholder */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-8 rounded-lg border border-purple-200 text-center">
              <Network className="h-16 w-16 text-purple-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">Interactive Heatmap</h4>
              <p className="text-gray-600 mb-4">
                {analysis.diversityMatrix.dimensions.rows} × {analysis.diversityMatrix.dimensions.columns} matrix
              </p>
              <p className="text-sm text-gray-500">
                Distance metric: {config.matrixSettings.distanceMetric} | 
                Range: {analysis.diversityMatrix.statistics.minDistance.toFixed(3)} - {analysis.diversityMatrix.statistics.maxDistance.toFixed(3)}
              </p>
            </div>
            
            {/* Matrix Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Mean Distance</div>
                <div className="text-xl font-semibold text-gray-900">
                  {analysis.diversityMatrix.statistics.meanDistance.toFixed(3)}
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Std Deviation</div>
                <div className="text-xl font-semibold text-gray-900">
                  {analysis.diversityMatrix.statistics.standardDeviation.toFixed(3)}
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Data Quality</div>
                <div className="text-xl font-semibold text-gray-900">
                  {(analysis.diversityMatrix.quality.dataCompleteness * 100).toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Clustering</div>
                <div className="text-xl font-semibold text-gray-900">
                  {analysis.diversityMatrix.clustering?.optimalClusters || 'N/A'} Clusters
                </div>
              </div>
            </div>
            
            {/* Clustering Results */}
            {analysis.diversityMatrix.clustering && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Genetic Clusters</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.diversityMatrix.clustering.clusters.slice(0, 4).map((cluster, index) => (
                    <div key={cluster.clusterId} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{cluster.clusterName}</span>
                        <span className="text-sm text-gray-600">{cluster.animalIds.length} animals</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Avg Inbreeding: {(cluster.characteristics.averageInbreeding * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">
                        Diversity: {(cluster.characteristics.geneticDiversity * 100).toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Network className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>Run analysis to view genomic distance matrix</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderInbreedingTab = () => (
    <div className="space-y-6">
      {analysis ? (
        <>
          {/* Population Summary */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Population Inbreeding Summary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-600">Mean Inbreeding</div>
                <div className="text-2xl font-bold text-blue-700">
                  {(analysis.inbreedingAnalysis.populationInbreeding.summary.meanInbreeding * 100).toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="text-sm text-green-600">Low Risk Animals</div>
                <div className="text-2xl font-bold text-green-700">
                  {analysis.inbreedingAnalysis.populationInbreeding.riskAssessment.lowInbreeding}
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="text-sm text-yellow-600">High Risk Animals</div>
                <div className="text-2xl font-bold text-yellow-700">
                  {analysis.inbreedingAnalysis.populationInbreeding.riskAssessment.highInbreeding}
                </div>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="text-sm text-red-600">Critical Animals</div>
                <div className="text-2xl font-bold text-red-700">
                  {analysis.inbreedingAnalysis.populationInbreeding.riskAssessment.veryHighInbreeding}
                </div>
              </div>
            </div>
            
            {/* Effective Population Size */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Effective Population Size</h4>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Current: {analysis.inbreedingAnalysis.populationInbreeding.effectivePopulationSize.current}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  analysis.inbreedingAnalysis.populationInbreeding.effectivePopulationSize.status === 'Adequate' ? 'bg-green-100 text-green-800' :
                  analysis.inbreedingAnalysis.populationInbreeding.effectivePopulationSize.status === 'Concerning' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {analysis.inbreedingAnalysis.populationInbreeding.effectivePopulationSize.status}
                </span>
              </div>
            </div>
          </div>
          
          {/* Inbreeding Alerts */}
          {analysis.inbreedingAnalysis.inbreedingAlerts.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Inbreeding Alerts</h3>
              
              <div className="space-y-4">
                {analysis.inbreedingAnalysis.inbreedingAlerts.map((alert, index) => (
                  <div key={alert.alertId} className={`p-4 rounded-lg border ${
                    alert.severity === 'Critical' ? 'bg-red-50 border-red-200' :
                    alert.severity === 'High' ? 'bg-orange-50 border-orange-200' :
                    alert.severity === 'Medium' ? 'bg-yellow-50 border-yellow-200' :
                    'bg-blue-50 border-blue-200'
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className={`h-5 w-5 ${
                          alert.severity === 'Critical' ? 'text-red-600' :
                          alert.severity === 'High' ? 'text-orange-600' :
                          alert.severity === 'Medium' ? 'text-yellow-600' :
                          'text-blue-600'
                        }`} />
                        <span className="font-medium text-gray-900">{alert.title}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        alert.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                        alert.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                        alert.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="font-medium text-gray-700">Animals Affected:</span>
                        <span className="ml-1 text-gray-600">{alert.animalsAffected.length}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Urgency:</span>
                        <span className="ml-1 text-gray-600">{alert.urgency.replace('_', ' ')}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Trend:</span>
                        <span className="ml-1 text-gray-600">{alert.trend}</span>
                      </div>
                    </div>
                    
                    {alert.recommendations.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <span className="text-xs font-medium text-gray-700">Recommendations:</span>
                        <ul className="text-xs text-gray-600 mt-1 space-y-1">
                          {alert.recommendations.slice(0, 3).map((rec, idx) => (
                            <li key={idx}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* ROH Analysis */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Runs of Homozygosity (ROH) Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Average ROH Length</div>
                <div className="text-lg font-semibold text-gray-900">
                  {analysis.inbreedingAnalysis.rohAnalysis.populationROH.averageROHLength.toFixed(1)} Mb
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Average ROH %</div>
                <div className="text-lg font-semibold text-gray-900">
                  {analysis.inbreedingAnalysis.rohAnalysis.populationROH.averageROHPercentage.toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">Total ROH Segments</div>
                <div className="text-lg font-semibold text-gray-900">
                  {analysis.inbreedingAnalysis.rohAnalysis.populationROH.totalROHSegments.toLocaleString()}
                </div>
              </div>
            </div>
            
            {/* ROH Length Distribution */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">ROH Length Distribution</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {analysis.inbreedingAnalysis.rohAnalysis.lengthDistribution.map((dist, index) => (
                  <div key={index} className="text-center">
                    <div className="text-sm text-gray-600">{dist.class}</div>
                    <div className="text-lg font-semibold text-gray-900">{dist.count}</div>
                    <div className="text-xs text-gray-500">{dist.animals} animals</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run analysis to view inbreeding assessment</p>
        </div>
      )}
    </div>
  );

  const renderMetricsTab = () => (
    <div className="space-y-6">
      {analysis ? (
        <>
          {/* Diversity Indices */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Genetic Diversity Metrics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-blue-600">Shannon Index</div>
                <div className="text-2xl font-bold text-blue-700">
                  {analysis.populationMetrics.diversityIndices.shannonIndex.toFixed(2)}
                </div>
                <div className="text-xs text-blue-600 mt-1">Allelic diversity</div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-sm text-green-600">Simpson Index</div>
                <div className="text-2xl font-bold text-green-700">
                  {analysis.populationMetrics.diversityIndices.simpsonIndex.toFixed(3)}
                </div>
                <div className="text-xs text-green-600 mt-1">Heterozygosity</div>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-sm text-purple-600">Pielou Evenness</div>
                <div className="text-2xl font-bold text-purple-700">
                  {analysis.populationMetrics.diversityIndices.pielou.toFixed(3)}
                </div>
                <div className="text-xs text-purple-600 mt-1">Distribution balance</div>
              </div>
              
              <div className="bg-amber-50 p-4 rounded-lg">
                <div className="text-sm text-amber-600">Allelic Richness</div>
                <div className="text-2xl font-bold text-amber-700">
                  {analysis.populationMetrics.diversityIndices.richness.toFixed(1)}
                </div>
                <div className="text-xs text-amber-600 mt-1">Avg alleles/locus</div>
              </div>
            </div>
          </div>
          
          {/* Population Structure */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Population Structure</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">F-Statistics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">FST (Population differentiation)</span>
                    <span className="font-medium">{analysis.populationMetrics.structure.fst.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">FIS (Inbreeding coefficient)</span>
                    <span className="font-medium">{analysis.populationMetrics.structure.fis.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">FIT (Total inbreeding)</span>
                    <span className="font-medium">{analysis.populationMetrics.structure.fit.toFixed(4)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Effective Population Size</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Current Ne</span>
                    <span className="font-medium">{analysis.populationMetrics.effectiveSize.current}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Variance</span>
                    <span className="font-medium">±{analysis.populationMetrics.effectiveSize.variance.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Method</span>
                    <span className="font-medium text-xs">{analysis.populationMetrics.effectiveSize.method.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* PCA Results */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Principal Component Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Variance Explained</h4>
                <div className="space-y-2">
                  {analysis.populationMetrics.pca.varianceExplained.slice(0, 5).map((variance, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">PC{index + 1}</span>
                      <span className="font-medium">{variance.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Population Structure Visualization</h4>
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    {analysis.populationMetrics.pca.coordinates.length} animals plotted
                  </p>
                  <p className="text-xs text-gray-500">
                    First 3 PCs explain {analysis.populationMetrics.pca.varianceExplained.slice(0, 3).reduce((a, b) => a + b, 0).toFixed(1)}% variance
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <BarChart3 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run analysis to view population metrics</p>
        </div>
      )}
    </div>
  );

  const renderCommentaryTab = () => (
    <div className="space-y-6">
      {analysis ? (
        <>
          {/* AI Assessment */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Brain className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI Analysis Summary</h3>
                <p className="text-sm text-gray-600">Generated {new Date(analysis.aiCommentary.generatedAt).toLocaleDateString()}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Diversity Status</div>
                <div className={`text-lg font-semibold ${
                  analysis.aiCommentary.overallAssessment.diversityStatus === 'Excellent' ? 'text-green-600' :
                  analysis.aiCommentary.overallAssessment.diversityStatus === 'Good' ? 'text-blue-600' :
                  analysis.aiCommentary.overallAssessment.diversityStatus === 'Fair' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {analysis.aiCommentary.overallAssessment.diversityStatus}
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Inbreeding Status</div>
                <div className={`text-lg font-semibold ${
                  analysis.aiCommentary.overallAssessment.inbreedingStatus === 'Low' ? 'text-green-600' :
                  analysis.aiCommentary.overallAssessment.inbreedingStatus === 'Moderate' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {analysis.aiCommentary.overallAssessment.inbreedingStatus}
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Key Recommendations</h4>
              <ul className="space-y-1">
                {analysis.aiCommentary.overallAssessment.recommendations.slice(0, 4).map((rec, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          {/* Detailed Analysis */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Analysis</h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Population Structure</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.detailedAnalysis.populationStructure}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Inbreeding Trends</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.detailedAnalysis.inbreedingTrends}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Genetic Diversity Assessment</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.detailedAnalysis.geneticDiversity}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Breeding Strategy Analysis</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.detailedAnalysis.breedingStrategy}
                </p>
              </div>
            </div>
          </div>
          
          {/* Breeding Recommendations */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Strategic Breeding Recommendations</h3>
            
            <div className="space-y-4">
              {analysis.aiCommentary.breedingRecommendations.map((rec, index) => (
                <div key={rec.recommendationId} className={`p-4 rounded-lg border ${
                  rec.priority === 'High' ? 'bg-red-50 border-red-200' :
                  rec.priority === 'Medium' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">{rec.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rec.priority === 'High' ? 'bg-red-100 text-red-800' :
                      rec.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {rec.priority} Priority
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-medium text-gray-700 mb-1">Expected Outcomes</div>
                      <div className="text-xs text-gray-600">
                        Inbreeding reduction: {(rec.expectedOutcomes.inbreedingReduction * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-600">
                        Diversity increase: {(rec.expectedOutcomes.diversityIncrease * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-600">
                        Timeline: {rec.expectedOutcomes.timeToEffect}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs font-medium text-gray-700 mb-1">Implementation</div>
                      <div className="text-xs text-gray-600">
                        Timeline: {rec.implementation.timeline}
                      </div>
                      <div className="text-xs text-gray-600">
                        Confidence: {(rec.expectedOutcomes.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  
                  {rec.suggestions.linesCombinations.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="text-xs font-medium text-gray-700 mb-2">Recommended Line Combinations</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {rec.suggestions.linesCombinations.slice(0, 4).map((combo, idx) => (
                          <div key={idx} className="text-xs bg-white p-2 rounded border">
                            <div className="font-medium">{combo.sireLine} × {combo.damLine}</div>
                            <div className="text-gray-600">
                              Expected F: {(combo.expectedInbreeding * 100).toFixed(1)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* Confidence Metrics */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Confidence</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {(analysis.aiCommentary.confidence.analysisQuality * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Analysis Quality</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {(analysis.aiCommentary.confidence.dataCompleteness * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Data Completeness</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {(analysis.aiCommentary.confidence.recommendationStrength * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Recommendation Strength</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {(analysis.aiCommentary.confidence.predictionAccuracy * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Prediction Accuracy</div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Brain className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run analysis to view AI commentary</p>
        </div>
      )}
    </div>
  );

  const renderExportsTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Analysis</h3>
        
        {analysis ? (
          <div className="space-y-6">
            {/* Export Format Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['PDF', 'CSV', 'Excel', 'PNG', 'JSON'].map((format) => (
                  <button
                    key={format}
                    onClick={() => setExportOptions(prev => ({ ...prev, format: format as any }))}
                    className={`p-3 text-center border rounded-lg transition-colors ${
                      exportOptions.format === format
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Download className="h-5 w-5 mx-auto mb-1" />
                    <div className="text-sm font-medium">{format}</div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Content Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Content to Include</label>
              <div className="space-y-2">
                {[
                  { key: 'includeMatrix', label: 'Distance Matrix' },
                  { key: 'includeInbreeding', label: 'Inbreeding Analysis' },
                  { key: 'includeMetrics', label: 'Population Metrics' },
                  { key: 'includeCommentary', label: 'AI Commentary' },
                  { key: 'includeVisualization', label: 'Visualizations' },
                  { key: 'includeRawData', label: 'Raw Data' }
                ].map((option) => (
                  <label key={option.key} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={exportOptions[option.key as keyof ExportOptions] as boolean}
                      onChange={(e) => setExportOptions(prev => ({
                        ...prev,
                        [option.key]: e.target.checked
                      }))}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
            
            {/* Export Actions */}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex space-x-3">
                <Button
                  onClick={() => handleExport(exportOptions.format)}
                  disabled={loading}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export {exportOptions.format}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => handleExport('CSV')}
                  disabled={loading}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Quick CSV
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => handleExport('PDF')}
                  disabled={loading}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Report PDF
                </Button>
              </div>
            </div>
            
            {/* Export History */}
            <div className="pt-6 border-t border-gray-200">
              <h4 className="font-medium text-gray-900 mb-3">Recent Exports</h4>
              <div className="space-y-2">
                {[
                  { name: 'Diversity Analysis Report', format: 'PDF', date: '2024-01-15', size: '2.4 MB' },
                  { name: 'Inbreeding Data Export', format: 'CSV', date: '2024-01-14', size: '1.2 MB' },
                  { name: 'Population Metrics', format: 'Excel', date: '2024-01-13', size: '3.1 MB' }
                ].map((export_, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">{export_.name}</div>
                      <div className="text-sm text-gray-600">{export_.format} • {export_.date} • {export_.size}</div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Download className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>Run analysis to enable exports</p>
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
            <span className="font-medium text-red-800">Analysis Error</span>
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
    <div className="max-w-7xl mx-auto p-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'matrix', label: 'Distance Matrix', icon: Network },
            { id: 'inbreeding', label: 'Inbreeding Analysis', icon: AlertTriangle },
            { id: 'metrics', label: 'Population Metrics', icon: BarChart3 },
            { id: 'commentary', label: 'AI Commentary', icon: Brain },
            { id: 'exports', label: 'Export & Share', icon: Download }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className={`h-5 w-5 mr-2 ${
                  activeTab === tab.id ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500'
                }`} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'matrix' && renderMatrixTab()}
      {activeTab === 'inbreeding' && renderInbreedingTab()}
      {activeTab === 'metrics' && renderMetricsTab()}
      {activeTab === 'commentary' && renderCommentaryTab()}
      {activeTab === 'exports' && renderExportsTab()}
    </div>
  );
};

export default GenomicDiversityMatrix; 