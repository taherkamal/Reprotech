// AI-Enhanced Family Tree Visualization with Genomic Ancestry Tracing

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  TreePine, 
  Users, 
  Search, 
  Download, 
  Settings, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Eye,
  Heart,
  AlertTriangle,
  Brain,
  Target,
  Activity,
  FileText,
  Filter,
  ChevronDown,
  ChevronRight,
  Info,
  CheckCircle,
  XCircle,
  Plus,
  Minus,
  MapPin,
  Atom,
  GitBranch,
  ArrowRight,
  Star,
  Flag,
  Zap,
  TrendingUp,
  TrendingDown,
  Maximize2,
  Minimize2
} from 'lucide-react';

import { 
  FamilyTreeNode, 
  FamilyTreeConfiguration, 
  NavigationState, 
  InteractionState, 
  GeneticRelationship, 
  TraitInheritanceFlow, 
  InbreedingAlert, 
  LineageComparison, 
  ExportOptions, 
  FamilyTreeMetrics, 
  AnimalAIInsights 
} from '../../../shared/types/familyTree';

import FamilyTreeService from '../../../services/familyTreeService';
import GenotypeAnalysisService from '../../../services/genotypeAnalysisService';
import { Button } from '../../../components/ui/Button';

interface FamilyTreeVisualizationProps {
  className?: string;
  initialAnimalId?: string;
  onAnimalSelect?: (animalId: string) => void;
  onBreedingRecommendation?: (recommendation: any) => void;
}

const FamilyTreeVisualization: React.FC<FamilyTreeVisualizationProps> = ({
  className = '',
  initialAnimalId,
  onAnimalSelect,
  onBreedingRecommendation
}) => {
  // Services
  const familyTreeService = FamilyTreeService.getInstance();
  const genotypeService = GenotypeAnalysisService.getInstance();
  
  // SVG Reference
  const svgRef = useRef<SVGSVGElement>(null);
  
  // State Management
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Tree Data
  const [familyTree, setFamilyTree] = useState<FamilyTreeNode | null>(null);
  const [treeMetrics, setTreeMetrics] = useState<FamilyTreeMetrics | null>(null);
  
  // Configuration
  const [config, setConfig] = useState<FamilyTreeConfiguration>({
    maxGenerations: 4,
    showGenomicRelationships: true,
    showPedigreeRelationships: true,
    colorCoding: 'breeding_value',
    selectedTraits: ['milk-production', 'fertility', 'health'],
    inbreedingThreshold: 0.125,
    layout: 'hierarchical',
    compactMode: false,
    showAIInsights: true
  });
  
  // Navigation State
  const [navigation, setNavigation] = useState<NavigationState>({
    searchQuery: '',
    selectedAnimal: initialAnimalId || null,
    zoomLevel: 1,
    centerPosition: { x: 0, y: 0 },
    expandedBranches: new Set(),
    highlightedPath: [],
    filterCriteria: {}
  });
  
  // Interaction State
  const [interaction, setInteraction] = useState<InteractionState>({
    selectedNodes: new Set(),
    hoveredNode: null,
    draggedNode: null,
    comparisonMode: false,
    comparisonPair: null,
    aiInsightsPanelOpen: false,
    traitFlowVisible: false,
    inbreedingAlertsVisible: false
  });
  
  // Analysis Data
  const [geneticRelationships, setGeneticRelationships] = useState<GeneticRelationship[]>([]);
  const [traitInheritance, setTraitInheritance] = useState<TraitInheritanceFlow[]>([]);
  const [inbreedingAlerts, setInbreedingAlerts] = useState<InbreedingAlert[]>([]);
  const [lineageComparison, setLineageComparison] = useState<LineageComparison | null>(null);
  const [aiInsights, setAIInsights] = useState<{ [animalId: string]: AnimalAIInsights }>({});
  
  // UI States
  const [activeTab, setActiveTab] = useState<'tree' | 'analysis' | 'comparison' | 'export'>('tree');
  const [showControls, setShowControls] = useState(true);
  const [showLegend, setShowLegend] = useState(true);
  const [showMinimap, setShowMinimap] = useState(false);
  
  // Available Animals (for search)
  const [availableAnimals, setAvailableAnimals] = useState<FamilyTreeNode[]>([]);
  
  // Load initial data
  useEffect(() => {
    if (navigation.selectedAnimal) {
      loadFamilyTree(navigation.selectedAnimal);
    }
    loadAvailableAnimals();
  }, [navigation.selectedAnimal]);
  
  useEffect(() => {
    if (familyTree) {
      loadAnalysisData();
    }
  }, [familyTree, config.selectedTraits]);
  
  /**
   * Load family tree data
   */
  const loadFamilyTree = async (animalId: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Load tree structure
      const tree = await familyTreeService.buildFamilyTree(animalId, config);
      setFamilyTree(tree);
      
      // Load metrics
      const metrics = await familyTreeService.calculateMetrics(animalId);
      setTreeMetrics(metrics);
      
      // Load AI insights for key animals
      const insights = await familyTreeService.generateAIInsights(animalId);
      setAIInsights(prev => ({ ...prev, [animalId]: insights }));
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load family tree');
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Load analysis data
   */
  const loadAnalysisData = async () => {
    if (!familyTree) return;
    
    try {
      // Get all animal IDs in the tree
      const animalIds = getAllAnimalIds(familyTree);
      
      // Load genetic relationships
      const relationships = await familyTreeService.getGeneticRelationships(animalIds);
      setGeneticRelationships(relationships);
      
      // Load trait inheritance
      const inheritance = await familyTreeService.analyzeTraitInheritance(
        familyTree.animalId, 
        config.selectedTraits
      );
      setTraitInheritance(inheritance);
      
      // Load inbreeding alerts
      const alerts = await familyTreeService.detectInbreedingAlerts(
        familyTree.animalId, 
        config.inbreedingThreshold
      );
      setInbreedingAlerts(alerts);
      
    } catch (err) {
      console.error('Error loading analysis data:', err);
    }
  };
  
  /**
   * Load available animals for search
   */
  const loadAvailableAnimals = async () => {
    try {
      const animals = await familyTreeService.searchAnimals('', { hasGenotype: true });
      setAvailableAnimals(animals);
    } catch (err) {
      console.error('Error loading available animals:', err);
    }
  };
  
  /**
   * Get all animal IDs in tree
   */
  const getAllAnimalIds = (node: FamilyTreeNode): string[] => {
    const ids = [node.animalId];
    
    if (node.father) {
      ids.push(...getAllAnimalIds(node.father));
    }
    
    if (node.mother) {
      ids.push(...getAllAnimalIds(node.mother));
    }
    
    if (node.offspring) {
      node.offspring.forEach(child => {
        ids.push(...getAllAnimalIds(child));
      });
    }
    
    return [...new Set(ids)];
  };
  
  /**
   * Handle animal selection
   */
  const handleAnimalSelect = (animalId: string) => {
    setNavigation(prev => ({ ...prev, selectedAnimal: animalId }));
    onAnimalSelect?.(animalId);
  };
  
  /**
   * Handle node click
   */
  const handleNodeClick = (node: FamilyTreeNode) => {
    if (interaction.comparisonMode) {
      handleComparisonSelect(node);
    } else {
      handleAnimalSelect(node.animalId);
    }
  };
  
  /**
   * Handle comparison selection
   */
  const handleComparisonSelect = (node: FamilyTreeNode) => {
    if (!interaction.comparisonPair) {
      setInteraction(prev => ({ 
        ...prev, 
        comparisonPair: [node.animalId, ''] 
      }));
    } else if (interaction.comparisonPair[1] === '') {
      const newPair: [string, string] = [interaction.comparisonPair[0], node.animalId];
      setInteraction(prev => ({ 
        ...prev, 
        comparisonPair: newPair 
      }));
      performLineageComparison(newPair[0], newPair[1]);
    } else {
      // Reset and start new comparison
      setInteraction(prev => ({ 
        ...prev, 
        comparisonPair: [node.animalId, ''] 
      }));
    }
  };
  
  /**
   * Perform lineage comparison
   */
  const performLineageComparison = async (animalId1: string, animalId2: string) => {
    try {
      const comparison = await familyTreeService.compareLineages(animalId1, animalId2);
      setLineageComparison(comparison);
      setActiveTab('comparison');
    } catch (err) {
      console.error('Error performing lineage comparison:', err);
    }
  };
  
  /**
   * Handle node hover
   */
  const handleNodeHover = (node: FamilyTreeNode | null) => {
    setInteraction(prev => ({ ...prev, hoveredNode: node?.animalId || null }));
  };
  
  /**
   * Handle trait flow toggle
   */
  const handleTraitFlowToggle = (traitId: string) => {
    setInteraction(prev => ({ ...prev, traitFlowVisible: !prev.traitFlowVisible }));
  };
  
  /**
   * Handle export
   */
  const handleExport = async (options: ExportOptions) => {
    if (!familyTree) return;
    
    try {
      const { url, filename } = await familyTreeService.exportFamilyTree(
        familyTree.animalId, 
        options
      );
      
      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      
    } catch (err) {
      console.error('Error exporting family tree:', err);
    }
  };
  
  /**
   * Handle priority breeding flag
   */
  const handleFlagForPriorityBreeding = async (animalId: string) => {
    try {
      await familyTreeService.flagForPriorityBreeding(
        animalId, 
        'High breeding potential identified through AI analysis',
        9
      );
      // Reload insights to reflect the flag
      const insights = await familyTreeService.generateAIInsights(animalId);
      setAIInsights(prev => ({ ...prev, [animalId]: insights }));
    } catch (err) {
      console.error('Error flagging for priority breeding:', err);
    }
  };
  
  /**
   * Get node color based on configuration
   */
  const getNodeColor = (node: FamilyTreeNode): string => {
    switch (config.colorCoding) {
      case 'breeding_value':
        const bv = node.breedingValue || 0;
        if (bv > 2) return '#10B981'; // Green
        if (bv > 0) return '#3B82F6'; // Blue
        if (bv > -2) return '#F59E0B'; // Orange
        return '#EF4444'; // Red
        
      case 'inbreeding':
        const ic = node.inbreedingCoefficient || 0;
        if (ic < 0.03) return '#10B981'; // Green
        if (ic < 0.06) return '#F59E0B'; // Orange
        if (ic < 0.125) return '#EF4444'; // Red
        return '#7C2D12'; // Dark red
        
      case 'trait_status':
        // Color based on selected trait status
        const firstTrait = config.selectedTraits[0];
        const status = node.carrierStatus[firstTrait]?.status;
        if (status === 'clear') return '#10B981'; // Green
        if (status === 'carrier') return '#F59E0B'; // Orange
        if (status === 'affected') return '#EF4444'; // Red
        return '#6B7280'; // Gray
        
      default:
        return node.sex === 'Male' ? '#3B82F6' : '#EC4899'; // Blue/Pink
    }
  };
  
  /**
   * Get relationship line color
   */
  const getRelationshipLineColor = (relationship: GeneticRelationship): string => {
    if (config.showGenomicRelationships) {
      const similarity = relationship.genomicSimilarity;
      if (similarity > 0.4) return '#10B981'; // Green
      if (similarity > 0.2) return '#F59E0B'; // Orange
      return '#EF4444'; // Red
    }
    return '#6B7280'; // Gray
  };
  
  /**
   * Render tree node
   */
  const renderTreeNode = (node: FamilyTreeNode, key: string) => {
    const isSelected = navigation.selectedAnimal === node.animalId;
    const isHovered = interaction.hoveredNode === node.animalId;
    const isInComparison = interaction.comparisonPair?.includes(node.animalId);
    
    const nodeColor = getNodeColor(node);
    const strokeColor = isSelected ? '#1D4ED8' : isHovered ? '#9333EA' : '#6B7280';
    const strokeWidth = isSelected ? 3 : isHovered ? 2 : 1;
    
    return (
      <g
        key={key}
        transform={`translate(${node.x}, ${node.y})`}
        onClick={() => handleNodeClick(node)}
        onMouseEnter={() => handleNodeHover(node)}
        onMouseLeave={() => handleNodeHover(null)}
        className="cursor-pointer"
      >
        {/* Node background */}
        <rect
          x={-60}
          y={-25}
          width="120"
          height="50"
          fill={nodeColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          rx="8"
          className="transition-all duration-200"
        />
        
        {/* Genomic relationship indicator */}
        {config.showGenomicRelationships && node.genomicRelatedness && (
          <rect
            x={-60}
            y={-25}
            width={120 * node.genomicRelatedness}
            height="3"
            fill="#10B981"
            opacity="0.8"
          />
        )}
        
        {/* Animal name */}
        <text
          x="0"
          y="-5"
          textAnchor="middle"
          className="fill-white font-semibold text-sm"
          style={{ fontSize: '12px' }}
        >
          {node.animalName}
        </text>
        
        {/* Internal number */}
        <text
          x="0"
          y="8"
          textAnchor="middle"
          className="fill-white text-xs opacity-80"
          style={{ fontSize: '10px' }}
        >
          {node.internalNumber}
        </text>
        
        {/* Breeding value indicator */}
        {node.breedingValue && (
          <text
            x="0"
            y="20"
            textAnchor="middle"
            className="fill-white text-xs font-bold"
            style={{ fontSize: '10px' }}
          >
            BV: {node.breedingValue.toFixed(1)}
          </text>
        )}
        
        {/* AI insights indicator */}
        {node.aiInsights && config.showAIInsights && (
          <circle
            cx="50"
            cy="-20"
            r="6"
            fill="#8B5CF6"
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              setInteraction(prev => ({ ...prev, aiInsightsPanelOpen: true }));
            }}
          >
            <title>AI Insights Available</title>
          </circle>
        )}
        
        {/* Inbreeding alert */}
        {node.inbreedingCoefficient && node.inbreedingCoefficient > config.inbreedingThreshold && (
          <polygon
            points="45,-15 55,-15 50,-25"
            fill="#EF4444"
            className="cursor-pointer"
          >
            <title>Inbreeding Alert</title>
          </polygon>
        )}
        
        {/* Trait status indicators */}
        {config.selectedTraits.map((traitId, index) => {
          const status = node.carrierStatus[traitId];
          if (!status) return null;
          
          const colors = {
            clear: '#10B981',
            carrier: '#F59E0B',
            affected: '#EF4444',
            unknown: '#6B7280'
          };
          
          return (
            <circle
              key={traitId}
              cx={-50 + index * 8}
              cy="20"
              r="3"
              fill={colors[status.status]}
              className="cursor-pointer"
            >
              <title>{`${traitId}: ${status.status}`}</title>
            </circle>
          );
        })}
        
        {/* Comparison selection indicator */}
        {isInComparison && (
          <circle
            cx="0"
            cy="0"
            r="35"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="3"
            strokeDasharray="5,5"
            className="animate-pulse"
          />
        )}
      </g>
    );
  };
  
  /**
   * Render relationship lines
   */
  const renderRelationshipLines = () => {
    if (!familyTree) return null;
    
    const lines: JSX.Element[] = [];
    
    const renderNodeLines = (node: FamilyTreeNode) => {
      // Parent lines
      if (node.father) {
        lines.push(
          <line
            key={`${node.animalId}-father`}
            x1={node.x}
            y1={node.y - 25}
            x2={node.father.x}
            y2={node.father.y + 25}
            stroke="#6B7280"
            strokeWidth="2"
            className="transition-all duration-200"
          />
        );
        renderNodeLines(node.father);
      }
      
      if (node.mother) {
        lines.push(
          <line
            key={`${node.animalId}-mother`}
            x1={node.x}
            y1={node.y - 25}
            x2={node.mother.x}
            y2={node.mother.y + 25}
            stroke="#6B7280"
            strokeWidth="2"
            className="transition-all duration-200"
          />
        );
        renderNodeLines(node.mother);
      }
      
      // Offspring lines
      if (node.offspring) {
        node.offspring.forEach(child => {
          lines.push(
            <line
              key={`${node.animalId}-${child.animalId}`}
              x1={node.x}
              y1={node.y + 25}
              x2={child.x}
              y2={child.y - 25}
              stroke="#6B7280"
              strokeWidth="2"
              className="transition-all duration-200"
            />
          );
          renderNodeLines(child);
        });
      }
    };
    
    renderNodeLines(familyTree);
    return lines;
  };
  
  /**
   * Render tree nodes
   */
  const renderTreeNodes = () => {
    if (!familyTree) return null;
    
    const nodes: JSX.Element[] = [];
    
    const renderNodeGroup = (node: FamilyTreeNode) => {
      nodes.push(renderTreeNode(node, node.animalId));
      
      if (node.father) {
        renderNodeGroup(node.father);
      }
      
      if (node.mother) {
        renderNodeGroup(node.mother);
      }
      
      if (node.offspring) {
        node.offspring.forEach(child => renderNodeGroup(child));
      }
    };
    
    renderNodeGroup(familyTree);
    return nodes;
  };
  
  /**
   * Render trait inheritance flow
   */
  const renderTraitInheritanceFlow = () => {
    if (!interaction.traitFlowVisible || !traitInheritance.length) return null;
    
    return traitInheritance.map(trait => (
      <g key={trait.traitId}>
        {trait.flowPath.map((flowNode, index) => {
          const nextNode = trait.flowPath[index + 1];
          if (!nextNode) return null;
          
          return (
            <line
              key={`${flowNode.animalId}-${nextNode.animalId}`}
              x1={0} // Would need to get actual coordinates
              y1={0}
              x2={0}
              y2={0}
              stroke="#8B5CF6"
              strokeWidth="3"
              strokeDasharray="10,5"
              className="animate-pulse"
            />
          );
        })}
      </g>
    ));
  };
  
  /**
   * Render main tree visualization
   */
  const renderTreeVisualization = () => (
    <div className="relative w-full h-full bg-gray-50 rounded-lg border overflow-hidden">
      {/* Tree SVG */}
      <svg
        ref={svgRef}
        width="100%"
        height="600"
        className="cursor-move"
        viewBox={`${navigation.centerPosition.x - 400} ${navigation.centerPosition.y - 300} 800 600`}
      >
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#E5E7EB" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Relationship lines */}
        {renderRelationshipLines()}
        
        {/* Trait inheritance flow */}
        {renderTraitInheritanceFlow()}
        
        {/* Tree nodes */}
        {renderTreeNodes()}
      </svg>
      
      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setNavigation(prev => ({ 
            ...prev, 
            zoomLevel: Math.min(prev.zoomLevel * 1.2, 3) 
          }))}
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setNavigation(prev => ({ 
            ...prev, 
            zoomLevel: Math.max(prev.zoomLevel / 1.2, 0.5) 
          }))}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setNavigation(prev => ({ 
            ...prev, 
            zoomLevel: 1, 
            centerPosition: { x: 0, y: 0 } 
          }))}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading family tree...</p>
          </div>
        </div>
      )}
    </div>
  );
  
  /**
   * Render control panel
   */
  const renderControlPanel = () => (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Tree Controls</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowControls(!showControls)}
        >
          {showControls ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
      </div>
      
      {showControls && (
        <div className="space-y-4">
          {/* Animal search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Animal
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search animals..."
                value={navigation.searchQuery}
                onChange={(e) => setNavigation(prev => ({ ...prev, searchQuery: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {/* Search results */}
            {navigation.searchQuery && (
              <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                {availableAnimals
                  .filter(animal => 
                    animal.animalName.toLowerCase().includes(navigation.searchQuery.toLowerCase()) ||
                    animal.internalNumber.toLowerCase().includes(navigation.searchQuery.toLowerCase())
                  )
                  .slice(0, 10)
                  .map(animal => (
                    <div
                      key={animal.animalId}
                      className="p-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                      onClick={() => {
                        handleAnimalSelect(animal.animalId);
                        setNavigation(prev => ({ ...prev, searchQuery: '' }));
                      }}
                    >
                      <div className="font-medium">{animal.animalName}</div>
                      <div className="text-sm text-gray-500">{animal.internalNumber}</div>
                    </div>
                  ))}
              </div>
            )}
          </div>
          
          {/* Configuration options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Generations
            </label>
            <select
              value={config.maxGenerations}
              onChange={(e) => setConfig(prev => ({ ...prev, maxGenerations: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={3}>3 Generations</option>
              <option value={4}>4 Generations</option>
              <option value={5}>5 Generations</option>
              <option value={6}>6 Generations</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color Coding
            </label>
            <select
              value={config.colorCoding}
              onChange={(e) => setConfig(prev => ({ ...prev, colorCoding: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="breeding_value">Breeding Value</option>
              <option value="inbreeding">Inbreeding Coefficient</option>
              <option value="trait_status">Trait Status</option>
              <option value="relationship">Relationship</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Layout
            </label>
            <select
              value={config.layout}
              onChange={(e) => setConfig(prev => ({ ...prev, layout: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="hierarchical">Hierarchical</option>
              <option value="radial">Radial</option>
              <option value="force_directed">Force Directed</option>
            </select>
          </div>
          
          {/* Toggle options */}
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.showGenomicRelationships}
                onChange={(e) => setConfig(prev => ({ ...prev, showGenomicRelationships: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">Show Genomic Relationships</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.showAIInsights}
                onChange={(e) => setConfig(prev => ({ ...prev, showAIInsights: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">Show AI Insights</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={interaction.traitFlowVisible}
                onChange={(e) => setInteraction(prev => ({ ...prev, traitFlowVisible: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">Show Trait Flow</span>
            </label>
          </div>
          
          {/* Action buttons */}
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant={interaction.comparisonMode ? "default" : "outline"}
              onClick={() => setInteraction(prev => ({ ...prev, comparisonMode: !prev.comparisonMode }))}
            >
              <GitBranch className="h-4 w-4 mr-2" />
              Compare
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => setInteraction(prev => ({ ...prev, inbreedingAlertsVisible: !prev.inbreedingAlertsVisible }))}
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Alerts
            </Button>
          </div>
        </div>
      )}
    </div>
  );
  
  /**
   * Render analysis panel
   */
  const renderAnalysisPanel = () => (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Genomic Analysis</h3>
      
      {/* Tree metrics */}
      {treeMetrics && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <TreePine className="h-5 w-5 text-green-600" />
              <span className="font-medium">Tree Size</span>
            </div>
            <div className="text-2xl font-bold text-green-900">
              {treeMetrics.totalNodes}
            </div>
            <div className="text-sm text-green-600">
              {treeMetrics.maxDepth} generations
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <span className="font-medium">Breeding Potential</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {treeMetrics.breedingPotential.toFixed(1)}
            </div>
            <div className="text-sm text-blue-600">
              Lineage strength: {treeMetrics.lineageStrength.toFixed(1)}
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <span className="font-medium">Inbreeding</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">
              {(treeMetrics.averageInbreeding * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-orange-600">
              Risk score: {treeMetrics.riskScore.toFixed(1)}
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Atom className="h-5 w-5 text-purple-600" />
              <span className="font-medium">Diversity</span>
            </div>
            <div className="text-2xl font-bold text-purple-900">
              {(treeMetrics.genomicDiversity * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-purple-600">
              Trait diversity: {(treeMetrics.traitDiversity * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      )}
      
      {/* Inbreeding alerts */}
      {inbreedingAlerts.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Inbreeding Alerts</h4>
          <div className="space-y-2">
            {inbreedingAlerts.map((alert, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-red-900">{alert.description}</div>
                  <div className="text-sm text-red-700">
                    Severity: {alert.severity} | Generations: {alert.affectedGenerations.join(', ')}
                  </div>
                  <div className="text-sm text-red-600 mt-1">
                    Actions: {alert.recommendedActions.join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Trait inheritance */}
      {traitInheritance.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Trait Inheritance</h4>
          <div className="space-y-3">
            {traitInheritance.map(trait => (
              <div key={trait.traitId} className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{trait.traitName}</span>
                  <span className="text-sm text-gray-500">{trait.inheritancePattern}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-sm">
                  <div>
                    <span className="text-green-600">Clear:</span> {trait.clearAnimals.length}
                  </div>
                  <div>
                    <span className="text-orange-600">Carrier:</span> {trait.carrierAnimals.length}
                  </div>
                  <div>
                    <span className="text-red-600">Affected:</span> {trait.affectedAnimals.length}
                  </div>
                  <div>
                    <span className="text-gray-600">Unknown:</span> {trait.unknownAnimals.length}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
  
  /**
   * Render comparison panel
   */
  const renderComparisonPanel = () => (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Lineage Comparison</h3>
      
      {interaction.comparisonMode && (
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <GitBranch className="h-5 w-5 text-blue-600" />
            <span className="font-medium text-blue-900">Comparison Mode Active</span>
          </div>
          <p className="text-sm text-blue-700">
            {interaction.comparisonPair?.[0] && !interaction.comparisonPair[1]
              ? 'Select second animal to compare'
              : 'Click on two animals to compare their lineages'}
          </p>
        </div>
      )}
      
      {lineageComparison && (
        <div className="space-y-4">
          {/* Comparison overview */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">
                {lineageComparison.animal1.animalName}
              </h4>
              <div className="text-sm space-y-1">
                <div>ID: {lineageComparison.animal1.internalNumber}</div>
                <div>Breeding Value: {lineageComparison.animal1.breedingValue?.toFixed(2)}</div>
                <div>Inbreeding: {(lineageComparison.animal1.inbreedingCoefficient || 0 * 100).toFixed(1)}%</div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">
                {lineageComparison.animal2.animalName}
              </h4>
              <div className="text-sm space-y-1">
                <div>ID: {lineageComparison.animal2.internalNumber}</div>
                <div>Breeding Value: {lineageComparison.animal2.breedingValue?.toFixed(2)}</div>
                <div>Inbreeding: {(lineageComparison.animal2.inbreedingCoefficient || 0 * 100).toFixed(1)}%</div>
              </div>
            </div>
          </div>
          
          {/* Compatibility metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-green-600" />
                <span className="font-medium">Compatibility</span>
              </div>
              <div className="text-2xl font-bold text-green-900">
                {lineageComparison.aiRecommendation.compatibilityScore.toFixed(1)}%
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Expected Merit</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {lineageComparison.expectedOffspringMerit.toFixed(1)}
              </div>
            </div>
          </div>
          
          {/* AI recommendation */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <span className="font-medium text-purple-900">AI Recommendation</span>
            </div>
            <p className="text-sm text-purple-700 mb-2">
              {lineageComparison.aiRecommendation.breedingAdvice}
            </p>
            <div className="text-sm text-purple-600">
              Risk Assessment: {lineageComparison.aiRecommendation.riskAssessment}
            </div>
          </div>
          
          {/* Expected outcomes */}
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Expected Outcomes</h4>
            <div className="space-y-2">
              {lineageComparison.aiRecommendation.expectedOutcomes.map((outcome, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">{outcome}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Warnings */}
          {lineageComparison.aiRecommendation.warnings.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Warnings</h4>
              <div className="space-y-2">
                {lineageComparison.aiRecommendation.warnings.map((warning, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <span className="text-sm">{warning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
  
  /**
   * Render export panel
   */
  const renderExportPanel = () => (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Export Options</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <Button
          variant="outline"
          onClick={() => handleExport({
            format: 'pdf',
            includeTraitData: true,
            includeGenomicData: true,
            includeAIInsights: true,
            includeLineageReport: true,
            generations: config.maxGenerations,
            selectedAnimals: navigation.selectedAnimal ? [navigation.selectedAnimal] : []
          })}
        >
          <FileText className="h-4 w-4 mr-2" />
          PDF Report
        </Button>
        
        <Button
          variant="outline"
          onClick={() => handleExport({
            format: 'svg',
            includeTraitData: false,
            includeGenomicData: false,
            includeAIInsights: false,
            includeLineageReport: false,
            generations: config.maxGenerations,
            selectedAnimals: navigation.selectedAnimal ? [navigation.selectedAnimal] : []
          })}
        >
          <Download className="h-4 w-4 mr-2" />
          SVG Tree
        </Button>
        
        <Button
          variant="outline"
          onClick={() => handleExport({
            format: 'csv',
            includeTraitData: true,
            includeGenomicData: true,
            includeAIInsights: false,
            includeLineageReport: false,
            generations: config.maxGenerations,
            selectedAnimals: navigation.selectedAnimal ? [navigation.selectedAnimal] : []
          })}
        >
          <Download className="h-4 w-4 mr-2" />
          CSV Data
        </Button>
        
        <Button
          variant="outline"
          onClick={() => handleExport({
            format: 'json',
            includeTraitData: true,
            includeGenomicData: true,
            includeAIInsights: true,
            includeLineageReport: true,
            generations: config.maxGenerations,
            selectedAnimals: navigation.selectedAnimal ? [navigation.selectedAnimal] : []
          })}
        >
          <Download className="h-4 w-4 mr-2" />
          JSON Data
        </Button>
      </div>
    </div>
  );
  
  // Error state
  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center space-x-2">
          <XCircle className="h-5 w-5 text-red-600" />
          <span className="font-medium text-red-900">Error Loading Family Tree</span>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => {
            setError(null);
            if (navigation.selectedAnimal) {
              loadFamilyTree(navigation.selectedAnimal);
            }
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }
  
  // No animal selected state
  if (!navigation.selectedAnimal) {
    return (
      <div className="p-12 text-center">
        <TreePine className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          🌳 AI-Enhanced Family Tree Visualization
        </h3>
        <p className="text-gray-600 mb-6">
          Select an animal to visualize their family tree with genomic ancestry tracing and AI insights
        </p>
        <div className="max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search animals..."
              value={navigation.searchQuery}
              onChange={(e) => setNavigation(prev => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* Search results */}
          {navigation.searchQuery && (
            <div className="mt-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
              {availableAnimals
                .filter(animal => 
                  animal.animalName.toLowerCase().includes(navigation.searchQuery.toLowerCase()) ||
                  animal.internalNumber.toLowerCase().includes(navigation.searchQuery.toLowerCase())
                )
                .slice(0, 10)
                .map(animal => (
                  <div
                    key={animal.animalId}
                    className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    onClick={() => {
                      handleAnimalSelect(animal.animalId);
                      setNavigation(prev => ({ ...prev, searchQuery: '' }));
                    }}
                  >
                    <div className="font-medium">{animal.animalName}</div>
                    <div className="text-sm text-gray-500">{animal.internalNumber}</div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    );
  }
  
  // Main component render
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-600 rounded-lg">
              <TreePine className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">AI-Enhanced Family Tree</h2>
              <p className="text-gray-600">
                Genomic ancestry tracing with AI insights for breeding optimization
              </p>
            </div>
          </div>
          
          {/* Header actions */}
          <div className="flex items-center space-x-2">
            {navigation.selectedAnimal && (
              <Button
                variant="outline"
                onClick={() => handleFlagForPriorityBreeding(navigation.selectedAnimal!)}
              >
                <Flag className="h-4 w-4 mr-2" />
                Flag for Priority Breeding
              </Button>
            )}
            
            <Button
              variant="outline"
              onClick={() => setShowMinimap(!showMinimap)}
            >
              <MapPin className="h-4 w-4 mr-2" />
              {showMinimap ? 'Hide' : 'Show'} Minimap
            </Button>
          </div>
        </div>
      </div>
      
      {/* Navigation tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { key: 'tree', label: 'Family Tree', icon: TreePine },
            { key: 'analysis', label: 'Analysis', icon: Activity },
            { key: 'comparison', label: 'Comparison', icon: GitBranch },
            { key: 'export', label: 'Export', icon: Download }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
      
      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Side panel */}
        <div className="lg:col-span-1 space-y-6">
          {renderControlPanel()}
          
          {activeTab === 'analysis' && renderAnalysisPanel()}
          {activeTab === 'comparison' && renderComparisonPanel()}
          {activeTab === 'export' && renderExportPanel()}
        </div>
        
        {/* Main visualization */}
        <div className="lg:col-span-3">
          {activeTab === 'tree' && renderTreeVisualization()}
          {activeTab === 'analysis' && renderTreeVisualization()}
          {activeTab === 'comparison' && renderTreeVisualization()}
          {activeTab === 'export' && renderTreeVisualization()}
        </div>
      </div>
      
      {/* Legend */}
      {showLegend && (
        <div className="bg-white border rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-3">Legend</h4>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <h5 className="font-medium text-gray-700 mb-2">Node Colors</h5>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span>High breeding value</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span>Average breeding value</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <span>Below average</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span>Low breeding value</span>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="font-medium text-gray-700 mb-2">Indicators</h5>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                  <span>AI insights available</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-red-500"></div>
                  <span>Inbreeding alert</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-purple-500 border-dashed rounded-full"></div>
                  <span>Comparison selected</span>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="font-medium text-gray-700 mb-2">Trait Status</h5>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Clear</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span>Carrier</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>Affected</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                  <span>Unknown</span>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="font-medium text-gray-700 mb-2">Relationships</h5>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-1 bg-gray-400"></div>
                  <span>Parent-child</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-1 bg-green-400"></div>
                  <span>High genomic similarity</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-1 bg-orange-400"></div>
                  <span>Medium genomic similarity</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-1 bg-red-400"></div>
                  <span>Low genomic similarity</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FamilyTreeVisualization; 