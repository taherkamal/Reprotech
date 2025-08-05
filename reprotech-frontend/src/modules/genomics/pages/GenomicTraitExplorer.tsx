// Genomic Trait Explorer Component
// Step 3.29: Genomic Trait Explorer

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Tag, 
  Brain, 
  BarChart3,
  Scatter,
  Network,
  FlaskConical,
  Star,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  CheckCircle,
  Clock,
  Settings,
  TrendingUp,
  Zap,
  Database,
  FileText,
  Users,
  Target,
  Activity,
  Layers,
  GitBranch,
  Eye,
  Edit
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { traitExplorerService } from '@/services/traitExplorerService';
import {
  TraitExplorerAnalysis,
  TraitExplorerResults,
  TraitExplorerConfiguration,
  TraitInfo,
  SNPAssociation,
  CrossTraitCorrelation,
  EffectVisualization,
  AITraitInsights,
  ResearchRecommendation,
  TraitExplorerFilter,
  TraitExplorerIntegration,
  TraitExplorerPermissions,
  ResearchProject,
  DEFAULT_TRAIT_EXPLORER_CONFIG,
  SIGNIFICANCE_THRESHOLDS
} from '@/shared/types/traitExplorer';

// Sub-components
interface TraitSelectionPanelProps {
  selectedTraits: string[];
  onTraitSelectionChange: (traits: string[]) => void;
  availableTraits: TraitInfo[];
  permissions: TraitExplorerPermissions;
}

const TraitSelectionPanel: React.FC<TraitSelectionPanelProps> = ({
  selectedTraits,
  onTraitSelectionChange,
  availableTraits,
  permissions
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [expandedTraits, setExpandedTraits] = useState<Set<string>>(new Set());

  const filteredTraits = availableTraits.filter(trait => {
    const matchesSearch = trait.traitName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || trait.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const toggleTrait = (traitId: string) => {
    if (selectedTraits.includes(traitId)) {
      onTraitSelectionChange(selectedTraits.filter(id => id !== traitId));
    } else {
      onTraitSelectionChange([...selectedTraits, traitId]);
    }
  };

  const toggleExpanded = (traitId: string) => {
    const newExpanded = new Set(expandedTraits);
    if (newExpanded.has(traitId)) {
      newExpanded.delete(traitId);
    } else {
      newExpanded.add(traitId);
    }
    setExpandedTraits(newExpanded);
  };

  const categories = ['all', 'production', 'reproduction', 'health', 'morphology', 'metabolism'];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search traits..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTraits.map(trait => (
          <div
            key={trait.traitId}
            className={`border rounded-lg p-4 transition-all duration-200 ${
              selectedTraits.includes(trait.traitId)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedTraits.includes(trait.traitId)}
                  onChange={() => toggleTrait(trait.traitId)}
                  className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <h3 className="font-semibold text-gray-900">{trait.traitName}</h3>
              </div>
              <button
                onClick={() => toggleExpanded(trait.traitId)}
                className="p-1 text-gray-500 hover:text-gray-700"
              >
                {expandedTraits.has(trait.traitId) ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {trait.category}
              </Badge>
              <Badge variant={trait.gwasStatus === 'available' ? 'success' : 'warning'} className="text-xs">
                {trait.gwasStatus}
              </Badge>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>N: {trait.sampleSize}</span>
              <span>SNPs: {trait.associatedSNPs}</span>
              <span>h²: {trait.heritability?.toFixed(2) || 'N/A'}</span>
            </div>

            {expandedTraits.has(trait.traitId) && (
              <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                <p className="text-sm text-gray-600">{trait.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="font-medium">Unit:</span> {trait.unit}
                  </div>
                  <div>
                    <span className="font-medium">Type:</span> {trait.dataType}
                  </div>
                  <div>
                    <span className="font-medium">Quality:</span> {trait.qualityScore.toFixed(1)}/10
                  </div>
                  <div>
                    <span className="font-medium">Missing:</span> {(trait.missingDataRate * 100).toFixed(1)}%
                  </div>
                </div>
                {trait.topSNP && (
                  <div className="text-xs bg-gray-50 p-2 rounded">
                    <span className="font-medium">Top SNP:</span> {trait.topSNP}
                    <span className="ml-2 text-gray-500">
                      p = {trait.topSNPPValue?.toExponential(2)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Target className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Selection Summary</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Selected Traits:</span>
            <div className="font-semibold text-blue-600">{selectedTraits.length}</div>
          </div>
          <div>
            <span className="text-gray-600">Total SNPs:</span>
            <div className="font-semibold text-green-600">
              {filteredTraits
                .filter(t => selectedTraits.includes(t.traitId))
                .reduce((sum, t) => sum + t.associatedSNPs, 0)}
            </div>
          </div>
          <div>
            <span className="text-gray-600">Avg Heritability:</span>
            <div className="font-semibold text-purple-600">
              {selectedTraits.length > 0 ? (
                filteredTraits
                  .filter(t => selectedTraits.includes(t.traitId))
                  .reduce((sum, t) => sum + (t.heritability || 0), 0) / selectedTraits.length
              ).toFixed(2) : 'N/A'}
            </div>
          </div>
          <div>
            <span className="text-gray-600">GWAS Ready:</span>
            <div className="font-semibold text-orange-600">
              {filteredTraits
                .filter(t => selectedTraits.includes(t.traitId) && t.gwasStatus === 'available')
                .length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SNPByTraitTableProps {
  snpAssociations: SNPAssociation[];
  onSNPSelect: (snp: SNPAssociation) => void;
  permissions: TraitExplorerPermissions;
}

const SNPByTraitTable: React.FC<SNPByTraitTableProps> = ({
  snpAssociations,
  onSNPSelect,
  permissions
}) => {
  const [sortField, setSortField] = useState<keyof SNPAssociation>('pValue');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filter, setFilter] = useState<TraitExplorerFilter>({
    traits: [],
    chromosomes: [],
    significanceThreshold: SIGNIFICANCE_THRESHOLDS.SUGGESTIVE,
    mafRange: [0.01, 0.5],
    effectSizeRange: [-2, 2],
    populations: [],
    species: [],
    validationStatus: 'all',
    functionalCategories: [],
    geneCategories: [],
    tags: []
  });

  const handleSort = (field: keyof SNPAssociation) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedSNPs = [...snpAssociations].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    const aStr = String(aValue).toLowerCase();
    const bStr = String(bValue).toLowerCase();
    
    if (sortDirection === 'asc') {
      return aStr < bStr ? -1 : aStr > bStr ? 1 : 0;
    } else {
      return aStr > bStr ? -1 : aStr < bStr ? 1 : 0;
    }
  });

  const filteredSNPs = sortedSNPs.filter(snp => {
    if (snp.pValue > filter.significanceThreshold) return false;
    if (snp.maf < filter.mafRange[0] || snp.maf > filter.mafRange[1]) return false;
    if (snp.effectSize < filter.effectSizeRange[0] || snp.effectSize > filter.effectSizeRange[1]) return false;
    if (filter.validationStatus === 'validated' && !snp.validated) return false;
    if (filter.validationStatus === 'unvalidated' && snp.validated) return false;
    return true;
  });

  const getSignificanceColor = (pValue: number) => {
    if (pValue < SIGNIFICANCE_THRESHOLDS.GENOME_WIDE) return 'text-red-600';
    if (pValue < SIGNIFICANCE_THRESHOLDS.SUGGESTIVE) return 'text-orange-600';
    if (pValue < SIGNIFICANCE_THRESHOLDS.NOMINAL) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getEffectSizeColor = (effectSize: number) => {
    if (Math.abs(effectSize) > 0.8) return 'text-red-600';
    if (Math.abs(effectSize) > 0.5) return 'text-orange-600';
    if (Math.abs(effectSize) > 0.2) return 'text-yellow-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Filter Options</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Significance Threshold
            </label>
            <select
              value={filter.significanceThreshold}
              onChange={(e) => setFilter({ ...filter, significanceThreshold: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={SIGNIFICANCE_THRESHOLDS.GENOME_WIDE}>Genome-wide (5e-8)</option>
              <option value={SIGNIFICANCE_THRESHOLDS.SUGGESTIVE}>Suggestive (1e-5)</option>
              <option value={SIGNIFICANCE_THRESHOLDS.NOMINAL}>Nominal (0.05)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              MAF Range
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="0.5"
                step="0.01"
                value={filter.mafRange[0]}
                onChange={(e) => setFilter({ 
                  ...filter, 
                  mafRange: [parseFloat(e.target.value), filter.mafRange[1]] 
                })}
                className="w-20 px-2 py-1 border border-gray-200 rounded text-sm"
              />
              <span className="text-gray-500">-</span>
              <input
                type="number"
                min="0"
                max="0.5"
                step="0.01"
                value={filter.mafRange[1]}
                onChange={(e) => setFilter({ 
                  ...filter, 
                  mafRange: [filter.mafRange[0], parseFloat(e.target.value)] 
                })}
                className="w-20 px-2 py-1 border border-gray-200 rounded text-sm"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Validation Status
            </label>
            <select
              value={filter.validationStatus}
              onChange={(e) => setFilter({ ...filter, validationStatus: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All SNPs</option>
              <option value="validated">Validated Only</option>
              <option value="unvalidated">Unvalidated Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-gray-600">Showing:</span>
              <span className="font-semibold text-blue-600 ml-1">{filteredSNPs.length}</span>
              <span className="text-gray-600 ml-1">of {snpAssociations.length} SNPs</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-600">Genome-wide significant:</span>
              <span className="font-semibold text-red-600 ml-1">
                {filteredSNPs.filter(s => s.pValue < SIGNIFICANCE_THRESHOLDS.GENOME_WIDE).length}
              </span>
            </div>
          </div>
          
          {permissions.canExportData && (
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          )}
        </div>
      </div>

      {/* SNP Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('snpId')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    SNP ID
                    {sortField === 'snpId' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('traitName')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    Trait
                    {sortField === 'traitName' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('chromosome')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    Chr
                    {sortField === 'chromosome' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('position')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    Position
                    {sortField === 'position' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('effectSize')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    Effect Size
                    {sortField === 'effectSize' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('pValue')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    P-Value
                    {sortField === 'pValue' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleSort('maf')}
                    className="flex items-center gap-1 hover:text-blue-600"
                  >
                    MAF
                    {sortField === 'maf' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  Alleles
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSNPs.slice(0, 100).map((snp, index) => (
                <tr
                  key={snp.snpId}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => onSNPSelect(snp)}
                >
                  <td className="px-4 py-3 text-sm font-medium text-blue-600">
                    {snp.snpId}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {snp.traitName}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {snp.chromosome}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {snp.position.toLocaleString()}
                  </td>
                  <td className={`px-4 py-3 text-sm font-medium ${getEffectSizeColor(snp.effectSize)}`}>
                    {snp.effectSize.toFixed(3)}
                  </td>
                  <td className={`px-4 py-3 text-sm font-medium ${getSignificanceColor(snp.pValue)}`}>
                    {snp.pValue.toExponential(2)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {snp.maf.toFixed(3)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {snp.effectAllele}/{snp.otherAllele}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={snp.validated ? 'success' : 'secondary'} className="text-xs">
                        {snp.validated ? 'Validated' : 'Unvalidated'}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {snp.significance}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSNPSelect(snp);
                        }}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {permissions.canTagSNPs && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Tag SNP functionality
                          }}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                          title="Tag SNP"
                        >
                          <Tag className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface SNPDetailViewerProps {
  snp: SNPAssociation | null;
  onClose: () => void;
}

const SNPDetailViewer: React.FC<SNPDetailViewerProps> = ({ snp, onClose }) => {
  if (!snp) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">SNP Details: {snp.snpId}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Basic Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Chromosome:</span>
                    <span className="font-medium">{snp.chromosome}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Position:</span>
                    <span className="font-medium">{snp.position.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trait:</span>
                    <span className="font-medium">{snp.traitName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Alleles:</span>
                    <span className="font-medium">{snp.alleles.join('/')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Effect Allele:</span>
                    <span className="font-medium text-blue-600">{snp.effectAllele}</span>
                  </div>
                </div>
              </div>

              {/* Statistical Information */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Statistical Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Effect Size:</span>
                    <span className="font-medium">{snp.effectSize.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Standard Error:</span>
                    <span className="font-medium">{snp.standardError.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">P-Value:</span>
                    <span className="font-medium">{snp.pValue.toExponential(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">MAF:</span>
                    <span className="font-medium">{snp.maf.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sample Size:</span>
                    <span className="font-medium">{snp.sampleSize}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Annotations */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Functional Annotations</h3>
                <div className="space-y-2">
                  {snp.annotations.map((annotation, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {annotation.type}
                        </Badge>
                        <Badge variant={annotation.impact === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                          {annotation.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>Gene: {annotation.gene}</div>
                        <div>Consequence: {annotation.consequence}</div>
                        {annotation.conservation && (
                          <div>Conservation: {annotation.conservation.toFixed(2)}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gene Context */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Gene Context</h3>
                <div className="space-y-2">
                  {snp.geneContext.map((gene, index) => (
                    <div key={index} className="bg-blue-50 p-3 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-blue-900">{gene.geneName}</span>
                        <Badge variant="outline" className="text-xs">
                          {gene.relation}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>Distance: {gene.distance.toLocaleString()} bp</div>
                        <div>Type: {gene.geneType}</div>
                        <div>Function: {gene.function}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="mt-6">
            <h3 className="font-semibold text-gray-900 mb-2">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {snp.tags.map((tag, index) => (
                <Badge key={index} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AIInsightsPanelProps {
  insights: AITraitInsights;
  permissions: TraitExplorerPermissions;
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ insights, permissions }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Brain },
    { id: 'biology', label: 'Biology', icon: FlaskConical },
    { id: 'breeding', label: 'Breeding', icon: TrendingUp },
    { id: 'validation', label: 'Validation', icon: CheckCircle }
  ];

  if (!permissions.canAccessAIInsights) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <AlertCircle className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
        <h3 className="font-semibold text-yellow-800 mb-2">Access Restricted</h3>
        <p className="text-yellow-700">You need AI insights permissions to view this content.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="h-6 w-6 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Overall Assessment</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <span className="text-sm text-gray-600">Trait Complexity:</span>
                <div className="font-semibold text-lg text-blue-900">
                  {insights.overallAssessment.traitComplexity.replace('_', ' ')}
                </div>
              </div>
              <div>
                <span className="text-sm text-gray-600">Architecture:</span>
                <div className="font-semibold text-lg text-blue-900">
                  {insights.overallAssessment.architectureType}
                </div>
              </div>
              <div>
                <span className="text-sm text-gray-600">Confidence:</span>
                <div className="font-semibold text-lg text-blue-900">
                  {(insights.overallAssessment.confidence * 100).toFixed(1)}%
                </div>
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">{insights.overallAssessment.summary}</p>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Key Findings:</h4>
              <ul className="space-y-1">
                {insights.overallAssessment.keyFindings.map((finding, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    {finding}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'biology' && (
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
                                <FlaskConical className="h-6 w-6 text-green-600" />
              <h3 className="font-semibold text-green-900">Biological Interpretation</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Pathway Analysis</h4>
                <div className="space-y-2">
                  {insights.biologicalInterpretation.pathwayAnalysis.map((pathway, index) => (
                    <div key={index} className="bg-white p-3 rounded border border-green-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-green-900">{pathway.pathwayName}</span>
                        <Badge variant="outline" className="text-xs">
                          {pathway.database}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>Enrichment: {pathway.enrichmentScore.toFixed(2)}</div>
                        <div>P-value: {pathway.pValue.toExponential(2)}</div>
                        <div>Genes: {pathway.geneCount}/{pathway.totalGenes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Tissue Expression</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {insights.biologicalInterpretation.tissueExpression.map((tissue, index) => (
                    <div key={index} className="bg-white p-2 rounded border border-green-200 text-center">
                      <div className="font-medium text-sm text-green-900">{tissue.tissue}</div>
                      <div className="text-xs text-gray-600">
                        {tissue.expressionLevel.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'breeding' && (
        <div className="space-y-6">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="h-6 w-6 text-purple-600" />
              <h3 className="font-semibold text-purple-900">Breeding Implications</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <span className="text-sm text-gray-600">Selection Potential:</span>
                <div className="font-semibold text-lg text-purple-900">
                  {insights.breedingImplications.selectionPotential}
                </div>
              </div>
              <div>
                <span className="text-sm text-gray-600">Validation Priority:</span>
                <div className="font-semibold text-lg text-purple-900">
                  {insights.breedingImplications.markerValidationPriority}
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Implementation Strategy</h4>
                <p className="text-gray-700 bg-white p-3 rounded">
                  {insights.breedingImplications.implementationStrategy}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Predicted Response</h4>
                <p className="text-gray-700 bg-white p-3 rounded">
                  {insights.breedingImplications.predictedResponse}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
                <ul className="space-y-1">
                  {insights.breedingImplications.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'validation' && (
        <div className="space-y-6">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="h-6 w-6 text-orange-600" />
              <h3 className="font-semibold text-orange-900">Validation Suggestions</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Experimental Designs</h4>
                <div className="space-y-2">
                  {insights.validationSuggestions.experimentalDesigns.map((design, index) => (
                    <div key={index} className="bg-white p-3 rounded border border-orange-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-orange-900">{design.type.replace('_', ' ')}</span>
                        <Badge variant={design.priority === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                          {design.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{design.description}</p>
                      <div className="text-xs text-gray-500">
                        <div>Feasibility: {(design.feasibility * 100).toFixed(0)}%</div>
                        <div>Timeline: {design.timeline}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Population Studies</h4>
                <div className="space-y-2">
                  {insights.validationSuggestions.populationStudies.map((study, index) => (
                    <div key={index} className="bg-white p-3 rounded border border-orange-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-orange-900">{study.studyType.replace('_', ' ')}</span>
                        <span className="text-xs text-gray-500">N = {study.sampleSize}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>Population: {study.population}</div>
                        <div>Power: {(study.power * 100).toFixed(0)}%</div>
                        <div>Timeline: {study.timeline}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main Component
const GenomicTraitExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState('selection');
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [analysisResults, setAnalysisResults] = useState<TraitExplorerResults | null>(null);
  const [selectedSNP, setSelectedSNP] = useState<SNPAssociation | null>(null);
  const [availableTraits, setAvailableTraits] = useState<TraitInfo[]>([]);
  const [permissions, setPermissions] = useState<TraitExplorerPermissions>({
    canViewTraits: true,
    canRunAnalysis: true,
    canExportData: true,
    canTagSNPs: true,
    canCreatePanels: true,
    canAccessAIInsights: true,
    canValidateMarkers: true,
    canViewRawData: true,
    canModifyConfiguration: true,
    canManageResearch: true
  });
  const [integration, setIntegration] = useState<TraitExplorerIntegration | null>(null);
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'selection', label: 'Trait Selection', icon: Target },
    { id: 'snps', label: 'SNP Analysis', icon: Database },
    { id: 'effects', label: 'Effect Visualization', icon: BarChart3 },
    { id: 'correlations', label: 'Cross-Trait Analysis', icon: Network },
    { id: 'insights', label: 'AI Insights', icon: Brain },
            { id: 'research', label: 'Research Actions', icon: FlaskConical }
  ];

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        const [traits, integrationStatus, userPermissions] = await Promise.all([
          traitExplorerService.getAvailableTraits(),
          traitExplorerService.getIntegrationStatus(),
          traitExplorerService.getUserPermissions('current_user')
        ]);

        setAvailableTraits(traits);
        setIntegration(integrationStatus);
        setPermissions(userPermissions);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleRunAnalysis = async () => {
    if (selectedTraits.length === 0) {
      alert('Please select at least one trait for analysis.');
      return;
    }

    setLoading(true);
    try {
      const analysis = await traitExplorerService.createTraitExploration({
        name: 'Trait Explorer Analysis',
        description: 'Analysis of selected traits',
        selectedTraits,
        configuration: DEFAULT_TRAIT_EXPLORER_CONFIG
      });

      const results = await traitExplorerService.runTraitExploration(analysis.id);
      setAnalysisResults(results);
      setActiveTab('snps');
    } catch (error) {
      console.error('Error running analysis:', error);
      alert('Error running analysis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !analysisResults) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading trait explorer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <GitBranch className="h-6 w-6 text-purple-600" />
                <h1 className="text-xl font-semibold text-gray-900">Genomic Trait Explorer</h1>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  Step 3.29
                </Badge>
                <Badge variant="success" className="text-xs">
                  Available
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {selectedTraits.length > 0 && (
                <Button 
                  onClick={handleRunAnalysis} 
                  disabled={loading}
                  className="flex items-center gap-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Zap className="h-4 w-4" />
                  )}
                  Run Analysis
                </Button>
              )}
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Status */}
      {integration && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${integration.gwasData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-gray-700">GWAS Data: {integration.gwasData.traitCount} traits</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${integration.phenotypeData.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-gray-700">Phenotype Data: {integration.phenotypeData.animalCount} animals</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${integration.snpPanels.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-gray-700">SNP Panels: {integration.snpPanels.panelCount} panels</span>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                Last updated: {integration.gwasData.lastUpdated.toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                {tab.id === 'snps' && analysisResults && (
                  <Badge variant="outline" className="text-xs ml-1">
                    {analysisResults.snpAssociations.length}
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'selection' && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Select Traits for Analysis</h2>
              <p className="text-gray-600">Choose traits from the available catalog to explore their genomic associations.</p>
            </div>
            
            <TraitSelectionPanel
              selectedTraits={selectedTraits}
              onTraitSelectionChange={setSelectedTraits}
              availableTraits={availableTraits}
              permissions={permissions}
            />
          </div>
        )}

        {activeTab === 'snps' && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">SNP Associations</h2>
              <p className="text-gray-600">Explore SNPs associated with selected traits and their statistical significance.</p>
            </div>
            
            {analysisResults ? (
              <SNPByTraitTable
                snpAssociations={analysisResults.snpAssociations}
                onSNPSelect={setSelectedSNP}
                permissions={permissions}
              />
            ) : (
              <div className="text-center py-12">
                <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Results</h3>
                <p className="text-gray-600">Run an analysis with selected traits to view SNP associations.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'effects' && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Effect Visualization</h2>
              <p className="text-gray-600">Visualize SNP effects across genotypes and populations.</p>
            </div>
            
            {analysisResults ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {analysisResults.effectVisualizations.slice(0, 4).map((viz, index) => (
                  <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
                    <h3 className="font-medium text-gray-900 mb-4">
                      {viz.snpId} - {viz.traitId}
                    </h3>
                    <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          {viz.visualizationType} visualization
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          p = {viz.pValue.toExponential(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Visualizations Available</h3>
                <p className="text-gray-600">Run an analysis to generate effect visualizations.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'correlations' && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Cross-Trait Analysis</h2>
              <p className="text-gray-600">Explore genetic correlations and shared variants between traits.</p>
            </div>
            
            {analysisResults ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {analysisResults.crossTraitCorrelations.map((correlation, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900 text-sm">
                          {correlation.trait1} ↔ {correlation.trait2}
                        </h3>
                        <Badge variant={correlation.significance ? 'success' : 'secondary'} className="text-xs">
                          {correlation.significance ? 'Significant' : 'NS'}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Genetic r:</span>
                          <span className="font-medium">{correlation.geneticCorrelation.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Phenotypic r:</span>
                          <span className="font-medium">{correlation.phenotypicCorrelation.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Shared SNPs:</span>
                          <span className="font-medium">{correlation.sharedSNPs}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">p-value:</span>
                          <span className="font-medium">{correlation.pValue.toFixed(4)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Network className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Correlation Data</h3>
                <p className="text-gray-600">Run an analysis to explore cross-trait correlations.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">AI Insights</h2>
              <p className="text-gray-600">AI-powered interpretation of genomic findings and breeding recommendations.</p>
            </div>
            
            {analysisResults ? (
              <AIInsightsPanel
                insights={analysisResults.aiInsights}
                permissions={permissions}
              />
            ) : (
              <div className="text-center py-12">
                <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No AI Insights Available</h3>
                <p className="text-gray-600">Run an analysis to generate AI-powered insights.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'research' && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Research Actions</h2>
              <p className="text-gray-600">Manage research projects and validation studies.</p>
            </div>
            
            {analysisResults ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {analysisResults.researchRecommendations.map((recommendation, index) => (
                    <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-medium text-gray-900 mb-1">{recommendation.title}</h3>
                          <Badge variant={recommendation.priority === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                            {recommendation.priority}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                            <Eye className="h-4 w-4" />
                          </button>
                          {permissions.canManageResearch && (
                            <button className="p-1 text-green-600 hover:bg-green-50 rounded">
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4">{recommendation.description}</p>
                      
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Target SNPs:</span>
                          <span className="font-medium">{recommendation.targetSNPs.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Timeline:</span>
                          <span className="font-medium">{recommendation.timeline}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Expected Outcome:</span>
                          <span className="font-medium text-green-600">High</span>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            Create Project
                          </Button>
                          <Button size="sm" className="flex-1">
                            Start Validation
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                                    <FlaskConical className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Research Actions Available</h3>
                <p className="text-gray-600">Run an analysis to generate research recommendations.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SNP Detail Modal */}
      <SNPDetailViewer
        snp={selectedSNP}
        onClose={() => setSelectedSNP(null)}
      />
    </div>
  );
};

export default GenomicTraitExplorer; 