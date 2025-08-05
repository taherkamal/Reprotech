// AI-Enhanced Family Tree with Genomic Ancestry Tracing Types

export interface FamilyTreeNode {
  animalId: string;
  animalName: string;
  internalNumber: string;
  species: string;
  sex: 'Male' | 'Female';
  birthDate: string;
  generation: number;
  relationship: 'self' | 'sire' | 'dam' | 'offspring' | 'sibling' | 'grandparent' | 'grandoffspring' | 'ancestor';
  
  // Genomic data
  hasGenotype: boolean;
  kinshipCoefficient?: number;
  genomicRelatedness?: number;
  inbreedingCoefficient?: number;
  
  // Tree structure
  father?: FamilyTreeNode;
  mother?: FamilyTreeNode;
  offspring?: FamilyTreeNode[];
  
  // Positioning for visualization
  x: number;
  y: number;
  depth: number;
  
  // UI states
  isExpanded: boolean;
  isHighlighted: boolean;
  isSelected: boolean;
  
  // Breeding data
  breedingValue?: number;
  genomicAccuracy?: number;
  expectedProgenyDifference?: number;
  
  // Phenotype data
  traits: { [traitId: string]: TraitValue };
  carrierStatus: { [traitId: string]: CarrierStatus };
  
  // AI insights
  aiInsights?: AnimalAIInsights;
  
  // Risk factors
  riskFactors: string[];
  warnings: string[];
}

export interface TraitValue {
  traitId: string;
  traitName: string;
  value: number | string;
  phenotype: 'expressed' | 'carrier' | 'clear' | 'unknown';
  confidence: number;
  geneticBasis?: 'dominant' | 'recessive' | 'additive' | 'epistatic';
}

export interface CarrierStatus {
  traitId: string;
  status: 'carrier' | 'affected' | 'clear' | 'unknown';
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface AnimalAIInsights {
  breedingValueSummary: string;
  knownTraitOutcomes: string[];
  lineageWarnings: string[];
  breedingRecommendations: string[];
  inbreedingRisk: {
    coefficient: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    explanation: string;
  };
  outcrossRecommendations: string[];
  priorityBreedingScore: number;
}

export interface GeneticRelationship {
  animalId1: string;
  animalId2: string;
  relationshipType: 'parent-offspring' | 'siblings' | 'half-siblings' | 'grandparent-grandchild' | 'cousins' | 'unrelated';
  genomicSimilarity: number;
  pedigreeRelationship: number;
  kinshipCoefficient: number;
  confidenceScore: number;
}

export interface TraitInheritanceFlow {
  traitId: string;
  traitName: string;
  inheritancePattern: 'dominant' | 'recessive' | 'additive' | 'x-linked' | 'complex';
  flowPath: TraitFlowNode[];
  carrierAnimals: string[];
  affectedAnimals: string[];
  clearAnimals: string[];
  unknownAnimals: string[];
}

export interface TraitFlowNode {
  animalId: string;
  generation: number;
  status: 'carrier' | 'affected' | 'clear' | 'unknown';
  transmissionProbability: number;
  parentalContribution: {
    from: 'sire' | 'dam' | 'both' | 'unknown';
    confidence: number;
  };
}

export interface InbreedingAlert {
  animalId: string;
  alertType: 'high_inbreeding' | 'closed_loop' | 'repeated_ancestor' | 'bottleneck';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affectedGenerations: number[];
  recommendedActions: string[];
  inbreedingCoefficient?: number;
  threshold?: number;
}

export interface LineageComparison {
  animal1: FamilyTreeNode;
  animal2: FamilyTreeNode;
  geneticSimilarity: number;
  pedigreeRelatedness: number;
  inbreedingRisk: number;
  divergenceIndex: number;
  expectedOffspringMerit: number;
  
  // Predicted traits for offspring
  traitPredictions: {
    [traitId: string]: {
      expectedValue: number;
      heritability: number;
      confidence: number;
      variability: number;
    };
  };
  
  // AI recommendations
  aiRecommendation: {
    compatibilityScore: number;
    breedingAdvice: string;
    riskAssessment: string;
    expectedOutcomes: string[];
    warnings: string[];
  };
}

export interface FamilyTreeConfiguration {
  maxGenerations: number;
  showGenomicRelationships: boolean;
  showPedigreeRelationships: boolean;
  colorCoding: 'relationship' | 'breeding_value' | 'inbreeding' | 'trait_status';
  selectedTraits: string[];
  inbreedingThreshold: number;
  layout: 'hierarchical' | 'radial' | 'force_directed';
  compactMode: boolean;
  showAIInsights: boolean;
}

export interface ExportOptions {
  format: 'svg' | 'pdf' | 'png' | 'csv' | 'json';
  includeTraitData: boolean;
  includeGenomicData: boolean;
  includeAIInsights: boolean;
  includeLineageReport: boolean;
  generations: number;
  selectedAnimals: string[];
  customTitle?: string;
}

export interface NavigationState {
  searchQuery: string;
  selectedAnimal: string | null;
  zoomLevel: number;
  centerPosition: { x: number; y: number };
  expandedBranches: Set<string>;
  highlightedPath: string[];
  filterCriteria: {
    species?: string;
    sex?: string;
    generation?: number;
    hasGenotype?: boolean;
    traitStatus?: { [traitId: string]: CarrierStatus['status'] };
  };
}

export interface TreeDimensions {
  width: number;
  height: number;
  nodeWidth: number;
  nodeHeight: number;
  levelHeight: number;
  siblingSpacing: number;
  generationSpacing: number;
}

export interface InteractionState {
  selectedNodes: Set<string>;
  hoveredNode: string | null;
  draggedNode: string | null;
  comparisonMode: boolean;
  comparisonPair: [string, string] | null;
  aiInsightsPanelOpen: boolean;
  traitFlowVisible: boolean;
  inbreedingAlertsVisible: boolean;
}

export interface BreedingLineageReport {
  lineageId: string;
  foundingAnimals: string[];
  totalAnimals: number;
  generations: number;
  averageInbreeding: number;
  keyTraits: {
    [traitId: string]: {
      frequency: number;
      heritability: number;
      averageValue: number;
      trend: 'improving' | 'stable' | 'declining';
    };
  };
  breedingRecommendations: string[];
  riskFactors: string[];
  outcrossOpportunities: string[];
  priorityScore: number;
}

export interface AncestralRedundancy {
  animalId: string;
  redundantAncestors: {
    ancestorId: string;
    occurrences: number;
    generations: number[];
    contribution: number;
  }[];
  totalRedundancy: number;
  effectivePopulationSize: number;
  diversityIndex: number;
}

export interface GenomicAncestryTrace {
  animalId: string;
  ancestralComponents: {
    ancestorId: string;
    genomicContribution: number;
    chromosomeSegments: {
      chromosome: string;
      startPosition: number;
      endPosition: number;
      length: number;
    }[];
    traitContributions: {
      [traitId: string]: number;
    };
  }[];
  estimatedBreedComposition: {
    [breed: string]: number;
  };
  ancestralDiversity: number;
  inbreedingSegments: {
    chromosome: string;
    startPosition: number;
    endPosition: number;
    length: number;
    commonAncestor: string;
  }[];
}

export interface LineageValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
  dataQuality: {
    pedigreeCompleteness: number;
    genotypeAvailability: number;
    phenotypeCompleteness: number;
    consistencyScore: number;
  };
}

export interface FamilyTreeEvents {
  onNodeClick: (node: FamilyTreeNode) => void;
  onNodeHover: (node: FamilyTreeNode | null) => void;
  onNodeSelect: (nodes: FamilyTreeNode[]) => void;
  onTraitFlowToggle: (traitId: string) => void;
  onInbreedingAlert: (alert: InbreedingAlert) => void;
  onLineageComparison: (comparison: LineageComparison) => void;
  onExportRequest: (options: ExportOptions) => void;
  onNavigationChange: (state: NavigationState) => void;
  onConfigurationChange: (config: FamilyTreeConfiguration) => void;
}

export interface FamilyTreeMetrics {
  totalNodes: number;
  maxDepth: number;
  averageInbreeding: number;
  genomicDiversity: number;
  traitDiversity: number;
  pedigreeCompleteness: number;
  genotypeAvailability: number;
  breedingPotential: number;
  riskScore: number;
  lineageStrength: number;
} 