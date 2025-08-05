import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Edit, 
  Eye, 
  Trash2,
  BookOpen,
  FileText,
  Link,
  Tag,
  Users,
  MapPin,
  BarChart3,
  Target,
  Zap,
  Database,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  AlertCircle,
  Info,
  Star,
  Settings,
  Layers,
  Dna,
  Microscope,
  Globe,
  Lock,
  ExternalLink,
  Save,
  Copy,
  Share2,
  Grid,
  List,
  TrendingUp,
  TrendingDown,
  Activity,
  FlaskConical,
  Beaker,
  Brain,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  FileImage,
  Paperclip,
  Archive,
  Bookmark,
  Flag,
  Hash,
  Shuffle,
  SlidersHorizontal,
  Calendar,
  Filter as FilterIcon,
  Compass,
  Navigation,
  Map,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Move,
  MousePointer,
  Layers3,
  FileSpreadsheet
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useGenomics } from '@/context/GenomicContext';
import { 
  SNPMarker, 
  SNPAnnotation, 
  SNPSearchFilters, 
  SNPSearchResult,
  ChromosomeBrowserData,
  CustomSNPPanel,
  SNPReference
} from '@/shared/types/genomics';

interface SNPMarkerSearchEngineProps {
  className?: string;
}

const SNPMarkerSearchEngine: React.FC<SNPMarkerSearchEngineProps> = ({ className = '' }) => {
  const { 
    availablePanels, 
    availableTraits, 
    gwasResults, 
    selectedAnimals,
    loading,
    errors 
  } = useGenomics();

  // State Management
  const [searchResults, setSearchResults] = useState<SNPSearchResult | null>(null);
  const [selectedMarkers, setSelectedMarkers] = useState<Set<string>>(new Set());
  const [isSearching, setIsSearching] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [activeView, setActiveView] = useState<'table' | 'chromosome' | 'summary'>('table');
  const [showAnnotationDrawer, setShowAnnotationDrawer] = useState(false);
  const [selectedMarkerForAnnotation, setSelectedMarkerForAnnotation] = useState<SNPMarker | null>(null);
  const [showCreatePanelModal, setShowCreatePanelModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showBatchAnnotationModal, setShowBatchAnnotationModal] = useState(false);
  const [showComparePanelsModal, setShowComparePanelsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sortBy, setSortBy] = useState<'position' | 'pValue' | 'maf' | 'significance'>('position');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Search and Filter State
  const [searchFilters, setSearchFilters] = useState<SNPSearchFilters>({
    searchTerm: '',
    chromosome: '',
    traitAssociation: [],
    mafRange: { min: 0, max: 1 },
    functionalImpact: [],
    gwasSignificance: { pValueThreshold: 0.05, significanceLevel: 'all' },
    panelMembership: [],
    species: [],
    hasAnnotations: false,
    isSignificant: false,
    qualityThreshold: 0.7,
    callRateThreshold: 0.9
  });

  // Chromosome Browser State
  const [chromosomeBrowserData, setChromosomeBrowserData] = useState<ChromosomeBrowserData | null>(null);
  const [selectedChromosome, setSelectedChromosome] = useState<string>('1');
  const [browserZoom, setBrowserZoom] = useState(1);
  const [browserPosition, setBrowserPosition] = useState(0);

  // Annotation State
  const [currentAnnotation, setCurrentAnnotation] = useState<Partial<SNPAnnotation>>({
    annotation: '',
    functionalNote: '',
    traitAssociation: [],
    references: [],
    tags: [],
    priority: 'medium',
    isPublic: true
  });

  // Mock data for demonstration
  const mockSNPMarkers: SNPMarker[] = useMemo(() => [
    {
      id: '1',
      snpId: 'rs123456789',
      chromosome: '1',
      position: 12345678,
      alleles: ['A', 'G'],
      gene: 'GENE1',
      geneName: 'Example Gene 1',
      locus: 'Chr1:12345678',
      trait: 'Milk Yield',
      traitAssociation: ['Milk Yield', 'Protein Content'],
      pValue: 0.00001,
      effect: 0.45,
      maf: 0.25,
      functionalImpact: 'missense',
      panelMembership: ['panel1', 'panel2'],
      species: ['BOVINE'],
      qualityScore: 8.5,
      callRate: 0.95,
      isSignificant: true,
      pubmedId: '12345678',
      dbSNPId: 'rs123456789',
      referenceAllele: 'A',
      alternateAllele: 'G',
      heterozygosity: 0.35,
      inBreedingCoeff: 0.05,
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
      annotations: [
        {
          id: 'ann1',
          snpId: 'rs123456789',
          userId: 'user1',
          userType: 'researcher',
          annotation: 'Strong association with milk yield in Holstein cattle',
          functionalNote: 'Affects protein binding domain',
          phenotypeLink: 'Milk production traits',
          traitAssociation: ['Milk Yield'],
          references: [
            {
              type: 'pubmed',
              identifier: '12345678',
              title: 'Genomic analysis of milk yield in cattle',
              authors: ['Smith, J.', 'Johnson, A.'],
              journal: 'J. Dairy Sci.',
              year: 2024
            }
          ],
          tags: ['milk', 'production', 'holstein'],
          priority: 'high',
          isPublic: true,
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-15T10:30:00Z'
        }
      ]
    },
    {
      id: '2',
      snpId: 'rs987654321',
      chromosome: '2',
      position: 23456789,
      alleles: ['C', 'T'],
      gene: 'GENE2',
      geneName: 'Example Gene 2',
      locus: 'Chr2:23456789',
      trait: 'Disease Resistance',
      traitAssociation: ['Disease Resistance', 'Immune Response'],
      pValue: 0.001,
      effect: -0.23,
      maf: 0.15,
      functionalImpact: 'synonymous',
      panelMembership: ['panel1', 'panel3'],
      species: ['BOVINE', 'OVINE'],
      qualityScore: 9.2,
      callRate: 0.98,
      isSignificant: false,
      pubmedId: '87654321',
      dbSNPId: 'rs987654321',
      referenceAllele: 'C',
      alternateAllele: 'T',
      heterozygosity: 0.28,
      inBreedingCoeff: 0.02,
      createdAt: '2024-01-15T11:30:00Z',
      updatedAt: '2024-01-15T11:30:00Z',
      annotations: []
    },
    {
      id: '3',
      snpId: 'rs555666777',
      chromosome: '3',
      position: 34567890,
      alleles: ['G', 'A'],
      gene: 'GENE3',
      geneName: 'Example Gene 3',
      locus: 'Chr3:34567890',
      trait: 'Growth Rate',
      traitAssociation: ['Growth Rate', 'Body Weight'],
      pValue: 0.0001,
      effect: 0.18,
      maf: 0.42,
      functionalImpact: 'intergenic',
      panelMembership: ['panel2', 'panel4'],
      species: ['BOVINE'],
      qualityScore: 7.8,
      callRate: 0.92,
      isSignificant: true,
      pubmedId: '55566677',
      dbSNPId: 'rs555666777',
      referenceAllele: 'G',
      alternateAllele: 'A',
      heterozygosity: 0.45,
      inBreedingCoeff: 0.08,
      createdAt: '2024-01-15T12:30:00Z',
      updatedAt: '2024-01-15T12:30:00Z',
      annotations: []
    }
  ], []);

  // Filtered and sorted results
  const filteredMarkers = useMemo(() => {
    let filtered = mockSNPMarkers;

    // Apply search term filter
    if (searchFilters.searchTerm) {
      const term = searchFilters.searchTerm.toLowerCase();
      filtered = filtered.filter(marker => 
        marker.snpId.toLowerCase().includes(term) ||
        marker.gene?.toLowerCase().includes(term) ||
        marker.geneName?.toLowerCase().includes(term) ||
        marker.locus?.toLowerCase().includes(term) ||
        marker.trait?.toLowerCase().includes(term)
      );
    }

    // Apply chromosome filter
    if (searchFilters.chromosome) {
      filtered = filtered.filter(marker => marker.chromosome === searchFilters.chromosome);
    }

    // Apply trait association filter
    if (searchFilters.traitAssociation && searchFilters.traitAssociation.length > 0) {
      filtered = filtered.filter(marker => 
        marker.traitAssociation?.some(trait => searchFilters.traitAssociation?.includes(trait))
      );
    }

    // Apply MAF range filter
    if (searchFilters.mafRange) {
      filtered = filtered.filter(marker => 
        marker.maf >= (searchFilters.mafRange?.min || 0) &&
        marker.maf <= (searchFilters.mafRange?.max || 1)
      );
    }

    // Apply functional impact filter
    if (searchFilters.functionalImpact && searchFilters.functionalImpact.length > 0) {
      filtered = filtered.filter(marker => 
        searchFilters.functionalImpact?.includes(marker.functionalImpact)
      );
    }

    // Apply GWAS significance filter
    if (searchFilters.gwasSignificance) {
      const { pValueThreshold, significanceLevel } = searchFilters.gwasSignificance;
      filtered = filtered.filter(marker => {
        if (!marker.pValue) return false;
        
        switch (significanceLevel) {
          case 'significant':
            return marker.pValue < pValueThreshold;
          case 'suggestive':
            return marker.pValue < 0.001 && marker.pValue >= pValueThreshold;
          case 'non-significant':
            return marker.pValue >= 0.001;
          default:
            return true;
        }
      });
    }

    // Apply panel membership filter
    if (searchFilters.panelMembership && searchFilters.panelMembership.length > 0) {
      filtered = filtered.filter(marker => 
        marker.panelMembership.some(panel => searchFilters.panelMembership?.includes(panel))
      );
    }

    // Apply species filter
    if (searchFilters.species && searchFilters.species.length > 0) {
      filtered = filtered.filter(marker => 
        marker.species.some(species => searchFilters.species?.includes(species))
      );
    }

    // Apply has annotations filter
    if (searchFilters.hasAnnotations) {
      filtered = filtered.filter(marker => marker.annotations && marker.annotations.length > 0);
    }

    // Apply significance filter
    if (searchFilters.isSignificant) {
      filtered = filtered.filter(marker => marker.isSignificant);
    }

    // Apply quality threshold filter
    if (searchFilters.qualityThreshold) {
      filtered = filtered.filter(marker => 
        (marker.qualityScore || 0) >= searchFilters.qualityThreshold!
      );
    }

    // Apply call rate threshold filter
    if (searchFilters.callRateThreshold) {
      filtered = filtered.filter(marker => 
        (marker.callRate || 0) >= searchFilters.callRateThreshold!
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'position':
          aValue = a.position;
          bValue = b.position;
          break;
        case 'pValue':
          aValue = a.pValue || 1;
          bValue = b.pValue || 1;
          break;
        case 'maf':
          aValue = a.maf;
          bValue = b.maf;
          break;
        case 'significance':
          aValue = a.isSignificant ? 1 : 0;
          bValue = b.isSignificant ? 1 : 0;
          break;
        default:
          aValue = a.position;
          bValue = b.position;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [mockSNPMarkers, searchFilters, sortBy, sortOrder]);

  // Pagination
  const paginatedMarkers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredMarkers.slice(start, end);
  }, [filteredMarkers, currentPage, pageSize]);

  // Search summary
  const searchSummary = useMemo(() => {
    const markers = filteredMarkers;
    const chromosomeDistribution: { [key: string]: number } = {};
    const traitDistribution: { [key: string]: number } = {};
    const functionalImpactDistribution: { [key: string]: number } = {};

    markers.forEach(marker => {
      chromosomeDistribution[marker.chromosome] = (chromosomeDistribution[marker.chromosome] || 0) + 1;
      
      if (marker.trait) {
        traitDistribution[marker.trait] = (traitDistribution[marker.trait] || 0) + 1;
      }
      
      functionalImpactDistribution[marker.functionalImpact] = (functionalImpactDistribution[marker.functionalImpact] || 0) + 1;
    });

    return {
      chromosomeDistribution,
      traitDistribution,
      functionalImpactDistribution,
      avgMAF: markers.reduce((sum, m) => sum + m.maf, 0) / markers.length,
      avgQualityScore: markers.reduce((sum, m) => sum + (m.qualityScore || 0), 0) / markers.length,
      significantMarkers: markers.filter(m => m.isSignificant).length
    };
  }, [filteredMarkers]);

  // Chromosome browser data
  const loadChromosomeBrowser = useCallback(async (chromosome: string) => {
    setIsSearching(true);
    try {
      // Mock chromosome browser data
      const mockData: ChromosomeBrowserData = {
        chromosome,
        totalLength: 100000000,
        markers: mockSNPMarkers
          .filter(m => m.chromosome === chromosome)
          .map(m => ({
            snpId: m.snpId,
            position: m.position,
            trait: m.trait,
            functionalImpact: m.functionalImpact,
            significance: m.isSignificant ? 'significant' : 'non-significant' as 'significant' | 'suggestive' | 'non-significant',
            pValue: m.pValue,
            maf: m.maf
          })),
        genes: [
          {
            id: 'gene1',
            name: 'GENE1',
            startPosition: 12000000,
            endPosition: 12500000,
            strand: '+',
            description: 'Example gene 1'
          },
          {
            id: 'gene2',
            name: 'GENE2',
            startPosition: 23000000,
            endPosition: 23800000,
            strand: '-',
            description: 'Example gene 2'
          }
        ],
        density: Array.from({ length: 100 }, (_, i) => ({
          position: i * 1000000,
          markerCount: Math.floor(Math.random() * 50) + 10,
          window: 1000000
        }))
      };
      
      setChromosomeBrowserData(mockData);
    } catch (error) {
      console.error('Error loading chromosome browser:', error);
    } finally {
      setIsSearching(false);
    }
  }, [mockSNPMarkers]);

  // Event handlers
  const handleSearch = useCallback(async () => {
    setIsSearching(true);
    setCurrentPage(1);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockResult: SNPSearchResult = {
        markers: filteredMarkers,
        totalCount: mockSNPMarkers.length,
        filteredCount: filteredMarkers.length,
        filters: searchFilters,
        summary: searchSummary,
        page: currentPage,
        pageSize,
        totalPages: Math.ceil(filteredMarkers.length / pageSize)
      };
      
      setSearchResults(mockResult);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  }, [filteredMarkers, mockSNPMarkers, searchFilters, searchSummary, currentPage, pageSize]);

  const handleMarkerSelect = useCallback((markerId: string) => {
    setSelectedMarkers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(markerId)) {
        newSet.delete(markerId);
      } else {
        newSet.add(markerId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedMarkers.size === paginatedMarkers.length) {
      setSelectedMarkers(new Set());
    } else {
      setSelectedMarkers(new Set(paginatedMarkers.map(m => m.id)));
    }
  }, [selectedMarkers.size, paginatedMarkers]);

  const handleAnnotateMarker = useCallback((marker: SNPMarker) => {
    setSelectedMarkerForAnnotation(marker);
    setCurrentAnnotation({
      snpId: marker.snpId,
      annotation: '',
      functionalNote: '',
      traitAssociation: marker.traitAssociation || [],
      references: [],
      tags: [],
      priority: 'medium',
      isPublic: true
    });
    setShowAnnotationDrawer(true);
  }, []);

  const handleSaveAnnotation = useCallback(async () => {
    if (!selectedMarkerForAnnotation || !currentAnnotation.annotation) return;

    try {
      // Simulate API call to save annotation
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update the marker with the new annotation
      const newAnnotation: SNPAnnotation = {
        ...currentAnnotation,
        id: `ann_${Date.now()}`,
        snpId: selectedMarkerForAnnotation.snpId,
        userId: 'current_user',
        userType: 'researcher',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as SNPAnnotation;

      console.log('Annotation saved:', newAnnotation);
      setShowAnnotationDrawer(false);
      setCurrentAnnotation({
        annotation: '',
        functionalNote: '',
        traitAssociation: [],
        references: [],
        tags: [],
        priority: 'medium',
        isPublic: true
      });
    } catch (error) {
      console.error('Error saving annotation:', error);
    }
  }, [selectedMarkerForAnnotation, currentAnnotation]);

  const handleExport = useCallback(async (format: 'csv' | 'json' | 'excel') => {
    const selectedData = paginatedMarkers.filter(m => selectedMarkers.has(m.id));
    const dataToExport = selectedData.length > 0 ? selectedData : paginatedMarkers;

    try {
      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const exportData = {
        format,
        data: dataToExport,
        timestamp: new Date().toISOString(),
        totalCount: dataToExport.length
      };
      
      console.log('Export data:', exportData);
      
      // In real implementation, this would trigger a download
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `snp_markers_${Date.now()}.${format}`;
      a.click();
      
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
    }
  }, [paginatedMarkers, selectedMarkers]);

  const handleCreateCustomPanel = useCallback(async (panelData: Partial<CustomSNPPanel>) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newPanel: CustomSNPPanel = {
        ...panelData,
        id: `panel_${Date.now()}`,
        snpIds: Array.from(selectedMarkers),
        createdBy: 'current_user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
        status: 'active'
      } as CustomSNPPanel;
      
      console.log('Custom panel created:', newPanel);
      setShowCreatePanelModal(false);
      setSelectedMarkers(new Set());
    } catch (error) {
      console.error('Error creating custom panel:', error);
    }
  }, [selectedMarkers]);

  // Initialize
  useEffect(() => {
    handleSearch();
  }, []);

  useEffect(() => {
    if (activeView === 'chromosome') {
      loadChromosomeBrowser(selectedChromosome);
    }
  }, [activeView, selectedChromosome, loadChromosomeBrowser]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Search className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">SNP Marker Search Engine</h2>
              <p className="text-gray-600">Advanced search, annotation, and functional categorization of SNPs</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveView('table')}
              className={activeView === 'table' ? 'bg-indigo-50 border-indigo-200' : ''}
            >
              <List className="h-4 w-4 mr-2" />
              Table
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveView('chromosome')}
              className={activeView === 'chromosome' ? 'bg-indigo-50 border-indigo-200' : ''}
            >
              <Map className="h-4 w-4 mr-2" />
              Chromosome
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveView('summary')}
              className={activeView === 'summary' ? 'bg-indigo-50 border-indigo-200' : ''}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Summary
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filter Panel */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="space-y-4">
          {/* Basic Search */}
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by SNP ID, Gene, Locus, or Chromosome..."
                  value={searchFilters.searchTerm}
                  onChange={(e) => setSearchFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
            
            <Button
              onClick={handleSearch}
              disabled={isSearching}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {isSearching ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
              Search
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Advanced
              {showAdvancedFilters ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
            </Button>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Chromosome Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chromosome</label>
                  <select
                    value={searchFilters.chromosome}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, chromosome: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">All Chromosomes</option>
                    {Array.from({ length: 29 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>Chromosome {i + 1}</option>
                    ))}
                  </select>
                </div>

                {/* Trait Association Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Trait Association</label>
                  <select
                    multiple
                    value={searchFilters.traitAssociation}
                    onChange={(e) => {
                      const values = Array.from(e.target.selectedOptions, option => option.value);
                      setSearchFilters(prev => ({ ...prev, traitAssociation: values }));
                    }}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="Milk Yield">Milk Yield</option>
                    <option value="Disease Resistance">Disease Resistance</option>
                    <option value="Growth Rate">Growth Rate</option>
                    <option value="Fertility">Fertility</option>
                    <option value="Protein Content">Protein Content</option>
                  </select>
                </div>

                {/* Functional Impact Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Functional Impact</label>
                  <select
                    multiple
                    value={searchFilters.functionalImpact}
                    onChange={(e) => {
                      const values = Array.from(e.target.selectedOptions, option => option.value);
                      setSearchFilters(prev => ({ ...prev, functionalImpact: values }));
                    }}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="missense">Missense</option>
                    <option value="synonymous">Synonymous</option>
                    <option value="nonsense">Nonsense</option>
                    <option value="intergenic">Intergenic</option>
                    <option value="intronic">Intronic</option>
                    <option value="exonic">Exonic</option>
                    <option value="regulatory">Regulatory</option>
                  </select>
                </div>

                {/* MAF Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">MAF Range</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder="Min"
                      min="0"
                      max="1"
                      step="0.01"
                      value={searchFilters.mafRange?.min || ''}
                      onChange={(e) => setSearchFilters(prev => ({ 
                        ...prev, 
                        mafRange: { ...prev.mafRange, min: parseFloat(e.target.value) || 0 } 
                      }))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      min="0"
                      max="1"
                      step="0.01"
                      value={searchFilters.mafRange?.max || ''}
                      onChange={(e) => setSearchFilters(prev => ({ 
                        ...prev, 
                        mafRange: { ...prev.mafRange, max: parseFloat(e.target.value) || 1 } 
                      }))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* GWAS P-value Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">GWAS P-value</label>
                  <input
                    type="number"
                    placeholder="P-value threshold"
                    min="0"
                    max="1"
                    step="0.0001"
                    value={searchFilters.gwasSignificance?.pValueThreshold || ''}
                    onChange={(e) => setSearchFilters(prev => ({ 
                      ...prev, 
                      gwasSignificance: { 
                        ...prev.gwasSignificance, 
                        pValueThreshold: parseFloat(e.target.value) || 0.05 
                      } 
                    }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                {/* Panel Membership Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">SNP Panel</label>
                  <select
                    multiple
                    value={searchFilters.panelMembership}
                    onChange={(e) => {
                      const values = Array.from(e.target.selectedOptions, option => option.value);
                      setSearchFilters(prev => ({ ...prev, panelMembership: values }));
                    }}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {availablePanels.map(panel => (
                      <option key={panel.id} value={panel.id}>{panel.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Boolean Filters */}
              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={searchFilters.hasAnnotations}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, hasAnnotations: e.target.checked }))}
                    className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Has Annotations</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={searchFilters.isSignificant}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, isSignificant: e.target.checked }))}
                    className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Significant Only</span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Summary */}
      {searchResults && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Showing {paginatedMarkers.length} of {searchResults.filteredCount} results
                {searchResults.filteredCount !== searchResults.totalCount && (
                  <span className="text-gray-400"> (filtered from {searchResults.totalCount} total)</span>
                )}
              </div>
              
              {selectedMarkers.size > 0 && (
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-indigo-50 text-indigo-700">
                    {selectedMarkers.size} selected
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowCreatePanelModal(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Panel
                  </Button>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowExportModal(true)}
                disabled={paginatedMarkers.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              
              {selectedMarkers.size > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowBatchAnnotationModal(true)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Batch Annotate
                </Button>
              )}
              
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowComparePanelsModal(true)}
              >
                <Target className="h-4 w-4 mr-2" />
                Compare
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {activeView === 'table' && (
        <div className="bg-white border border-gray-200 rounded-lg">
          {/* Table Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedMarkers.size === paginatedMarkers.length && paginatedMarkers.length > 0}
                    onChange={handleSelectAll}
                    className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Select All</span>
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="position">Position</option>
                  <option value="pValue">P-value</option>
                  <option value="maf">MAF</option>
                  <option value="significance">Significance</option>
                </select>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                  {sortOrder === 'asc' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Select
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SNP ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Chr
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Position
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trait
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gene
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    P-value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    MAF
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Effect
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedMarkers.map((marker, index) => (
                  <tr key={marker.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedMarkers.has(marker.id)}
                        onChange={() => handleMarkerSelect(marker.id)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="font-medium text-gray-900">{marker.snpId}</div>
                        {marker.isSignificant && (
                          <Star className="h-4 w-4 text-yellow-500 ml-2" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {marker.chromosome}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {marker.position.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700">
                        {marker.trait}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {marker.gene}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {marker.pValue ? marker.pValue.toExponential(2) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {marker.maf.toFixed(3)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge 
                        variant="outline" 
                        className={`${marker.functionalImpact === 'missense' ? 'bg-red-50 text-red-700' : 
                                   marker.functionalImpact === 'synonymous' ? 'bg-green-50 text-green-700' : 
                                   'bg-gray-50 text-gray-700'}`}
                      >
                        {marker.functionalImpact}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAnnotateMarker(marker)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // Handle view details
                            console.log('View details for:', marker.snpId);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {searchResults && Math.ceil(searchResults.filteredCount / pageSize) > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">Show:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(parseInt(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  <span className="text-sm text-gray-700">
                    Page {currentPage} of {Math.ceil(searchResults.filteredCount / pageSize)}
                  </span>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentPage(Math.min(Math.ceil(searchResults.filteredCount / pageSize), currentPage + 1))}
                    disabled={currentPage === Math.ceil(searchResults.filteredCount / pageSize)}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chromosome Browser View */}
      {activeView === 'chromosome' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h3 className="text-lg font-semibold text-gray-900">Chromosome Browser</h3>
                <select
                  value={selectedChromosome}
                  onChange={(e) => setSelectedChromosome(e.target.value)}
                  className="text-sm border border-gray-300 rounded px-3 py-1"
                >
                  {Array.from({ length: 29 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>Chr {i + 1}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => setBrowserZoom(Math.min(10, browserZoom * 1.5))}>
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => setBrowserZoom(Math.max(0.1, browserZoom / 1.5))}>
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => setBrowserZoom(1)}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {chromosomeBrowserData && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Chromosome {chromosomeBrowserData.chromosome}</span>
                    <span>Length: {chromosomeBrowserData.totalLength.toLocaleString()} bp</span>
                  </div>
                  
                  {/* Chromosome visualization */}
                  <div className="mt-2 h-20 bg-white border border-gray-200 rounded relative overflow-hidden">
                    {/* Chromosome bar */}
                    <div className="absolute top-8 left-0 right-0 h-4 bg-gray-200 rounded" />
                    
                    {/* SNP markers */}
                    {chromosomeBrowserData.markers.map((marker, index) => (
                      <div
                        key={marker.snpId}
                        className={`absolute top-7 h-6 w-1 rounded ${
                          marker.significance === 'significant' ? 'bg-red-500' : 
                          marker.significance === 'suggestive' ? 'bg-orange-500' : 'bg-blue-500'
                        } cursor-pointer hover:bg-opacity-80`}
                        style={{ left: `${(marker.position / chromosomeBrowserData.totalLength) * 100}%` }}
                        title={`${marker.snpId} - ${marker.trait || 'Unknown trait'} - P: ${marker.pValue?.toExponential(2) || 'N/A'}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Marker details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-white p-3 rounded border">
                    <h4 className="font-medium text-gray-900 mb-2">Marker Distribution</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Total markers:</span>
                        <span className="font-medium">{chromosomeBrowserData.markers.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Significant:</span>
                        <span className="font-medium text-red-600">
                          {chromosomeBrowserData.markers.filter(m => m.significance === 'significant').length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Suggestive:</span>
                        <span className="font-medium text-orange-600">
                          {chromosomeBrowserData.markers.filter(m => m.significance === 'suggestive').length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded border">
                    <h4 className="font-medium text-gray-900 mb-2">Genes</h4>
                    <div className="space-y-1 text-sm">
                      {chromosomeBrowserData.genes.slice(0, 3).map(gene => (
                        <div key={gene.id} className="flex justify-between">
                          <span>{gene.name}</span>
                          <span className="text-gray-500">{gene.startPosition.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded border">
                    <h4 className="font-medium text-gray-900 mb-2">Legend</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded" />
                        <span>Significant (p &lt; 0.05)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-orange-500 rounded" />
                        <span>Suggestive (p &lt; 0.001)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded" />
                        <span>Non-significant</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Summary View */}
      {activeView === 'summary' && searchResults && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Search Summary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Overview Stats */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Overview</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total markers:</span>
                    <span className="font-medium">{searchResults.filteredCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Significant:</span>
                    <span className="font-medium text-green-600">{searchResults.summary.significantMarkers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg MAF:</span>
                    <span className="font-medium">{searchResults.summary.avgMAF.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Quality:</span>
                    <span className="font-medium">{searchResults.summary.avgQualityScore.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              {/* Chromosome Distribution */}
              <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Chromosome Distribution</h4>
                <div className="space-y-2 text-sm max-h-32 overflow-y-auto">
                  {Object.entries(searchResults.summary.chromosomeDistribution)
                    .sort(([a], [b]) => parseInt(a) - parseInt(b))
                    .map(([chr, count]) => (
                    <div key={chr} className="flex justify-between">
                      <span>Chr {chr}:</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trait Distribution */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Trait Distribution</h4>
                <div className="space-y-2 text-sm max-h-32 overflow-y-auto">
                  {Object.entries(searchResults.summary.traitDistribution).map(([trait, count]) => (
                    <div key={trait} className="flex justify-between">
                      <span>{trait}:</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Functional Impact Distribution */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Functional Impact</h4>
                <div className="space-y-2 text-sm max-h-32 overflow-y-auto">
                  {Object.entries(searchResults.summary.functionalImpactDistribution).map(([impact, count]) => (
                    <div key={impact} className="flex justify-between">
                      <span className="capitalize">{impact}:</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Annotation Drawer */}
      {showAnnotationDrawer && selectedMarkerForAnnotation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Annotate SNP: {selectedMarkerForAnnotation.snpId}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAnnotationDrawer(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="space-y-4">
                {/* SNP Details */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">SNP Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Chromosome:</span>
                      <span className="ml-2 font-medium">{selectedMarkerForAnnotation.chromosome}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Position:</span>
                      <span className="ml-2 font-medium">{selectedMarkerForAnnotation.position.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Gene:</span>
                      <span className="ml-2 font-medium">{selectedMarkerForAnnotation.gene}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">MAF:</span>
                      <span className="ml-2 font-medium">{selectedMarkerForAnnotation.maf.toFixed(3)}</span>
                    </div>
                  </div>
                </div>

                {/* Annotation Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Annotation *
                    </label>
                    <textarea
                      value={currentAnnotation.annotation}
                      onChange={(e) => setCurrentAnnotation(prev => ({ ...prev, annotation: e.target.value }))}
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Enter your annotation for this SNP..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Functional Note
                    </label>
                    <textarea
                      value={currentAnnotation.functionalNote}
                      onChange={(e) => setCurrentAnnotation(prev => ({ ...prev, functionalNote: e.target.value }))}
                      rows={2}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Describe the functional impact..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priority
                      </label>
                      <select
                        value={currentAnnotation.priority}
                        onChange={(e) => setCurrentAnnotation(prev => ({ ...prev, priority: e.target.value as any }))}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Visibility
                      </label>
                      <select
                        value={currentAnnotation.isPublic ? 'public' : 'private'}
                        onChange={(e) => setCurrentAnnotation(prev => ({ ...prev, isPublic: e.target.value === 'public' }))}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tags
                    </label>
                    <input
                      type="text"
                      value={currentAnnotation.tags?.join(', ')}
                      onChange={(e) => setCurrentAnnotation(prev => ({ 
                        ...prev, 
                        tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
                      }))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Enter tags separated by commas..."
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200">
              <div className="flex items-center justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowAnnotationDrawer(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveAnnotation}
                  disabled={!currentAnnotation.annotation?.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Annotation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Export SNP Data</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowExportModal(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-4">
                    Export {selectedMarkers.size > 0 ? `${selectedMarkers.size} selected` : 'all visible'} SNP markers
                  </p>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={() => handleExport('csv')}
                    className="w-full justify-start bg-green-600 hover:bg-green-700"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Export as CSV
                  </Button>
                  
                  <Button
                    onClick={() => handleExport('json')}
                    className="w-full justify-start bg-blue-600 hover:bg-blue-700"
                  >
                    <Database className="h-4 w-4 mr-2" />
                    Export as JSON
                  </Button>
                  
                  <Button
                    onClick={() => handleExport('excel')}
                    className="w-full justify-start bg-orange-600 hover:bg-orange-700"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export as Excel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Panel Modal */}
      {showCreatePanelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Create Custom SNP Panel</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCreatePanelModal(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Panel Name *
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter panel name..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Describe the purpose of this panel..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Species
                  </label>
                  <select
                    multiple
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="BOVINE">Bovine</option>
                    <option value="OVINE">Ovine</option>
                    <option value="CAPRINE">Caprine</option>
                    <option value="EQUINE">Equine</option>
                    <option value="CAMEL">Camel</option>
                  </select>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">
                    This panel will include {selectedMarkers.size} selected SNP markers
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200">
              <div className="flex items-center justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCreatePanelModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleCreateCustomPanel({
                    name: 'Custom Panel',
                    description: 'Custom panel created from search results',
                    species: ['BOVINE'],
                    isPublic: true
                  })}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Panel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SNPMarkerSearchEngine; 