import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, Shield, AlertTriangle, Download, Settings, 
  Eye, Zap, Target, BarChart3, Users, Brain, ChevronDown, 
  Info, RefreshCw, Calendar, CheckCircle, XCircle, Filter,
  TrendingUp, Database, FileText, Layers
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { qualityControlService } from '@/services/qualityControlService';
import {
  QualityControlAnalysis,
  QCConfiguration,
  SampleQCResults,
  SNPQCResults,
  FlaggedSample,
  FlaggedSNP,
  QCAICommentary,
  SampleFilters,
  SNPFilters
} from '@/shared/types/qualityControl';

interface QualityControlDashboardProps {
  initialConfig?: Partial<QCConfiguration>;
}

const QualityControlDashboard: React.FC<QualityControlDashboardProps> = ({ 
  initialConfig 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'sample-qc' | 'snp-qc' | 'validation' | 'ai-commentary' | 'export'>('overview');
  const [analysis, setAnalysis] = useState<QualityControlAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sampleFilters, setSampleFilters] = useState<SampleFilters>({
    minCallRate: 0.95,
    maxCallRate: 1.0,
    minHeterozygosity: 0.20,
    maxHeterozygosity: 0.45,
    maxPiHat: 0.90,
    requireSexCheck: true,
    excludeOutliers: true,
    customFilters: []
  });
  const [snpFilters, setSNPFilters] = useState<SNPFilters>({
    minMAF: 0.01,
    maxMAF: 0.50,
    minCallRate: 0.95,
    hwePValueThreshold: 0.001,
    maxLDThreshold: 0.8,
    excludeXLinked: false,
    excludeYLinked: false,
    excludeMitochondrial: false,
    chromosomesToInclude: [],
    customFilters: []
  });

  const [config, setConfig] = useState<QCConfiguration>({
    analysisName: 'Genomic QC Analysis',
    description: 'Comprehensive quality control analysis for genomic data',
    inputSettings: {
      dataSource: 'Uploaded Dataset',
      fileFormat: 'PLINK',
      species: 'Bovine',
      populationType: 'Outbred'
    },
    sampleQCSettings: {
      filters: sampleFilters,
      thresholds: {
        minCallRate: 0.95,
        maxCallRate: 1.0,
        minHeterozygosity: 0.20,
        maxHeterozygosity: 0.45,
        maxInbreeding: 0.25,
        maxPiHat: 0.90,
        sexCheckThreshold: 0.95
      },
      enableSexCheck: true,
      enableRelationshipCheck: true,
      enableOutlierDetection: true
    },
    snpQCSettings: {
      filters: snpFilters,
      thresholds: {
        minMAF: 0.01,
        maxMAF: 0.50,
        minCallRate: 0.95,
        hwePValueThreshold: 0.001,
        maxLDThreshold: 0.8,
        differentialMissingPValue: 0.01
      },
      enableHWETest: true,
      enableLDPruning: false,
      enableDifferentialMissingness: false
    },
    analysisSettings: {
      generatePlots: true,
      plotResolution: 'High',
      includeAICommentary: true,
      verboseOutput: true
    },
    exportSettings: {
      autoExportFiltered: false,
      exportFormats: ['PLINK', 'VCF'],
      includeReports: true,
      reportFormats: ['PDF']
    },
    ...initialConfig
  });

  useEffect(() => {
    // Auto-run analysis on component mount
    performQC();
  }, []);

  const performQC = useCallback(async () => {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const qcAnalysis = await qualityControlService.performQualityControl(config);
      setAnalysis(qcAnalysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'QC analysis failed');
    } finally {
      setLoading(false);
    }
  }, [config, loading]);

  const handleExport = async (format: string) => {
    if (!analysis) return;
    
    try {
      setLoading(true);
      const blob = await qualityControlService.exportQCResults(
        analysis.analysisId, 
        format, 
        { includeDetails: true }
      );
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qc_analysis_${analysis.analysisId}.${format.toLowerCase()}`;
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
      <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-lg border border-blue-200">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Shield className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Genomic Quality Control Dashboard</h2>
            <p className="text-gray-600">Comprehensive data quality assessment and filtering</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Total Samples</span>
            </div>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {analysis ? analysis.inputData.totalSamples.toLocaleString() : '247'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-green-100">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Total SNPs</span>
            </div>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {analysis ? analysis.inputData.totalSNPs.toLocaleString() : '75,842'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-purple-100">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Data Quality</span>
            </div>
            <p className="text-2xl font-bold text-purple-600 mt-1">
              {analysis ? `${(analysis.analysisMetrics.dataQuality * 100).toFixed(1)}%` : '91.3%'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-amber-100">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-amber-600" />
              <span className="text-sm font-medium text-gray-700">Analysis Status</span>
            </div>
            <p className="text-lg font-bold text-amber-600 mt-1">
              {analysis?.status || 'Ready'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick QC Setup */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick QC Configuration</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sample Call Rate Threshold
            </label>
            <select
              value={config.sampleQCSettings.thresholds.minCallRate}
              onChange={(e) => setConfig(prev => ({
                ...prev,
                sampleQCSettings: {
                  ...prev.sampleQCSettings,
                  thresholds: {
                    ...prev.sampleQCSettings.thresholds,
                    minCallRate: parseFloat(e.target.value)
                  }
                }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="0.90">90% (Relaxed)</option>
              <option value="0.95">95% (Standard)</option>
              <option value="0.98">98% (Strict)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SNP MAF Threshold
            </label>
            <select
              value={config.snpQCSettings.thresholds.minMAF}
              onChange={(e) => setConfig(prev => ({
                ...prev,
                snpQCSettings: {
                  ...prev.snpQCSettings,
                  thresholds: {
                    ...prev.snpQCSettings.thresholds,
                    minMAF: parseFloat(e.target.value)
                  }
                }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="0.001">0.1% (Very Rare)</option>
              <option value="0.01">1% (Rare)</option>
              <option value="0.05">5% (Common)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              HWE p-value Threshold
            </label>
            <select
              value={config.snpQCSettings.thresholds.hwePValueThreshold}
              onChange={(e) => setConfig(prev => ({
                ...prev,
                snpQCSettings: {
                  ...prev.snpQCSettings,
                  thresholds: {
                    ...prev.snpQCSettings.thresholds,
                    hwePValueThreshold: parseFloat(e.target.value)
                  }
                }
              }))}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="0.0001">1e-4 (Very Strict)</option>
              <option value="0.001">1e-3 (Strict)</option>
              <option value="0.01">1e-2 (Relaxed)</option>
            </select>
          </div>
        </div>
        
        <div className="mt-6 flex space-x-3">
          <Button
            onClick={performQC}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Running QC...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Run Quality Control
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setActiveTab('sample-qc')}
            disabled={!analysis}
          >
            <Users className="h-4 w-4 mr-2" />
            Sample QC
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setActiveTab('snp-qc')}
            disabled={!analysis}
          >
            <Database className="h-4 w-4 mr-2" />
            SNP QC
          </Button>
        </div>
      </div>

      {/* QC Results Summary */}
      {analysis && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">QC Results Summary</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Sample Quality</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Passing Samples</span>
                  <span className="font-medium">
                    {analysis.sampleQC.overallStats.passingSamples}/{analysis.sampleQC.overallStats.totalSamples}
                    ({((analysis.sampleQC.overallStats.passingSamples / analysis.sampleQC.overallStats.totalSamples) * 100).toFixed(1)}%)
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Average Call Rate</span>
                  <span className="font-medium">
                    {(analysis.sampleQC.overallStats.callRateStats.mean * 100).toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sex Mismatches</span>
                  <span className={`font-medium ${analysis.sampleQC.overallStats.sexCheckStats.sexMismatches > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {analysis.sampleQC.overallStats.sexCheckStats.sexMismatches}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Duplicate Pairs</span>
                  <span className={`font-medium ${analysis.sampleQC.overallStats.relationshipStats.duplicatePairs > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {analysis.sampleQC.overallStats.relationshipStats.duplicatePairs}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">SNP Quality</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Passing SNPs</span>
                  <span className="font-medium">
                    {analysis.snpQC.overallStats.passingSNPs.toLocaleString()}/{analysis.snpQC.overallStats.totalSNPs.toLocaleString()}
                    ({((analysis.snpQC.overallStats.passingSNPs / analysis.snpQC.overallStats.totalSNPs) * 100).toFixed(1)}%)
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Average MAF</span>
                  <span className="font-medium">
                    {(analysis.snpQC.overallStats.mafStats.mean * 100).toFixed(2)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">HWE Violations</span>
                  <span className="font-medium">
                    {analysis.snpQC.overallStats.hweStats.significantDeviations.toLocaleString()}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Rare Variants</span>
                  <span className="font-medium">
                    {analysis.snpQC.overallStats.mafStats.rareVariants.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Quality Assessment */}
          {analysis.aiCommentary && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Brain className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-800">AI Quality Assessment</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-blue-700">Data Quality:</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                    analysis.aiCommentary.overallAssessment.dataQuality === 'Excellent' ? 'bg-green-100 text-green-800' :
                    analysis.aiCommentary.overallAssessment.dataQuality === 'Good' ? 'bg-blue-100 text-blue-800' :
                    analysis.aiCommentary.overallAssessment.dataQuality === 'Fair' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {analysis.aiCommentary.overallAssessment.dataQuality}
                  </span>
                </div>
                
                <div>
                  <span className="text-sm text-blue-700">Analysis Ready:</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                    analysis.aiCommentary.overallAssessment.readinessForAnalysis === 'Ready' ? 'bg-green-100 text-green-800' :
                    analysis.aiCommentary.overallAssessment.readinessForAnalysis === 'Needs_Filtering' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {analysis.aiCommentary.overallAssessment.readinessForAnalysis.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <p className="text-sm text-blue-700 mt-3">{analysis.aiCommentary.overallAssessment.summary}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderSampleQCTab = () => (
    <div className="space-y-6">
      {analysis ? (
        <>
          {/* Sample QC Overview */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sample-Level Quality Control</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="text-sm text-green-600">Passing QC</div>
                <div className="text-2xl font-bold text-green-700">
                  {analysis.sampleQC.overallStats.passingSamples}
                </div>
                <div className="text-xs text-green-600">
                  {((analysis.sampleQC.overallStats.passingSamples / analysis.sampleQC.overallStats.totalSamples) * 100).toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="text-sm text-yellow-600">Warning</div>
                <div className="text-2xl font-bold text-yellow-700">
                  {analysis.sampleQC.overallStats.warningSamples}
                </div>
                <div className="text-xs text-yellow-600">
                  {((analysis.sampleQC.overallStats.warningSamples / analysis.sampleQC.overallStats.totalSamples) * 100).toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="text-sm text-red-600">Failing QC</div>
                <div className="text-2xl font-bold text-red-700">
                  {analysis.sampleQC.overallStats.failingSamples}
                </div>
                <div className="text-xs text-red-600">
                  {((analysis.sampleQC.overallStats.failingSamples / analysis.sampleQC.overallStats.totalSamples) * 100).toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-600">Average Call Rate</div>
                <div className="text-2xl font-bold text-blue-700">
                  {(analysis.sampleQC.overallStats.callRateStats.mean * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-blue-600">
                  ±{(analysis.sampleQC.overallStats.callRateStats.stdDev * 100).toFixed(1)}%
                </div>
              </div>
            </div>
            
            {/* Flagged Samples */}
            {analysis.sampleQC.flaggedSamples.length > 0 && (
              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <div className="flex items-center space-x-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <span className="font-medium text-amber-800">Flagged Samples ({analysis.sampleQC.flaggedSamples.length})</span>
                </div>
                
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {analysis.sampleQC.flaggedSamples.slice(0, 10).map((sample, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                      <div>
                        <span className="font-medium text-gray-900">{sample.sampleId}</span>
                        <span className="text-sm text-gray-600 ml-2">{sample.description}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          sample.severity === 'High' ? 'bg-red-100 text-red-800' :
                          sample.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {sample.severity}
                        </span>
                        <span className="text-sm text-gray-500">
                          {sample.value.toFixed(3)}
                        </span>
                      </div>
                    </div>
                  ))}
                  
                  {analysis.sampleQC.flaggedSamples.length > 10 && (
                    <div className="text-center text-sm text-gray-500 py-2">
                      ... and {analysis.sampleQC.flaggedSamples.length - 10} more flagged samples
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* Sample QC Plots Placeholder */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h4 className="font-medium text-gray-900 mb-4">Sample Quality Visualizations</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">Call Rate Distribution</h5>
                <p className="text-sm text-gray-600">
                  Mean: {(analysis.sampleQC.overallStats.callRateStats.mean * 100).toFixed(1)}%
                </p>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">Heterozygosity Distribution</h5>
                <p className="text-sm text-gray-600">
                  Mean: {(analysis.sampleQC.overallStats.heterozygosityStats.mean * 100).toFixed(1)}%
                </p>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">Sex Check Plot</h5>
                <p className="text-sm text-gray-600">
                  {analysis.sampleQC.overallStats.sexCheckStats.passingSexCheck} passing
                </p>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <Layers className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">Relationship Matrix</h5>
                <p className="text-sm text-gray-600">
                  {analysis.sampleQC.overallStats.relationshipStats.duplicatePairs} duplicates
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run QC analysis to view sample quality metrics</p>
        </div>
      )}
    </div>
  );

  const renderSNPQCTab = () => (
    <div className="space-y-6">
      {analysis ? (
        <>
          {/* SNP QC Overview */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">SNP-Level Quality Control</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="text-sm text-green-600">Passing QC</div>
                <div className="text-2xl font-bold text-green-700">
                  {analysis.snpQC.overallStats.passingSNPs.toLocaleString()}
                </div>
                <div className="text-xs text-green-600">
                  {((analysis.snpQC.overallStats.passingSNPs / analysis.snpQC.overallStats.totalSNPs) * 100).toFixed(1)}%
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-600">Common Variants</div>
                <div className="text-2xl font-bold text-blue-700">
                  {analysis.snpQC.overallStats.mafStats.commonVariants.toLocaleString()}
                </div>
                <div className="text-xs text-blue-600">MAF {'>'} 5%</div>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="text-sm text-purple-600">Rare Variants</div>
                <div className="text-2xl font-bold text-purple-700">
                  {analysis.snpQC.overallStats.mafStats.rareVariants.toLocaleString()}
                </div>
                <div className="text-xs text-purple-600">MAF {'<'} 5%</div>
              </div>
              
              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <div className="text-sm text-amber-600">HWE Violations</div>
                <div className="text-2xl font-bold text-amber-700">
                  {analysis.snpQC.overallStats.hweStats.significantDeviations.toLocaleString()}
                </div>
                <div className="text-xs text-amber-600">p &lt; 0.05</div>
              </div>
            </div>
            
            {/* Chromosome Statistics */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Chromosome Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {analysis.snpQC.overallStats.chromosomeStats.slice(0, 12).map((chr, index) => (
                  <div key={index} className="text-center bg-white p-2 rounded border">
                    <div className="font-medium text-gray-900">{chr.chromosome}</div>
                    <div className="text-sm text-gray-600">{chr.snpCount.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{chr.passingCount} pass</div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Flagged SNPs */}
            {analysis.snpQC.flaggedSNPs.length > 0 && (
              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <div className="flex items-center space-x-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <span className="font-medium text-amber-800">Flagged SNPs ({analysis.snpQC.flaggedSNPs.length})</span>
                </div>
                
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {analysis.snpQC.flaggedSNPs.slice(0, 10).map((snp, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                      <div>
                        <span className="font-medium text-gray-900">{snp.snpId}</span>
                        <span className="text-sm text-gray-600 ml-2">{snp.chromosome}:{snp.position}</span>
                        <span className="text-sm text-gray-500 ml-2">{snp.description}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          snp.severity === 'High' ? 'bg-red-100 text-red-800' :
                          snp.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {snp.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                  
                  {analysis.snpQC.flaggedSNPs.length > 10 && (
                    <div className="text-center text-sm text-gray-500 py-2">
                      ... and {analysis.snpQC.flaggedSNPs.length - 10} more flagged SNPs
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* SNP QC Plots Placeholder */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h4 className="font-medium text-gray-900 mb-4">SNP Quality Visualizations</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">MAF Distribution</h5>
                <p className="text-sm text-gray-600">
                  Mean: {(analysis.snpQC.overallStats.mafStats.mean * 100).toFixed(2)}%
                </p>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">Call Rate Distribution</h5>
                <p className="text-sm text-gray-600">
                  Mean: {(analysis.snpQC.overallStats.callRateStats.mean * 100).toFixed(1)}%
                </p>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">HWE p-values</h5>
                <p className="text-sm text-gray-600">
                  {analysis.snpQC.overallStats.hweStats.significantDeviations} violations
                </p>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h5 className="font-medium text-gray-900 mb-1">Chromosome Plot</h5>
                <p className="text-sm text-gray-600">
                  {analysis.snpQC.overallStats.chromosomeStats.length} chromosomes
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Database className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run QC analysis to view SNP quality metrics</p>
        </div>
      )}
    </div>
  );

  const renderValidationTab = () => (
    <div className="space-y-6">
      {analysis ? (
        <>
          {/* Before/After Comparison */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Before/After QC Comparison</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <h4 className="font-medium text-gray-900 mb-3">Samples</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Before:</span>
                    <span className="font-medium">{analysis.validationSummary.beforeAfterComparison.samples.before.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">After:</span>
                    <span className="font-medium text-green-600">{analysis.validationSummary.beforeAfterComparison.samples.after.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Retained:</span>
                    <span className="font-medium">{analysis.validationSummary.beforeAfterComparison.samples.percentKept.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              
              <div className="text-center">
                <h4 className="font-medium text-gray-900 mb-3">SNPs</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Before:</span>
                    <span className="font-medium">{analysis.validationSummary.beforeAfterComparison.snps.before.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">After:</span>
                    <span className="font-medium text-green-600">{analysis.validationSummary.beforeAfterComparison.snps.after.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Retained:</span>
                    <span className="font-medium">{analysis.validationSummary.beforeAfterComparison.snps.percentKept.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              
              <div className="text-center">
                <h4 className="font-medium text-gray-900 mb-3">Data Points</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Before:</span>
                    <span className="font-medium">{analysis.validationSummary.beforeAfterComparison.dataPoints.before.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">After:</span>
                    <span className="font-medium text-green-600">{analysis.validationSummary.beforeAfterComparison.dataPoints.after.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Retained:</span>
                    <span className="font-medium">{analysis.validationSummary.beforeAfterComparison.dataPoints.percentKept.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Quality Improvement */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Improvement Metrics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Overall Quality Improvement:</span>
                  <span className="text-lg font-bold text-green-600">
                    +{analysis.validationSummary.qualityImprovement.overallImprovement.toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Call Rate Improvement:</span>
                  <span className="text-lg font-bold text-blue-600">
                    +{(analysis.validationSummary.qualityImprovement.callRateImprovement * 100).toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Power Increase:</span>
                  <span className="text-lg font-bold text-purple-600">
                    +{analysis.validationSummary.qualityImprovement.powerIncrease.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">MAF Improvement:</span>
                  <span className="text-lg font-bold text-green-600">
                    +{(analysis.validationSummary.qualityImprovement.mafImprovement * 100).toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">HWE Improvement:</span>
                  <span className="text-lg font-bold text-blue-600">
                    +{analysis.validationSummary.qualityImprovement.hweImprovement.toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Confidence Increase:</span>
                  <span className="text-lg font-bold text-purple-600">
                    +{analysis.validationSummary.qualityImprovement.confidenceIncrease.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Filtering Steps */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtering Steps Applied</h3>
            
            <div className="space-y-3">
              {analysis.validationSummary.filteringSteps.map((step, index) => (
                <div key={step.stepId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">{step.stepName}</h4>
                      <p className="text-sm text-gray-600">{step.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      step.impact.recommendedAction === 'Apply' ? 'bg-green-100 text-green-800' :
                      step.impact.recommendedAction === 'Review' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {step.impact.recommendedAction}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Removed:</span>
                      <span className="ml-1 font-medium">{step.removedCount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Remaining:</span>
                      <span className="ml-1 font-medium">{step.afterCount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">% Removed:</span>
                      <span className="ml-1 font-medium">{step.percentRemoved.toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Quality Gain:</span>
                      <span className="ml-1 font-medium text-green-600">+{step.impact.dataQualityImprovement.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Recommendations */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">QC Recommendations</h3>
            
            <div className="space-y-4">
              {analysis.validationSummary.recommendations.map((rec, index) => (
                <div key={rec.recommendationId} className={`p-4 rounded-lg border ${
                  rec.priority === 'High' ? 'border-red-200 bg-red-50' :
                  rec.priority === 'Medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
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
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Expected Quality Improvement:</span>
                      <span className="ml-1 text-green-600">+{rec.expectedOutcome.qualityImprovement.toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Implementation:</span>
                      <span className="ml-1">{rec.implementation.difficulty} ({rec.implementation.timeRequired})</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Confidence Increase:</span>
                      <span className="ml-1 text-purple-600">+{rec.expectedOutcome.confidenceIncrease.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <CheckCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run QC analysis to view validation summary</p>
        </div>
      )}
    </div>
  );

  const renderAICommentaryTab = () => (
    <div className="space-y-6">
      {analysis?.aiCommentary ? (
        <>
          {/* AI Assessment */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Brain className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI Quality Assessment</h3>
                <p className="text-sm text-gray-600">Generated {new Date(analysis.aiCommentary.generatedAt).toLocaleDateString()}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Data Quality</div>
                <div className={`text-lg font-semibold ${
                  analysis.aiCommentary.overallAssessment.dataQuality === 'Excellent' ? 'text-green-600' :
                  analysis.aiCommentary.overallAssessment.dataQuality === 'Good' ? 'text-blue-600' :
                  analysis.aiCommentary.overallAssessment.dataQuality === 'Fair' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {analysis.aiCommentary.overallAssessment.dataQuality}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Confidence: {(analysis.aiCommentary.overallAssessment.confidence * 100).toFixed(0)}%
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Analysis Readiness</div>
                <div className={`text-lg font-semibold ${
                  analysis.aiCommentary.overallAssessment.readinessForAnalysis === 'Ready' ? 'text-green-600' :
                  analysis.aiCommentary.overallAssessment.readinessForAnalysis === 'Needs_Filtering' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {analysis.aiCommentary.overallAssessment.readinessForAnalysis.replace('_', ' ')}
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Summary</h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                {analysis.aiCommentary.overallAssessment.summary}
              </p>
            </div>
          </div>
          
          {/* Detailed Insights */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed AI Insights</h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Sample Quality Insights</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.insights.sampleQualityInsights}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">SNP Quality Insights</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.insights.snpQualityInsights}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Population Structure Insights</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.insights.populationStructureInsights}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Technical Quality Insights</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.insights.technicalQualityInsights}
                </p>
              </div>
            </div>
          </div>
          
          {/* AI Recommendations */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Filtering Strategy</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.aiRecommendations.filteringStrategy}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Analysis Readiness</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {analysis.aiCommentary.aiRecommendations.analysisReadiness}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
                <ul className="space-y-1">
                  {analysis.aiCommentary.aiRecommendations.nextSteps.map((step, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Threshold Suggestions */}
              {analysis.aiCommentary.aiRecommendations.thresholdSuggestions.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Threshold Suggestions</h4>
                  <div className="space-y-3">
                    {analysis.aiCommentary.aiRecommendations.thresholdSuggestions.map((suggestion, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-gray-900">{suggestion.metric}</span>
                          <span className="text-sm text-gray-600">
                            Confidence: {(suggestion.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Current:</span>
                            <span className="ml-1 font-medium">{suggestion.currentThreshold}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Suggested:</span>
                            <span className="ml-1 font-medium text-blue-600">{suggestion.suggestedThreshold}</span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 mt-2">{suggestion.rationale}</p>
                        <p className="text-sm text-gray-500 mt-1">{suggestion.expectedImpact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Risk Assessment */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Assessment</h3>
            
            <div className="space-y-6">
              {/* Immediate Risks */}
              {analysis.aiCommentary.riskAssessment.immediateRisks.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Immediate Risks</h4>
                  <div className="space-y-3">
                    {analysis.aiCommentary.riskAssessment.immediateRisks.map((risk, index) => (
                      <div key={risk.riskId} className={`p-3 rounded-lg border ${
                        risk.severity === 'High' ? 'border-red-200 bg-red-50' :
                        risk.severity === 'Medium' ? 'border-yellow-200 bg-yellow-50' :
                        'border-blue-200 bg-blue-50'
                      }`}>
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-gray-900">{risk.riskType.replace('_', ' ')}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            risk.severity === 'High' ? 'bg-red-100 text-red-800' :
                            risk.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {risk.severity}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">{risk.description}</p>
                        <p className="text-sm text-gray-500">{risk.impact}</p>
                        
                        {risk.mitigation.length > 0 && (
                          <div className="mt-2">
                            <span className="text-xs font-medium text-gray-700">Mitigation:</span>
                            <span className="text-xs text-gray-600 ml-1">{risk.mitigation[0]}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Mitigation Strategies */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Mitigation Strategies</h4>
                <ul className="space-y-1">
                  {analysis.aiCommentary.riskAssessment.mitigationStrategies.map((strategy, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start">
                      <span className="text-green-500 mr-2">•</span>
                      {strategy}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
          {/* Confidence Metrics */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Confidence Metrics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {(analysis.aiCommentary.confidence.assessmentQuality * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Assessment Quality</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {(analysis.aiCommentary.confidence.recommendationStrength * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Recommendation Strength</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {(analysis.aiCommentary.confidence.dataCompleteness * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Data Completeness</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {(analysis.aiCommentary.confidence.algorithmicCertainty * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600">Algorithmic Certainty</div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Brain className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Run QC analysis to view AI commentary</p>
        </div>
      )}
    </div>
  );

  const renderExportTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export QC Results</h3>
        
        {analysis ? (
          <div className="space-y-6">
            {/* Export Format Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['PLINK', 'VCF', 'CSV', 'PDF', 'JSON'].map((format) => (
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
            
            {/* Available Datasets */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Filtered Datasets</h4>
              <div className="space-y-3">
                {analysis.validationSummary.exportOptions.filteredDatasets.map((dataset, index) => (
                  <div key={dataset.datasetId} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="font-medium text-gray-900">{dataset.name}</h5>
                        <p className="text-sm text-gray-600">{dataset.description}</p>
                      </div>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                        Quality: {dataset.qualityScore}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-gray-600">Samples:</span>
                        <span className="ml-1 font-medium">{dataset.samples.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">SNPs:</span>
                        <span className="ml-1 font-medium">{dataset.snps.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Quality Score:</span>
                        <span className="ml-1 font-medium">{dataset.qualityScore}</span>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <span className="text-sm font-medium text-gray-700">Recommended for:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {dataset.recommendedFor.map((use, idx) => (
                          <span key={idx} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                            {use}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => handleExport('PLINK')}
                      disabled={loading}
                      size="sm"
                      variant="outline"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Dataset
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Reports */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">QC Reports</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.validationSummary.exportOptions.reportOptions.map((report, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <h5 className="font-medium text-gray-900 mb-2">{report.reportType} Report</h5>
                    <p className="text-sm text-gray-600 mb-3">
                      {report.format} format for {report.audience}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <span>✓ Graphs: {report.includeGraphs ? 'Yes' : 'No'}</span>
                      <span>✓ Technical: {report.includeTechnicalDetails ? 'Yes' : 'No'}</span>
                    </div>
                    
                    <Button
                      onClick={() => handleExport('PDF')}
                      disabled={loading}
                      size="sm"
                      variant="outline"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Generate Report
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Export History */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Recent Exports</h4>
              <div className="space-y-2">
                {[
                  { name: 'QC Analysis Report', format: 'PDF', date: '2024-01-15', size: '2.4 MB' },
                  { name: 'Filtered PLINK Dataset', format: 'PLINK', date: '2024-01-14', size: '45.2 MB' },
                  { name: 'Sample QC Metrics', format: 'CSV', date: '2024-01-13', size: '1.8 MB' }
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
            <p>Run QC analysis to enable exports</p>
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
            <span className="font-medium text-red-800">QC Analysis Error</span>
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
            { id: 'sample-qc', label: 'Sample QC', icon: Users },
            { id: 'snp-qc', label: 'SNP QC', icon: Database },
            { id: 'validation', label: 'Validation', icon: CheckCircle },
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
      {activeTab === 'sample-qc' && renderSampleQCTab()}
      {activeTab === 'snp-qc' && renderSNPQCTab()}
      {activeTab === 'validation' && renderValidationTab()}
      {activeTab === 'ai-commentary' && renderAICommentaryTab()}
      {activeTab === 'export' && renderExportTab()}
    </div>
  );
};

export default QualityControlDashboard; 