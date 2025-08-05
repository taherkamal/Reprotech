import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  X, 
  Clock, 
  TrendingUp,
  BarChart3,
  Calendar,
  ArrowRight,
  User,
  Package,
  DollarSign,
  Building,
  FileText,
  Dna,
  Dog,
  ChevronDown,
  ChevronUp,
  Zap,
  Download,
  RefreshCw,
  Settings,
  Eye,
  CheckCircle,
  AlertCircle,
  Info,
  Sparkles,
  Target,
  Activity,
  Layers,
  Database,
  MapPin,
  Tag,
  Users,
  Heart,
  Microscope,
  FlaskConical,
  Beaker,
  TestTube,
  Thermometer,
  Brain,
  Command,
  Star,
  Bookmark,
  ExternalLink
} from 'lucide-react';
import { 
  globalSearchService, 
  SearchResult, 
  SearchQuery, 
  SearchResponse, 
  SearchFilters, 
  ModuleName, 
  SearchResultType, 
  SortOption 
} from '@/services/globalSearchService';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useNotifications } from '@/hooks/useNotifications';

interface GlobalSearchComponentProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  initialModules?: ModuleName[];
  className?: string;
}

interface SearchState {
  query: string;
  filters: SearchFilters;
  selectedModules: ModuleName[];
  sortBy: SortOption;
  sortOrder: 'asc' | 'desc';
  currentPage: number;
  resultsPerPage: number;
}

// Module icons mapping
const MODULE_ICONS: Record<ModuleName, React.ComponentType<{ className?: string }>> = {
  animals: Dog,
  genomics: Dna,
  inventory: Package,
  human_resources: Users,
  finance: DollarSign,
  tender_management: FileText,
  customers: Building,
  laboratory: Beaker,
  reproduction: Heart
};

// Result type icons mapping
const RESULT_TYPE_ICONS: Record<SearchResultType, React.ComponentType<{ className?: string }>> = {
  animal: Dog,
  customer: Building,
  employee: User,
  genotype: Dna,
  phenotype: Target,
  inventory_item: Package,
  tender: FileText,
  service: Settings,
  invoice: FileText,
  contract: FileText,
  asset: Building,
  cost_center: BarChart3,
  purchase_order: Package,
  attendance: Clock,
  performance: TrendingUp,
  payroll: DollarSign
};

// Module colors
const MODULE_COLORS: Record<ModuleName, string> = {
  animals: 'bg-green-100 text-green-700 border-green-200',
  genomics: 'bg-blue-100 text-blue-700 border-blue-200',
  inventory: 'bg-purple-100 text-purple-700 border-purple-200',
  human_resources: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  finance: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  tender_management: 'bg-orange-100 text-orange-700 border-orange-200',
  customers: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  laboratory: 'bg-pink-100 text-pink-700 border-pink-200',
  reproduction: 'bg-red-100 text-red-700 border-red-200'
};

export const GlobalSearchComponent: React.FC<GlobalSearchComponentProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  initialModules = [],
  className = ''
}) => {
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo } = useNotifications();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchState, setSearchState] = useState<SearchState>({
    query: initialQuery,
    filters: {},
    selectedModules: initialModules,
    sortBy: 'relevance',
    sortOrder: 'desc',
    currentPage: 1,
    resultsPerPage: 20
  });

  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [bookmarkedResults, setBookmarkedResults] = useState<string[]>([]);
  const [searchStats, setSearchStats] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load initial data
  useEffect(() => {
    if (isOpen) {
      loadSearchStats();
      loadRecentSearches();
      loadBookmarkedResults();
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }
  }, [isOpen]);

  // Perform search when query or filters change
  useEffect(() => {
    if (searchState.query.trim() || Object.keys(searchState.filters).length > 0) {
      const timeoutId = setTimeout(() => {
        performSearch();
      }, 300); // Debounce search
      
      return () => clearTimeout(timeoutId);
    }
  }, [searchState.query, searchState.filters, searchState.selectedModules, searchState.sortBy, searchState.sortOrder]);

  // Load search suggestions
  useEffect(() => {
    if (searchState.query.trim() && searchState.query.length > 2) {
      const timeoutId = setTimeout(async () => {
        try {
          const suggestions = await globalSearchService.getSuggestions(searchState.query);
          setSuggestions(suggestions);
          setShowSuggestions(true);
        } catch (error) {
          console.error('Error loading suggestions:', error);
        }
      }, 200);
      
      return () => clearTimeout(timeoutId);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchState.query]);

  // Load search statistics
  const loadSearchStats = async () => {
    try {
      const stats = await globalSearchService.getSearchStats();
      setSearchStats(stats);
    } catch (error) {
      console.error('Error loading search stats:', error);
    }
  };

  // Load recent searches from localStorage
  const loadRecentSearches = () => {
    const recent = localStorage.getItem('reprotech_recent_searches');
    if (recent) {
      setRecentSearches(JSON.parse(recent));
    }
  };

  // Load bookmarked results from localStorage
  const loadBookmarkedResults = () => {
    const bookmarked = localStorage.getItem('reprotech_bookmarked_results');
    if (bookmarked) {
      setBookmarkedResults(JSON.parse(bookmarked));
    }
  };

  // Save recent search
  const saveRecentSearch = (query: string) => {
    if (!query.trim()) return;
    
    const recent = [query, ...recentSearches.filter(q => q !== query)].slice(0, 10);
    setRecentSearches(recent);
    localStorage.setItem('reprotech_recent_searches', JSON.stringify(recent));
  };

  // Toggle bookmark
  const toggleBookmark = (resultId: string) => {
    const isBookmarked = bookmarkedResults.includes(resultId);
    const updated = isBookmarked
      ? bookmarkedResults.filter(id => id !== resultId)
      : [...bookmarkedResults, resultId];
    
    setBookmarkedResults(updated);
    localStorage.setItem('reprotech_bookmarked_results', JSON.stringify(updated));
    
    showSuccess(isBookmarked ? 'Bookmark removed' : 'Bookmark added');
  };

  // Perform search
  const performSearch = async () => {
    if (!searchState.query.trim() && Object.keys(searchState.filters).length === 0) {
      setSearchResponse(null);
      return;
    }

    setIsSearching(true);
    
    try {
      const query: SearchQuery = {
        query: searchState.query,
        filters: searchState.filters,
        modules: searchState.selectedModules.length > 0 ? searchState.selectedModules : undefined,
        sortBy: searchState.sortBy,
        sortOrder: searchState.sortOrder,
        limit: searchState.resultsPerPage,
        offset: (searchState.currentPage - 1) * searchState.resultsPerPage
      };

      const response = await globalSearchService.search(query);
      setSearchResponse(response);
      
      // Save to recent searches
      if (searchState.query.trim()) {
        saveRecentSearch(searchState.query);
      }
      
      // Hide suggestions after search
      setShowSuggestions(false);
      
    } catch (error) {
      console.error('Search error:', error);
      showError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // Handle result click
  const handleResultClick = (result: SearchResult) => {
    navigate(result.url);
    onClose();
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    setSearchState(prev => ({ ...prev, query: suggestion }));
    setShowSuggestions(false);
  };

  // Handle filter change
  const handleFilterChange = (filterType: keyof SearchFilters, value: any) => {
    setSearchState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [filterType]: value
      },
      currentPage: 1
    }));
  };

  // Handle module selection
  const handleModuleToggle = (module: ModuleName) => {
    setSearchState(prev => ({
      ...prev,
      selectedModules: prev.selectedModules.includes(module)
        ? prev.selectedModules.filter(m => m !== module)
        : [...prev.selectedModules, module],
      currentPage: 1
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchState(prev => ({
      ...prev,
      filters: {},
      selectedModules: [],
      currentPage: 1
    }));
  };

  // Export search results
  const exportResults = () => {
    if (!searchResponse?.results.length) return;
    
    const csv = [
      ['Module', 'Type', 'Title', 'Description', 'Status', 'Created', 'Updated'],
      ...searchResponse.results.map(result => [
        result.module,
        result.type,
        result.title,
        result.description,
        result.status || '',
        result.createdAt,
        result.updatedAt
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `search_results_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    showSuccess('Search results exported successfully');
  };

  // Force index refresh
  const refreshIndex = async () => {
    try {
      await globalSearchService.forceIndexUpdate();
      showSuccess('Search index refreshed successfully');
      await loadSearchStats();
    } catch (error) {
      showError('Failed to refresh search index');
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm ${className}`}>
      <div className="flex items-start justify-center min-h-screen p-4 pt-20">
        <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Search className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Global Search</h2>
                <p className="text-sm text-gray-600">Search across all modules and data</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                onClick={refreshIndex}
                variant="outline"
                size="sm"
                className="hidden sm:flex"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Index
              </Button>
              
              <Button
                onClick={exportResults}
                variant="outline"
                size="sm"
                disabled={!searchResponse?.results.length}
                className="hidden sm:flex"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              
              <Button
                onClick={onClose}
                variant="outline"
                size="sm"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search Interface */}
          <div className="p-6 border-b border-gray-200">
            {/* Search Input */}
            <div className="relative mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search animals, genomics, inventory, employees, finances, and more..."
                  value={searchState.query}
                  onChange={(e) => setSearchState(prev => ({ ...prev, query: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              
              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-10">
                  <div className="p-2">
                    <div className="text-xs font-medium text-gray-500 mb-2">Suggestions</div>
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm"
                      >
                        <Search className="h-4 w-4 text-gray-400 mr-2 inline" />
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Module Filter Pills */}
            <div className="flex flex-wrap gap-2 mb-4">
              {Object.entries(MODULE_ICONS).map(([module, Icon]) => (
                <button
                  key={module}
                  onClick={() => handleModuleToggle(module as ModuleName)}
                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    searchState.selectedModules.includes(module as ModuleName)
                      ? MODULE_COLORS[module as ModuleName]
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-1" />
                  {module.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Filter Toggle and Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={() => setShowFilters(!showFilters)}
                  variant="outline"
                  size="sm"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {showFilters ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                </Button>
                
                {(searchState.selectedModules.length > 0 || Object.keys(searchState.filters).length > 0) && (
                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    size="sm"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <select
                  value={searchState.sortBy}
                  onChange={(e) => setSearchState(prev => ({ ...prev, sortBy: e.target.value as SortOption }))}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                >
                  <option value="relevance">Relevance</option>
                  <option value="date">Date</option>
                  <option value="name">Name</option>
                  <option value="status">Status</option>
                  <option value="priority">Priority</option>
                </select>
                
                <Button
                  onClick={() => setSearchState(prev => ({ ...prev, sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' }))}
                  variant="outline"
                  size="sm"
                >
                  {searchState.sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Date Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                  <div className="flex space-x-2">
                    <input
                      type="date"
                      value={searchState.filters.dateRange?.start || ''}
                      onChange={(e) => handleFilterChange('dateRange', { 
                        ...searchState.filters.dateRange, 
                        start: e.target.value 
                      })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                    <input
                      type="date"
                      value={searchState.filters.dateRange?.end || ''}
                      onChange={(e) => handleFilterChange('dateRange', { 
                        ...searchState.filters.dateRange, 
                        end: e.target.value 
                      })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    multiple
                    value={searchState.filters.status || []}
                    onChange={(e) => handleFilterChange('status', Array.from(e.target.selectedOptions, option => option.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Categories Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
                  <input
                    type="text"
                    placeholder="Enter categories separated by commas"
                    value={searchState.filters.categories?.join(', ') || ''}
                    onChange={(e) => handleFilterChange('categories', e.target.value.split(',').map(c => c.trim()).filter(Boolean))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Search Results */}
          <div className="flex-1 overflow-y-auto">
            {searchResponse ? (
              <div className="p-6">
                {/* Results Summary */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Found <span className="font-semibold">{searchResponse.totalCount}</span> results
                        {searchResponse.queryTime && (
                          <span className="ml-2">({searchResponse.queryTime}ms)</span>
                        )}
                      </p>
                    </div>
                    
                    {searchResponse.moduleBreakdown.length > 0 && (
                      <div className="flex items-center space-x-2">
                        {searchResponse.moduleBreakdown.slice(0, 3).map(breakdown => {
                          const Icon = MODULE_ICONS[breakdown.module];
                          return (
                            <div key={breakdown.module} className="flex items-center space-x-1">
                              <Icon className="h-4 w-4" />
                              <span className="text-sm text-gray-600">{breakdown.count}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Results List */}
                <div className="space-y-4">
                  {searchResponse.results.map(result => {
                    const ModuleIcon = MODULE_ICONS[result.module];
                    const TypeIcon = RESULT_TYPE_ICONS[result.type];
                    const isBookmarked = bookmarkedResults.includes(result.id);
                    
                    return (
                      <Card key={result.id} className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1" onClick={() => handleResultClick(result)}>
                              <div className="flex items-center space-x-3 mb-2">
                                <div className="flex items-center space-x-2">
                                  <ModuleIcon className="h-5 w-5 text-gray-500" />
                                  <Badge className={`text-xs ${MODULE_COLORS[result.module]}`}>
                                    {result.module.replace('_', ' ')}
                                  </Badge>
                                </div>
                                
                                <div className="flex items-center space-x-2">
                                  <TypeIcon className="h-4 w-4 text-gray-400" />
                                  <span className="text-xs text-gray-500">{result.type.replace('_', ' ')}</span>
                                </div>
                                
                                {result.status && (
                                  <Badge variant="outline" className="text-xs">
                                    {result.status}
                                  </Badge>
                                )}
                                
                                {result.score > 0 && (
                                  <div className="flex items-center space-x-1">
                                    <Star className="h-3 w-3 text-yellow-500" />
                                    <span className="text-xs text-gray-500">{result.score}</span>
                                  </div>
                                )}
                              </div>
                              
                              <h3 className="font-semibold text-gray-900 mb-1">{result.title}</h3>
                              <p className="text-sm text-gray-600 mb-2">{result.description}</p>
                              
                              {result.subtitle && (
                                <p className="text-xs text-gray-500 mb-2">{result.subtitle}</p>
                              )}
                              
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>Created: {new Date(result.createdAt).toLocaleDateString()}</span>
                                <span>Updated: {new Date(result.updatedAt).toLocaleDateString()}</span>
                              </div>
                              
                              {result.tags.length > 0 && (
                                <div className="flex items-center space-x-2 mt-2">
                                  <Tag className="h-3 w-3 text-gray-400" />
                                  <div className="flex flex-wrap gap-1">
                                    {result.tags.slice(0, 3).map(tag => (
                                      <Badge key={tag} variant="outline" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))}
                                    {result.tags.length > 3 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{result.tags.length - 3} more
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-2 ml-4">
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(result.id);
                                }}
                                variant="ghost"
                                size="sm"
                              >
                                <Bookmark 
                                  className={`h-4 w-4 ${isBookmarked ? 'fill-current text-blue-500' : 'text-gray-400'}`} 
                                />
                              </Button>
                              
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(result.url, '_blank');
                                }}
                                variant="ghost"
                                size="sm"
                              >
                                <ExternalLink className="h-4 w-4 text-gray-400" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Pagination */}
                {searchResponse.totalCount > searchState.resultsPerPage && (
                  <div className="flex items-center justify-center space-x-2 mt-6">
                    <Button
                      onClick={() => setSearchState(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
                      disabled={searchState.currentPage === 1}
                      variant="outline"
                      size="sm"
                    >
                      Previous
                    </Button>
                    
                    <span className="text-sm text-gray-600">
                      Page {searchState.currentPage} of {Math.ceil(searchResponse.totalCount / searchState.resultsPerPage)}
                    </span>
                    
                    <Button
                      onClick={() => setSearchState(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                      disabled={searchState.currentPage >= Math.ceil(searchResponse.totalCount / searchState.resultsPerPage)}
                      variant="outline"
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Search Across All Modules
                    </h3>
                    <p className="text-gray-600">
                      Find animals, genomic data, inventory items, employees, financial records, and more in one place.
                    </p>
                  </div>
                  
                  {/* Search Stats */}
                  {searchStats && (
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {searchStats.totalIndexedItems.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">Total Items</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {searchStats.moduleBreakdown.length}
                        </div>
                        <div className="text-sm text-gray-500">Modules</div>
                      </div>
                    </div>
                  )}
                  
                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <div className="text-left">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Recent Searches</h4>
                      <div className="space-y-1">
                        {recentSearches.slice(0, 5).map((search, index) => (
                          <button
                            key={index}
                            onClick={() => setSearchState(prev => ({ ...prev, query: search }))}
                            className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
                          >
                            <Clock className="h-4 w-4 mr-2 inline" />
                            {search}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 