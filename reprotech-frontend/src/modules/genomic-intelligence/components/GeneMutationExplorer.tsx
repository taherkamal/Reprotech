// Gene/Mutation Explorer Component
// Step 3.12: Gene/Mutation Explorer

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, Filter, Download, Eye, Edit2, ExternalLink, 
  Users, AlertTriangle, FileText, BarChart3, Microscope,
  ChevronDown, ChevronRight, Plus, Trash2, Save, X,
  Database, Globe, BookOpen, Award, Shield, Info
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import GeneExplorerService from '../../../services/geneExplorerService';
import {
  GenomicVariant,
  AnimalGenotype,
  VariantAnnotation,
  MutationFilter,
  MutationSearchResult,
  AnimalTrackingResult,
  MutationType,
  FunctionalImpact,
  FrequencyClass,
  RiskLevel,
  AnnotationTag,
  MUTATION_TYPE_CONFIG,
  FUNCTIONAL_IMPACT_CONFIG,
  FREQUENCY_CLASS_CONFIG,
  RISK_LEVEL_CONFIG,
  ANNOTATION_TAG_CONFIG
} from '../../../shared/types/geneMutation';

interface GeneMutationExplorerProps {
  className?: string;
}

const GeneMutationExplorer: React.FC<GeneMutationExplorerProps> = ({ className = '' }) => {
  // Service instance
  const geneExplorerService = GeneExplorerService.getInstance();

  // State management
  const [searchResults, setSearchResults] = useState<MutationSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Filter state
  const [filters, setFilters] = useState<MutationFilter>({});
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  // Modal states
  const [selectedVariant, setSelectedVariant] = useState<GenomicVariant | null>(null);
  const [showVariantDetails, setShowVariantDetails] = useState(false);
  const [showAnimalTracking, setShowAnimalTracking] = useState(false);
  const [showAnnotationEditor, setShowAnnotationEditor] = useState(false);
  const [animalTrackingData, setAnimalTrackingData] = useState<AnimalTrackingResult | null>(null);
  
  // Annotation state
  const [currentAnnotation, setCurrentAnnotation] = useState<Partial<VariantAnnotation>>({});
  const [annotations, setAnnotations] = useState<VariantAnnotation[]>([]);

  // Pagination and sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortField, setSortField] = useState<keyof GenomicVariant>('position');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Load initial data
  useEffect(() => {
    performSearch();
  }, []);

  // Perform search with current filters
  const performSearch = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const results = await geneExplorerService.searchVariants(filters);
      setSearchResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle filter changes
  const updateFilter = (key: keyof MutationFilter, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Handle search input
  const handleSearchChange = (query: string) => {
    updateFilter('searchQuery', query);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({});
    setCurrentPage(1);
  };

  // Open variant details modal
  const openVariantDetails = async (variant: GenomicVariant) => {
    setSelectedVariant(variant);
    setShowVariantDetails(true);
  };

  // Open animal tracking modal
  const openAnimalTracking = async (variant: GenomicVariant) => {
    setLoading(true);
    try {
      const trackingData = await geneExplorerService.trackAnimalsWithVariant(variant.variantId);
      setAnimalTrackingData(trackingData);
      setSelectedVariant(variant);
      setShowAnimalTracking(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load animal tracking data');
    } finally {
      setLoading(false);
    }
  };

  // Open annotation editor
  const openAnnotationEditor = (variant: GenomicVariant, existingAnnotation?: VariantAnnotation) => {
    setSelectedVariant(variant);
    setCurrentAnnotation(existingAnnotation || { variantId: variant.variantId });
    setShowAnnotationEditor(true);
  };

  // Save annotation
  const saveAnnotation = async () => {
    if (!currentAnnotation.variantId) return;
    
    try {
      const savedAnnotation = await geneExplorerService.saveVariantAnnotation(currentAnnotation);
      setAnnotations(prev => {
        const index = prev.findIndex(a => a.id === savedAnnotation.id);
        if (index !== -1) {
          return prev.map((a, i) => i === index ? savedAnnotation : a);
        } else {
          return [...prev, savedAnnotation];
        }
      });
      setShowAnnotationEditor(false);
      performSearch(); // Refresh results
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save annotation');
    }
  };

  // Export data
  const handleExport = async (format: 'CSV' | 'JSON' | 'VCF') => {
    if (!searchResults?.variants.length) return;
    
    try {
      const exportData = await geneExplorerService.exportVariantData(searchResults.variants, {
        format,
        includeGenotypes: true,
        includeAnnotations: true,
        includeTraitAssociations: true
      });
      
      // Create download link
      const blob = new Blob([exportData.data], { type: exportData.mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = exportData.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  // Sort and paginate results
  const sortedAndPaginatedVariants = useMemo(() => {
    if (!searchResults?.variants) return [];
    
    const sorted = [...searchResults.variants].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      return 0;
    });
    
    const startIndex = (currentPage - 1) * pageSize;
    return sorted.slice(startIndex, startIndex + pageSize);
  }, [searchResults?.variants, sortField, sortDirection, currentPage, pageSize]);

  const totalPages = Math.ceil((searchResults?.filteredCount || 0) / pageSize);

  // Render filter chip
  const renderFilterChip = (label: string, value: any, onRemove: () => void) => {
    if (!value) return null;
    
    return (
      <div className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm">
        <span>{label}: {Array.isArray(value) ? value.join(', ') : value}</span>
        <button onClick={onRemove} className="text-blue-600 hover:text-blue-800">
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Microscope className="h-6 w-6 text-purple-600" />
            Gene/Mutation Explorer
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Explore, annotate, and track genetic variants across your animal population
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => handleExport('CSV')}
            className="text-green-600 border-green-200 hover:bg-green-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('VCF')}
            className="text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <Database className="h-4 w-4 mr-2" />
            Export VCF
          </Button>
        </div>
      </div>

      {/* Search and Filter Panel */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by SNP ID (rs12345), gene name, chromosome, or position..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                value={filters.searchQuery || ''}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && performSearch()}
              />
            </div>
            <Button onClick={performSearch} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
              {showAdvancedFilters ? <ChevronDown className="h-4 w-4 ml-2" /> : <ChevronRight className="h-4 w-4 ml-2" />}
            </Button>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              {/* Mutation Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mutation Type</label>
                <select
                  multiple
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  value={filters.mutationTypes || []}
                  onChange={(e) => updateFilter('mutationTypes', Array.from(e.target.selectedOptions, option => option.value as MutationType))}
                >
                  {Object.entries(MUTATION_TYPE_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.icon} {config.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Functional Impact Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Functional Impact</label>
                <select
                  multiple
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  value={filters.functionalImpacts || []}
                  onChange={(e) => updateFilter('functionalImpacts', Array.from(e.target.selectedOptions, option => option.value as FunctionalImpact))}
                >
                  {Object.entries(FUNCTIONAL_IMPACT_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.icon} {config.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Frequency Class Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Frequency Class</label>
                <select
                  multiple
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  value={filters.frequencyClass || []}
                  onChange={(e) => updateFilter('frequencyClass', Array.from(e.target.selectedOptions, option => option.value as FrequencyClass))}
                >
                  {Object.entries(FREQUENCY_CLASS_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.icon} {config.label} ({config.range})
                    </option>
                  ))}
                </select>
              </div>

              {/* Chromosome Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Chromosome</label>
                <input
                  type="text"
                  placeholder="e.g., 14, X, Y"
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  value={filters.chromosome || ''}
                  onChange={(e) => updateFilter('chromosome', e.target.value)}
                />
              </div>

              {/* Allele Frequency Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allele Frequency</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    step="0.01"
                    min="0"
                    max="1"
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                    value={filters.alleleFrequencyRange?.min || ''}
                    onChange={(e) => updateFilter('alleleFrequencyRange', {
                      ...filters.alleleFrequencyRange,
                      min: parseFloat(e.target.value) || 0
                    })}
                  />
                  <span className="text-gray-500">to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    step="0.01"
                    min="0"
                    max="1"
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                    value={filters.alleleFrequencyRange?.max || ''}
                    onChange={(e) => updateFilter('alleleFrequencyRange', {
                      ...filters.alleleFrequencyRange,
                      max: parseFloat(e.target.value) || 1
                    })}
                  />
                </div>
              </div>

              {/* Position Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Position Range</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Start"
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                    value={filters.positionRange?.start || ''}
                    onChange={(e) => updateFilter('positionRange', {
                      ...filters.positionRange,
                      start: parseInt(e.target.value) || 0
                    })}
                  />
                  <span className="text-gray-500">to</span>
                  <input
                    type="number"
                    placeholder="End"
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                    value={filters.positionRange?.end || ''}
                    onChange={(e) => updateFilter('positionRange', {
                      ...filters.positionRange,
                      end: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
              </div>

              {/* Toggle Filters */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Options</label>
                <div className="space-y-1">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.hasTraitAssociation || false}
                      onChange={(e) => updateFilter('hasTraitAssociation', e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">Has trait associations</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.isAnnotated || false}
                      onChange={(e) => updateFilter('isAnnotated', e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">Is annotated</span>
                  </label>
                </div>
              </div>

              {/* Quality Score Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Min Quality Score</label>
                <input
                  type="number"
                  placeholder="e.g., 90"
                  min="0"
                  max="100"
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  value={filters.qualityScoreMin || ''}
                  onChange={(e) => updateFilter('qualityScoreMin', parseFloat(e.target.value) || undefined)}
                />
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          <div className="flex flex-wrap gap-2">
            {renderFilterChip('Search', filters.searchQuery, () => updateFilter('searchQuery', undefined))}
            {renderFilterChip('Chromosome', filters.chromosome, () => updateFilter('chromosome', undefined))}
            {renderFilterChip('Mutation Types', filters.mutationTypes, () => updateFilter('mutationTypes', undefined))}
            {renderFilterChip('Functional Impacts', filters.functionalImpacts, () => updateFilter('functionalImpacts', undefined))}
            {renderFilterChip('Frequency Classes', filters.frequencyClass, () => updateFilter('frequencyClass', undefined))}
            {(filters.searchQuery || filters.chromosome || filters.mutationTypes?.length || filters.functionalImpacts?.length || filters.frequencyClass?.length) && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results Summary */}
      {searchResults && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Found {searchResults.filteredCount.toLocaleString()} variants 
                {searchResults.filteredCount !== searchResults.totalCount && 
                  ` (filtered from ${searchResults.totalCount.toLocaleString()} total)`
                }
              </span>
              <span className="text-sm text-gray-500">
                Search completed in {searchResults.searchTime}ms
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Show:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(parseInt(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm text-gray-600">per page</span>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="text-red-800">{error}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setError(null)}
              className="ml-auto"
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Mutation Table */}
      {sortedAndPaginatedVariants.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Variant Info
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gene
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type & Impact
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Frequency
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Animals
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quality
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedAndPaginatedVariants.map((variant) => {
                  const annotation = annotations.find(a => a.variantId === variant.variantId);
                  const hasTraitAssociation = searchResults?.variants.some(v => v.variantId === variant.variantId);
                  
                  return (
                    <tr key={variant.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">{variant.variantId}</div>
                          <div className="text-sm text-gray-600">
                            {variant.referenceAllele} → {variant.alternateAllele}
                          </div>
                          {variant.proteinChange && (
                            <div className="text-xs text-gray-500">{variant.proteinChange}</div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          {variant.geneSymbol && (
                            <div className="font-medium text-blue-600">{variant.geneSymbol}</div>
                          )}
                          {variant.geneName && (
                            <div className="text-sm text-gray-600 max-w-48 truncate" title={variant.geneName}>
                              {variant.geneName}
                            </div>
                          )}
                          {variant.transcriptId && (
                            <div className="text-xs text-gray-500">{variant.transcriptId}</div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            Chr {variant.chromosome}
                          </div>
                          <div className="text-sm text-gray-600">
                            {variant.position.toLocaleString()}
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="space-y-2">
                          <Badge 
                            variant="outline" 
                            className={`text-${MUTATION_TYPE_CONFIG[variant.mutationType].color}-700 border-${MUTATION_TYPE_CONFIG[variant.mutationType].color}-200`}
                          >
                            {MUTATION_TYPE_CONFIG[variant.mutationType].icon} {MUTATION_TYPE_CONFIG[variant.mutationType].label}
                          </Badge>
                          <Badge 
                            variant="outline"
                            className={`text-${FUNCTIONAL_IMPACT_CONFIG[variant.functionalImpact].color}-700 border-${FUNCTIONAL_IMPACT_CONFIG[variant.functionalImpact].color}-200`}
                          >
                            {FUNCTIONAL_IMPACT_CONFIG[variant.functionalImpact].icon} {FUNCTIONAL_IMPACT_CONFIG[variant.functionalImpact].label}
                          </Badge>
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            {(variant.alleleFrequency * 100).toFixed(1)}%
                          </div>
                          <Badge 
                            variant="outline"
                            className={`text-${FREQUENCY_CLASS_CONFIG[variant.frequencyClass].color}-700 border-${FREQUENCY_CLASS_CONFIG[variant.frequencyClass].color}-200`}
                          >
                            {FREQUENCY_CLASS_CONFIG[variant.frequencyClass].icon} {FREQUENCY_CLASS_CONFIG[variant.frequencyClass].label}
                          </Badge>
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            {variant.affectedAnimalCount}/{variant.totalAnimalsGenotyped}
                          </div>
                          <button
                            onClick={() => openAnimalTracking(variant)}
                            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          >
                            <Users className="h-3 w-3" />
                            View Animals
                          </button>
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            {variant.qualityScore.toFixed(1)}
                          </div>
                          <div className={`text-xs px-2 py-1 rounded-full ${
                            variant.qualityScore >= 95 ? 'bg-green-100 text-green-800' :
                            variant.qualityScore >= 90 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {variant.qualityScore >= 95 ? 'Excellent' :
                             variant.qualityScore >= 90 ? 'Good' : 'Fair'}
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openVariantDetails(variant)}
                            className="p-1 text-gray-400 hover:text-blue-600 rounded"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openAnnotationEditor(variant, annotation)}
                            className="p-1 text-gray-400 hover:text-green-600 rounded"
                            title="Edit Annotation"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          {variant.geneSymbol && (
                            <a
                              href={`https://ensembl.org/Bos_taurus/Gene/Summary?g=${variant.geneSymbol}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 text-gray-400 hover:text-purple-600 rounded"
                              title="View in Ensembl"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                          {annotation && (
                            <div className="ml-1">
                              <Badge 
                                variant="outline"
                                className={`${RISK_LEVEL_CONFIG[annotation.riskLevel].bgColor} ${RISK_LEVEL_CONFIG[annotation.riskLevel].textColor} ${RISK_LEVEL_CONFIG[annotation.riskLevel].borderColor}`}
                              >
                                {RISK_LEVEL_CONFIG[annotation.riskLevel].icon}
                              </Badge>
                            </div>
                          )}
                          {hasTraitAssociation && (
                            <div className="ml-1">
                              <Badge variant="outline" className="text-green-700 border-green-200">
                                <BarChart3 className="h-3 w-3" />
                              </Badge>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, searchResults?.filteredCount || 0)} of {searchResults?.filteredCount || 0} variants
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* No Results */}
      {searchResults && sortedAndPaginatedVariants.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <Microscope className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No variants found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search criteria or clearing some filters.
          </p>
          <Button variant="outline" onClick={clearFilters}>
            Clear All Filters
          </Button>
        </div>
      )}

      {/* Variant Details Modal */}
      {showVariantDetails && selectedVariant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Variant Details: {selectedVariant.variantId}
                </h3>
                <button
                  onClick={() => setShowVariantDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Basic Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Variant ID:</span>
                      <span className="font-medium">{selectedVariant.variantId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">
                        Chr {selectedVariant.chromosome}:{selectedVariant.position.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Allele Change:</span>
                      <span className="font-medium">
                        {selectedVariant.referenceAllele} → {selectedVariant.alternateAllele}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mutation Type:</span>
                      <Badge variant="outline">
                        {MUTATION_TYPE_CONFIG[selectedVariant.mutationType].icon} {MUTATION_TYPE_CONFIG[selectedVariant.mutationType].label}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Functional Impact:</span>
                      <Badge variant="outline">
                        {FUNCTIONAL_IMPACT_CONFIG[selectedVariant.functionalImpact].icon} {FUNCTIONAL_IMPACT_CONFIG[selectedVariant.functionalImpact].label}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Gene Information */}
                {selectedVariant.geneSymbol && (
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Gene Information</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Gene Symbol:</span>
                        <span className="font-medium text-blue-600">{selectedVariant.geneSymbol}</span>
                      </div>
                      {selectedVariant.geneName && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Gene Name:</span>
                          <span className="font-medium">{selectedVariant.geneName}</span>
                        </div>
                      )}
                      {selectedVariant.transcriptId && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Transcript:</span>
                          <span className="font-mono text-sm">{selectedVariant.transcriptId}</span>
                        </div>
                      )}
                      {selectedVariant.proteinChange && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Protein Change:</span>
                          <span className="font-mono text-sm">{selectedVariant.proteinChange}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Population Statistics */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Population Statistics</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Allele Frequency:</span>
                      <span className="font-medium">{(selectedVariant.alleleFrequency * 100).toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Frequency Class:</span>
                      <Badge variant="outline">
                        {FREQUENCY_CLASS_CONFIG[selectedVariant.frequencyClass].icon} {FREQUENCY_CLASS_CONFIG[selectedVariant.frequencyClass].label}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Affected Animals:</span>
                      <span className="font-medium">
                        {selectedVariant.affectedAnimalCount} / {selectedVariant.totalAnimalsGenotyped}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quality Score:</span>
                      <span className="font-medium">{selectedVariant.qualityScore.toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                {/* External Links */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">External Links</h4>
                  <div className="space-y-2">
                    {selectedVariant.geneSymbol && (
                      <a
                        href={`https://ensembl.org/Bos_taurus/Gene/Summary?g=${selectedVariant.geneSymbol}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink className="h-4 w-4" />
                        View in Ensembl
                      </a>
                    )}
                    <a
                      href={`https://www.ncbi.nlm.nih.gov/snp/${selectedVariant.variantId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View in NCBI dbSNP
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => openAnimalTracking(selectedVariant)}
                >
                  <Users className="h-4 w-4 mr-2" />
                  View Animals
                </Button>
                <Button
                  onClick={() => {
                    setShowVariantDetails(false);
                    openAnnotationEditor(selectedVariant);
                  }}
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit Annotation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Animal Tracking Modal */}
      {showAnimalTracking && selectedVariant && animalTrackingData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Animals with {selectedVariant.variantId}
                </h3>
                <button
                  onClick={() => setShowAnimalTracking(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Summary Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {animalTrackingData.summary.totalAnimals}
                  </div>
                  <div className="text-sm text-blue-800">Total Animals</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {animalTrackingData.summary.heterozygous}
                  </div>
                  <div className="text-sm text-green-800">Heterozygous</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {animalTrackingData.summary.homozygousAlt}
                  </div>
                  <div className="text-sm text-purple-800">Homozygous Alt</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">
                    {animalTrackingData.summary.homozygousRef}
                  </div>
                  <div className="text-sm text-gray-800">Homozygous Ref</div>
                </div>
              </div>

              {/* Animals Table */}
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Animal
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Species & Breed
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Zygosity
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Genotype
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Quality
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Sample Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {animalTrackingData.genotypes.map((genotype) => (
                      <tr key={genotype.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <div className="font-medium text-gray-900">{genotype.animalName}</div>
                            <div className="text-sm text-gray-600">{genotype.internalNumber}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <div className="font-medium text-gray-900">{genotype.species}</div>
                            <div className="text-sm text-gray-600">{genotype.breed}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge 
                            variant="outline"
                            className={
                              genotype.zygosity === 'HETEROZYGOUS' ? 'text-green-700 border-green-200' :
                              genotype.zygosity === 'HOMOZYGOUS_ALT' ? 'text-purple-700 border-purple-200' :
                              'text-gray-700 border-gray-200'
                            }
                          >
                            {genotype.zygosity.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-mono text-sm">{genotype.genotypeCall}</span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <div className="font-medium text-gray-900">
                              {genotype.qualityScore.toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-500">
                              Conf: {genotype.genotypeConfidence.toFixed(1)}%
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-900">
                            {genotype.sampleDate.toLocaleDateString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowAnimalTracking(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Annotation Editor Modal */}
      {showAnnotationEditor && selectedVariant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Annotate Variant: {selectedVariant.variantId}
                </h3>
                <button
                  onClick={() => setShowAnnotationEditor(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); saveAnnotation(); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Trait Association */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trait Association
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Milk fat percentage"
                      className="w-full border border-gray-300 rounded-md p-2"
                      value={currentAnnotation.traitAssociation || ''}
                      onChange={(e) => setCurrentAnnotation(prev => ({
                        ...prev,
                        traitAssociation: e.target.value
                      }))}
                    />
                  </div>

                  {/* Risk Level */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Risk Level
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded-md p-2"
                      value={currentAnnotation.riskLevel || 'LOW'}
                      onChange={(e) => setCurrentAnnotation(prev => ({
                        ...prev,
                        riskLevel: e.target.value as RiskLevel
                      }))}
                    >
                      {Object.entries(RISK_LEVEL_CONFIG).map(([key, config]) => (
                        <option key={key} value={key}>
                          {config.icon} {config.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Reference Study */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reference Study
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Smith et al. (2023)"
                      className="w-full border border-gray-300 rounded-md p-2"
                      value={currentAnnotation.referenceStudy || ''}
                      onChange={(e) => setCurrentAnnotation(prev => ({
                        ...prev,
                        referenceStudy: e.target.value
                      }))}
                    />
                  </div>

                  {/* PubMed ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PubMed ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 12345678"
                      className="w-full border border-gray-300 rounded-md p-2"
                      value={currentAnnotation.pubmedId || ''}
                      onChange={(e) => setCurrentAnnotation(prev => ({
                        ...prev,
                        pubmedId: e.target.value
                      }))}
                    />
                  </div>
                </div>

                {/* Phenotype Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phenotype Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe the phenotypic effect of this variant..."
                    className="w-full border border-gray-300 rounded-md p-2"
                    value={currentAnnotation.phenotypeDescription || ''}
                    onChange={(e) => setCurrentAnnotation(prev => ({
                      ...prev,
                      phenotypeDescription: e.target.value
                    }))}
                  />
                </div>

                {/* Comments */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Additional notes and comments..."
                    className="w-full border border-gray-300 rounded-md p-2"
                    value={currentAnnotation.comments || ''}
                    onChange={(e) => setCurrentAnnotation(prev => ({
                      ...prev,
                      comments: e.target.value
                    }))}
                  />
                </div>

                {/* Internal Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Internal Tags
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {Object.entries(ANNOTATION_TAG_CONFIG).map(([key, config]) => (
                      <label key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={currentAnnotation.internalTags?.includes(key as AnnotationTag) || false}
                          onChange={(e) => {
                            const tags = currentAnnotation.internalTags || [];
                            const newTags = e.target.checked
                              ? [...tags, key as AnnotationTag]
                              : tags.filter(tag => tag !== key);
                            setCurrentAnnotation(prev => ({
                              ...prev,
                              internalTags: newTags
                            }));
                          }}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">
                          {config.icon} {config.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Confidence */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confidence Level (0-100%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="w-full border border-gray-300 rounded-md p-2"
                    value={currentAnnotation.confidence || 50}
                    onChange={(e) => setCurrentAnnotation(prev => ({
                      ...prev,
                      confidence: parseInt(e.target.value) || 50
                    }))}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAnnotationEditor(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    <Save className="h-4 w-4 mr-2" />
                    Save Annotation
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneMutationExplorer; 