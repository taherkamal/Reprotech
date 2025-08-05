import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  BarChart3, 
  ScatterChart,
  TrendingUp,
  Brain,
  Database,
  Settings,
  Info,
  AlertCircle,
  CheckCircle,
  Play,
  Pause,
  RefreshCw,
  Eye,
  EyeOff,
  Zap,
  Target,
  Network,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  X,
  Plus,
  Minus,
  MapPin,
  Activity,
  Cpu,
  Lightbulb,
  BookOpen,
  ExternalLink,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { gwasService } from '@/services/gwasService';
import { snpCorrelationService } from '@/services/snpCorrelationService';
import { aiPhenotypeInterpreter, AIInterpretation, AIInsight, AIQueryResponse } from '@/services/aiPhenotypeInterpreter';
import { 
  GWASResult, 
  ManhattanPlotData, 
  QQPlotData, 
  GWASFilters,
  GWASAnalysisConfig,
  GWASExportOptions
} from '@/shared/types/gwas';
import { 
  SNPPhenotypeCorrelation, 
  PhenotypeProfile, 
  CorrelationMatrix,
  CorrelationAnalysisConfig,
  CorrelationFilters,
  CorrelationExportOptions
} from '@/shared/types/snpPhenotype';

interface PhenotypeGenotypeExplorerProps {
  className?: string;
}

interface AnalysisState {
  gwasResults: GWASResult[];
  correlations: SNPPhenotypeCorrelation[];
  phenotypeProfiles: PhenotypeProfile[];
  manhattanData: ManhattanPlotData[];
  correlationMatrix: CorrelationMatrix | null;
  aiInterpretations: AIInterpretation[];
  aiInsights: AIInsight[];
  loading: boolean;
  error: string | null;
}

interface FilterState {
  gwasFilters: GWASFilters;
  correlationFilters: CorrelationFilters;
  selectedTraits: string[];
  selectedChromosomes: string[];
  significanceThreshold: number;
  correlationThreshold: number;
}

const PhenotypeGenotypeExplorer: React.FC<PhenotypeGenotypeExplorerProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState<string>('gwas_visualization');
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    gwasResults: [],
    correlations: [],
    phenotypeProfiles: [],
    manhattanData: [],
    correlationMatrix: null,
    aiInterpretations: [],
    aiInsights: [],
    loading: false,
    error: null
  });

  const [filterState, setFilterState] = useState<FilterState>({
    gwasFilters: {
      traitIds: [],
      chromosomes: [],
      significanceLevel: 'All',
      pValueRange: { min: 0, max: 1 },
      effectSizeRange: { min: -5, max: 5 },
      mafRange: { min: 0, max: 0.5 }
    },
    correlationFilters: {
      minCorrelation: 0.3,
      maxPValue: 0.05,
      minSampleSize: 100,
      minMAF: 0.01
    },
    selectedTraits: ['milk_yield', 'fat_content', 'protein_content'],
    selectedChromosomes: [],
    significanceThreshold: 5e-8,
    correlationThreshold: 0.3
  });

  const [selectedSNP, setSelectedSNP] = useState<string | null>(null);
  const [selectedPhenotype, setSelectedPhenotype] = useState<string | null>(null);
  const [aiQuery, setAiQuery] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<AIQueryResponse | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [analysisConfig, setAnalysisConfig] = useState<GWASAnalysisConfig>({
    traitIds: ['milk_yield', 'fat_content', 'protein_content'],
    species: 'Bos taurus',
    minMAF: 0.01,
    maxMissingRate: 0.1,
    minHWEPValue: 0.001,
    minCallRate: 0.95,
    covariates: ['age', 'parity', 'herd'],
    analysisModel: 'Linear',
    multipleTestingCorrection: 'FDR',
    genomeWideSignificanceThreshold: 5e-8,
    suggestiveSignificanceThreshold: 1e-5,
    ldPruning: true,
    ldR2Threshold: 0.2,
    ldWindowSize: 1000000,
    populationStratification: true,
    pcaComponents: 5
  });

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setAnalysisState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const [gwasResults, correlations, phenotypeProfiles] = await Promise.all([
        gwasService.runGWASAnalysis(analysisConfig),
        snpCorrelationService.runCorrelationAnalysis({
          phenotypeIds: filterState.selectedTraits,
          correlationMethod: 'Pearson',
          multipleTestingCorrection: 'FDR',
          significanceThreshold: 0.05,
          minSampleSize: 100,
          maxMissingRate: 0.1,
          minMAF: 0.01,
          minHWEPValue: 0.001,
          adjustForPopulationStructure: true,
          includeKinshipMatrix: true,
          principalComponents: 5,
          covariates: ['age', 'parity', 'herd']
        }),
        snpCorrelationService.getPhenotypeProfiles(filterState.selectedTraits)
      ]);

      const manhattanData = await gwasService.getManhattanPlotData(filterState.selectedTraits);
      const correlationMatrix = await snpCorrelationService.getCorrelationMatrix(filterState.selectedTraits);

      // Generate AI insights
      const aiInsights = await aiPhenotypeInterpreter.analyzeAssociations(correlations);

      setAnalysisState(prev => ({
        ...prev,
        gwasResults,
        correlations,
        phenotypeProfiles,
        manhattanData,
        correlationMatrix,
        aiInsights,
        loading: false
      }));
    } catch (error) {
      setAnalysisState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load data'
      }));
    }
  };

  const runGWASAnalysis = async () => {
    setAnalysisState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const results = await gwasService.runGWASAnalysis(analysisConfig);
      const manhattanData = await gwasService.getManhattanPlotData(analysisConfig.traitIds, filterState.gwasFilters);
      const aiInsights = await aiPhenotypeInterpreter.interpretGWASResults(results);

      setAnalysisState(prev => ({
        ...prev,
        gwasResults: results,
        manhattanData,
        aiInsights: [...prev.aiInsights, ...aiInsights],
        loading: false
      }));
    } catch (error) {
      setAnalysisState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to run GWAS analysis'
      }));
    }
  };

  const runCorrelationAnalysis = async () => {
    setAnalysisState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const config: CorrelationAnalysisConfig = {
        phenotypeIds: filterState.selectedTraits,
        correlationMethod: 'Pearson',
        multipleTestingCorrection: 'FDR',
        significanceThreshold: filterState.correlationFilters.maxPValue || 0.05,
        minSampleSize: filterState.correlationFilters.minSampleSize || 100,
        maxMissingRate: 0.1,
        minMAF: filterState.correlationFilters.minMAF || 0.01,
        minHWEPValue: 0.001,
        adjustForPopulationStructure: true,
        includeKinshipMatrix: true,
        principalComponents: 5,
        covariates: ['age', 'parity', 'herd']
      };

      const correlations = await snpCorrelationService.runCorrelationAnalysis(config);
      const correlationMatrix = await snpCorrelationService.getCorrelationMatrix(filterState.selectedTraits);
      const aiInsights = await aiPhenotypeInterpreter.analyzeAssociations(correlations);

      setAnalysisState(prev => ({
        ...prev,
        correlations,
        correlationMatrix,
        aiInsights: [...prev.aiInsights, ...aiInsights],
        loading: false
      }));
    } catch (error) {
      setAnalysisState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to run correlation analysis'
      }));
    }
  };

  const handleAIQuery = async () => {
    if (!aiQuery.trim()) return;
    
    setAnalysisState(prev => ({ ...prev, loading: true }));
    
    try {
      const response = await aiPhenotypeInterpreter.queryAI(aiQuery, {
        gwasResults: analysisState.gwasResults,
        correlations: analysisState.correlations,
        phenotypeProfiles: analysisState.phenotypeProfiles
      });
      
      setAiResponse(response);
    } catch (error) {
      console.error('AI query failed:', error);
    } finally {
      setAnalysisState(prev => ({ ...prev, loading: false }));
    }
  };

  const exportResults = async (format: string) => {
    try {
      const options: GWASExportOptions | CorrelationExportOptions = {
        format: format as any,
        includeResults: true,
        includeAnnotations: true,
        includeQualityMetrics: true,
        includePlots: true,
        maxPValue: filterState.significanceThreshold,
        minEffectSize: 0.1,
        chromosomes: filterState.selectedChromosomes,
        traits: filterState.selectedTraits,
        compression: true,
        splitByChromosome: false,
        splitByTrait: false
      };

      let blob: Blob;
      if (activeTab === 'gwas_visualization') {
        blob = await gwasService.exportGWASResults(analysisState.gwasResults, options as GWASExportOptions);
      } else {
        blob = await snpCorrelationService.exportCorrelations(analysisState.correlations, options as CorrelationExportOptions);
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeTab}_results.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  // Filter methods
  const filteredGWASResults = useMemo(() => {
    return gwasService.filterGWASResults(analysisState.gwasResults, filterState.gwasFilters);
  }, [analysisState.gwasResults, filterState.gwasFilters]);

  const filteredCorrelations = useMemo(() => {
    return snpCorrelationService.filterCorrelations(analysisState.correlations, filterState.correlationFilters);
  }, [analysisState.correlations, filterState.correlationFilters]);

  const significantGWASResults = useMemo(() => {
    return filteredGWASResults.filter(result => result.pValue < filterState.significanceThreshold);
  }, [filteredGWASResults, filterState.significanceThreshold]);

  const significantCorrelations = useMemo(() => {
    return filteredCorrelations.filter(corr => 
      Math.abs(corr.correlationCoefficient) >= filterState.correlationThreshold &&
      corr.pValue <= (filterState.correlationFilters.maxPValue || 0.05)
    );
  }, [filteredCorrelations, filterState.correlationThreshold, filterState.correlationFilters.maxPValue]);

  // Render helper methods
  const renderManhattanPlot = () => (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Manhattan Plot</h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          >
            <Settings className="h-4 w-4 mr-1" />
            Filters
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportResults('PNG')}
          >
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>
      
      <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">Manhattan Plot Visualization</p>
          <p className="text-sm text-gray-500">
            {analysisState.manhattanData.length} SNPs plotted across {filterState.selectedTraits.length} traits
          </p>
        </div>
      </div>
      
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {significantGWASResults.length}
          </div>
          <div className="text-gray-600">Significant SNPs</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {analysisState.gwasResults.filter(r => r.isGenomeWideSignificant).length}
          </div>
          <div className="text-gray-600">Genome-wide Sig.</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-600">
            {analysisState.gwasResults.filter(r => r.isSuggestivelySignificant).length}
          </div>
          <div className="text-gray-600">Suggestive</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">
            {analysisState.gwasResults.filter(r => r.geneSymbol).length}
          </div>
          <div className="text-gray-600">With Gene Annotation</div>
        </div>
      </div>
    </div>
  );

  const renderCorrelationTable = () => (
    <div className="bg-white rounded-lg border">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">SNP-Phenotype Correlations</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={runCorrelationAnalysis}
              disabled={analysisState.loading}
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${analysisState.loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportResults('CSV')}
            >
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search SNPs..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option>All Traits</option>
            {filterState.selectedTraits.map(trait => (
              <option key={trait} value={trait}>{trait}</option>
            ))}
          </select>
          <select className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option>All Chromosomes</option>
            {Array.from({length: 22}, (_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
            <option value="X">X</option>
          </select>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SNP ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Trait
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Correlation
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                P-value
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Effect Size
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                MAF
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Gene
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {significantCorrelations.slice(0, 20).map((correlation, index) => (
              <tr 
                key={`${correlation.snpId}-${correlation.phenotypeId}`}
                className="hover:bg-gray-50 cursor-pointer"
                onClick={() => {
                  setSelectedSNP(correlation.snpId);
                  setSelectedPhenotype(correlation.phenotypeId);
                }}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                  {correlation.snpId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {correlation.phenotypeName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      correlation.correlationCoefficient > 0 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {correlation.correlationCoefficient > 0 ? '+' : ''}
                      {correlation.correlationCoefficient.toFixed(3)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {correlation.pValue.toExponential(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {correlation.effectSize.toFixed(3)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {correlation.minorAlleleFrequency.toFixed(3)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {correlation.geneContext?.geneSymbol || 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {significantCorrelations.length > 20 && (
        <div className="px-6 py-4 border-t bg-gray-50 text-center">
          <p className="text-sm text-gray-600">
            Showing 20 of {significantCorrelations.length} significant correlations
          </p>
        </div>
      )}
    </div>
  );

  const renderAIInterpretation = () => (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Brain className="h-5 w-5 mr-2 text-purple-600" />
          AI-Assisted Interpretation
        </h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportResults('PDF')}
          >
            <FileText className="h-4 w-4 mr-1" />
            Export Report
          </Button>
        </div>
      </div>
      
      <div className="space-y-6">
        {/* AI Query Interface */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border">
          <div className="flex items-center mb-3">
            <Lightbulb className="h-5 w-5 text-purple-600 mr-2" />
            <h4 className="font-medium text-gray-900">Ask AI about your data</h4>
          </div>
          <div className="flex space-x-3">
            <div className="flex-1">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="e.g., What SNPs affect early pregnancy loss?"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleAIQuery()}
              />
            </div>
            <Button
              onClick={handleAIQuery}
              disabled={!aiQuery.trim() || analysisState.loading}
            >
              <Zap className="h-4 w-4 mr-1" />
              Ask AI
            </Button>
          </div>
          
          {aiResponse && (
            <div className="mt-4 p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm font-medium text-gray-900">AI Response</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                    {Math.round(aiResponse.confidence * 100)}% confident
                  </span>
                </div>
              </div>
              <p className="text-gray-700 mb-3">{aiResponse.response}</p>
              
              {aiResponse.followUpQuestions.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-sm font-medium text-gray-900 mb-2">Follow-up questions:</p>
                  <div className="space-y-1">
                    {aiResponse.followUpQuestions.map((question, index) => (
                      <button
                        key={index}
                        onClick={() => setAiQuery(question)}
                        className="block text-sm text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* AI Insights */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            <Target className="h-4 w-4 mr-2 text-blue-600" />
            AI Insights ({analysisState.aiInsights.length})
          </h4>
          
          {analysisState.aiInsights.map((insight, index) => (
            <div key={insight.insightId} className="bg-gray-50 rounded-lg p-4 border">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-2 ${
                    insight.impact === 'High' ? 'bg-red-500' :
                    insight.impact === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`} />
                  <h5 className="font-medium text-gray-900">{insight.title}</h5>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs rounded ${
                    insight.type === 'Pattern_discovery' ? 'bg-blue-100 text-blue-800' :
                    insight.type === 'Outlier_detection' ? 'bg-red-100 text-red-800' :
                    insight.type === 'Correlation_insight' ? 'bg-green-100 text-green-800' :
                    insight.type === 'Functional_prediction' ? 'bg-purple-100 text-purple-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {insight.type.replace('_', ' ')}
                  </span>
                  <span className="text-sm text-gray-500">
                    {Math.round(insight.confidence * 100)}%
                  </span>
                </div>
              </div>
              
              <p className="text-gray-700 mb-3">{insight.description}</p>
              
              <div className="text-sm text-gray-600 mb-3">
                <strong>Biological Significance:</strong> {insight.biologicalSignificance}
              </div>
              
              {insight.economicImplications && (
                <div className="text-sm text-gray-600 mb-3">
                  <strong>Economic Implications:</strong> {insight.economicImplications}
                </div>
              )}
              
              {insight.nextSteps.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-sm font-medium text-gray-900 mb-2">Next Steps:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {insight.nextSteps.map((step, stepIndex) => (
                      <li key={stepIndex} className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAdvancedFilters = () => (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Advanced Filtering</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvancedFilters(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Statistical Filters</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Significance Threshold
              </label>
              <select 
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filterState.significanceThreshold}
                onChange={(e) => setFilterState(prev => ({
                  ...prev,
                  significanceThreshold: parseFloat(e.target.value)
                }))}
              >
                <option value={5e-8}>Genome-wide (5e-8)</option>
                <option value={1e-5}>Suggestive (1e-5)</option>
                <option value={0.05}>Nominal (0.05)</option>
                <option value={0.01}>Stringent (0.01)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Correlation: {filterState.correlationThreshold}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={filterState.correlationThreshold}
                onChange={(e) => setFilterState(prev => ({
                  ...prev,
                  correlationThreshold: parseFloat(e.target.value)
                }))}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum MAF
              </label>
              <input
                type="number"
                min="0"
                max="0.5"
                step="0.001"
                value={filterState.correlationFilters.minMAF}
                onChange={(e) => setFilterState(prev => ({
                  ...prev,
                  correlationFilters: {
                    ...prev.correlationFilters,
                    minMAF: parseFloat(e.target.value)
                  }
                }))}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Data Filters</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Traits
              </label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {['milk_yield', 'fat_content', 'protein_content', 'fertility_score', 'health_index'].map(trait => (
                  <label key={trait} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filterState.selectedTraits.includes(trait)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFilterState(prev => ({
                            ...prev,
                            selectedTraits: [...prev.selectedTraits, trait]
                          }));
                        } else {
                          setFilterState(prev => ({
                            ...prev,
                            selectedTraits: prev.selectedTraits.filter(t => t !== trait)
                          }));
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">{trait}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Chromosomes
              </label>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({length: 22}, (_, i) => (
                  <label key={i + 1} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filterState.selectedChromosomes.includes((i + 1).toString())}
                      onChange={(e) => {
                        const chr = (i + 1).toString();
                        if (e.target.checked) {
                          setFilterState(prev => ({
                            ...prev,
                            selectedChromosomes: [...prev.selectedChromosomes, chr]
                          }));
                        } else {
                          setFilterState(prev => ({
                            ...prev,
                            selectedChromosomes: prev.selectedChromosomes.filter(c => c !== chr)
                          }));
                        }
                      }}
                      className="mr-1"
                    />
                    <span className="text-sm text-gray-700">{i + 1}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 flex justify-end space-x-3">
        <Button
          variant="outline"
          onClick={() => {
            setFilterState({
              gwasFilters: {
                traitIds: [],
                chromosomes: [],
                significanceLevel: 'All',
                pValueRange: { min: 0, max: 1 },
                effectSizeRange: { min: -5, max: 5 },
                mafRange: { min: 0, max: 0.5 }
              },
              correlationFilters: {
                minCorrelation: 0.3,
                maxPValue: 0.05,
                minSampleSize: 100,
                minMAF: 0.01
              },
              selectedTraits: ['milk_yield', 'fat_content', 'protein_content'],
              selectedChromosomes: [],
              significanceThreshold: 5e-8,
              correlationThreshold: 0.3
            });
          }}
        >
          Reset Filters
        </Button>
        <Button onClick={loadInitialData}>
          Apply Filters
        </Button>
      </div>
    </div>
  );

  const renderSNPExplorer = () => (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">SNP Explorer</h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedSNP(null)}
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        </div>
      </div>
      
      {selectedSNP ? (
        <div className="space-y-6">
          <div className="bg-blue-50 rounded-lg p-4 border">
            <h4 className="font-medium text-blue-900 mb-2">Selected SNP: {selectedSNP}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Chromosome</div>
                <div className="font-medium">14</div>
              </div>
              <div>
                <div className="text-gray-600">Position</div>
                <div className="font-medium">1,802,266</div>
              </div>
              <div>
                <div className="text-gray-600">Alleles</div>
                <div className="font-medium">A/G</div>
              </div>
              <div>
                <div className="text-gray-600">MAF</div>
                <div className="font-medium">0.35</div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="font-medium text-gray-900 mb-3">Trait Effects</h5>
              <div className="space-y-2">
                {significantCorrelations
                  .filter(corr => corr.snpId === selectedSNP)
                  .map(corr => (
                    <div key={corr.phenotypeId} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="text-sm text-gray-700">{corr.phenotypeName}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded ${
                          corr.correlationCoefficient > 0 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {corr.correlationCoefficient > 0 ? '+' : ''}
                          {corr.correlationCoefficient.toFixed(3)}
                        </span>
                        <span className="text-xs text-gray-500">
                          p = {corr.pValue.toExponential(2)}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
            
            <div>
              <h5 className="font-medium text-gray-900 mb-3">Genotype Effects</h5>
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Genotype Effect Box Plot</p>
                  <p className="text-xs text-gray-500">AA vs AG vs GG</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Select a SNP from the correlation table to explore its effects</p>
        </div>
      )}
    </div>
  );

  const tabs = [
    { id: 'gwas_visualization', label: 'GWAS Visualization', icon: BarChart3 },
    { id: 'correlation_table', label: 'SNP-Trait Correlations', icon: ScatterChart },
    { id: 'ai_interpretation', label: 'AI Interpretation', icon: Brain },
    { id: 'snp_explorer', label: 'SNP Explorer', icon: MapPin },
    { id: 'advanced_filters', label: 'Advanced Filters', icon: Filter }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Activity className="h-6 w-6 mr-3 text-blue-600" />
              Phenotype–Genotype Correlation Explorer
            </h1>
            <p className="text-gray-600 mt-1">
              Advanced GWAS analysis with AI-powered interpretation and SNP-trait correlation exploration
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={runGWASAnalysis}
              disabled={analysisState.loading}
              variant="outline"
            >
              <Play className="h-4 w-4 mr-2" />
              Run GWAS
            </Button>
            <Button
              onClick={runCorrelationAnalysis}
              disabled={analysisState.loading}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Analyze Correlations
            </Button>
          </div>
        </div>
        
        {/* Status and Progress */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-blue-600 font-medium">GWAS Results</div>
                <div className="text-2xl font-bold text-blue-900">
                  {analysisState.gwasResults.length.toLocaleString()}
                </div>
              </div>
              <Database className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-green-600 font-medium">Correlations</div>
                <div className="text-2xl font-bold text-green-900">
                  {analysisState.correlations.length.toLocaleString()}
                </div>
              </div>
              <Network className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-purple-600 font-medium">AI Insights</div>
                <div className="text-2xl font-bold text-purple-900">
                  {analysisState.aiInsights.length}
                </div>
              </div>
              <Lightbulb className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-orange-600 font-medium">Phenotypes</div>
                <div className="text-2xl font-bold text-orange-900">
                  {analysisState.phenotypeProfiles.length}
                </div>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {analysisState.loading && (
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
            <span className="text-gray-600">Processing analysis...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {analysisState.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-800">{analysisState.error}</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg border">
        <div className="border-b">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'gwas_visualization' && renderManhattanPlot()}
        {activeTab === 'correlation_table' && renderCorrelationTable()}
        {activeTab === 'ai_interpretation' && renderAIInterpretation()}
        {activeTab === 'snp_explorer' && renderSNPExplorer()}
        {activeTab === 'advanced_filters' && renderAdvancedFilters()}
      </div>
    </div>
  );
};

export default PhenotypeGenotypeExplorer; 