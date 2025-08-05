// Genomic Lineage & Evolution Tracker Component
// Step 3.13: Genomic Lineage & Evolution Tracker

import React, { useState, useEffect, useRef } from 'react';
import {
  GitBranch,
  Search,
  Filter,
  Download,
  Upload,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Target,
  Eye,
  Settings,
  BookOpen,
  Clock,
  Zap,
  Heart,
  Shield,
  Activity,
  BarChart3,
  Network,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info
} from 'lucide-react';

import {
  LineageAnimal,
  SelectedTrait,
  TraitPanel,
  PedigreeNode,
  PedigreeConnection,
  MutationPropagation,
  BreedingRiskAssessment,
  LineageFilter,
  LineageExportOptions,
  MutationStatus,
  RiskLevel,
  MUTATION_STATUS_COLORS,
  RISK_LEVEL_COLORS,
  PREDEFINED_TRAIT_PANELS
} from '../../../shared/types/genomicLineage';

import GenomicLineageService from '../../../services/genomicLineageService';

interface GenomicLineageTrackerProps {
  className?: string;
}

const GenomicLineageTracker: React.FC<GenomicLineageTrackerProps> = ({ className = '' }) => {
  // Service instance
  const lineageService = GenomicLineageService.getInstance();
  
  // State management
  const [activeTab, setActiveTab] = useState<'selection' | 'pedigree' | 'divergence' | 'propagation' | 'risks' | 'reports'>('selection');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Trait selection state
  const [availableTraits, setAvailableTraits] = useState<SelectedTrait[]>([]);
  const [selectedTraits, setSelectedTraits] = useState<SelectedTrait[]>([]);
  const [traitPanels, setTraitPanels] = useState<TraitPanel[]>([]);
  const [traitSearchQuery, setTraitSearchQuery] = useState('');
  const [selectedPanel, setSelectedPanel] = useState<string>('');
  
  // Pedigree state
  const [pedigreeNodes, setPedigreeNodes] = useState<PedigreeNode[]>([]);
  const [pedigreeConnections, setPedigreeConnections] = useState<PedigreeConnection[]>([]);
  const [selectedAnimals, setSelectedAnimals] = useState<string[]>([]);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [pedigreeFilter, setPedigreeFilter] = useState<LineageFilter>({});
  
  // Mutation propagation state
  const [mutationPropagations, setMutationPropagations] = useState<{ [variantId: string]: MutationPropagation }>({});
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  
  // Risk assessment state
  const [riskAssessment, setRiskAssessment] = useState<BreedingRiskAssessment | null>(null);
  const [showRiskDetails, setShowRiskDetails] = useState(false);
  
  // Export state
  const [exportOptions, setExportOptions] = useState<LineageExportOptions>({
    format: 'PDF',
    includeData: {
      pedigreeTree: true,
      mutationTracking: true,
      riskAssessment: true,
      breedingRecommendations: true,
      divergenceAnalysis: false,
      images: true
    },
    filterOptions: {},
    reportSettings: {
      includeGraphics: true,
      detailLevel: 'DETAILED',
      pageOrientation: 'LANDSCAPE',
      includeConfidential: false
    },
    customSections: {
      executiveSummary: true,
      technicalDetails: true,
      breedingProtocol: true,
      riskManagement: true,
      appendices: false
    }
  });
  
  // Refs
  const pedigreeCanvasRef = useRef<HTMLDivElement>(null);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Update pedigree when traits change
  useEffect(() => {
    if (selectedTraits.length > 0 && selectedAnimals.length > 0) {
      buildPedigreeVisualization();
    }
  }, [selectedTraits, selectedAnimals]);

  /**
   * Load initial data
   */
  const loadInitialData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const [panels] = await Promise.all([
        lineageService.getTraitPanels()
      ]);
      
      setTraitPanels(panels);
      
      // Load some default traits
      await searchTraits('');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Search for traits
   */
  const searchTraits = async (query: string = traitSearchQuery, category?: string) => {
    try {
      const traits = await lineageService.searchTraits(query, category);
      setAvailableTraits(traits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search traits');
    }
  };

  /**
   * Load trait panel
   */
  const loadTraitPanel = async (panelId: string) => {
    const panel = traitPanels.find(p => p.id === panelId);
    if (!panel) return;
    
    setSelectedPanel(panelId);
    
    // Select all traits in panel
    const traitIds = panel.traits.map(t => t.id);
    await selectTraits(traitIds);
  };

  /**
   * Select traits for analysis
   */
  const selectTraits = async (traitIds: string[]) => {
    if (traitIds.length > 5) {
      setError('Maximum 5 traits can be selected for analysis');
      return;
    }
    
    try {
      await lineageService.selectTraits(traitIds);
      const selected = lineageService.getSelectedTraits();
      setSelectedTraits(selected);
      
      // Auto-analyze mutation propagation for selected traits
      selected.forEach(trait => {
        analyzeMutationPropagation(trait.variantId);
      });
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select traits');
    }
  };

  /**
   * Build pedigree visualization
   */
  const buildPedigreeVisualization = async () => {
    if (selectedAnimals.length === 0) return;
    
    setIsLoading(true);
    
    try {
      const { nodes, connections } = await lineageService.buildPedigreeTree(selectedAnimals, 5);
      setPedigreeNodes(nodes);
      setPedigreeConnections(connections);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build pedigree');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Analyze mutation propagation
   */
  const analyzeMutationPropagation = async (variantId: string) => {
    try {
      const propagation = await lineageService.analyzeMutationPropagation(variantId);
      setMutationPropagations(prev => ({ ...prev, [variantId]: propagation }));
    } catch (err) {
      console.error('Failed to analyze mutation propagation:', err);
    }
  };

  /**
   * Generate breeding risk assessment
   */
  const generateRiskAssessment = async () => {
    setIsLoading(true);
    
    try {
      const assessment = await lineageService.generateBreedingRiskAssessment();
      setRiskAssessment(assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate risk assessment');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Export lineage data
   */
  const exportData = async () => {
    setIsLoading(true);
    
    try {
      const { data, filename, mimeType } = await lineageService.exportLineageData(exportOptions);
      
      // Create download link
      const blob = new Blob([data], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export data');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get mutation status badge
   */
  const getMutationStatusBadge = (status: MutationStatus) => {
    const colors = {
      CLEAR: 'bg-green-100 text-green-800',
      CARRIER: 'bg-yellow-100 text-yellow-800',
      AFFECTED: 'bg-red-100 text-red-800',
      UNKNOWN: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status]}`}>
        {status}
      </span>
    );
  };

  /**
   * Get risk level badge
   */
  const getRiskLevelBadge = (level: RiskLevel) => {
    const colors = {
      LOW: 'bg-green-100 text-green-800',
      MODERATE: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-orange-100 text-orange-800',
      CRITICAL: 'bg-red-100 text-red-800'
    };
    
    const icons = {
      LOW: CheckCircle,
      MODERATE: AlertCircle,
      HIGH: AlertTriangle,
      CRITICAL: XCircle
    };
    
    const Icon = icons[level];
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colors[level]}`}>
        <Icon className="w-3 h-3 mr-1" />
        {level}
      </span>
    );
  };

  /**
   * Render trait selection panel
   */
  const renderTraitSelectionPanel = () => (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          🧬 Trait/Mutation Selection Panel
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Traits
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={traitSearchQuery}
                onChange={(e) => setTraitSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchTraits()}
                placeholder="Search by trait name, gene symbol, or variant ID..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preset Panels
            </label>
            <select
              value={selectedPanel}
              onChange={(e) => loadTraitPanel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select a trait panel...</option>
              {traitPanels.map(panel => (
                <option key={panel.id} value={panel.id}>
                  {panel.name} ({panel.traits.length} traits)
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <button
          onClick={() => searchTraits()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Search className="w-4 h-4 mr-2 inline" />
          Search Traits
        </button>
      </div>
      
      {/* Available Traits */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">
          Available Traits ({availableTraits.length})
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {availableTraits.map(trait => (
            <div 
              key={trait.id} 
              className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                selectedTraits.some(s => s.id === trait.id) 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => {
                const isSelected = selectedTraits.some(s => s.id === trait.id);
                if (isSelected) {
                  selectTraits(selectedTraits.filter(s => s.id !== trait.id).map(s => s.id));
                } else if (selectedTraits.length < 5) {
                  selectTraits([...selectedTraits.map(s => s.id), trait.id]);
                }
              }}
            >
              <div className="flex justify-between items-start mb-2">
                <h5 className="font-medium text-gray-900">{trait.traitName}</h5>
                <span className={`px-2 py-1 rounded text-xs ${
                  trait.functionalImpact === 'HIGH' ? 'bg-red-100 text-red-800' :
                  trait.functionalImpact === 'MODERATE' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {trait.functionalImpact}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-2">
                <strong>Gene:</strong> {trait.geneSymbol} | 
                <strong> Type:</strong> {trait.mutationType}
              </p>
              
              <p className="text-sm text-gray-600 mb-2">
                <strong>Pattern:</strong> {trait.dominancePattern}
              </p>
              
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">
                  Freq: {(trait.prevalenceInPopulation * 100).toFixed(1)}%
                </span>
                {selectedTraits.some(s => s.id === trait.id) && (
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                )}
              </div>
            </div>
          ))}
        </div>
        
        {availableTraits.length === 0 && (
          <p className="text-gray-500 text-center py-8">
            No traits found. Try adjusting your search criteria.
          </p>
        )}
      </div>
      
      {/* Selected Traits Summary */}
      {selectedTraits.length > 0 && (
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
          <h4 className="text-md font-semibold text-blue-900 mb-4">
            Selected Traits for Analysis ({selectedTraits.length}/5)
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedTraits.map(trait => (
              <div key={trait.id} className="flex items-center justify-between p-3 bg-white rounded border">
                <div>
                  <p className="font-medium text-gray-900">{trait.traitName}</p>
                  <p className="text-sm text-gray-600">{trait.geneSymbol} - {trait.mutationType}</p>
                </div>
                <button
                  onClick={() => selectTraits(selectedTraits.filter(s => s.id !== trait.id).map(s => s.id))}
                  className="text-red-600 hover:text-red-800"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  /**
   * Render pedigree visualization
   */
  const renderPedigreeVisualization = () => (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          🌳 Genomic Pedigree Tree Visualization
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Animals for Pedigree
            </label>
            <input
              type="text"
              placeholder="Enter animal IDs (comma-separated)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onChange={(e) => setSelectedAnimals(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Generations
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="3">3 Generations</option>
              <option value="5">5 Generations</option>
              <option value="7">7 Generations</option>
              <option value="10">10 Generations</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color Scheme
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="mutation">Mutation Status</option>
              <option value="risk">Risk Level</option>
              <option value="generation">Generation</option>
              <option value="breed">Breed</option>
            </select>
          </div>
        </div>
        
        <button
          onClick={buildPedigreeVisualization}
          disabled={selectedAnimals.length === 0 || selectedTraits.length === 0}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
        >
          <Network className="w-4 h-4 mr-2 inline" />
          Build Pedigree Tree
        </button>
      </div>
      
      {/* Pedigree Canvas */}
      {pedigreeNodes.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-md font-semibold text-gray-900">
              Pedigree Tree ({pedigreeNodes.length} animals)
            </h4>
            
            <div className="flex space-x-2">
              <button className="p-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded">
                <Eye className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded">
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div 
            ref={pedigreeCanvasRef}
            className="relative w-full h-96 border border-gray-200 rounded bg-gray-50 overflow-auto"
          >
            {/* Simple node layout - in production would use D3.js or similar */}
            <div className="relative w-full h-full">
              {pedigreeNodes.map((node, index) => (
                <div
                  key={node.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                  style={{
                    left: `${50 + (index % 5) * 150}px`,
                    top: `${100 + Math.floor(index / 5) * 80}px`,
                    width: `${node.size}px`,
                    height: `${node.size}px`,
                    backgroundColor: node.color,
                    borderColor: node.borderColor,
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderRadius: '50%',
                    opacity: node.opacity
                  }}
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-white">
                    {node.displayInfo.primaryLabel.slice(0, 3)}
                  </div>
                  
                  {/* Tooltip */}
                  {hoveredNode === node.id && (
                    <div className="absolute z-10 bottom-full left-1/2 transform -translate-x-1/2 mb-2 p-3 bg-black text-white text-xs rounded-lg shadow-lg w-64">
                      <div className="font-semibold">{node.displayInfo.primaryLabel}</div>
                      <div className="text-gray-300">{node.displayInfo.secondaryLabel}</div>
                      <div className="mt-2 space-y-1">
                        <div>Breed: {node.animal.breed}</div>
                        <div>Generation: {node.animal.generation}</div>
                        <div>Inbreeding: {(node.animal.inbreedingCoefficient * 100).toFixed(1)}%</div>
                        <div>Offspring: {node.animal.totalOffspring}</div>
                      </div>
                      
                      {/* Trait statuses */}
                      <div className="mt-2 space-y-1">
                        {selectedTraits.map(trait => (
                          <div key={trait.variantId} className="flex justify-between">
                            <span>{trait.traitName}:</span>
                            {getMutationStatusBadge(node.mutationStatuses[trait.variantId] || 'UNKNOWN')}
                          </div>
                        ))}
                      </div>
                      
                      {/* Risk indicators */}
                      {node.riskIndicators.length > 0 && (
                        <div className="mt-2">
                          <div className="font-semibold text-red-300">Risk Factors:</div>
                          {node.riskIndicators.map((risk, idx) => (
                            <div key={idx} className="text-red-200 text-xs">
                              • {risk.description}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              
              {/* Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {pedigreeConnections.map(conn => {
                  const fromNode = pedigreeNodes.find(n => n.id === conn.fromNodeId);
                  const toNode = pedigreeNodes.find(n => n.id === conn.toNodeId);
                  
                  if (!fromNode || !toNode) return null;
                  
                  const fromIndex = pedigreeNodes.indexOf(fromNode);
                  const toIndex = pedigreeNodes.indexOf(toNode);
                  
                  const fromX = 50 + (fromIndex % 5) * 150;
                  const fromY = 100 + Math.floor(fromIndex / 5) * 80;
                  const toX = 50 + (toIndex % 5) * 150;
                  const toY = 100 + Math.floor(toIndex / 5) * 80;
                  
                  return (
                    <line
                      key={conn.id}
                      x1={fromX}
                      y1={fromY}
                      x2={toX}
                      y2={toY}
                      stroke={RISK_LEVEL_COLORS[conn.riskLevel]}
                      strokeWidth="2"
                      opacity="0.7"
                    />
                  );
                })}
              </svg>
            </div>
          </div>
          
          {/* Legend */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <h5 className="font-semibold mb-2">Mutation Status</h5>
              {Object.entries(MUTATION_STATUS_COLORS).map(([status, color]) => (
                <div key={status} className="flex items-center mb-1">
                  <div 
                    className="w-4 h-4 rounded-full mr-2" 
                    style={{ backgroundColor: color }}
                  />
                  {status}
                </div>
              ))}
            </div>
            
            <div>
              <h5 className="font-semibold mb-2">Risk Levels</h5>
              {Object.entries(RISK_LEVEL_COLORS).map(([level, color]) => (
                <div key={level} className="flex items-center mb-1">
                  <div 
                    className="w-4 h-4 rounded-full mr-2" 
                    style={{ backgroundColor: color }}
                  />
                  {level}
                </div>
              ))}
            </div>
            
            <div>
              <h5 className="font-semibold mb-2">Node Types</h5>
              <div className="space-y-1 text-xs">
                <div>Circle Size = Breeding Impact</div>
                <div>Border = Risk Level</div>
                <div>Opacity = Active Status</div>
              </div>
            </div>
            
            <div>
              <h5 className="font-semibold mb-2">Connections</h5>
              <div className="space-y-1 text-xs">
                <div>Lines = Parent-Child</div>
                <div>Color = Risk Level</div>
                <div>Width = Genetic Contribution</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  /**
   * Render mutation propagation tracking
   */
  const renderMutationPropagation = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          🔁 Mutation Propagation Tracker
        </h3>
        
        {selectedTraits.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              Please select traits in the Selection panel to analyze mutation propagation.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Trait selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Trait for Detailed Analysis
              </label>
              <select
                value={selectedVariant}
                onChange={(e) => setSelectedVariant(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a trait...</option>
                {selectedTraits.map(trait => (
                  <option key={trait.variantId} value={trait.variantId}>
                    {trait.traitName} ({trait.geneSymbol})
                  </option>
                ))}
              </select>
            </div>
            
            {/* Propagation analysis */}
            {selectedVariant && mutationPropagations[selectedVariant] && (
              <div className="space-y-4">
                {(() => {
                  const propagation = mutationPropagations[selectedVariant];
                  return (
                    <>
                      {/* Current Status Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <div className="flex items-center">
                            <Users className="w-8 h-8 text-blue-600 mr-3" />
                            <div>
                              <p className="text-sm text-blue-600">Total Carriers</p>
                              <p className="text-2xl font-bold text-blue-900">
                                {propagation.currentStatus.totalCarriers}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                          <div className="flex items-center">
                            <AlertTriangle className="w-8 h-8 text-red-600 mr-3" />
                            <div>
                              <p className="text-sm text-red-600">Total Affected</p>
                              <p className="text-2xl font-bold text-red-900">
                                {propagation.currentStatus.totalAffected}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                          <div className="flex items-center">
                            <BarChart3 className="w-8 h-8 text-yellow-600 mr-3" />
                            <div>
                              <p className="text-sm text-yellow-600">Frequency</p>
                              <p className="text-2xl font-bold text-yellow-900">
                                {(propagation.currentStatus.currentFrequency * 100).toFixed(1)}%
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                          <div className="flex items-center">
                            <TrendingUp className="w-8 h-8 text-purple-600 mr-3" />
                            <div>
                              <p className="text-sm text-purple-600">Pattern</p>
                              <p className="text-lg font-bold text-purple-900">
                                {propagation.propagationPattern}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Origin Information */}
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h5 className="font-semibold text-gray-900 mb-2">Origin Information</h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Origin Animal:</span> {propagation.originAnimal.name}
                          </div>
                          <div>
                            <span className="font-medium">Discovery Generation:</span> {propagation.discoveryGeneration}
                          </div>
                          <div>
                            <span className="font-medium">Penetrance:</span> {(propagation.currentStatus.penetrance * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                      
                      {/* Generation Summary Table */}
                      <div>
                        <h5 className="font-semibold text-gray-900 mb-3">Generation Summary</h5>
                        <div className="overflow-x-auto">
                          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Generation</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Year</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Carriers</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Affected</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Frequency</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Inbreeding</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {propagation.generationSummary.map(summary => (
                                <tr key={summary.generation} className="hover:bg-gray-50">
                                  <td className="px-4 py-2 text-sm text-gray-900">{summary.generation}</td>
                                  <td className="px-4 py-2 text-sm text-gray-600">{summary.year}</td>
                                  <td className="px-4 py-2 text-sm text-gray-900">{summary.totalAnimals}</td>
                                  <td className="px-4 py-2 text-sm text-yellow-600">{summary.carrierCount}</td>
                                  <td className="px-4 py-2 text-sm text-red-600">{summary.affectedCount}</td>
                                  <td className="px-4 py-2 text-sm text-gray-900">
                                    {((summary.carrierFrequency + summary.affectedFrequency) * 100).toFixed(1)}%
                                  </td>
                                  <td className="px-4 py-2 text-sm text-gray-900">
                                    {(summary.inbreedingCoefficient * 100).toFixed(1)}%
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      
                      {/* Risk Assessment */}
                      <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <h5 className="font-semibold text-orange-900 mb-3">Risk Assessment</h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <span className="text-sm font-medium text-orange-700">Inbreeding Risk:</span>
                            <div className="mt-1">
                              {getRiskLevelBadge(propagation.riskAssessment.inbreedingRisk)}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-orange-700">Population Risk:</span>
                            <div className="mt-1">
                              {getRiskLevelBadge(propagation.riskAssessment.populationRisk)}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-orange-700">Trait Loss Risk:</span>
                            <div className="mt-1">
                              {getRiskLevelBadge(propagation.riskAssessment.traitLossRisk)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <span className="text-sm font-medium text-orange-700">Recommendations:</span>
                          <ul className="mt-2 space-y-1">
                            {propagation.riskAssessment.recommendations.map((rec, idx) => (
                              <li key={idx} className="text-sm text-orange-800">• {rec}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      
                      {/* Future Projections */}
                      <div>
                        <h5 className="font-semibold text-gray-900 mb-3">Future Projections (5 Generations)</h5>
                        <div className="overflow-x-auto">
                          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Generation</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Scenario</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Carriers</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Affected</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Frequency</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Confidence</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {propagation.projectedFuture.map(projection => (
                                <tr key={projection.generation} className="hover:bg-gray-50">
                                  <td className="px-4 py-2 text-sm text-gray-900">{projection.generation}</td>
                                  <td className="px-4 py-2 text-sm text-gray-600">{projection.scenario}</td>
                                  <td className="px-4 py-2 text-sm text-yellow-600">{projection.projectedCounts.carriers}</td>
                                  <td className="px-4 py-2 text-sm text-red-600">{projection.projectedCounts.affected}</td>
                                  <td className="px-4 py-2 text-sm text-gray-900">
                                    {(projection.projectedFrequencies.allele * 100).toFixed(1)}%
                                  </td>
                                  <td className="px-4 py-2 text-sm text-gray-900">
                                    {(projection.confidence * 100).toFixed(0)}%
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  /**
   * Render breeding risk insights
   */
  const renderBreedingRiskInsights = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            🧠 Breeding Risk Insights
          </h3>
          
          <button
            onClick={generateRiskAssessment}
            disabled={isLoading}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 transition-colors"
          >
            <Shield className="w-4 h-4 mr-2 inline" />
            Generate Assessment
          </button>
        </div>
        
        {!riskAssessment ? (
          <div className="text-center py-8">
            <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              Generate a comprehensive breeding risk assessment to identify potential issues and recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overall Risk Level */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-900">Overall Risk Level</h4>
                {getRiskLevelBadge(riskAssessment.overallRiskLevel)}
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Assessment completed on {riskAssessment.assessmentDate.toLocaleDateString()}
              </p>
            </div>
            
            {/* Risk Indicators */}
            <div>
              <h5 className="font-semibold text-gray-900 mb-3">
                Risk Indicators ({riskAssessment.riskIndicators.length})
              </h5>
              
              {riskAssessment.riskIndicators.length === 0 ? (
                <p className="text-green-600">No significant risk indicators detected.</p>
              ) : (
                <div className="space-y-3">
                  {riskAssessment.riskIndicators.map((indicator, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center">
                          <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />
                          <h6 className="font-medium text-gray-900">{indicator.type}</h6>
                        </div>
                        {getRiskLevelBadge(indicator.severity)}
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-2">{indicator.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Affected Animals:</span>
                          <span className="ml-2 text-gray-600">{indicator.affectedAnimals.length}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Timeframe:</span>
                          <span className="ml-2 text-gray-600">{indicator.timeframe}</span>
                        </div>
                      </div>
                      
                      <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                        <p className="text-sm text-blue-800">
                          <strong>Recommendation:</strong> {indicator.recommendation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Inbreeding Analysis */}
            <div>
              <h5 className="font-semibold text-gray-900 mb-3">Inbreeding Analysis</h5>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-yellow-700">Current Level:</span>
                    <p className="text-yellow-900">{(riskAssessment.inbreedingAnalysis.currentLevel * 100).toFixed(2)}%</p>
                  </div>
                  <div>
                    <span className="font-medium text-yellow-700">Trend:</span>
                    <p className="text-yellow-900">{riskAssessment.inbreedingAnalysis.trend}</p>
                  </div>
                  <div>
                    <span className="font-medium text-yellow-700">Projected Level:</span>
                    <p className="text-yellow-900">{(riskAssessment.inbreedingAnalysis.projectedLevel * 100).toFixed(2)}%</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Breeding Recommendations */}
            <div>
              <h5 className="font-semibold text-gray-900 mb-3">
                Breeding Recommendations ({riskAssessment.recommendations.length})
              </h5>
              
              <div className="space-y-4">
                {riskAssessment.recommendations.map((recommendation, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h6 className="font-medium text-gray-900">{recommendation.type}</h6>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        recommendation.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                        recommendation.priority === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                        recommendation.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {recommendation.priority}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-700 mb-3">{recommendation.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Rationale:</span>
                        <p className="text-gray-600">{recommendation.rationale}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Expected Outcome:</span>
                        <p className="text-gray-600">{recommendation.expectedOutcome}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 p-3 bg-gray-50 rounded">
                      <h6 className="font-medium text-gray-700 mb-2">Implementation</h6>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Timeframe:</span> {recommendation.implementation.timeframe}
                        </div>
                        <div>
                          <span className="font-medium">Resources Needed:</span>
                          <ul className="list-disc list-inside text-gray-600 mt-1">
                            {recommendation.implementation.resources.map((resource, idx) => (
                              <li key={idx}>{resource}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Urgent Actions */}
            {riskAssessment.urgentActions.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h5 className="font-semibold text-red-900 mb-3">
                  🚨 Urgent Actions Required ({riskAssessment.urgentActions.length})
                </h5>
                
                <div className="space-y-3">
                  {riskAssessment.urgentActions.map((action, index) => (
                    <div key={index} className="bg-white border border-red-200 rounded p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h6 className="font-medium text-red-900">{action.type}</h6>
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                          {action.severity}
                        </span>
                      </div>
                      
                      <p className="text-sm text-red-800 mb-2">{action.description}</p>
                      
                      <div className="text-sm">
                        <span className="font-medium text-red-700">Deadline:</span>
                        <span className="ml-2 text-red-600">{action.deadline.toLocaleDateString()}</span>
                      </div>
                      
                      <div className="mt-2">
                        <span className="font-medium text-red-700">Steps:</span>
                        <ul className="list-disc list-inside text-red-600 mt-1">
                          {action.implementation.steps.map((step, idx) => (
                            <li key={idx} className="text-sm">{step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  /**
   * Render downloadable reports
   */
  const renderDownloadableReports = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          🧾 Downloadable Reports
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Export Options */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Export Format</h4>
            <div className="space-y-2">
              {[
                { format: 'PDF', icon: FileText, description: 'Comprehensive report with graphics' },
                { format: 'CSV', icon: BarChart3, description: 'Data export for analysis' },
                { format: 'EXCEL', icon: BarChart3, description: 'Spreadsheet format' },
                { format: 'JSON', icon: Download, description: 'Raw data format' }
              ].map(({ format, icon: Icon, description }) => (
                <label key={format} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="exportFormat"
                    value={format}
                    checked={exportOptions.format === format}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value as any }))}
                    className="form-radio"
                  />
                  <Icon className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-gray-900">{format}</p>
                    <p className="text-sm text-gray-600">{description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          
          {/* Include Data Options */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Include Data</h4>
            <div className="space-y-2">
              {[
                { key: 'pedigreeTree', label: 'Pedigree Tree' },
                { key: 'mutationTracking', label: 'Mutation Tracking' },
                { key: 'riskAssessment', label: 'Risk Assessment' },
                { key: 'breedingRecommendations', label: 'Breeding Recommendations' },
                { key: 'divergenceAnalysis', label: 'Divergence Analysis' },
                { key: 'images', label: 'Images & Graphics' }
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.includeData[key as keyof typeof exportOptions.includeData]}
                    onChange={(e) => setExportOptions(prev => ({
                      ...prev,
                      includeData: {
                        ...prev.includeData,
                        [key]: e.target.checked
                      }
                    }))}
                    className="form-checkbox"
                  />
                  <span className="text-gray-900">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        
        {/* Report Settings */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Report Settings</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Detail Level</label>
                <select
                  value={exportOptions.reportSettings.detailLevel}
                  onChange={(e) => setExportOptions(prev => ({
                    ...prev,
                    reportSettings: {
                      ...prev.reportSettings,
                      detailLevel: e.target.value as any
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="SUMMARY">Summary</option>
                  <option value="DETAILED">Detailed</option>
                  <option value="COMPREHENSIVE">Comprehensive</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Page Orientation</label>
                <select
                  value={exportOptions.reportSettings.pageOrientation}
                  onChange={(e) => setExportOptions(prev => ({
                    ...prev,
                    reportSettings: {
                      ...prev.reportSettings,
                      pageOrientation: e.target.value as any
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="PORTRAIT">Portrait</option>
                  <option value="LANDSCAPE">Landscape</option>
                </select>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Custom Sections</h4>
            <div className="space-y-2">
              {[
                { key: 'executiveSummary', label: 'Executive Summary' },
                { key: 'technicalDetails', label: 'Technical Details' },
                { key: 'breedingProtocol', label: 'Breeding Protocol' },
                { key: 'riskManagement', label: 'Risk Management' },
                { key: 'appendices', label: 'Appendices' }
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.customSections[key as keyof typeof exportOptions.customSections]}
                    onChange={(e) => setExportOptions(prev => ({
                      ...prev,
                      customSections: {
                        ...prev.customSections,
                        [key]: e.target.checked
                      }
                    }))}
                    className="form-checkbox"
                  />
                  <span className="text-gray-900">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        
        {/* Export Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={exportData}
            disabled={isLoading || selectedTraits.length === 0}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
          >
            <Download className="w-4 h-4 mr-2 inline" />
            Export Report
          </button>
        </div>
      </div>
    </div>
  );

  // Main render
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Genomic Lineage & Evolution Tracker</h2>
            <p className="text-purple-100">
              Trace SNP/mutation propagation across generations and analyze breeding risks
            </p>
          </div>
          <GitBranch className="w-12 h-12 text-purple-200" />
        </div>
        
        {/* Status Indicators */}
        <div className="mt-4 flex space-x-4 text-sm">
          <div className="flex items-center">
            <Target className="w-4 h-4 mr-1" />
            {selectedTraits.length}/5 Traits Selected
          </div>
          <div className="flex items-center">
            <Network className="w-4 h-4 mr-1" />
            {pedigreeNodes.length} Animals in Pedigree
          </div>
          <div className="flex items-center">
            <Shield className="w-4 h-4 mr-1" />
            {riskAssessment ? `${riskAssessment.riskIndicators.length} Risk Indicators` : 'No Assessment'}
          </div>
        </div>
      </div>
      
      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'selection', label: 'Trait Selection', icon: Target },
              { id: 'pedigree', label: 'Pedigree Tree', icon: GitBranch },
              { id: 'divergence', label: 'Divergence Analysis', icon: TrendingUp },
              { id: 'propagation', label: 'Mutation Tracking', icon: Activity },
              { id: 'risks', label: 'Risk Assessment', icon: Shield },
              { id: 'reports', label: 'Reports', icon: FileText }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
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
        <div className="p-6">
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          )}
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                <p className="text-red-800">{error}</p>
              </div>
            </div>
          )}
          
          {!isLoading && (
            <>
              {activeTab === 'selection' && renderTraitSelectionPanel()}
              {activeTab === 'pedigree' && renderPedigreeVisualization()}
              {activeTab === 'divergence' && (
                <div className="text-center py-12">
                  <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Divergence Timeline Analysis</h3>
                  <p className="text-gray-600">
                    This feature will show genetic divergence across generations and identify bottleneck events.
                  </p>
                  <p className="text-sm text-gray-500 mt-2">Coming in future release</p>
                </div>
              )}
              {activeTab === 'propagation' && renderMutationPropagation()}
              {activeTab === 'risks' && renderBreedingRiskInsights()}
              {activeTab === 'reports' && renderDownloadableReports()}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenomicLineageTracker; 